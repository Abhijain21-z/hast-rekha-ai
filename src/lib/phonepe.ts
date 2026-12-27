/**
 * Server-only PhonePe Payment Gateway (PG) V2 helpers — no SDK dependency.
 *
 * The browser never sees the Client ID or Secret. It receives a short-lived
 * PhonePe-hosted `redirectUrl` from our own order route, pays on PhonePe, and
 * comes back to /payment/return. The report unlocks only after the server
 * re-fetches the order from PhonePe and sees COMPLETED with a matching amount.
 *
 * Reference (PhonePe PG V2 — Standard Checkout):
 * - Auth:   POST {base}/v1/oauth/token            (client_credentials)
 * - Pay:    POST {base}/checkout/v2/pay           (O-Bearer token)
 * - Status: GET  {base}/checkout/v2/order/{id}/status
 *
 * Production base: https://api.phonepe.com/apis/pg
 * Sandbox base:    https://api-preprod.phonepe.com/apis/pg-sandbox
 *
 * The auth host differs from the API host in production; it is handled below.
 * Amounts are always sent to PhonePe in paise (₹101 → 10100).
 */
import { createHash, createHmac, randomUUID, timingSafeEqual } from "crypto";

/** Every PhonePe merchant order id starts with this, so a status check can route it. */
export const PHONEPE_ORDER_PREFIX = "hpp_";

/** PhonePe caps merchantOrderId at 63 characters; this stays well below it. */
const ORDER_ID_MAX = 63;

/** Short plan codes keep the order id readable in the PhonePe dashboard. */
const PLAN_CODE: Record<string, string> = {
  pro: "pro",
  diwali: "dlw",
  bundle: "bun",
  ultra: "ultra",
  membership: "mem",
};

export function isPhonePeOrder(orderId: string | null | undefined): boolean {
  return typeof orderId === "string" && orderId.startsWith(PHONEPE_ORDER_PREFIX);
}

export function phonepeConfigured(): boolean {
  return Boolean(
    process.env.PHONEPE_CLIENT_ID &&
      process.env.PHONEPE_CLIENT_SECRET &&
      process.env.PHONEPE_CLIENT_VERSION,
  );
}

/**
 * `PHONEPE_MODE=sandbox` points every call at PhonePe's UAT environment.
 * Anything else (including unset) uses production — the same safe default as
 * Cashfree, so a missing flag cannot silently send real customers to a sandbox.
 */
export function phonepeMode(): "sandbox" | "production" {
  return process.env.PHONEPE_MODE === "sandbox" ? "sandbox" : "production";
}

export function phonepeApiBase(): string {
  return phonepeMode() === "sandbox"
    ? "https://api-preprod.phonepe.com/apis/pg-sandbox"
    : "https://api.phonepe.com/apis/pg";
}

export function phonepeAuthUrl(): string {
  return phonepeMode() === "sandbox"
    ? "https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token"
    : "https://api.phonepe.com/apis/identity-manager/v1/oauth/token";
}

/** A fresh, unique, PhonePe-safe merchant order id. */
export function newPhonePeOrderId(plan: string): string {
  const code = PLAN_CODE[plan] ?? "pay";
  const random = randomUUID().replace(/-/g, "").slice(0, 16);
  return `${PHONEPE_ORDER_PREFIX}${code}_${random}`.slice(0, ORDER_ID_MAX);
}

/** Rupees → paise. PhonePe expects an integer number of paise. */
export function toPaise(amount: number): number {
  return Math.round(amount * 100);
}

/** OAuth token cache — one token per server instance, refreshed before expiry. */
let cachedToken: { token: string; expiresAt: number } | null = null;

/** Test/probe helper: forget the cached token so the next call fetches a new one. */
export function resetPhonePeTokenCache(): void {
  cachedToken = null;
}

interface PhonePeTokenResponse {
  access_token?: string;
  expires_at?: number;
  token_type?: string;
}

/**
 * Fetch (or reuse) an O-Bearer token.
 *
 * `force` is used by the owner-only credential probe so a stale cached token
 * can never hide a freshly rotated Client Secret.
 */
