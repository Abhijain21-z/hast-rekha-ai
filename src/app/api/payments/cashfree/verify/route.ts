import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { cashfreeConfigured, getCashfreeOrder } from "@/lib/cashfree";
import { fulfillCashfreePayment } from "@/lib/payments";
import { paidResponse, sessionForPayment } from "@/lib/payment-session";
import type { PaidPlan } from "@/lib/plans";

export const dynamic = "force-dynamic";

/**
 * Return-page verification. Cashfree's redirect carries only `order_id`; this
 * route re-fetches the order from Cashfree (authoritative) and unlocks the
 * reading when the order is genuinely PAID. Never trusts query-string flags.
 *
 * It is also a repair path: if a webhook marked the payment paid but the
 * entitlement update did not land, the fulfilment is re-run here. The
 * operation is idempotent, so a normal return never unlocks twice.
 */
export async function GET(req: Request) {
  const orderId = new URL(req.url).searchParams.get("order_id")?.trim() ?? "";
  if (!orderId) return NextResponse.json({ error: "Missing order_id" }, { status: 400 });

  const [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId)).limit(1);
  if (!payment) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const base = { plan: payment.plan as PaidPlan, readingId: payment.readingId };

  if (payment.status === "paid") {
    // Repair any missing entitlement, then sign the payer in so the report
    // opens directly instead of asking them to create an account.
    await fulfillCashfreePayment(orderId).catch((error) => {
      console.error(
        "[cashfree] verify repair failed:",
        error instanceof Error ? error.message : error,
      );
    });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }
  if (!cashfreeConfigured()) {
    return NextResponse.json({ status: "UNAVAILABLE", ...base }, { status: 503 });
  }

  const order = await getCashfreeOrder(orderId);
  if (!order) return NextResponse.json({ status: "UNKNOWN", ...base });

  if (order.order_status === "PAID") {
    // Amount check: never unlock on a mismatch (defence against tampering).
    if (Math.abs(Number(order.order_amount) - payment.amount) > 0.01) {
      console.error("[cashfree] amount mismatch", { orderId, expected: payment.amount, got: order.order_amount });
      return NextResponse.json({ status: "MISMATCH", ...base }, { status: 409 });
    }
    await fulfillCashfreePayment(orderId, { raw: order });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }

  if (order.order_status === "EXPIRED" || order.order_status === "TERMINATED") {
    await db.update(payments).set({ status: "expired", updatedAt: new Date() }).where(eq(payments.orderId, orderId));
  }

  return NextResponse.json({ status: order.order_status, ...base });
}
