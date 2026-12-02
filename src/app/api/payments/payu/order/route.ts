import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_PRICES, isPaidPlan, type PaidPlan } from "@/lib/plans";
import { couponPrice, findCoupon } from "@/lib/coupons";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  buildPayuForm,
  newPayuOrderId,
  payuCheckoutAction,
  payuConfigured,
  payuFirstName,
  payuMode,
} from "@/lib/payu";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PLAN_NOTE: Record<PaidPlan, string> = {
  pro: "Hast Rekha AI Pro report",
  diwali: "Hast Rekha AI legacy plan",
  bundle: "Hast Rekha AI Pro + 47 Upay",
  ultra: "Hast Rekha AI Ultra Pro",
  membership: "Hast Rekha AI 30-day membership",
  book: "Hast Rekha AI legacy Dhandayak book plan (not sold)",
};

/** PayU requires a customer email; anonymous book buyers get the support inbox. */
const FALLBACK_EMAIL = "abhijain.technical@gmail.com";

function cleanEmail(value: string | null | undefined): string {
  const email = (value ?? "").trim();
  if (!email || email.length > 50 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return FALLBACK_EMAIL;
  return email;
}

/**
 * Create a PayU hosted-checkout order.
 *
 * The browser gets the signed form fields and the PayU URL; the salt and the
 * unhashed checksum stay on the server. Prices and coupons are re-resolved
 * here, so a tampered request cannot invent a discount.
 *
 * Report plans unlock one reading. Membership needs a signed-in account. The
 * standalone book plan is retired and can no longer be ordered.
 */
export async function POST(req: Request) {
  if (!payuConfigured()) {
    return NextResponse.json({ error: "PayU is not configured yet" }, { status: 503 });
  }

  const limit = rateLimit(`payu-order:${clientIp(req)}`, 12, 60_000);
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
  if (couponCode && !coupon) {
    return NextResponse.json(
      { error: "This coupon has expired or is not valid." },
      { status: 400 },
    );
  }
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
  const amount = couponPrice(PLAN_PRICES[plan], coupon);
  const orderId = newPayuOrderId(plan);

  const requestOrigin = new URL(req.url).origin;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.hastrekhaai.online").replace(/\/$/, "");
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin);
  const origin = isLocal ? siteUrl : requestOrigin;

  // PayU caps surl/furl at 50 characters — keep this route short.
  const callbackUrl = `${origin}/api/payu/cb`;
  const webhookUrl = `${origin}/api/webhooks/payu`;

  const customerName = reading?.fullName ?? user?.name ?? "Customer";

  try {
    const fields = buildPayuForm({
      txnid: orderId,
      amount,
      productinfo: PLAN_NOTE[plan],
      firstname: payuFirstName(customerName),
      email: cleanEmail(user?.email),
      phone,
      surl: callbackUrl,
      furl: callbackUrl,
      udf1: reading?.id ?? "",
      udf2: plan,
      udf3: user?.id ?? reading?.userId ?? "",
      udf4: coupon?.code ?? "",
      udf5: "hastrekha",
      partnerWebhook: webhookUrl,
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
      paymentMethod: "payu",
      raw: {
        provider: "payu",
        mode: payuMode(),
        coupon: coupon?.code ?? null,
        callbackUrl,
      },
    });

    return NextResponse.json({
      ok: true,
      provider: "payu",
      orderId,
      action: payuCheckoutAction(),
      fields,
      amount,
      listPrice: PLAN_PRICES[plan],
      coupon: coupon?.code ?? null,
      plan,
    });
  } catch (error) {
    console.error("[payu] order create failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
}
