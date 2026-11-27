import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { fulfillCashfreePayment } from "@/lib/payments";
import { payuConfigured, payuResponseHash, safeHashEqual } from "@/lib/payu";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * PayU posts the browser back here (surl and furl are the same short URL).
 *
 * Security:
 * - the reverse SHA-512 hash is rebuilt with our salt and compared in constant
 *   time, so a forged postback cannot unlock anything;
 * - the merchant key and the amount must match the order row;
 * - fulfilment is idempotent, so PayU retries and double posts are harmless.
 *
 * PayU's own docs warn that `status=pending` must not be treated as paid, so
 * only `success` unlocks. Everything else is recorded as failed.
 */
function backToReturnPage(req: Request, orderId: string | null) {
  const origin = new URL(req.url).origin;
  const query = orderId ? `?order_id=${encodeURIComponent(orderId)}` : "";
  return NextResponse.redirect(`${origin}/payment/return${query}`, 303);
}

export async function GET(req: Request) {
  // PayU normally POSTs; a manual open should still land on a useful page.
  const txnid = new URL(req.url).searchParams.get("txnid");
  return backToReturnPage(req, txnid);
}

export async function POST(req: Request) {
  let txnid: string | null = null;

  try {
    const form = await req.formData();
    const value = (key: string) => {
      const raw = form.get(key);
      return typeof raw === "string" ? raw : "";
    };

    txnid = value("txnid") || null;
    if (!txnid) return backToReturnPage(req, null);

    const [payment] = await db.select().from(payments).where(eq(payments.orderId, txnid)).limit(1);
    if (!payment) {
      console.error("[payu] callback for unknown order", txnid);
      return backToReturnPage(req, txnid);
    }

    // Already fulfilled (webhook or a retry arrived first) — just show success.
    if (payment.status === "paid") return backToReturnPage(req, txnid);

    if (!payuConfigured()) {
      console.error("[payu] callback received but PayU is not configured");
      return backToReturnPage(req, txnid);
    }

    const status = value("status");
    const amount = value("amount");
    const key = value("key");
    const expectedHash = payuResponseHash(
      {
        status,
        udf1: value("udf1"),
        udf2: value("udf2"),
        udf3: value("udf3"),
        udf4: value("udf4"),
        udf5: value("udf5"),
        email: value("email"),
        firstname: value("firstname"),
        productinfo: value("productinfo"),
        amount,
        txnid,
        key,
        additionalCharges: value("additionalCharges") || value("additional_charges") || undefined,
        splitInfo: value("splitInfo") || undefined,
      },
      process.env.PAYU_SALT as string,
    );

    const hashOk = safeHashEqual(expectedHash, value("hash"));
    const keyOk = key === process.env.PAYU_MERCHANT_KEY;
    const amountOk = Math.abs(Number(amount) - Number(payment.amount)) <= 0.01;

    if (!hashOk || !keyOk || !amountOk) {
      console.error("[payu] callback rejected", {
        orderId: txnid,
        hashOk,
        keyOk,
        amountOk,
        expected: payment.amount,
        got: amount,
      });
      return backToReturnPage(req, txnid);
    }

    if (status === "success") {
      await fulfillCashfreePayment(txnid, {
        cfPaymentId: value("mihpayid") || null,
        method: value("mode") || null,
        raw: {
          provider: "payu",
          status,
          mihpayid: value("mihpayid"),
          mode: value("mode"),
          unmappedstatus: value("unmappedstatus"),
          bankRefNum: value("bank_ref_num"),
          error: value("error"),
          errorMessage: value("error_Message"),
        },
      });
    } else {
      await db
        .update(payments)
        .set({ status: "failed", updatedAt: new Date() })
        .where(and(eq(payments.orderId, txnid), ne(payments.status, "paid")));
    }
  } catch (error) {
    console.error("[payu] callback failed:", error instanceof Error ? error.message : error);
  }

  return backToReturnPage(req, txnid);
}
