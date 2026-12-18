import crypto from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { firebaseConfig } from "@/lib/firebaseConfig";
import { DEFAULT_ACCESS_CONFIG } from "@/lib/accessControl";

/**
 * Server-side identity and entitlement checks.
 * Uses only Google's public signing keys and the caller's own ID token, so no
 * service account is required. Never import this file from a client component.
 */

const PROJECT_ID = firebaseConfig.projectId;
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const CLOCK_SKEW_SECONDS = 60;
const FETCH_TIMEOUT_MS = 8000;

export class AccessError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

let keyCache = { keys: new Map(), expiresAt: 0 };

async function getSigningKey(kid) {
  if (Date.now() >= keyCache.expiresAt) {
    const res = await fetch(JWKS_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new AccessError(503, "auth-unavailable");
    const { keys = [] } = await res.json();
    const maxAge = Number(
      /max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1] || 3600
    );
    keyCache = {
      keys: new Map(
        keys.map((jwk) => [
          jwk.kid,
          crypto.createPublicKey({ key: jwk, format: "jwk" }),
        ])
      ),
      expiresAt: Date.now() + maxAge * 1000,
    };
  }
  return keyCache.keys.get(kid);
}

function decodePart(part) {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

/** Verifies a Firebase ID token and returns its claims, or throws a 401. */
export async function verifyIdToken(token) {
  const unauthorized = new AccessError(401, "unauthenticated");
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw unauthorized;

  let header;
  let claims;
  try {
    header = decodePart(parts[0]);
    claims = decodePart(parts[1]);
  } catch {
    throw unauthorized;
  }
  if (header?.alg !== "RS256" || !header.kid || !claims) throw unauthorized;

  const key = await getSigningKey(header.kid);
  if (!key) throw unauthorized;

  const validSignature = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    key,
    Buffer.from(parts[2], "base64url")
  );
  const now = Math.floor(Date.now() / 1000);
  if (
    !validSignature ||
    claims.aud !== PROJECT_ID ||
    claims.iss !== `https://securetoken.google.com/${PROJECT_ID}` ||
    typeof claims.sub !== "string" ||
    !claims.sub ||
    !(claims.exp > now) ||
    !(claims.iat <= now + CLOCK_SKEW_SECONDS)
  ) {
    throw unauthorized;
  }
  return claims;
}

function decodeValue(value) {
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields);
  if ("arrayValue" in value) {
    return (value.arrayValue.values || []).map(decodeValue);
  }
  if ("nullValue" in value) return null;
  return Object.values(value)[0];
}

function decodeFields(fields = {}) {
  return Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, decodeValue(v)])
  );
}

/** Reads one document as the caller, so Firestore Rules still apply. */
async function readDocument(path, token, { allowDenied = false } = {}) {
  const res = await fetch(`${FIRESTORE_URL}/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (res.status === 404) return null;
  if (res.status === 403 && allowDenied) return null;
  if (!res.ok) throw new AccessError(503, "access-check-unavailable");
  return decodeFields((await res.json()).fields);
}

/**
 * Identifies the caller and loads what canUserAccess() needs.
 * Throws when anything cannot be verified: access is never granted by default.
 */
export async function getRequestAccess(request) {
  const match = /^Bearer (.+)$/i.exec(request.headers.get("authorization") || "");
  if (!match) throw new AccessError(401, "unauthenticated");
  const token = match[1];
  const claims = await verifyIdToken(token);

  const [storedConfig, profile] = await Promise.all([
    readDocument("appSettings/accessControl", token),
    // An unreadable profile just means no purchases, the least privileged result
    readDocument(`users/${encodeURIComponent(claims.sub)}`, token, {
      allowDenied: true,
    }),
  ]);

  return {
    user: {
      id: claims.sub,
      // An unverified address must never match the admin address
      email: claims.email_verified === true ? claims.email || "" : "",
      name: claims.name || "",
      plan: profile?.plan || "free",
      purchasedSubjects: Array.isArray(profile?.purchasedSubjects)
        ? profile.purchasedSubjects
        : [],
      trialEndsAt: profile?.trialEndsAt || null,
    },
    accessConfig: {
      ...DEFAULT_ACCESS_CONFIG,
      ...storedConfig,
      featureAccess: {
        ...DEFAULT_ACCESS_CONFIG.featureAccess,
        ...(storedConfig?.featureAccess || {}),
      },
    },
  };
}

export function accessErrorResponse(err) {
  // Next.js signals "render this per request" by throwing; let that through
  unstable_rethrow(err);
  const known = err instanceof AccessError;
  const timedOut = err?.name === "TimeoutError";
  if (!known && !timedOut) console.error("[access]", err);
  return Response.json(
    { error: known ? err.code : timedOut ? "access-check-unavailable" : "server-error" },
    {
      status: known ? err.status : timedOut ? 503 : 500,
      headers: { "Cache-Control": "private, no-store" },
    }
  );
}
