/**
 * Server-only PayU (India) Hosted Checkout helpers — no SDK dependency.
 *
 * The browser receives the merchant key and a signed form, which PayU requires
 * in the checkout POST. The salt never leaves this module, so a visitor cannot
 * forge a hash or a "payment success" postback.
 *
 * Reference:
 * - Checkout: POST https://secure.payu.in/_payment (test: https://test.payu.in/_payment)
 * - Request hash:  sha512(key|txnid|amount|productinfo|firstname|email|udf1..udf5||||||SALT)
 * - Response hash: sha512(SALT|status||||||udf5..udf1|email|firstname|productinfo|amount|txnid|key)
 * - Verify API:    POST https://info.payu.in/merchant/postservice.php?form=2
 *                  hash = sha512(key|verify_payment|txnid|SALT)
 */
import { createHash, randomUUID, timingSafeEqual } from "crypto";

/** Every PayU transaction id starts with this, so a status check can route it. */
export const PAYU_ORDER_PREFIX = "hrp_";

/** PayU rejects txnids longer than 25 characters. */
const TXNID_MAX = 25;

/** Short plan codes keep the txnid inside PayU's 25-character limit. */
const PLAN_CODE: Record<string, string> = {
  pro: "pro",
  diwali: "dlw",
  bundle: "bun",
  ultra: "ultra",
  membership: "mem",
  book: "book",
};

export function isPayuOrder(orderId: string | null | undefined): boolean {
  return typeof orderId === "string" && orderId.startsWith(PAYU_ORDER_PREFIX);
}

export function payuConfigured(): boolean {
  return Boolean(process.env.PAYU_MERCHANT_KEY && process.env.PAYU_SALT);
}

export function payuMode(): "test" | "live" {
  return process.env.PAYU_MODE === "test" ? "test" : "live";
}

export function payuCheckoutAction(): string {
  return payuMode() === "test" ? "https://test.payu.in/_payment" : "https://secure.payu.in/_payment";
}

export function payuPostServiceUrl(): string {
  return payuMode() === "test"
    ? "https://test.payu.in/merchant/postservice.php?form=2"
    : "https://info.payu.in/merchant/postservice.php?form=2";
}

/** A fresh, unique, PayU-safe transaction id. */
export function newPayuOrderId(plan: string): string {
  const code = PLAN_CODE[plan] ?? "pay";
  const random = randomUUID().replace(/-/g, "").slice(0, 14);
  const id = `${PAYU_ORDER_PREFIX}${code}_${random}`;
  return id.slice(0, TXNID_MAX);
}

function sha512(value: string): string {
  return createHash("sha512").update(value, "utf8").digest("hex");
}

export interface PayuRequestHashInput {
  key: string;
  txnid: string;
  /** Two-decimal string, e.g. "101.00" — must match the form field exactly. */
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
}

/** Request hash for the hosted checkout POST. */
export function payuRequestHash(input: PayuRequestHashInput, salt: string): string {
  const udfs = [input.udf1, input.udf2, input.udf3, input.udf4, input.udf5].map((v) => v ?? "");
  return sha512(
    [
      input.key,
      input.txnid,
      input.amount,
      input.productinfo,
      input.firstname,
      input.email,
      ...udfs,
      "", // udf6
      "", // udf7
      "", // udf8
      "", // udf9
      "", // udf10
      salt,
    ].join("|"),
  );
}

export interface PayuResponseHashInput {
  status: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
  email: string;
  firstname: string;
  productinfo: string;
  amount: string;
  txnid: string;
  key: string;
  /** Present only when PayU added its own charges. */
  additionalCharges?: string;
  /** Present for split (marketplace) transactions. */
  splitInfo?: string;
}

/** Reverse hash posted back by PayU. */
export function payuResponseHash(input: PayuResponseHashInput, salt: string): string {
  const udfs = [input.udf5, input.udf4, input.udf3, input.udf2, input.udf1].map((v) => v ?? "");
  const parts: string[] = [];
  if (input.additionalCharges) parts.push(input.additionalCharges);
  parts.push(salt, input.status);
  if (input.splitInfo) parts.push(input.splitInfo);
  parts.push(
    "", // gap between status/splitInfo and udf5
    "", // gap
    "", // gap
    "", // gap
    "", // gap
    ...udfs,
    input.email,
    input.firstname,
    input.productinfo,
    input.amount,
    input.txnid,
    input.key,
  );
  return sha512(parts.join("|"));
}

