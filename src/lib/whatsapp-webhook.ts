import { normalizeWaId } from "./whatsapp";

/**
 * Pure parser for Meta WhatsApp Cloud API webhook payloads.
 *
 * Keeping this separate from the route makes the tricky part testable without a
 * database or a live Meta app. The route persists the parsed events; the
 * processor sends AI replies afterwards.
 */

export interface ParsedInboundMessage {
  waId: string;
  providerMessageId: string;
  type: string;
  text: string;
  /** True for real text, quick replies, and media captions (safe to AI-reply). */
  textLike: boolean;
  timestamp: Date;
  name: string | null;
}

export interface ParsedStatus {
  providerMessageId: string;
  recipientWaId: string;
  status: "sent" | "delivered" | "read" | "failed";
  timestamp: Date;
  error: string | null;
}

export interface ParsedWhatsAppWebhook {
  messages: ParsedInboundMessage[];
  statuses: ParsedStatus[];
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Meta timestamps are seconds since epoch; tolerate milliseconds and ISO too. */
export function metaTimestamp(value: unknown): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return new Date(value > 1_000_000_000_000 ? value : value * 1000);
  }
  if (typeof value === "string") {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) {
      return new Date(numeric > 1_000_000_000_000 ? numeric : numeric * 1000);
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function statusError(value: unknown): string | null {
  const errors = asArray(value);
  for (const item of errors) {
    const error = asRecord(item);
    if (!error) continue;
    const details = asRecord(error.error_data);
    const message =
      asString(error.title) ||
      asString(error.message) ||
      asString(details?.details) ||
      asString(error.code);
    if (message) return message.slice(0, 500);
  }
  return null;
}

/**
 * Turn the many WhatsApp message shapes into a single display string.
 * `textLike` is false for media with no caption, so the AI does not try to
 * "read" an image or a voice note.
 */
export function extractMessageText(message: JsonRecord): { text: string; textLike: boolean } {
  const type = asString(message.type) || "unknown";

  if (type === "text") {
    const text = asString(asRecord(message.text)?.body);
    return { text: text || "[text]", textLike: Boolean(text) };
  }

  if (type === "button") {
    const text = asString(asRecord(message.button)?.text);
    return { text: text || "[button]", textLike: Boolean(text) };
  }

  if (type === "interactive") {
    const interactive = asRecord(message.interactive);
    const reply =
      asRecord(interactive?.button_reply) ?? asRecord(interactive?.list_reply);
    const text = asString(reply?.title) || asString(reply?.id);
    return { text: text || "[interactive reply]", textLike: Boolean(text) };
  }

  if (type === "image" || type === "video" || type === "document") {
    const caption = asString(asRecord(message[type])?.caption);
    return { text: caption || `[${type}]`, textLike: Boolean(caption) };
  }

  if (type === "reaction") {
    const emoji = asString(asRecord(message.reaction)?.emoji);
    return { text: emoji ? `[reaction ${emoji}]` : "[reaction]", textLike: false };
  }

  if (type === "location") return { text: "[location]", textLike: false };
  if (type === "contacts") return { text: "[contact]", textLike: false };
  if (type === "sticker") return { text: "[sticker]", textLike: false };
  if (type === "audio") return { text: "[audio]", textLike: false };
  if (type === "order") return { text: "[order]", textLike: false };
  if (type === "system") return { text: "[system message]", textLike: false };
  if (type === "unsupported") return { text: "[unsupported message]", textLike: false };

  return { text: `[${type}]`, textLike: false };
}

/**
 * Parse one Meta webhook payload into inbound messages and delivery statuses.
 * Unknown fields are ignored so template-status and account events do not
 * break the inbox.
 */
export function parseWhatsAppWebhook(payload: unknown): ParsedWhatsAppWebhook {
  const messages: ParsedInboundMessage[] = [];
  const statuses: ParsedStatus[] = [];
  const root = asRecord(payload);
  if (!root) return { messages, statuses };

  for (const entryValue of asArray(root.entry)) {
    const entry = asRecord(entryValue);
    if (!entry) continue;

    for (const changeValue of asArray(entry.changes)) {
      const change = asRecord(changeValue);
      if (!change) continue;
      const value = asRecord(change.value);
      if (!value) continue;

      // Meta includes the sender's WhatsApp profile name here.
      const names = new Map<string, string>();
      for (const contactValue of asArray(value.contacts)) {
        const contact = asRecord(contactValue);
        const waId = normalizeWaId(asString(contact?.wa_id));
        const name = asString(asRecord(contact?.profile)?.name);
        if (waId && name) names.set(waId, name.slice(0, 120));
      }

      for (const messageValue of asArray(value.messages)) {
        const message = asRecord(messageValue);
        if (!message) continue;
        const waId = normalizeWaId(asString(message.from));
        const providerMessageId = asString(message.id);
        if (!waId || !providerMessageId) continue;

        const parsedText = extractMessageText(message);
        const type = asString(message.type) || "unknown";
        messages.push({
          waId,
          providerMessageId,
          type,
          text: parsedText.text.slice(0, 4000),
          textLike: parsedText.textLike,
          timestamp: metaTimestamp(message.timestamp),
          name: names.get(waId) ?? null,
        });
      }

      for (const statusValue of asArray(value.statuses)) {
        const status = asRecord(statusValue);
        if (!status) continue;
        const providerMessageId = asString(status.id);
        const recipientWaId = normalizeWaId(asString(status.recipient_id));
        if (!providerMessageId || !recipientWaId) continue;

        const rawStatus = (asString(status.status) || "sent").toLowerCase();
        const normalizedStatus =
          rawStatus === "delivered" || rawStatus === "read" || rawStatus === "failed"
            ? rawStatus
            : "sent";

        statuses.push({
          providerMessageId,
          recipientWaId,
          status: normalizedStatus,
          timestamp: metaTimestamp(status.timestamp),
          error: normalizedStatus === "failed" ? statusError(status.errors) : null,
        });
      }
    }
  }

  return { messages, statuses };
}
