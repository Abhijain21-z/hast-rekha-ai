import { and, eq, sql } from "drizzle-orm";
import { db, pool } from "@/db";
import { payments, readings, users } from "@/db/schema";
import { SITE_URL } from "./site";
import { rashiAt } from "./content";
import { focusOption, parseFocus } from "./focus";
import {
  sendProReminderTemplate,
  toIndiaTenDigits,
  type WhatsAppSendError,
} from "./whatsapp";
import { ensureOutreachTables } from "./outreach-db";

/**
 * Ten-minute WhatsApp reminder for a free reading that is still locked.
 *
 * The message carries the unlock link, the reader's rashi and the main problem
 * they chose. It is sent at most once per reading, only after the reading is
 * ten minutes old, and never to a phone that has already paid for any report
 * or holds an active membership.
 *
 * Duplicate suppression uses `outreach_sends.reading_id` (runtime DDL in
 * `outreach-db.ts`), not `readings.followup_sent_at` — the latter belongs to
 * the older one-per-phone follow-up campaign.
 */

export const PRO_REMINDER_TEMPLATE =
  process.env.WHATSAPP_PRO_REMINDER_TEMPLATE_NAME?.trim() || "pro_reminder_10min";

export interface ProReminderResult {
  sent: boolean;
  reason?:
    | "invalid_id"
    | "not_found"
    | "already_pro"
    | "no_consent"
    | "no_phone"
    | "too_early"
    | "already_sent"
    | "paid_phone"
    | "member"
    | "reminder_paused"
    | "not_configured"
    | "send_failed";
  error?: string;
}

export interface ProReminderBatchResult {
  total: number;
  sent: number;
  skipped: number;
  errors: number;
  dryRun: boolean;
}

/** The link the WhatsApp template sends the reader back to. */
export function proReminderUrl(readingId: string): string {
  const url = new URL(`/reading/${readingId}`, SITE_URL);
  url.searchParams.set("unlock", "1");
  url.searchParams.set("utm_source", "whatsapp");
  url.searchParams.set("utm_medium", "reminder");
  url.searchParams.set("utm_campaign", "pro_reminder_10min");
  return url.toString();
}

function problemLabel(notes: string | null | undefined): string {
  const option = focusOption(parseFocus(notes));
  return option?.label.hi || "आपकी कुंडली की मुख्य समस्या";
}

function rashiLabel(result: unknown): string {
  try {
    const moonRashi = (result as { moonRashi?: number } | null)?.moonRashi;
    if (typeof moonRashi !== "number") return "आपकी राशि";
    return rashiAt(moonRashi).name.hi;
  } catch {
    return "आपकी राशि";
  }
}

async function alreadySent(readingId: string): Promise<boolean> {
  const row = await pool.query(
    `SELECT 1 FROM outreach_sends
      WHERE reading_id = $1 AND template = $2
      LIMIT 1`,
    [readingId, PRO_REMINDER_TEMPLATE],
  );
  return (row.rowCount ?? 0) > 0;
}

async function phoneHasPaid(phone: string): Promise<boolean> {
  const [paid, premium] = await Promise.all([
    db
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(
          eq(payments.status, "paid"),
          sql`right(regexp_replace(coalesce(${payments.customerPhone}, ''), '[^0-9]', '', 'g'), 10) = ${phone}`,
        ),
      )
      .limit(1),
    db
      .select({ id: readings.id })
      .from(readings)
      .where(
        and(
          sql`right(regexp_replace(coalesce(${readings.whatsappPhone}, ''), '[^0-9]', '', 'g'), 10) = ${phone}`,
          sql`(${readings.premium} = true OR ${readings.ultra} = true)`,
        ),
      )
      .limit(1),
  ]);
  return paid.length > 0 || premium.length > 0;
}

