import { pool } from "@/db";
import { normalizeWaId, phoneFromWaId } from "@/lib/whatsapp";
import type { ParsedStatus } from "@/lib/whatsapp-webhook";
import type {
  InboxConversation,
  InboxMessage,
  WhatsAppDirection,
  WhatsAppMessageStatus,
  WhatsAppSender,
} from "@/lib/whatsapp-inbox-types";

/**
 * Server-only persistence for the WhatsApp Live Inbox.
 *
 * All writes are idempotent where Meta retries: inbound messages use the
 * provider message id as a unique key, and status updates never downgrade a
 * delivered/read message.
 *
 * Older databases were created before those unique keys existed. PostgreSQL
 * reports `42P10` for `ON CONFLICT` in that case, so every upsert below falls
 * back to a read-then-write path instead of dropping the webhook. Schema
 * migrations add the unique indexes for fresh databases; this keeps old ones
 * working without deleting any existing row.
 */
function isMissingConflictTarget(error: unknown): boolean {
  return (
    Boolean(error) &&
    typeof error === "object" &&
    (error as { code?: string }).code === "42P10"
  );
}

export interface ConversationRecord {
  id: string;
  waId: string;
  phone: string | null;
  name: string | null;
  lastMessageAt: Date | null;
  lastMessagePreview: string | null;
  lastMessageDirection: WhatsAppDirection | null;
  unreadCount: number;
  aiEnabled: boolean;
  aiPausedUntil: Date | null;
  optedOut: boolean;
  createdAt: Date;
  updatedAt: Date;
  messageCount?: number;
}

export interface MessageRecord {
  id: string;
  conversationId: string;
  providerMessageId: string | null;
  direction: WhatsAppDirection;
  sender: WhatsAppSender;
  messageType: string;
  body: string | null;
  templateName: string | null;
  status: WhatsAppMessageStatus;
  error: string | null;
  createdAt: Date;
  statusUpdatedAt: Date | null;
}

const CONVERSATION_SELECT = `
  c.id,
  c.wa_id AS "waId",
  c.phone,
  c.name,
  c.last_message_at AS "lastMessageAt",
  c.last_message_preview AS "lastMessagePreview",
  c.last_message_direction AS "lastMessageDirection",
  c.unread_count AS "unreadCount",
  c.ai_enabled AS "aiEnabled",
  c.ai_paused_until AS "aiPausedUntil",
  c.opted_out AS "optedOut",
  c.created_at AS "createdAt",
  c.updated_at AS "updatedAt"
`;

const CONVERSATION_RETURNING = `
  id,
  wa_id AS "waId",
  phone,
  name,
  last_message_at AS "lastMessageAt",
  last_message_preview AS "lastMessagePreview",
  last_message_direction AS "lastMessageDirection",
  unread_count AS "unreadCount",
  ai_enabled AS "aiEnabled",
  ai_paused_until AS "aiPausedUntil",
  opted_out AS "optedOut",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

const MESSAGE_SELECT = `
  m.id,
  m.conversation_id AS "conversationId",
  m.provider_message_id AS "providerMessageId",
  m.direction,
  m.sender,
  m.message_type AS "messageType",
  m.body,
  m.template_name AS "templateName",
  m.status,
  m.error,
  m.created_at AS "createdAt",
  m.status_updated_at AS "statusUpdatedAt"
`;

const MESSAGE_RETURNING = `
  id,
  conversation_id AS "conversationId",
  provider_message_id AS "providerMessageId",
  direction,
  sender,
  message_type AS "messageType",
  body,
  template_name AS "templateName",
  status,
  error,
  created_at AS "createdAt",
  status_updated_at AS "statusUpdatedAt"