export async function getPhonePeToken(force = false): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (!force && cachedToken && cachedToken.expiresAt - 60 > now) {
    return cachedToken.token;
  }

  const clientId = process.env.PHONEPE_CLIENT_ID;
  const clientSecret = process.env.PHONEPE_CLIENT_SECRET;
  const clientVersion = process.env.PHONEPE_CLIENT_VERSION;
  if (!clientId || !clientSecret || !clientVersion) {
    throw new Error("PhonePe is not configured");
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_version: clientVersion,
    client_secret: clientSecret,
    grant_type: "client_credentials",
  });

  const res = await fetch(phonepeAuthUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as PhonePeTokenResponse;
  if (!res.ok || !data.access_token) {
    // Never include the response body: it is not needed for debugging and may
    // echo request details. The status code is enough to act on.
    throw new Error(`PhonePe auth failed: HTTP ${res.status}`);
  }

  const expiresAt =
    typeof data.expires_at === "number" && data.expires_at > now
      ? data.expires_at
      : now + 300;
  cachedToken = { token: data.access_token, expiresAt };
  return data.access_token;
}

export interface PhonePeCreateOrderInput {
  merchantOrderId: string;
  /** Rupee amount; converted to paise for the API. */
  amount: number;
  /** Where PhonePe sends the browser after a successful or failed payment. */
  redirectUrl: string;
  /** udf1…udf15. PhonePe returns these unchanged in status and webhook payloads. */
  metaInfo?: Record<string, string>;
  /** Optional 10-digit Indian mobile number to prefill the checkout login. */
  phone?: string;
  /** Seconds the checkout stays open (PhonePe allows 300–3600). */
  expireAfter?: number;
  /**
   * UPI-app-first ordering. When true the checkout offers UPI intent and UPI QR
   * alongside cards and net-banking, so a mobile visitor can jump straight into
   * GPay / PhonePe / Paytm instead of hunting for the option.
   */
  upiFirst?: boolean;
}

export interface PhonePeOrder {
  orderId: string;
  state: string;
  redirectUrl: string;
  expireAt?: number;
}

/**
 * Authenticated request with a one-shot token refresh.
 *
 * A token can be revoked before its advertised expiry (or a serverless instance
 * can inherit a stale cache), so a 401 forces a fresh token and one retry.
 */
async function authorizedFetch(path: string, init: RequestInit): Promise<Response> {
  const attempt = async (forceToken: boolean) => {
    const token = await getPhonePeToken(forceToken);
    return fetch(`${phonepeApiBase()}${path}`, {
      ...init,
      headers: {
        ...(init.headers as Record<string, string> | undefined),
        Authorization: `O-Bearer ${token}`,
      },
      cache: "no-store",
    });
  };

  const first = await attempt(false);
  if (first.status !== 401) return first;
  resetPhonePeTokenCache();
  return attempt(true);
}

/**
 * Create a PhonePe checkout session and return the hosted `redirectUrl`.
 * Throws when PhonePe rejects the request so the caller can show a retry.
 */
export async function createPhonePeOrder(input: PhonePeCreateOrderInput): Promise<PhonePeOrder> {
  const payload = {
    merchantOrderId: input.merchantOrderId,
    amount: toPaise(input.amount),
    expireAfter: Math.min(3600, Math.max(300, input.expireAfter ?? 1200)),
    paymentFlow: {
      type: "PG_CHECKOUT",
      merchantUrls: { redirectUrl: input.redirectUrl },
      // UPI first: an Indian visitor on a phone pays in two taps. Cards and
      // net-banking stay available so desktop buyers are not blocked.
      ...(input.upiFirst
        ? {
            paymentModeConfig: {
              enabledPaymentModes: [
                { type: "UPI_INTENT" },
                { type: "UPI_QR" },
                { type: "NET_BANKING" },
                { type: "CARD", cardTypes: ["DEBIT_CARD", "CREDIT_CARD"] },
              ],
            },
          }
        : {}),
    },
    ...(input.phone && /^[6-9]\d{9}$/.test(input.phone)
      ? { prefillUserLoginDetails: { phoneNumber: `+91${input.phone}` } }
      : {}),
    ...(input.metaInfo ? { metaInfo: input.metaInfo } : {}),
  };

  const res = await authorizedFetch("/checkout/v2/pay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<PhonePeOrder> & {
    code?: string;
    message?: string;
  };
  if (!res.ok || !data.redirectUrl || !data.orderId) {
    throw new Error(
      `PhonePe order failed: HTTP ${res.status} ${data.code ?? ""}`.trim(),
    );
  }
  return {
    orderId: data.orderId,
    state: data.state ?? "PENDING",
    redirectUrl: data.redirectUrl,
    expireAt: data.expireAt,
  };
}