async function recordSend(
  readingId: string,
  phone: string,
  name: string,
  status: "sent" | "error",
  messageId: string | null,
  error?: string,
) {
  await pool
    .query(
      `INSERT INTO outreach_sends
         (phone, name, template, provider_message_id, status, error, reading_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        phone,
        name,
        PRO_REMINDER_TEMPLATE,
        messageId,
        status,
        error ? error.slice(0, 1000) : null,
        readingId,
      ],
    )
    .catch(() => {});
}

/** Send (or decide not to send) the reminder for one reading. */
export async function sendProReminder(readingId: string): Promise<ProReminderResult> {
  // Owner wants exactly one WhatsApp message per reader: the outreach
  // follow-up (pro_followup_v4) is the single send. The 10-minute reminder
  // stays off unless WHATSAPP_REMINDER_ENABLED=1.
  if (process.env.WHATSAPP_REMINDER_ENABLED !== "1") {
    return { sent: false, reason: "reminder_paused" };
  }
  if (!/^[0-9a-f-]{36}$/i.test(readingId)) return { sent: false, reason: "invalid_id" };

  await ensureOutreachTables();

  const [row] = await db
    .select({
      id: readings.id,
      userId: readings.userId,
      name: readings.fullName,
      phone: readings.whatsappPhone,
      notes: readings.notes,
      result: readings.result,
      premium: readings.premium,
      ultra: readings.ultra,
      marketingOptIn: readings.marketingOptIn,
      createdAt: readings.createdAt,
      membershipUntil: users.membershipUntil,
    })
    .from(readings)
    .leftJoin(users, eq(users.id, readings.userId))
    .where(eq(readings.id, readingId))
    .limit(1);

  if (!row) return { sent: false, reason: "not_found" };
  if (row.premium || row.ultra) return { sent: false, reason: "already_pro" };
  if (!row.marketingOptIn) return { sent: false, reason: "no_consent" };

  const phone = toIndiaTenDigits(row.phone);
  if (!phone) return { sent: false, reason: "no_phone" };

  const tenMinutesAgo = Date.now() - 10 * 60_000;
  if (row.createdAt && row.createdAt.getTime() > tenMinutesAgo) {
    return { sent: false, reason: "too_early" };
  }

  if (row.membershipUntil && row.membershipUntil.getTime() > Date.now()) {
    return { sent: false, reason: "member" };
  }

  if (await alreadySent(row.id)) return { sent: false, reason: "already_sent" };
  if (await phoneHasPaid(phone)) return { sent: false, reason: "paid_phone" };

  try {
    const messageId = await sendProReminderTemplate({
      to: phone,
      name: row.name,
      rashi: rashiLabel(row.result),
      problem: problemLabel(row.notes),
      url: proReminderUrl(row.id),
    });
    await recordSend(row.id, phone, row.name, "sent", messageId);
    return { sent: true };
  } catch (error) {
    const typed = error as WhatsAppSendError;
    if (typed?.status === 503) return { sent: false, reason: "not_configured" };
    const message = error instanceof Error ? error.message : String(error);
    await recordSend(row.id, phone, row.name, "error", null, message);
    return { sent: false, reason: "send_failed", error: message };
  }
}

/**
 * Cron entry point: find recently created free readings that are at least ten
 * minutes old and still have no reminder row, then send the template.
 */
export async function sendDueProReminders(
  options: { limit?: number; dryRun?: boolean } = {},
): Promise<ProReminderBatchResult> {
  if (process.env.WHATSAPP_REMINDER_ENABLED !== "1") {
    return { total: 0, sent: 0, skipped: 0, errors: 0, dryRun: options.dryRun === true };
  }
  const limit = Math.min(Math.max(Math.floor(options.limit ?? 40), 1), 100);
  const dryRun = options.dryRun === true;

  await ensureOutreachTables();

  const result = await pool.query<{
    id: string;
    full_name: string;
    whatsapp_phone: string;
    notes: string | null;
    result: unknown;
  }>(
    `SELECT r.id, r.full_name, r.whatsapp_phone, r.notes, r.result
       FROM readings r
       LEFT JOIN users u ON u.id = r.user_id
      WHERE r.premium = false
        AND r.ultra = false
        AND r.marketing_opt_in = true
        AND r.whatsapp_phone IS NOT NULL
        AND r.created_at <= now() - interval '10 minutes'
        AND r.created_at >= now() - interval '48 hours'
        AND (u.id IS NULL OR u.membership_until IS NULL OR u.membership_until <= now())
        AND NOT EXISTS (
          SELECT 1 FROM outreach_sends s
           WHERE s.reading_id = r.id AND s.template = $1
        )
        AND NOT EXISTS (
          SELECT 1 FROM payments p
           WHERE p.status = 'paid'
             AND right(regexp_replace(coalesce(p.customer_phone, ''), '[^0-9]', '', 'g'), 10)
               = right(regexp_replace(coalesce(r.whatsapp_phone, ''), '[^0-9]', '', 'g'), 10)
        )
        AND NOT EXISTS (
          SELECT 1 FROM readings pr
           WHERE (pr.premium = true OR pr.ultra = true)
             AND right(regexp_replace(coalesce(pr.whatsapp_phone, ''), '[^0-9]', '', 'g'), 10)
               = right(regexp_replace(coalesce(r.whatsapp_phone, ''), '[^0-9]', '', 'g'), 10)
        )
      ORDER BY r.created_at ASC
      LIMIT $2`,
    [PRO_REMINDER_TEMPLATE, limit],
  );

  if (dryRun) {
    return { total: result.rowCount ?? 0, sent: 0, skipped: 0, errors: 0, dryRun: true };
  }

  let sent = 0;
  let skipped = 0;
  let errors = 0;

  for (const row of result.rows) {
    const phone = toIndiaTenDigits(row.whatsapp_phone);
    if (!phone) {
      skipped += 1;
      continue;
    }
    if (await phoneHasPaid(phone)) {
      skipped += 1;
      continue;
    }
    try {
      const messageId = await sendProReminderTemplate({
        to: phone,
        name: row.full_name,
        rashi: rashiLabel(row.result),
        problem: problemLabel(row.notes),
        url: proReminderUrl(row.id),
      });
      await recordSend(row.id, phone, row.full_name, "sent", messageId);
      sent += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await recordSend(row.id, phone, row.full_name, "error", null, message);
      errors += 1;
    }
  }

  return {
    total: result.rowCount ?? 0,
    sent,
    skipped,
    errors,
    dryRun: false,
  };
}