`;

function previewText(body: string | null, direction: WhatsAppDirection): string {
  const clean = (body || "").replace(/\s+/g, " ").trim();
  if (clean) return clean.slice(0, 160);
  return direction === "inbound" ? "[message]" : "[sent]";
}

async function updateConversationAfterMessage(
  conversationId: string,
  timestamp: Date,
  body: string | null,
  direction: WhatsAppDirection,
  incrementUnread: boolean,
): Promise<void> {
  await pool.query(
    `UPDATE whatsapp_conversations
     SET unread_count = unread_count + $5,
         last_message_at = GREATEST(last_message_at, $2),
         last_message_preview = CASE
           WHEN last_message_at IS NULL OR last_message_at <= $2 THEN $3
           ELSE last_message_preview
         END,
         last_message_direction = CASE
           WHEN last_message_at IS NULL OR last_message_at <= $2 THEN $4
           ELSE last_message_direction
         END,
         updated_at = now()
     WHERE id = $1`,
    [conversationId, timestamp, previewText(body, direction), direction, incrementUnread ? 1 : 0],
  );
}

/** Find or create one conversation for a Meta wa_id. */
export async function upsertConversation(input: {
  waId: string;
  name?: string | null;
}): Promise<ConversationRecord> {
  const waId = normalizeWaId(input.waId);
  if (!waId) throw new Error("Invalid WhatsApp id");
  const name = input.name?.trim().slice(0, 120) || null;

  const values: [string, string | null, string | null] = [
    waId,
    phoneFromWaId(waId),
    name,
  ];
  try {
    const result = await pool.query<ConversationRecord>(
      `INSERT INTO whatsapp_conversations (wa_id, phone, name)
       VALUES ($1, $2, $3)
       ON CONFLICT (wa_id) DO UPDATE SET
         phone = COALESCE(EXCLUDED.phone, whatsapp_conversations.phone),
         name = COALESCE(EXCLUDED.name, whatsapp_conversations.name),
         updated_at = now()
       RETURNING ${CONVERSATION_RETURNING}`,
      values,
    );
    return result.rows[0];
  } catch (error) {
    if (!isMissingConflictTarget(error)) throw error;
    const existing = await pool.query<ConversationRecord>(
      `SELECT ${CONVERSATION_RETURNING} FROM whatsapp_conversations WHERE wa_id = $1`,
      [waId],
    );
    if (existing.rows[0]) {
      const updated = await pool.query<ConversationRecord>(
        `UPDATE whatsapp_conversations
         SET phone = COALESCE($2, phone),
             name = COALESCE($3, name),
             updated_at = now()
         WHERE wa_id = $1
         RETURNING ${CONVERSATION_RETURNING}`,
        values,
      );
      return updated.rows[0];
    }
    const inserted = await pool.query<ConversationRecord>(
      `INSERT INTO whatsapp_conversations (wa_id, phone, name)
       VALUES ($1, $2, $3)
       RETURNING ${CONVERSATION_RETURNING}`,
      values,
    );
    return inserted.rows[0];
  }
}

export async function getConversation(id: string): Promise<ConversationRecord | null> {
  const result = await pool.query<ConversationRecord>(
    `SELECT ${CONVERSATION_SELECT}, COALESCE(m.cnt, 0)::int AS "messageCount"
     FROM whatsapp_conversations c
     LEFT JOIN (
       SELECT conversation_id, count(*)::int AS cnt
       FROM whatsapp_messages
       GROUP BY conversation_id
     ) m ON m.conversation_id = c.id
     WHERE c.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function listConversations(limit = 300): Promise<ConversationRecord[]> {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 500);
  const result = await pool.query<ConversationRecord>(
    `SELECT ${CONVERSATION_SELECT}, COALESCE(m.cnt, 0)::int AS "messageCount"
     FROM whatsapp_conversations c
     LEFT JOIN (
       SELECT conversation_id, count(*)::int AS cnt
       FROM whatsapp_messages
       GROUP BY conversation_id
     ) m ON m.conversation_id = c.id
     ORDER BY COALESCE(c.last_message_at, c.created_at) DESC
     LIMIT $1`,
    [safeLimit],
  );
  return result.rows;
}

