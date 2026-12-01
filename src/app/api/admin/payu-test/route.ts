import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { payuCheckoutAction, payuRequestHash } from "@/lib/payu";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Short, non-reversible fingerprint so a pasted value can be compared without printing it. */
function fingerprint(value: string): string {
  return value ? createHash("sha256").update(value, "utf8").digest("hex").slice(0, 12) : "";
}

interface CheckResult {
  accepted: boolean;
  httpStatus: number;
  message: string;
  locationHost?: string;
  pageBytes?: number;
  errorReason?: string;
}

function pageText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/\b[0-9a-f]{96,128}\b/gi, "[hash]")
    .trim();
}

/**
 * Try one hosted-checkout POST for ₹1. PayU renders its checkout page when the
 * key/salt/hash agree and an error page otherwise, so the response tells the
 * owner whether the pair works — without charging anything.
 */
async function tryCheckout(key: string, salt: string, host: string): Promise<CheckResult> {
  const txnid = `hrtest${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const amount = "1.00";
  const productinfo = "credential check";
  const firstname = "Check";
  const email = "check@example.com";
  const surl = "https://www.hastrekhaai.online/pricing";

  const fields: Record<string, string> = {
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    phone: "9999999999",
    surl,
    furl: surl,
    udf1: "",
    udf2: "",
    udf3: "",
    udf4: "",
    udf5: "",
    api_version: "7",
    hash: payuRequestHash(
      { key, txnid, amount, productinfo, firstname, email },
      salt,
    ),
  };

  const res = await fetch(host, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
    redirect: "manual",
    cache: "no-store",
  });
  const html = await res.text();
  const lower = html.toLowerCase();
  const location = res.headers.get("location") ?? "";
  let locationHost = "";
  try {
    locationHost = location ? new URL(location, host).host : "";
  } catch {
    locationHost = "";
  }

  const text = pageText(html);
  const errorReason =
    text.match(/error reason\s*(.{0,120})/i)?.[1]?.replace(/\s+corrective action.*$/i, "").trim() ??
    "";

  const diagnostics = {
    pageBytes: html.length,
    locationHost: locationHost || undefined,
    errorReason: errorReason || undefined,
  };

  if (/incorrectly calculated hash|invalid\s*hash|hash\s*mismatch/i.test(text)) {
    return {
      accepted: false,
      httpStatus: res.status,
      message: "PayU: hash galat hai (key aur salt me mel nahi).",
      ...diagnostics,
    };
  }
  if (/incorrect key or salt|invalid\s*key|incorrect key/i.test(text)) {
    return {
      accepted: false,
      httpStatus: res.status,
      message: "PayU: key ya salt galat hai.",
      ...diagnostics,
    };
  }
  if (/name=["']?card|netbanking|net banking|debit card|credit card|payu-?form/i.test(html)) {
    return {
      accepted: true,
      httpStatus: res.status,
      message: "PayU ne key, salt aur hash accept kar liye (checkout page khul gaya).",
      ...diagnostics,
    };
  }
  // A redirect away from _payment means PayU accepted the request and moved the
  // browser into the payment flow; an error stays on the same host as an HTML page.
  if (
    res.status >= 300 &&
    res.status < 400 &&
    locationHost &&
    locationHost.endsWith("payu.in") &&
    !/error|fail/i.test(location)
  ) {
    return {
      accepted: true,
      httpStatus: res.status,
      message: `PayU ne accept kiya aur payment page par bheja (${locationHost}).`,
      ...diagnostics,
    };
  }
  return {
    accepted: false,
    httpStatus: res.status,
    message: text.slice(0, 160) || "PayU ka jawab khaali aaya — dobara koshish karein.",
    ...diagnostics,
  };
}

/**
 * Owner-only PayU key/salt tester.
 *
 * The values are used for one request and never stored, logged or returned; the
 * response only says whether PayU accepted the pair plus short fingerprints so
 * the owner can tell whether the deployed env already holds the same values.
 */
export async function POST(req: Request) {
  const expected = process.env.PAYU_TEST_TOKEN ?? "";
  const token = req.headers.get("x-payu-test-token") ?? "";
  if (!expected || token !== expected) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const limit = rateLimit(`payu-test:${clientIp(req)}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "Bahut zyada koshish — ek minute baad try karein." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as { key?: string; salt?: string } | null;
  const key = (body?.key ?? "").trim();
  const salt = (body?.salt ?? "").trim();

  if (key.length < 4 || key.length > 40 || salt.length < 8 || salt.length > 80) {
    return NextResponse.json(
      { ok: false, error: "Key ya salt ka format theek nahi lag raha." },
      { status: 400 },
    );
  }

  try {
    const live = await tryCheckout(key, salt, payuCheckoutAction());
    const test = live.accepted
      ? null
      : await tryCheckout(key, salt, "https://test.payu.in/_payment");

    return NextResponse.json({
      ok: true,
      accepted: live.accepted,
      live,
      test,
      keyLength: key.length,
      saltLength: salt.length,
      fingerprints: { key: fingerprint(key), salt: fingerprint(salt) },
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
