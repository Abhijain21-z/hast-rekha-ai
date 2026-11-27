import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getPayuTransaction } from "@/lib/payu";
import { fulfillCashfreePayment } from "@/lib/payments";
import { paidResponse, sessionForPayment } from "@/lib/payment-session";
import type { PaidPlan } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Return-page status check for a PayU order.
 *
 * PayU's callback already fulfils a success, but a browser can reach the return
 * page before the callback is processed (or the callback can be missed). This
 * route re-checks PayU's Verify Payment API and repairs the entitlement.
 *
 * The API result is authoritative: a `success` status unlocks only when the
 * amount matches the order row, and `failure`/`pending` never unlocks.
 */
export async function GET(req: Request) {
  const orderId = new URL(req.url).searchParams.get("order_id")?.trim() ?? "";
  if (!orderId) return NextResponse.json({ error: "Missing order_id" }, { status: 400 });

  const [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId)).limit(1);
  if (!payment) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const base = { plan: payment.plan as PaidPlan, readingId: payment.readingId };

  if (payment.status === "paid") {
    await fulfillCashfreePayment(orderId).catch((error) => {
      console.error("[payu] status repair failed:", error instanceof Error ? error.message : error);
    });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }

  const transaction = await getPayuTransaction(orderId);
  if (!transaction) return NextResponse.json({ status: "UNKNOWN", ...base });

  if (transaction.status === "success") {
    if (transaction.amount != null && Math.abs(transaction.amount - Number(payment.amount)) > 0.01) {
      console.error("[payu] amount mismatch", {
        orderId,
        expected: payment.amount,
        got: transaction.amount,
      });
      return NextResponse.json({ status: "MISMATCH", ...base }, { status: 409 });
    }

    await fulfillCashfreePayment(orderId, {
      cfPaymentId: transaction.mihpayid,
      method: transaction.mode,
      raw: {
        provider: "payu",
        status: transaction.status,
        unmappedstatus: transaction.unmappedstatus,
        raw: transaction.raw,
      },
    });
    const session = await sessionForPayment(payment).catch(() => null);
    return paidResponse(base, session);
  }

  if (transaction.status === "failure" || transaction.status === "failed") {
    await db
      .update(payments)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(payments.orderId, orderId));
    return NextResponse.json({ status: "failed", ...base });
  }

  return NextResponse.json({ status: transaction.status.toUpperCase(), ...base });
}
