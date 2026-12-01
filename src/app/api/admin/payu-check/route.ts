import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { payuMode, payuPostServiceUrl, payuVerifyHash } from "@/lib/payu";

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
