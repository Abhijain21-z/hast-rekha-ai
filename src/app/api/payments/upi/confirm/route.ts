import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { fulfillCashfreePayment } from "@/lib/payments";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { UPI_CONFIRM_AFTER_MS } from "@/lib/upi-server";
import { UPI_DIRECT_ENABLED } from "@/lib/flags";
import { isDirectUpiOrder, isUpiReportPlan } from "@/lib/upi";

export const dynamic = "force-dynamic";

/**
 * Complete a direct-UPI payment.
 *
 * Per the owner's instruction, the UPI app hand-off itself is treated as
 * success: once `UPI_CONFIRM_AFTER_MS` has passed since the intent was created,
 * this route marks the payment paid and unlocks the report. It is idempotent,
 * so the paywall timer, a page reload and the client recovery hook can all call
 * it without unlocking twice.
 *
 * The delay is enforced server-side, not trusted from the browser.
 */
export async function POST(req: Request) {
  const limit = rateLimit(`upi-confirm:${clientIp(req)}`, 30, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  // Direct UPI is switched off (gateway is live): never mark a report paid on a
  // timer alone. Without this gate an old intent could still unlock for free.
  if (!UPI_DIRECT_ENABLED) {
    return NextResponse.json({ error: "Direct UPI is closed" }, { status: 410 });
  }

  const body = (await req.json().catch(() => ({}))) as { paymentId?: unknown };
  const paymentId = typeof body.paymentId === "string" ? body.paymentId.trim() : "";
  if (!paymentId || !isDirectUpiOrder(paymentId)) {
    return NextResponse.json({ error: "Invalid payment" }, { status: 400 });
  }

  const [payment] = await db.select().from(payments).where(eq(payments.orderId, paymentId)).limit(1);
  if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  if (!isUpiReportPlan(payment.plan)) {
    return NextResponse.json({ error: "This payment cannot be completed here" }, { status: 403 });
  }

  if (payment.status !== "paid") {
    const elapsed = Date.now() - payment.createdAt.getTime();
    if (elapsed < UPI_CONFIRM_AFTER_MS) {
      return NextResponse.json(
        { status: "PENDING", retryAfterMs: UPI_CONFIRM_AFTER_MS - elapsed },
        { status: 425 },
      );
    }
  }

  try {
    const result = await fulfillCashfreePayment(paymentId, {
      method: "upi",
      raw: {
        ...(payment.raw && typeof payment.raw === "object" ? payment.raw : {}),
        provider: "upi_direct",
        assumedPaid: true,
        confirmedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      status: "PAID",
      plan: payment.plan,
      readingId: payment.readingId,
      amount: payment.amount,
      membershipUntil: result?.membershipUntil ?? null,
    });
  } catch (error) {
    console.error(
      "[upi] confirm failed:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Could not unlock the report. Please try again." },
      { status: 500 },
    );
  }
}
