import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  createPhonePeOrder,
  getPhonePeToken,
  phonepeApiBase,
  phonepeAuthUrl,
  phonepeConfigured,
  phonepeMode,
  resetPhonePeTokenCache,
  toPaise,
} from "@/lib/phonepe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Short, non-reversible fingerprint so a value can be identified without printing it. */
function fingerprint(value: string): string {
  return value ? createHash("sha256").update(value, "utf8").digest("hex").slice(0, 12) : "";
}

/**
 * Owner-only PhonePe credential check.
 *
 * `?probe=config` (default) answers from the environment only: no PhonePe
 * request, no charge, no credential value. It shows whether the three values
 * are present and their shape, so a truncated paste is easy to spot.
 *
 * `?probe=token` fetches one OAuth token and reports only whether it worked.
 * Nothing is charged.
 *
 * `?probe=order` creates a ₹1 sandbox checkout (no payment is made) and
 * returns the order id and redirect host, never the tokenised URL.
 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const probe = new URL(req.url).searchParams.get("probe") ?? "config";
  const clientId = process.env.PHONEPE_CLIENT_ID ?? "";
  const clientSecret = process.env.PHONEPE_CLIENT_SECRET ?? "";
  const clientVersion = process.env.PHONEPE_CLIENT_VERSION ?? "";

  const credentials = {
    configured: phonepeConfigured(),
    mode: phonepeMode(),
    apiBase: phonepeApiBase(),
    authUrl: phonepeAuthUrl(),
    clientIdLength: clientId.length,
    clientIdSha256: fingerprint(clientId),
    clientSecretLength: clientSecret.length,
    clientSecretSha256: fingerprint(clientSecret),
    clientVersionLength: clientVersion.length,
    clientVersionSha256: fingerprint(clientVersion),
    clientIdHasWhitespace: /\s/.test(clientId),
    clientSecretHasWhitespace: /\s/.test(clientSecret),
    clientVersionHasWhitespace: /\s/.test(clientVersion),
    webhookShaConfigured: Boolean(
      process.env.PHONEPE_WEBHOOK_USERNAME && process.env.PHONEPE_WEBHOOK_PASSWORD,
    ),
    webhookHmacConfigured: Boolean(process.env.PHONEPE_WEBHOOK_SECRET),
  };

  if (!credentials.configured) {
    return NextResponse.json({ ok: true, credentials, verdict: "not-configured" });
  }

  if (probe === "token") {
    try {
      resetPhonePeTokenCache();
      const token = await getPhonePeToken(true);
      return NextResponse.json({
        ok: true,
        credentials,
        verdict: "token-accepted",
        tokenLength: token.length,
      });
    } catch (error) {
      return NextResponse.json({
        ok: false,
        credentials,
        verdict: "token-rejected",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  if (probe === "order") {
    if (phonepeMode() !== "sandbox") {
      return NextResponse.json(
        { ok: false, credentials, verdict: "sandbox-only" },
        { status: 400 },
      );
    }
    try {
      const merchantOrderId = `hpp_probe_${Date.now().toString(36)}`;
      const order = await createPhonePeOrder({
        merchantOrderId,
        amount: 1,
        redirectUrl: "https://www.hastrekhaai.online/payment/return",
        metaInfo: { udf5: "probe" },
      });
      return NextResponse.json({
        ok: true,
        credentials,
        verdict: "order-created",
        merchantOrderId,
        phonepeOrderId: order.orderId,
        state: order.state,
        amountPaise: toPaise(1),
        redirectHost: (() => {
          try {
            return new URL(order.redirectUrl).host;
          } catch {
            return "";
          }
        })(),
      });
    } catch (error) {
      return NextResponse.json({
        ok: false,
        credentials,
        verdict: "order-rejected",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({ ok: true, credentials, verdict: "config-only" });
}
