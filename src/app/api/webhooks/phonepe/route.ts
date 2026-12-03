import { after } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getPhonePeOrderStatus, toPaise, verifyPhonePeWebhook } from "@/lib/phonepe";
import { fulfillCashfreePayment } from "@/lib/payments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface PhonePeWebhookPayload {
  event?: string;
  payload?: {
    merchantOrderId?: string;
    orderId?: string;
    state?: string;
    amount?: number;
    paymentDetails?: Array<{
      transactionId?: string;
      paymentMode?: string;
      state?: string;
    }>;
  };
}

/**
 * PhonePe webhook (`checkout.order.completed` / `checkout.order.failed`).
 *
 * PhonePe expects a 2xx within a few seconds, so the payload is acknowledged
 * immediately and handled in the background. The payload itself is never
 * trusted: the order is re-fetched from PhonePe's Order Status API and the
 * amount is checked in paise before anything unlocks. A forged webhook can only
 * trigger a read of a real order.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();

  const auth = verifyPhonePeWebhook({
    rawBody,
    authorization: req.headers.get("authorization"),
    checksumKeyId: req.headers.get("x-phonepe-checksum-key-id"),
    // PhonePe documents the `x-` prefix; older deployments omitted it.
    checksumSignature:
      req.headers.get("x-phonepe-checksum-signature") ??
      req.headers.get("phonepe-checksum-signature"),
    username: process.env.PHONEPE_WEBHOOK_USERNAME,
    password: process.env.PHONEPE_WEBHOOK_PASSWORD,
    hmacSecret: process.env.PHONEPE_WEBHOOK_SECRET,
  });

  if (!auth.ok) return new Response("Invalid signature", { status: 400 });
  if (auth.method === "none") {
    console.warn(
      "[phonepe] webhook received without a configured signature; relying on the status API",
    );
  }

  let payload: PhonePeWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PhonePeWebhookPayload;
  } catch {
    return new Response("OK");
  }

  after(async () => {
    try {
      const orderId = payload.payload?.merchantOrderId;
      if (!orderId) return;

      const [payment] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId))
        .limit(1);
      if (!payment) {
        console.error("[phonepe] webhook for unknown order", orderId);
        return;
      }
      if (payment.status === "paid") return;

      const order = await getPhonePeOrderStatus(orderId);
      if (!order) return;

      if (order.state === "COMPLETED") {
        const expected = toPaise(Number(payment.amount));
        if (order.amountPaise != null && Math.abs(order.amountPaise - expected) > 1) {
          console.error("[phonepe] webhook amount mismatch", {
            orderId,
            expectedPaise: expected,
            gotPaise: order.amountPaise,
          });
          return;
        }
        const completed = order.paymentDetails.find((detail) => detail.state === "COMPLETED");
        await fulfillCashfreePayment(orderId, {
          cfPaymentId: completed?.transactionId ?? order.orderId,
          method: completed?.paymentMode ?? null,
          raw: {
            provider: "phonepe",
            event: payload.event,
            state: order.state,
            orderId: order.orderId,
            paymentDetails: order.paymentDetails,
            raw: order.raw,
          },
        });
      } else if (order.state === "FAILED") {
        await db
          .update(payments)
          .set({ status: "failed", updatedAt: new Date() })
          .where(and(eq(payments.orderId, orderId), ne(payments.status, "paid")));
      }
    } catch (error) {
      console.error(
        "[phonepe] webhook handling failed:",
        error instanceof Error ? error.message : error,
      );
    }
  });

  return new Response("OK");
}