export async function listMessages(
  conversationId: string,
  limit = 200,
): Promise<MessageRecord[]> {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 500);
  const result = await pool.query<MessageRecord>(
    `SELECT * FROM (
       SELECT ${MESSAGE_SELECT}
       FROM whatsapp_messages m
       WHERE m.conversation_id = $1
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT $2
     ) t
     ORDER BY t."createdAt" ASC, t.id ASC`,
    [conversationId, safeLimit],
  );
  return result.rows;
}

export interface InboundMessageInput {
  providerMessageId: string;
  type: string;
  body: string;
  timestamp: Date;
  textLike: boolean;
}

/** Insert an inbound message once. Meta retries return inserted: false. */
export async function recordInboundMessage(
  conversation: ConversationRecord,
  input: InboundMessageInput,
): Promise<{ inserted: boolean; id: string | null }> {
  const values = [
    conversation.id,
    input.providerMessageId,
    input.type.slice(0, 20),
    input.body,
    JSON.stringify({ type: input.type, textLike: input.textLike }),
    input.timestamp,
  ];
  let result: { rows: { id: string }[]; rowCount: number | null };
  try {
    result = await pool.query<{ id: string }>(
      `INSERT INTO whatsapp_messages
         (conversation_id, provider_message_id, direction, sender, message_type, body, status, metadata, created_at)
       VALUES ($1, $2, 'inbound', 'user', $3, $4, 'received', $5::jsonb, $6)
       ON CONFLICT (provider_message_id) DO NOTHING
       RETURNING id`,
      values,
    );
  } catch (error) {
    if (!isMissingConflictTarget(error)) throw error;
    const duplicate = await pool.query<{ id: string }>(
      `SELECT id FROM whatsapp_messages WHERE provider_message_id = $1 LIMIT 1`,
      [input.providerMessageId],
    );
    if (duplicate.rows[0]) return { inserted: false, id: null };
    result = await pool.query<{ id: string }>(
      `INSERT INTO whatsapp_messages
         (conversation_id, provider_message_id, direction, sender, message_type, body, status, metadata, created_at)
       VALUES ($1, $2, 'inbound', 'user', $3, $4, 'received', $5::jsonb, $6)
       RETURNING id`,
      values,
    );
  }
  if (!result.rowCount) return { inserted: false, id: null };

  await updateConversationAfterMessage(
    conversation.id,
    input.timestamp,
    input.body,
    "inbound",
    true,
  );
  return { inserted: true, id: result.rows[0].id };
}

export interface OutboundMessageInput {
  providerMessageId: string | null;
  sender: Extract<WhatsAppSender, "ai" | "admin" | "system" | "make">;
  body: string;
  messageType?: string;
  templateName?: string | null;
  status?: "sent" | "failed";
  error?: string | null;
  createdAt?: Date;
  metadata?: Record<string, unknown> | null;
}

