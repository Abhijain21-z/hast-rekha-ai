import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings, users } from "@/db/schema";
import { cashfreeConfigured, getCashfreeOrder } from "@/lib/cashfree";
import { fulfillCashfreePayment } from "@/lib/payments";
import type { PaidPlan } from "@/lib/plans";
import {
  createSession,
  getCurrentUser,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { findOrCreatePhoneUser } from "@/lib/phone-account";

export const dynamic = "force-dynamic";

type PaymentRow = typeof payments.$inferSelect;

/**
 * A verified payment signs the payer back in by phone (or by the account that
 * already owns the payment). This is what keeps a paid report reachable even
 * for readings that were created before phone-first accounts existed: the
 * return page, the report link and the dashboard all share the same session.
 */
async function sessionForPayment(payment: PaymentRow) {
  const current = await getCurrentUser().catch(() => null);
  if (current) return null;

  let userId = payment.userId;
  let name = "";
  if (payment.readingId) {
    const [reading] = await db
      .select({ fullName: readings.fullName, userId: readings.userId })
      .from(readings)
      .where(eq(readings.id, payment.readingId))
      .limit(1);
    name = reading?.fullName ?? "";
    if (!userId) userId = reading?.userId ?? null;
  }

  if (!userId && payment.customerPhone) {
    const user = await findOrCreatePhoneUser({ phone: payment.customerPhone, name });
    userId = user.id;
  }
  if (!userId) return null;

  // Make sure the paid reading belongs to the account, not to a guest row.
  if (payment.readingId) {
    await db
      .update(readings)
      .set({ userId, updatedAt: new Date() })
      .where(and(eq(readings.id, payment.readingId), isNull(readings.userId)));
  }

  const [account] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
  if (!account) return null;
  return createSession(userId);
}

function paidResponse(body: Record<string, unknown>, session: Awaited<ReturnType<typeof sessionForPayment>>) {
  const res = NextResponse.json({ status: "PAID", ...body });
  if (session) {
    res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
  }
  return res;
}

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
