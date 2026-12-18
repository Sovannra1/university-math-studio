import { NextResponse } from "next/server";

/**
 * ABA PayWay Server-to-Server Callback (Webhook)
 *
 * Anyone can POST here, so the body alone never proves a payment and this route
 * never reports or grants one. Before enabling ABA_PAYWAY_AUTO_ENABLED, finish it:
 *   1. Look up tran_id in an order record saved by /api/payway/create.
 *   2. Confirm status and amount with PayWay's own check-transaction API.
 *   3. Grant access in Firestore with Firebase Admin credentials, once per order.
 */
export async function POST() {
  return NextResponse.json({ error: "not-implemented" }, { status: 501 });
}
