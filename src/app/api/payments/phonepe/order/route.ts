import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_PRICES, isPaidPlan, type PaidPlan } from "@/lib/plans";
import { couponPrice, findCoupon } from "@/lib/coupons";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { resolveReportPattern } from "@/lib/report-pattern";
import { createPhonePeOrder, newPhonePeOrderId, phonepeConfigured, phonepeMode } from "@/lib/phonepe";
import { PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PLAN_NOTE: Record<PaidPlan, string> = {
  pro: "Hast Rekha AI Pro report",
  diwali: "Hast Rekha AI legacy plan",
  bundle: "Hast Rekha AI Pro + 47 Upay",
  ultra: "Hast Rekha AI Ultra Pro",
  membership: "Hast Rekha AI 30-day membership",
};

/**
 * Create a PhonePe hosted-checkout order.
 *
 * The browser receives only PhonePe's `redirectUrl`; the Client ID and Secret
 * stay on the server. Prices and coupons are re-resolved here, so a tampered
 * request cannot invent a discount. The report unlocks only after the server
 * re-fetches this order from PhonePe and sees COMPLETED with a matching amount.
 *
 * Report plans unlock one reading. Membership needs a signed-in account.
 */
export async function POST(req: Request) {
  if (!phonepeConfigured()) {
    return NextResponse.json({ error: "PhonePe is not configured yet" }, { status: 503 });
  }

  const limit = rateLimit(`phonepe-order:${clientIp(req)}`, 12, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    readingId?: unknown;
    plan?: unknown;
    phone?: unknown;
    whatsappOptIn?: unknown;
    coupon?: unknown;
    pattern?: unknown;
  };
  const plan = isPaidPlan(body.plan) ? body.plan : null;
  const pattern = resolveReportPattern(typeof body.pattern === "string" ? body.pattern : null);
  const readingId =
    typeof body.readingId === "string" && body.readingId.length > 0 ? body.readingId : null;
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
  const whatsappOptIn = body.whatsappOptIn === true;
  const couponCode = typeof body.coupon === "string" ? body.coupon.trim() : "";
  const coupon = findCoupon(couponCode);

  if (!plan) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (couponCode && !coupon) {
    return NextResponse.json(
      { error: "This coupon has expired or is not valid." },
      { status: 400 },
    );
  }
  if (plan === "diwali") {
    return NextResponse.json({ error: "This plan is no longer available" }, { status: 410 });
  }

  const isMembership = plan === "membership";

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
  }

  if (isMembership && !(await getCurrentUser())) {
    return NextResponse.json({ error: "Please sign in to buy membership" }, { status: 401 });
  }

  let reading: typeof readings.$inferSelect | null = null;
  if (!isMembership) {
    if (!readingId || !UUID_RE.test(readingId)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const [row] = await db.select().from(readings).where(eq(readings.id, readingId)).limit(1);
    if (!row) return NextResponse.json({ error: "Reading not found" }, { status: 404 });
    reading = row;

    if (plan === "pro" && row.premium) {
      return NextResponse.json({ error: "This report is already unlocked" }, { status: 409 });
    }
    if ((plan === "bundle" || plan === "ultra") && row.ultra) {
      return NextResponse.json({ error: "The book is already unlocked" }, { status: 409 });
    }
  }

  const user = await getCurrentUser().catch(() => null);
  // During the new-year sale the Pro price is already the sale price
  // (flags.PDF_PRICE_SALE till 7 Jan 2027 IST): discount coupons must not
  // push the charge below it. CODE99 stays exempt for owner testing.
  const amount =
    plan === "pro" && isProSaleActive() && coupon && coupon.code !== "CODE99"
      ? PDF_PRICE_SALE
      : couponPrice(PLAN_PRICES[plan], coupon);
  const orderId = newPhonePeOrderId(plan);

  const requestOrigin = new URL(req.url).origin;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.hastrekhaai.online").replace(/\/$/, "");
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin);
  const origin = isLocal ? siteUrl : requestOrigin;

  // PhonePe sends the browser back here after success or failure. The order id
  // rides in the URL so the return page can poll the authoritative status.
  const returnUrl = `${origin}/payment/return?order_id=${encodeURIComponent(orderId)}`;

  try {
    const order = await createPhonePeOrder({
      merchantOrderId: orderId,
      amount,
      redirectUrl: returnUrl,
      phone,
      upiFirst: true,
      metaInfo: {
        udf1: reading?.id ?? "",
        udf2: plan,
        udf3: user?.id ?? reading?.userId ?? "",
        udf4: coupon?.code ?? "",
        udf5: "hastrekha",
      },
    });

    await db.insert(payments).values({
      readingId: reading?.id ?? null,
      userId: user?.id ?? reading?.userId ?? null,
      orderId,
      plan,
      amount,
      status: "created",
      customerPhone: phone,
      whatsappOptIn,
      whatsappOptInAt: whatsappOptIn ? new Date() : null,
      paymentMethod: "phonepe",
      raw: {
        provider: "phonepe",
        mode: phonepeMode(),
        pattern,
        coupon: coupon?.code ?? null,
        returnUrl,
        phonepeOrderId: order.orderId,
        phonepeState: order.state,
        productinfo: PLAN_NOTE[plan],
      },
    });

    return NextResponse.json({
      ok: true,
      provider: "phonepe",
      orderId,
      redirectUrl: order.redirectUrl,
      amount,
      listPrice: PLAN_PRICES[plan],
      coupon: coupon?.code ?? null,
      plan,
    });
  } catch (error) {
    console.error("[phonepe] order create failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
}
