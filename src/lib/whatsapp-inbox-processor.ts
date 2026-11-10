import { sql } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { appendChatHistory, generateWhatsAppReply } from "@/lib/whatsapp-chat";
import {
  applyStatus,
  getConversation,
  isAiPaused,
  markConversationOptedIn,
  markConversationOptedOut,
  recordInboundMessage,
  recordOutboundMessage,
  upsertConversation,
  type ConversationRecord,
} from "@/lib/whatsapp-inbox";
import { markWhatsAppOptedIn, markWhatsAppOptedOut } from "@/lib/whatsapp-subscribers";
import { isStartMessage, isStopMessage, sendTextMessageToWaId } from "@/lib/whatsapp";
import type { ParsedInboundMessage, ParsedWhatsAppWebhook } from "@/lib/whatsapp-webhook";

/**
 * Webhook orchestration, split in two phases:
 *
 * 1. `persistWhatsAppEvents` runs before the 200 response. It is DB-only and
 *    fast, so a message is never lost if the AI call later times out.
 * 2. `respondToWhatsAppEvents` runs inside `after()` and may call Gemini/Meta.
 */

export interface PersistedInbound {
  event: ParsedInboundMessage;
  conversation: ConversationRecord;
}

export async function persistWhatsAppEvents(
  parsed: ParsedWhatsAppWebhook,
): Promise<PersistedInbound[]> {
  const persisted: PersistedInbound[] = [];

  for (const message of parsed.messages) {
    const conversation = await upsertConversation({
      waId: message.waId,
      name: message.name,
    });
    const result = await recordInboundMessage(conversation, {
      providerMessageId: message.providerMessageId,
      type: message.type,
      body: message.text,
      timestamp: message.timestamp,
      textLike: message.textLike,
    });
    if (result.inserted) persisted.push({ event: message, conversation });
  }

  for (const status of parsed.statuses) {
    await applyStatus(status);
  }

  return persisted;
}

async function setMarketingOptIn(phone: string | null, optIn: boolean): Promise<void> {
  if (!phone) return;
  try {
    await db
      .update(readings)
      .set({ marketingOptIn: optIn, updatedAt: new Date() })
      .where(
        sql`right(regexp_replace(coalesce(${readings.whatsappPhone}, ''), '[^0-9]', '', 'g'), 10) = ${phone}`,
      );
  } catch (error) {
    console.error(
      "[whatsapp-inbox] marketing opt-in update failed:",
      error instanceof Error ? error.message : error,
    );
  }
}

async function sendAndRecord(
  conversation: ConversationRecord,
  body: string,
  sender: "ai" | "system",
): Promise<void> {
  try {
    const providerMessageId = await sendTextMessageToWaId(conversation.waId, body);
    await recordOutboundMessage(conversation, {
      providerMessageId,
      sender,
      body,
      messageType: "text",
      status: "sent",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "WhatsApp send failed";
    console.error("[whatsapp-inbox] send failed:", message);
    // Keep a visible failed bubble so the owner knows the bot could not reply.
    await recordOutboundMessage(conversation, {
      providerMessageId: null,
      sender,
      body,
      messageType: "text",
      status: "failed",
      error: message,
    }).catch(() => {});
  }
}

export async function respondToWhatsAppEvents(
  persisted: PersistedInbound[],
): Promise<void> {
  const blocked = new Set<string>();

  for (const { event, conversation } of persisted) {
    if (blocked.has(conversation.id)) continue;

    if (isStopMessage(event.text)) {
      blocked.add(conversation.id);
      await setMarketingOptIn(conversation.phone, false);
      await markWhatsAppOptedOut(event.waId).catch(() => false);
      await markConversationOptedOut(conversation.id);
      await sendAndRecord(
        conversation,
        "Aapko marketing messages band kar diye gaye hain. Dobara shuru karne ke liye 'START' type karein. 🙏",
        "system",
      );
      continue;
    }

    if (isStartMessage(event.text)) {
      blocked.delete(conversation.id);
      await setMarketingOptIn(conversation.phone, true);
      const resubscribed = await markWhatsAppOptedIn(event.waId).catch(() => false);
      await markConversationOptedIn(conversation.id);
      await sendAndRecord(
        conversation,
        resubscribed
          ? "Marketing messages fir se shuru kar diye gaye hain. 🙏"
          : "Aapki chat fir se shuru hai. Daily rashifal ke liye site par opt-in karein. 🙏",
        "system",
      );
      continue;
    }

    // Re-read the row so an admin who paused AI (or sent a manual reply) a
    // moment ago wins over the stale row captured during persistence.
    const current = (await getConversation(conversation.id)) ?? conversation;
    if (isAiPaused(current)) {
      // Keep the AI's short-term memory complete while it is paused, so it has
      // the full context when the owner resumes it.
      if (event.textLike) {
        await appendChatHistory(current.phone, "user", event.text);
      }
      continue;
    }
    if (!event.textLike) continue;

    const reply = await generateWhatsAppReply(event.waId, event.text);
    if (!reply) continue;
    await sendAndRecord(current, reply.body, reply.sender);
  }
}