/** Hash for the server-to-server Verify Payment command. */
export function payuVerifyHash(key: string, txnid: string, salt: string): string {
  return sha512(`${key}|verify_payment|${txnid}|${salt}`);
}

/** Constant-time hex comparison. */
export function safeHashEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const left = Buffer.from(a.trim().toLowerCase(), "utf8");
  const right = Buffer.from(b.trim().toLowerCase(), "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

export interface PayuTransaction {
  /** success | failure | pending | Not Found (lower-cased). */
  status: string;
  amount: number | null;
  mihpayid: string | null;
  mode: string | null;
  unmappedstatus: string | null;
  raw: unknown;
}

interface VerifyPaymentResponse {
  status?: number | string;
  msg?: string;
  transaction_details?: Record<
    string,
    {
      status?: string;
      amt?: string | number;
      transaction_amount?: string | number;
      mihpayid?: string;
      mode?: string;
      unmappedstatus?: string;
    }
  >;
}

/**
 * Authoritative transaction lookup. Never unlock from a redirect alone — the
 * callback also checks its reverse hash, and this API is used by the return
 * page and the webhook to repair a missed callback.
 */
export async function getPayuTransaction(txnid: string): Promise<PayuTransaction | null> {
  const key = process.env.PAYU_MERCHANT_KEY;
  const salt = process.env.PAYU_SALT;
  if (!key || !salt || !txnid) return null;

  const body = new URLSearchParams({
    key,
    command: "verify_payment",
    var1: txnid,
    hash: payuVerifyHash(key, txnid, salt),
  });

  const res = await fetch(payuPostServiceUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) return null;

  const text = await res.text();
  let data: VerifyPaymentResponse;
  try {
    data = JSON.parse(text) as VerifyPaymentResponse;
  } catch {
    return null;
  }

  const details = data.transaction_details?.[txnid];
  if (!details) return null;

  const amount = Number(details.amt ?? details.transaction_amount);
  return {
    status: String(details.status ?? "").trim().toLowerCase(),
    amount: Number.isFinite(amount) ? amount : null,
    mihpayid: details.mihpayid ? String(details.mihpayid) : null,
    mode: details.mode ? String(details.mode) : null,
    unmappedstatus: details.unmappedstatus ? String(details.unmappedstatus) : null,
    raw: data,
  };
}

export interface PayuFormInput {
  txnid: string;
  /** Rupee amount; formatted to two decimals for PayU. */
  amount: number;
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
  surl: string;
  furl: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
  partnerWebhook?: string;
}

/**
 * Build the signed form PayU expects. Returns only fields that are safe to put
 * in the browser; the salt and the unhashed string stay on the server.
 */
export function buildPayuForm(input: PayuFormInput): Record<string, string> {
  const key = process.env.PAYU_MERCHANT_KEY;
  const salt = process.env.PAYU_SALT;
  if (!key || !salt) throw new Error("PayU is not configured");

  const amount = input.amount.toFixed(2);
  const productinfo = input.productinfo.slice(0, 100);
  const firstname = input.firstname.slice(0, 20);
  const email = input.email.slice(0, 50);
  const udf1 = (input.udf1 ?? "").slice(0, 255);
  const udf2 = (input.udf2 ?? "").slice(0, 255);
  const udf3 = (input.udf3 ?? "").slice(0, 255);
  const udf4 = (input.udf4 ?? "").slice(0, 255);
  const udf5 = (input.udf5 ?? "").slice(0, 255);

  const hash = payuRequestHash(
    {
      key,
      txnid: input.txnid,
      amount,
      productinfo,
      firstname,
      email,
      udf1,
      udf2,
      udf3,
      udf4,
      udf5,
    },
    salt,
  );

  return {
    key,
    txnid: input.txnid,
    amount,
    productinfo,
    firstname,
    email,
    phone: input.phone,
    surl: input.surl,
    furl: input.furl,
    udf1,
    udf2,
    udf3,
    udf4,
    udf5,
    api_version: "7",
    hash,
    ...(input.partnerWebhook
      ? {
          partner_webhook_success: input.partnerWebhook,
          partner_webhook_failure: input.partnerWebhook,
        }
      : {}),
  };
}

/** PayU's checkout only accepts a name, not arbitrary profile text. */
export function payuFirstName(fullName: string | null | undefined): string {
  const first = (fullName ?? "").trim().split(/\s+/)[0] ?? "";
  const cleaned = first.replace(/[^\p{L}\p{M}.'-]/gu, "").slice(0, 20);
  return cleaned || "Customer";
}
