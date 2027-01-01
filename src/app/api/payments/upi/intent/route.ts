import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { PLAN_PRICES } from "@/lib/plans";
import { couponPrice, findCoupon } from "@/lib/coupons";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { resolveReportPattern } from "@/lib/report-pattern";
import { directUpiIntent, UPI_CONFIRM_AFTER_MS } from "@/lib/upi-server";
import { UPI_ORDER_PREFIX, isUpiReportPlan } from "@/lib/upi";
import { PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PLAN_NOTE: Record<string, string> = {
  pro: "Hast Rekha AI Pro report",
  bundle: "Hast Rekha AI Pro + 47 Upay",
  ultra: "Hast Rekha AI Ultra Pro",
};

/**
 * Start a direct-UPI payment for one report.
 *
 * The client never sends a price: the plan and coupon are re-resolved here, so
 * a tampered request cannot open a ₹2 intent for the ₹101 report. The payee VPA
 * is added server-side and only the finished intent leaves this route.
 */
export async function POST(req: Request) {
  const limit = rateLimit(`upi-intent:${clientIp(req)}`, 12, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    readingId?: unknown;
    plan?: unknown;
    coupon?: unknown;
    pattern?: unknown;
  };

  const plan = isUpiReportPlan(body.plan) ? body.plan : null;
  const pattern = resolveReportPattern(typeof body.pattern === "string" ? body.pattern : null);
  const readingId =
    typeof body.readingId === "string" && UUID_RE.test(body.readingId) ? body.readingId : null;
  const couponCode = typeof body.coupon === "string" ? body.coupon.trim() : "";
  const coupon = findCoupon(couponCode);

  if (!plan || !readingId) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (couponCode && !coupon) {
    return NextResponse.json(
      { error: "This coupon has expired or is not valid." },
      { status: 400 },
    );
  }

  const [reading] = await db.select().from(readings).where(eq(readings.id, readingId)).limit(1);
  if (!reading) return NextResponse.json({ error: "Reading not found" }, { status: 404 });

  if (plan === "pro" && reading.premium) {
    return NextResponse.json({ error: "This report is already unlocked" }, { status: 409 });
  }
  if ((plan === "bundle" || plan === "ultra") && reading.ultra) {
    return NextResponse.json({ error: "The book is already unlocked" }, { status: 409 });
  }

  // During the new-year sale the Pro price is already the sale price
  // (flags.PDF_PRICE_SALE till 7 Jan 2027 IST): discount coupons must not
  // push the charge below it. CODE99 stays exempt for owner testing.
  const amount =
    plan === "pro" && isProSaleActive() && coupon && coupon.code !== "CODE99"
      ? PDF_PRICE_SALE
      : couponPrice(PLAN_PRICES[plan], coupon);
  const orderId = `${UPI_ORDER_PREFIX}${plan}_${randomUUID().replace(/-/g, "").slice(0, 20)}`;
  const phone = (reading.whatsappPhone ?? "").replace(/\D/g, "").slice(-10);
  const intent = directUpiIntent({
    amount,
    note: PLAN_NOTE[plan] ?? "Hast Rekha AI Pro report",
    reference: orderId,
  });

  await db.insert(payments).values({
    readingId: reading.id,
    userId: reading.userId ?? null,
    orderId,
    plan,
    amount,
    status: "created",
    customerPhone: /^[6-9]\d{9}$/.test(phone) ? phone : null,
    whatsappOptIn: reading.marketingOptIn,
    whatsappOptInAt: reading.marketingOptIn ? new Date() : null,
    paymentMethod: "upi",
    raw: {
      provider: "upi_direct",
      pattern,
      coupon: coupon?.code ?? null,
      intentCreatedAt: new Date().toISOString(),
    },
  });

  return NextResponse.json({
    ok: true,
    paymentId: orderId,
    amount,
    listPrice: PLAN_PRICES[plan],
    coupon: coupon?.code ?? null,
    plan,
    confirmAfterMs: UPI_CONFIRM_AFTER_MS,
    intent,
  });
}