/** Insert or enrich an outbound message (AI, admin, system, Make.com). */
export async function recordOutboundMessage(
  conversation: ConversationRecord,
  input: OutboundMessageInput,
): Promise<MessageRecord> {
  const createdAt = input.createdAt ?? new Date();
  const status = input.status ?? "sent";
  const values = [
    conversation.id,
    input.providerMessageId,
    input.sender,
    (input.messageType ?? "text").slice(0, 20),
    input.body.slice(0, 4000),
    input.templateName?.slice(0, 120) ?? null,
    status,
    input.error?.slice(0, 500) ?? null,
    input.metadata ? JSON.stringify(input.metadata) : null,
    createdAt,
  ];
  let result: { rows: MessageRecord[] };
  try {
    result = await pool.query<MessageRecord>(
      `INSERT INTO whatsapp_messages
         (conversation_id, provider_message_id, direction, sender, message_type, body, template_name, status, error, metadata, created_at, status_updated_at)
       VALUES ($1, $2, 'outbound', $3, $4, $5, $6, $7, $8, $9::jsonb, $10, now())
       ON CONFLICT (provider_message_id) DO UPDATE SET
         body = COALESCE(EXCLUDED.body, whatsapp_messages.body),
         template_name = COALESCE(EXCLUDED.template_name, whatsapp_messages.template_name),
         error = COALESCE(EXCLUDED.error, whatsapp_messages.error),
         metadata = COALESCE(whatsapp_messages.metadata, '{}'::jsonb) || COALESCE(EXCLUDED.metadata, '{}'::jsonb),
         status = CASE
           WHEN whatsapp_messages.status = 'failed' THEN 'failed'
           WHEN whatsapp_messages.status = 'read' THEN 'read'
           WHEN whatsapp_messages.status = 'delivered' AND EXCLUDED.status IN ('sent', 'failed') THEN 'delivered'
           WHEN EXCLUDED.status = 'failed' THEN 'failed'
           ELSE EXCLUDED.status
         END,
         status_updated_at = now()
      RETURNING ${MESSAGE_RETURNING}`,
      values,
    );
  } catch (error) {
    if (!isMissingConflictTarget(error)) throw error;
    const existing = await pool.query<MessageRecord>(
      `SELECT ${MESSAGE_RETURNING} FROM whatsapp_messages WHERE provider_message_id = $1 LIMIT 1`,
      [input.providerMessageId],
    );
    if (existing.rows[0]) {
      result = await pool.query<MessageRecord>(
        `UPDATE whatsapp_messages
         SET body = COALESCE($5, body),
             template_name = COALESCE($6, template_name),
             error = COALESCE($8, error),
             metadata = COALESCE(metadata, '{}'::jsonb) || COALESCE($9::jsonb, '{}'::jsonb),
             status = CASE
               WHEN status = 'failed' THEN 'failed'
               WHEN status = 'read' THEN 'read'
               WHEN status = 'delivered' AND $7 IN ('sent', 'failed') THEN 'delivered'
               WHEN $7 = 'failed' THEN 'failed'
               ELSE $7
             END,
             status_updated_at = now()
         WHERE provider_message_id = $2
         RETURNING ${MESSAGE_RETURNING}`,
        values,
      );
    } else {
      result = await pool.query<MessageRecord>(
        `INSERT INTO whatsapp_messages
           (conversation_id, provider_message_id, direction, sender, message_type, body, template_name, status, error, metadata, created_at, status_updated_at)
         VALUES ($1, $2, 'outbound', $3, $4, $5, $6, $7, $8, $9::jsonb, $10, now())
         RETURNING ${MESSAGE_RETURNING}`,
        values,
      );
    }
  }

  await updateConversationAfterMessage(conversation.id, createdAt, input.body, "outbound", false);
  return result.rows[0];
}

/**
 * Apply a Meta delivery status. If the message is unknown (for example a
 * template sent directly by Make.com), create a placeholder so the owner still
 * sees that something was sent to that number.
 */
export async function applyStatus(input: ParsedStatus): Promise<void> {
  const updated = await pool.query<{ id: string }>(
    `UPDATE whatsapp_messages
     SET status = CASE
           WHEN whatsapp_messages.status = 'failed' THEN 'failed'
           WHEN whatsapp_messages.status = 'read' THEN 'read'
           WHEN whatsapp_messages.status = 'delivered' AND $2 IN ('sent', 'failed') THEN 'delivered'
           WHEN $2 = 'failed' THEN 'failed'
           ELSE $2
         END,
         error = CASE WHEN $2 = 'failed' THEN COALESCE($3, error) ELSE error END,
         status_updated_at = now()
     WHERE provider_message_id = $1
     RETURNING id`,
    [input.providerMessageId, input.status, input.error],
  );
  if (updated.rowCount) return;

  const conversation = await upsertConversation({ waId: input.recipientWaId });
  const body = "[Template sent via Make.com]";
  const inserted = await pool.query<MessageRecord>(
    `INSERT INTO whatsapp_messages
       (conversation_id, provider_message_id, direction, sender, message_type, body, status, error, metadata, created_at, status_updated_at)
     SELECT $1, $2, 'outbound', 'make', 'template', $3, $4, $5, $6::jsonb, $7, now()
     WHERE NOT EXISTS (
       SELECT 1 FROM whatsapp_messages WHERE provider_message_id = $2
     )
     RETURNING ${MESSAGE_RETURNING}`,
    [
      conversation.id,
      input.providerMessageId,
      body,
      input.status,
      input.error,
      JSON.stringify({ source: "status-webhook" }),
      input.timestamp,
    ],
  );

  if (inserted.rows[0]) {
    await updateConversationAfterMessage(
      conversation.id,
      input.timestamp,
      body,
      "outbound",
      false,
    );
  }
}

