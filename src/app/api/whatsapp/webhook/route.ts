import { after } from "next/server";
import { verifyMetaSignature } from "@/lib/whatsapp";
import {
  persistWhatsAppEvents,
  respondToWhatsAppEvents,
  type PersistedInbound,
} from "@/lib/whatsapp-inbox-processor";
import { parseWhatsAppWebhook } from "@/lib/whatsapp-webhook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// Gemini + Meta send can take longer than the default function timeout. The
// inbound message is already persisted before this runs, so a timeout only
// delays the AI reply, never the inbox row.
export const maxDuration = 60;

/**
 * Meta webhook verification. Set the callback URL to
 * https://www.hastrekhaai.online/api/whatsapp/webhook and use the same value as
 * WHATSAPP_WEBHOOK_VERIFY_TOKEN.
 *
 * Make.com only sends templates through the Graph API, so moving Meta's
 * callback here does not affect Make.com sending or its Google Sheet updates.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();

  if (!expected) {
    return new Response("Webhook verify token is not configured", { status: 503 });
  }
  if (mode === "subscribe" && token === expected && challenge) {
    return new Response(challenge, { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

/**
 * Inbound messages + delivery statuses.
 *
 * Phase 1 (before responding): verify, parse, and persist. This is DB-only and
 * fast, so the dashboard never misses a reply if the AI call is slow.
 * Phase 2 (after responding): STOP/START handling, Gemini reply, Meta send.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET?.trim();

  if (!secret) {
    // In production an unsigned endpoint would let anyone read/spoof chats.
    if (process.env.NODE_ENV === "production") {
      return new Response("Webhook app secret is not configured", { status: 503 });
    }
  } else if (!verifyMetaSignature(rawBody, req.headers.get("x-hub-signature-256"), secret)) {
    return new Response("Invalid signature", { status: 403 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response("OK", { status: 200 });
  }

  const parsed = parseWhatsAppWebhook(payload);
  if (parsed.messages.length === 0 && parsed.statuses.length === 0) {
    return new Response("OK", { status: 200 });
  }

  let persisted: PersistedInbound[] = [];
  try {
    persisted = await persistWhatsAppEvents(parsed);
  } catch (error) {
    // A 500 makes Meta retry. Provider message ids make the retry idempotent.
    console.error(
      "[whatsapp] persistence failed:",
      error instanceof Error ? error.message : error,
    );
    return new Response("Processing failed", { status: 500 });
  }

  after(async () => {
    try {
      await respondToWhatsAppEvents(persisted);
    } catch (error) {
      console.error(
        "[whatsapp] reply handling failed:",
        error instanceof Error ? error.message : error,
      );
    }
  });

  return new Response("OK", { status: 200 });
}