export interface PhonePePaymentDetail {
  transactionId?: string;
  paymentMode?: string;
  state?: string;
  amount?: number;
  errorCode?: string;
}

export interface PhonePeOrderStatus {
  /** PENDING | COMPLETED | FAILED (PhonePe may add more states). */
  state: string;
  /** Order amount in paise, straight from PhonePe. */
  amountPaise: number | null;
  orderId: string | null;
  paymentDetails: PhonePePaymentDetail[];
  raw: unknown;
}

/**
 * Authoritative order status. Always used before unlocking anything: a forged
 * webhook or a hand-edited return URL can only trigger this read.
 */
export async function getPhonePeOrderStatus(
  merchantOrderId: string,
): Promise<PhonePeOrderStatus | null> {
  if (!phonepeConfigured()) return null;

  let res: Response;
  try {
    res = await authorizedFetch(
      `/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status?details=true&errorContext=true`,
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error(
      "[phonepe] status request failed:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }

  if (!res.ok) return null;

  const data = (await res.json().catch(() => null)) as
    | {
        orderId?: string;
        state?: string;
        amount?: number | string;
        paymentDetails?: PhonePePaymentDetail[];
      }
    | null;
  if (!data || !data.state) return null;

  const amount = Number(data.amount);
  return {
    state: String(data.state).toUpperCase(),
    amountPaise: Number.isFinite(amount) ? amount : null,
    orderId: data.orderId ?? null,
    paymentDetails: Array.isArray(data.paymentDetails) ? data.paymentDetails : [],
    raw: data,
  };
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

function digestMatches(expectedHex: string, received: string | null | undefined): boolean {
  if (!received) return false;
  const value = received
    .trim()
    .replace(/^sha256=/i, "")
    .replace(/^sha256\s+/i, "");
  if (safeEqual(expectedHex, value.toLowerCase())) return true;
  const expectedBase64 = Buffer.from(expectedHex, "hex").toString("base64");
  return safeEqual(expectedBase64, value);
}

export type PhonePeWebhookMethod = "sha" | "hmac" | "none";

/**
 * Verify a PhonePe webhook.
 *
 * PhonePe supports two dashboard configurations:
 *  - SHA:  `Authorization: SHA256(username:password)`.
 *  - HMAC: `x-phonepe-checksum-key-id` + `phonepe-checksum-signature`, where the
 *          signature is an HMAC-SHA256 of the raw payload with the webhook
 *          secret key.
 *
 * When neither is configured the verdict is `none`. The webhook route still
 * re-fetches the order from PhonePe before unlocking, so an unverified payload
 * can never grant an entitlement on its own.
 */
export function verifyPhonePeWebhook(input: {
  rawBody: string;
  authorization?: string | null;
  checksumKeyId?: string | null;
  checksumSignature?: string | null;
  username?: string | null;
  password?: string | null;
  hmacSecret?: string | null;
}): { ok: boolean; method: PhonePeWebhookMethod } {
  const { rawBody, authorization, checksumKeyId, checksumSignature, username, password, hmacSecret } =
    input;

  const hmacConfigured = Boolean(hmacSecret);
  const shaConfigured = Boolean(username && password);

  if (hmacConfigured && (checksumSignature || checksumKeyId)) {
    const expected = createHmac("sha256", hmacSecret as string).update(rawBody, "utf8").digest("hex");
    return { ok: digestMatches(expected, checksumSignature), method: "hmac" };
  }

  if (shaConfigured) {
    const expected = createHash("sha256")
      .update(`${username}:${password}`, "utf8")
      .digest("hex");
    return { ok: digestMatches(expected, authorization), method: "sha" };
  }

  if (hmacConfigured) {
    // HMAC is configured but PhonePe did not send the checksum headers.
    return { ok: false, method: "hmac" };
  }

  return { ok: true, method: "none" };
}
