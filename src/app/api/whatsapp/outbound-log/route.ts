import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { recordOutboundMessage, upsertConversation } from "@/lib/whatsapp-inbox";
import { normalizeWaId } from "@/lib/whatsapp";
import { markFollowupSent } from "@/lib/outreach-marker";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Optional Make.com logging endpoint.
 *
 * Make.com sends the initial template directly through Meta, so Meta's status
 * webhook can only show "a template was sent" (no content). Add one HTTP module
 * after the WhatsApp module in Make.com and POST the template name + rendered
 * body here. The dashboard then shows the exact message that was sent.
 *
 * Auth: x-outbound-secret header (or ?secret=) must equal
 * WHATSAPP_OUTBOUND_SECRET. This endpoint only logs; it never sends WhatsApp.
 */

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

function optionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function parseSentAt(value: unknown): Date | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return new Date(value > 1_000_000_000_000 ? value : value * 1000);
  }
  if (typeof value === "string" && value.trim()) {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) {
      return new Date(numeric > 1_000_000_000_000 ? numeric : numeric * 1000);
    }
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return null;
}

export async function POST(req: Request) {
  const secret = process.env.WHATSAPP_OUTBOUND_SECRET?.trim() ?? "";
  if (!secret) {
    return NextResponse.json(
      { error: "Outbound logging is not configured. Set WHATSAPP_OUTBOUND_SECRET." },
      { status: 503 },
    );
  }

  const url = new URL(req.url);
  const provided =
    req.headers.get("x-outbound-secret")?.trim() ||
    url.searchParams.get("secret")?.trim() ||
    "";
  if (!provided || !safeEqual(provided, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "invalid json" }, { status: 400 });

  const waIdInput =
    typeof body.waId === "string"
      ? body.waId
      : typeof body.phone === "string"
        ? body.phone
        : "";
  const waId = normalizeWaId(waIdInput);
  if (!waId) {
    return NextResponse.json({ error: "waId or phone is required" }, { status: 400 });
  }

  const name = optionalString(body.name);
  const templateName = optionalString(body.templateName);
  const bodyText = optionalString(body.body) ?? optionalString(body.text);
  const providerMessageId =
    optionalString(body.providerMessageId) ?? optionalString(body.messageId);
  const sentAt = parseSentAt(body.sentAt) ?? new Date();

  const conversation = await upsertConversation({ waId, name });
  const displayBody =
    bodyText?.trim() ||
    (templateName ? `[Template: ${templateName}]` : "[Template sent via Make.com]");

  const message = await recordOutboundMessage(conversation, {
    providerMessageId,
    sender: "make",
    body: displayBody,
    messageType: "template",
    templateName,
    status: "sent",
    createdAt: sentAt,
    metadata: { source: "make-outbound-log", templateName },
  });

  // Make.com is the sender for this flow, so the app has no other way to know
  // the follow-up went out. Marking the phone here keeps `followup_sent_at`
  // (and therefore the Google Sheet's "Follow-up Sent" column) correct.
  const markFollowup =
    body.markFollowup === true ||
    body.followup === true ||
    (templateName ? /^pro_followup/i.test(templateName) : false);

  let followupMarked = 0;
  if (markFollowup) {
    const marked = await markFollowupSent({
      phone: waId,
      name,
      template: templateName,
      providerMessageId,
      sentAt,
    });
    followupMarked = marked.updated;
  }

  return NextResponse.json({
    ok: true,
    conversationId: conversation.id,
    messageId: message.id,
    followupMarked,
  });
}
