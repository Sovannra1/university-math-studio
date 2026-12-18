import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSubjectPrice } from "@/lib/accessControl";
import { getSubjectsData } from "@/lib/lessons";
import { accessErrorResponse, getRequestAccess } from "@/lib/server/requestAccess";

/**
 * ABA PayWay Purchase API Route
 * The buyer comes from the verified ID token and the price from Firestore
 * settings; neither is ever taken from the request body.
 *
 * Automatic checkout stays off until /api/payway/callback can verify a payment
 * and grant access, otherwise buyers would be charged without being upgraded.
 * Once that exists, set in .env.local / Vercel:
 *   ABA_PAYWAY_AUTO_ENABLED=true
 *   ABA_PAYWAY_MERCHANT_ID=your_merchant_id
 *   ABA_PAYWAY_API_KEY=your_api_key
 *   ABA_PAYWAY_API_URL=https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase
 *   SITE_URL=https://your-domain.com
 */
export async function POST(request) {
  try {
    const { user, accessConfig } = await getRequestAccess(request);
    const body = await request.json().catch(() => null);
    const { purchaseType, subjectId = null } = body || {};

    if (purchaseType !== "subject" && purchaseType !== "all-pro") {
      return NextResponse.json({ error: "Invalid purchase type." }, { status: 400 });
    }
    const isSubject = purchaseType === "subject";
    if (isSubject) {
      const subjects = await getSubjectsData();
      if (!subjects.some((s) => s.id === subjectId)) {
        return NextResponse.json({ error: "Unknown subject." }, { status: 400 });
      }
    }

    const amount = isSubject
      ? getSubjectPrice(accessConfig, subjectId)
      : Number(accessConfig.proPriceUsd);
    if (!(amount > 0)) {
      return NextResponse.json({ error: "Price is not configured." }, { status: 503 });
    }

    // Kept within 20 characters
    const tranId = `UMS${Date.now().toString(36)}${crypto.randomBytes(4).toString("hex")}`.toUpperCase();
    const purchasedSubjectId = isSubject ? subjectId : null;
    const merchantId = process.env.ABA_PAYWAY_MERCHANT_ID;
    const apiKey = process.env.ABA_PAYWAY_API_KEY;
    const siteUrl = process.env.SITE_URL?.replace(/\/+$/, "");
    const checkoutUrl =
      process.env.ABA_PAYWAY_API_URL ||
      "https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase";

    if (
      process.env.ABA_PAYWAY_AUTO_ENABLED !== "true" ||
      !merchantId ||
      !apiKey ||
      !siteUrl
    ) {
      return NextResponse.json({
        configured: false,
        mode: "manual-aba-qr",
        tranId,
        amount,
        purchaseType,
        subjectId: purchasedSubjectId,
      });
    }

    const reqTime = new Date()
      .toISOString()
      .replace(/[-:TZ.]/g, "")
      .slice(0, 14);
    const amountStr = amount.toFixed(2);
    const email = user.email;
    const nameParts = (user.name || "Student").split(" ");
    const firstname = nameParts[0];
    const lastname = nameParts.slice(1).join(" ") || "UMS";
    const paymentOption = "abapay_khqr";
    // return_url receives PayWay's server-to-server notification
    const returnUrl = Buffer.from(`${siteUrl}/api/payway/callback`).toString("base64");
    const continueSuccessUrl = `${siteUrl}/?payment=success&tran=${tranId}`;
    const customFields = Buffer.from(
      JSON.stringify({
        uid: user.id,
        email,
        purchaseType,
        subjectId: purchasedSubjectId,
      })
    ).toString("base64");

    // Standard ABA PayWay HMAC-SHA512 hash concatenation order
    const hashString =
      reqTime +
      merchantId +
      tranId +
      amountStr +
      "" + // items
      "" + // shipping
      firstname +
      lastname +
      email +
      "" + // phone
      "purchase" +
      paymentOption +
      returnUrl +
      "" + // cancel_url
      continueSuccessUrl +
      "" + // return_deeplink
      "USD" +
      customFields;

    const hash = crypto
      .createHmac("sha512", apiKey)
      .update(hashString)
      .digest("base64");

    return NextResponse.json({
      configured: true,
      mode: "aba-payway-auto",
      checkoutUrl,
      payload: {
        req_time: reqTime,
        merchant_id: merchantId,
        tran_id: tranId,
        amount: amountStr,
        firstname,
        lastname,
        email,
        type: "purchase",
        payment_option: paymentOption,
        return_url: returnUrl,
        continue_success_url: continueSuccessUrl,
        currency: "USD",
        custom_fields: customFields,
        hash,
      },
    });
  } catch (err) {
    return accessErrorResponse(err);
  }
}