export async function markConversationRead(id: string): Promise<void> {
  await pool.query(
    `UPDATE whatsapp_conversations SET unread_count = 0, updated_at = now() WHERE id = $1`,
    [id],
  );
}

/**
 * Delete one conversation and its messages. Also clears the AI's short-term
 * memory for that phone so a future chat starts clean. Marketing opt-in rows
 * are intentionally untouched.
 */
export async function deleteConversation(id: string): Promise<boolean> {
  const result = await pool.query<{ phone: string | null }>(
    `DELETE FROM whatsapp_conversations WHERE id = $1 RETURNING phone`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return false;
  if (row.phone) {
    await pool
      .query(`DELETE FROM whatsapp_chat_history WHERE phone = $1`, [row.phone])
      .catch(() => {});
  }
  return true;
}

export async function setConversationAi(
  id: string,
  enabled: boolean,
): Promise<ConversationRecord | null> {
  const result = await pool.query<ConversationRecord>(
    `UPDATE whatsapp_conversations
     SET ai_enabled = $2, ai_paused_until = NULL, updated_at = now()
     WHERE id = $1
     RETURNING ${CONVERSATION_RETURNING}`,
    [id, enabled],
  );
  return result.rows[0] ?? null;
}

/** Pause the AI for a while after a manual admin reply. */
export async function pauseConversationAi(id: string, minutes = 30): Promise<void> {
  const safeMinutes = Math.min(Math.max(Math.floor(minutes), 1), 24 * 60);
  await pool.query(
    `UPDATE whatsapp_conversations
     SET ai_paused_until = now() + make_interval(mins => $2::int), updated_at = now()
     WHERE id = $1`,
    [id, safeMinutes],
  );
}

export async function markConversationOptedOut(id: string): Promise<void> {
  await pool.query(
    `UPDATE whatsapp_conversations
     SET opted_out = true, ai_enabled = false, updated_at = now()
     WHERE id = $1`,
    [id],
  );
}

export async function markConversationOptedIn(id: string): Promise<void> {
  await pool.query(
    `UPDATE whatsapp_conversations
     SET opted_out = false, ai_enabled = true, ai_paused_until = NULL, updated_at = now()
     WHERE id = $1`,
    [id],
  );
}

export function isAiPaused(conversation: ConversationRecord): boolean {
  if (!conversation.aiEnabled) return true;
  return Boolean(
    conversation.aiPausedUntil && conversation.aiPausedUntil.getTime() > Date.now(),
  );
}

export function toInboxConversation(row: ConversationRecord): InboxConversation {
  return {
    id: row.id,
    waId: row.waId,
    phone: row.phone,
    name: row.name,
    lastMessageAt: row.lastMessageAt?.toISOString() ?? null,
    lastMessagePreview: row.lastMessagePreview,
    lastMessageDirection: row.lastMessageDirection,
    unreadCount: Number(row.unreadCount) || 0,
    aiEnabled: row.aiEnabled,
    aiPausedUntil: row.aiPausedUntil?.toISOString() ?? null,
    optedOut: row.optedOut,
    messageCount: Number(row.messageCount) || 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toInboxMessage(row: MessageRecord): InboxMessage {
  return {
    id: row.id,
    conversationId: row.conversationId,
    providerMessageId: row.providerMessageId,
    direction: row.direction,
    sender: row.sender,
    messageType: row.messageType,
    body: row.body,
    templateName: row.templateName,
    status: row.status,
    error: row.error,
    createdAt: row.createdAt.toISOString(),
    statusUpdatedAt: row.statusUpdatedAt?.toISOString() ?? null,
  };
}
