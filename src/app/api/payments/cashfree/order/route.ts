import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { cashfreeConfigured, createCashfreeOrder } from "@/lib/cashfree";
import { PLAN_PRICES, isPaidPlan, type PaidPlan } from "@/lib/plans";
import { couponPrice, findCoupon } from "@/lib/coupons";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { UPI_DIRECT_ENABLED } from "@/lib/flags";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PLAN_NOTE: Record<PaidPlan, string> = {
  pro: "Hast Rekha AI — Pro report",
  diwali: "Hast Rekha AI — legacy Diwali plan (not sold)",
  bundle: "Hast Rekha AI — Pro report + Pro PDF + 47 Upay e-book",
  ultra: "Hast Rekha AI — Ultra Pro (report + book)",
  membership: "Hast Rekha AI — 30-day membership",
  book: "Hast Rekha AI — legacy Dhandayak book plan (not sold)",
};

/**
 * Create a Cashfree order and hand back its payment session id. The price
 * always comes from the server-side plan table — never the client. A coupon
 * code is re-resolved here too, so a tampered request cannot invent a price.
 *
 * Report plans unlock one reading. The membership is a standalone 30-day pass:
 * it needs a signed-in account but no reading. The standalone book plan is
 * retired and can no longer be ordered.
 */
export async function POST(req: Request) {
  // Direct UPI is the active checkout. Keep the Cashfree code for a later
  // gateway switch, but never create a new order while the gateway is dormant.
  if (UPI_DIRECT_ENABLED) {
    return NextResponse.json(
      { error: "Cashfree checkout is paused. Please pay by UPI from the report." },
      { status: 410 },
    );
  }

  if (!cashfreeConfigured()) {
    return NextResponse.json({ error: "Payments are not configured yet" }, { status: 503 });
  }

  const limit = rateLimit(`cashfree-order:${clientIp(req)}`, 12, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    readingId?: unknown;
    plan?: unknown;
    phone?: unknown;
    whatsappOptIn?: unknown;
    coupon?: unknown;
  };
  const plan = isPaidPlan(body.plan) ? body.plan : null;
  const readingId =
    typeof body.readingId === "string" && body.readingId.length > 0 ? body.readingId : null;
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
  const whatsappOptIn = body.whatsappOptIn === true;
  const couponCode = typeof body.coupon === "string" ? body.coupon.trim() : "";
  const coupon = findCoupon(couponCode);

  if (!plan) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // A code that no longer resolves (expired campaign or typo) must not quietly
  // create a full-price order. Reject so the visitor knows the discount is gone.
  if (couponCode && !coupon) {
    return NextResponse.json(
      { error: "This coupon has expired or is not valid." },
      { status: 400 },
    );
  }

  // The Diwali campaign is over. Old orders still verify and fulfil, but no new
  // Diwali plan can be created.
  if (plan === "diwali") {
    return NextResponse.json({ error: "This plan is no longer available" }, { status: 410 });
  }

  // The book is no longer sold separately. It ships free with the Pro report;
  // old book orders still verify and deliver through their original link.
  if (plan === "book") {
    return NextResponse.json(
      { error: "This book is not sold separately. It is included free with the Pro report." },
      { status: 410 },
    );
  }

  const isMembership = plan === "membership";

  // Cashfree requires the payer's phone on every order.
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
  }

  // A membership belongs to an account, so there must be a signed-in buyer.
  if (isMembership && !(await getCurrentUser())) {
    return NextResponse.json({ error: "Please sign in to buy membership" }, { status: 401 });
  }

  // Reports need a reading; membership does not.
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

  const listPrice = PLAN_PRICES[plan];
  const amount = couponPrice(listPrice, coupon);
  const orderId = `hr_${plan}_${randomUUID().replace(/-/g, "").slice(0, 20)}`;

  const requestOrigin = new URL(req.url).origin;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.hastrekhaai.online").replace(/\/$/, "");
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin);
  // Cashfree requires an HTTPS return URL, so local development sends the
  // browser to the public site; production stays on the request origin.
  const returnUrl = `${isLocal ? siteUrl : requestOrigin}/payment/return`;
  const notifyUrl = `${isLocal ? siteUrl : requestOrigin}/api/webhooks/cashfree`;

  // The book is standalone: no reading, no logged-in user needed. Use a stable
  // customer id derived from the phone so Cashfree can reference the payer.
  const user = await getCurrentUser().catch(() => null);
  const customerId = reading?.id ?? user!.id;
  const customerName = reading?.fullName ?? user!.name;
  const customerEmail = user?.email ?? null;

  try {
    const order = await createCashfreeOrder({
      orderId,
      amount,
      customerId,
      customerPhone: phone,
      customerName,
      customerEmail,
      returnUrl,
      notifyUrl,
      note: PLAN_NOTE[plan],
    });

    await db.insert(payments).values({
      readingId: reading?.id ?? null,
      userId: user?.id ?? reading?.userId ?? null,
      orderId,
      plan,
      amount,
      status: "created",
      cfOrderId: order.cf_order_id ?? null,
      customerPhone: phone,
      whatsappOptIn,
      whatsappOptInAt: whatsappOptIn ? new Date() : null,
    });

    return NextResponse.json({
      orderId,
      paymentSessionId: order.payment_session_id,
      amount,
      listPrice,
      coupon: coupon?.code ?? null,
      plan,
    });
  } catch (error) {
    console.error("[cashfree] order create failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
}
