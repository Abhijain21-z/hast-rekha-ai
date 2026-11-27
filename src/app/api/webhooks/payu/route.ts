import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getPayuTransaction } from "@/lib/payu";
import { fulfillCashfreePayment } from "@/lib/payments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * PayU webhook (configured in the PayU dashboard, and also sent per-request via
 * partner_webhook_success / partner_webhook_failure).
 *
 * PayU does not sign webhooks, so the payload is never trusted directly: the
 * transaction is re-fetched from PayU's Verify Payment API and the amount is
 * checked against the order row before anything unlocks. A forged webhook can
 * only trigger a read of a real transaction.
 */
function extractTxnId(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("{")) {
    try {
      const data = JSON.parse(trimmed) as Record<string, unknown>;
      const candidate = data.txnid ?? data.txnId ?? data.txn_id;
      return typeof candidate === "string" ? candidate : "";
    } catch {
      return "";
    }
  }

  return new URLSearchParams(trimmed).get("txnid") ?? "";
}

export async function POST(req: Request) {
  try {
    const text = await req.text();
    const txnid = extractTxnId(text);
    if (!txnid) return new Response("OK");

    const [payment] = await db.select().from(payments).where(eq(payments.orderId, txnid)).limit(1);
    if (!payment || payment.status === "paid") return new Response("OK");

    const transaction = await getPayuTransaction(txnid);
    if (!transaction) return new Response("OK");

    if (transaction.status === "success") {
      if (transaction.amount != null && Math.abs(transaction.amount - Number(payment.amount)) > 0.01) {
        console.error("[payu] webhook amount mismatch", {
          orderId: txnid,
          expected: payment.amount,
          got: transaction.amount,
        });
        return new Response("OK");
      }
      await fulfillCashfreePayment(txnid, {
        cfPaymentId: transaction.mihpayid,
        method: transaction.mode,
        raw: {
          provider: "payu",
          source: "webhook",
          status: transaction.status,
          unmappedstatus: transaction.unmappedstatus,
          raw: transaction.raw,
        },
      });
    } else if (transaction.status === "failure" || transaction.status === "failed") {
      await db
        .update(payments)
        .set({ status: "failed", updatedAt: new Date() })
        .where(eq(payments.orderId, txnid));
    }
  } catch (error) {
    console.error("[payu] webhook failed:", error instanceof Error ? error.message : error);
  }

  // PayU retries non-2xx responses; a failed lookup is acknowledged so a real
  // payment is not retried forever — the return page repairs it anyway.
  return new Response("OK");
}
