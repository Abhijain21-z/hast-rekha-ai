import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getPhonePeOrderStatus, toPaise } from "@/lib/phonepe";
import { fulfillCashfreePayment } from "@/lib/payments";
import { paidResponse, sessionForPayment } from "@/lib/payment-session";
import type { PaidPlan } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Return-page status check for a PhonePe order.
 *
 * The webhook usually fulfils first, but a browser can reach the return page
 * before it (or the webhook can be missed). This route re-checks PhonePe's
 * Order Status API and repairs the entitlement.
 *
 * The API result is authoritative: COMPLETED unlocks only when the amount in
 * paise matches the order row, and PENDING/FAILED never unlock.
 */
export async function GET(req: Request) {
  const orderId = new URL(req.url).searchParams.get("order_id")?.trim() ?? "";
  if (!orderId) return NextResponse.json({ error: "Missing order_id" }, { status: 400 });

  const [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId)).limit(1);
  if (!payment) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const base = { plan: payment.plan as PaidPlan, readingId: payment.readingId };

  if (payment.status === "paid") {
    await fulfillCashfreePayment(orderId).catch((error) => {
      console.error("[phonepe] status repair failed:", error instanceof Error ? error.message : error);
    });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }

  const order = await getPhonePeOrderStatus(orderId);
  if (!order) return NextResponse.json({ status: "UNKNOWN", ...base });

  if (order.state === "COMPLETED") {
    const expected = toPaise(Number(payment.amount));
    if (order.amountPaise != null && Math.abs(order.amountPaise - expected) > 1) {
      console.error("[phonepe] amount mismatch", {
        orderId,
        expectedPaise: expected,
        gotPaise: order.amountPaise,
      });
      return NextResponse.json({ status: "MISMATCH", ...base }, { status: 409 });
    }

    const completed = order.paymentDetails.find((detail) => detail.state === "COMPLETED");
    await fulfillCashfreePayment(orderId, {
      cfPaymentId: completed?.transactionId ?? order.orderId,
      method: completed?.paymentMode ?? null,
      raw: {
        provider: "phonepe",
        state: order.state,
        orderId: order.orderId,
        paymentDetails: order.paymentDetails,
        raw: order.raw,
      },
    });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }

  if (order.state === "FAILED") {
    await db
      .update(payments)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(payments.orderId, orderId));
    return NextResponse.json({ status: "failed", ...base });
  }

  return NextResponse.json({ status: order.state, ...base });
}
