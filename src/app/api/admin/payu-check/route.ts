import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  payuCheckoutAction,
  payuMode,
  payuPostServiceUrl,
  payuRequestHash,
  payuVerifyHash,
} from "@/lib/payu";

/** Short, non-reversible fingerprint so a value can be identified without printing it. */
function fingerprint(value: string): string {
  return value ? createHash("sha256").update(value, "utf8").digest("hex").slice(0, 12) : "";
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Owner-only PayU credential check.
 *
 * Sends one `verify_payment` call for a transaction id that does not exist.
 * PayU answers "Invalid Hash" when the merchant key / salt pair is wrong, and
 * a "not found" style answer when the pair is valid. Nothing is charged, no
 * order is created, and the key and salt are never returned.
 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const key = (process.env.PAYU_MERCHANT_KEY ?? "").trim();
  const salt = (process.env.PAYU_SALT ?? "").trim();
  const mode = payuMode();

  const credentials = {
    mode,
    keyLength: key.length,
    saltLength: salt.length,
    keyHint: key ? `${key.slice(0, 4)}…` : null,
    keyIsPlaceholder: key === "REPLACE_ME",
    saltIsPlaceholder: salt === "REPLACE_ME",
    keySha256: fingerprint(key),
    saltSha256: fingerprint(salt),
    placeholder: key === "REPLACE_ME" || salt === "REPLACE_ME",
  };

  if (!key || !salt || credentials.placeholder) {
    return NextResponse.json({
      ok: false,
      credentials,
      verdict: "missing",
      message: "PayU key/salt are missing or still placeholders.",
    });
  }

  const probeTxn = "hrp_pro_credentialcheck";
  const body = new URLSearchParams({
    key,
    command: "verify_payment",
    var1: probeTxn,
    hash: payuVerifyHash(key, probeTxn, salt),
  });

  /**
   * `?probe=checkout` exercises the exact hosted-checkout form the site sends,
   * which is the only thing that decides whether a customer's payment works.
   * It renders PayU's page without charging anything; only markers are reported.
   */
  if (new URL(req.url).searchParams.get("probe") === "checkout") {
    const rawKey = process.env.PAYU_MERCHANT_KEY ?? "";
    const rawSalt = process.env.PAYU_SALT ?? "";
    const surl = "https://www.hastrekhaai.online/pricing";

    async function tryCheckout(candidateKey: string, candidateSalt: string, host: string) {
      const txnid = `hrchk${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const amount = "1.00";
      const productinfo = "credential check";
      const firstname = "Check";
      const email = "check@example.com";
      const fields: Record<string, string> = {
        key: candidateKey,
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
          { key: candidateKey, txnid, amount, productinfo, firstname, email },
          candidateSalt,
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
      const hashError = /incorrectly calculated hash|invalid\s*hash|hash\s*mismatch/.test(lower);
      const looksLikeCheckout =
        /name=["']?card|netbanking|net banking|debit card|credit card|payu-?form/.test(lower);
      return {
        verdict: hashError ? "rejected" : looksLikeCheckout ? "credentials-accepted" : "unknown",
        httpStatus: res.status,
        pageBytes: html.length,
        text: html
          .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .replace(/\b[0-9a-f]{96,128}\b/gi, "[hash]")
          .trim()
          .slice(0, 240),
      };
    }

    const variants: Record<string, unknown> = {};
    variants.raw = await tryCheckout(rawKey, rawSalt, payuCheckoutAction());
    variants.trimmed = await tryCheckout(rawKey.trim(), rawSalt.trim(), payuCheckoutAction());
    // Same credentials against the sandbox host: tells a wrong pair apart from
    // a test-mode pair pasted while `PAYU_MODE=live`.
    variants.testHost = await tryCheckout(
      rawKey.trim(),
      rawSalt.trim(),
      "https://test.payu.in/_payment",
    );
    // Public PayU sandbox credentials: a control that proves the hash formula
    // and request shape are right, independent of the owner's key/salt.
    variants.controlTestCreds = await tryCheckout(
      "gtKFFx",
      "eCwWELxi",
      "https://test.payu.in/_payment",
    );

    return NextResponse.json({
      ok: true,
      credentials,
      checkoutHost: payuCheckoutAction(),
      keyHadWhitespace: rawKey !== rawKey.trim(),
      saltHadWhitespace: rawSalt !== rawSalt.trim(),
      variants,
    });
  }

  /** `?probe=cashfree` creates one ₹1 Cashfree order to prove the keys work. */
  if (new URL(req.url).searchParams.get("probe") === "cashfree") {
    const { cashfreeApiBase, cashfreeConfigured, createCashfreeOrder } = await import("@/lib/cashfree");
    if (!cashfreeConfigured()) {
      return NextResponse.json({ ok: false, verdict: "not-configured" });
    }
    try {
      const stamp = Date.now().toString(36);
      const order = await createCashfreeOrder({
        orderId: `hrchk_${stamp}`,
        amount: 1,
        customerId: `chk_${stamp}`,
        customerPhone: "9999999999",
        returnUrl: "https://www.hastrekhaai.online/payment/return",
        notifyUrl: "https://www.hastrekhaai.online/api/webhooks/cashfree",
        note: "credential check",
      });
      return NextResponse.json({
        ok: true,
        verdict: "credentials-accepted",
        host: cashfreeApiBase(),
        orderStatus: order.order_status,
        hasSession: Boolean(order.payment_session_id),
      });
    } catch (error) {
      return NextResponse.json({
        ok: true,
        verdict: "rejected",
        host: cashfreeApiBase(),
        message: error instanceof Error ? error.message.slice(0, 300) : String(error).slice(0, 300),
      });
    }
  }

  const hosts = [
    { name: "live", url: payuPostServiceUrl() },
    { name: "test", url: "https://test.payu.in/merchant/postservice.php?form=2" },
  ] as const;
  const probes: Record<string, { verdict: string; httpStatus: number | null; message: string }> = {};

  for (const host of hosts) {
    try {
      const res = await fetch(host.url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      });
      const text = await res.text();
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
      const msg = String(
        (parsed as { msg?: unknown } | null)?.msg ?? text.slice(0, 200) ?? "",
      ).trim();
      const hashOk = !/invalid\s*hash/i.test(msg) && !/invalid\s*key/i.test(msg);
      probes[host.name] = {
        verdict: hashOk ? "credentials-accepted" : "rejected",
        httpStatus: res.status,
        message: msg,
      };
    } catch (error) {
      probes[host.name] = {
        verdict: "network-error",
        httpStatus: null,
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }

  const primary = probes[mode] ?? probes.live;
  const anyAccepted = Object.values(probes).some((p) => p.verdict === "credentials-accepted");

  return NextResponse.json({
    ok: true,
    credentials,
    httpStatus: primary?.httpStatus ?? null,
    verdict: anyAccepted ? "credentials-accepted" : (primary?.verdict ?? "rejected"),
    payuMessage: primary?.message ?? "",
    raw: probes,
    probes,
  });
}
