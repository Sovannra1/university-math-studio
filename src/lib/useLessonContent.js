"use client";

import { useCallback, useEffect, useState } from "react";
import { auth } from "@/lib/firebase";

/**
 * Loads lesson content the signed-in user is entitled to.
 * `accessKey` must change whenever the user's permissions change, to refetch.
 */
export function useLessonContent(lessonId, accessKey) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, failed: false });
  const requestKey = lessonId ? `${lessonId}|${accessKey}|${attempt}` : null;

  useEffect(() => {
    if (!requestKey) return undefined;
    const controller = new AbortController();

    (async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("unauthenticated");
        const res = await fetch(`/api/lesson?id=${encodeURIComponent(lessonId)}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`lesson request failed: ${res.status}`);
        const data = await res.json();
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, data, failed: false });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, data: null, failed: true });
        }
      }
    })();

    return () => controller.abort();
  }, [lessonId, requestKey]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const isCurrent = result.key === requestKey;

  return {
    content: isCurrent ? result.data?.lesson || null : null,
    features: isCurrent ? result.data?.features || {} : {},
    failed: isCurrent && result.failed,
    retry,
  };
}
