import { pool } from "@/db";
import { toIndiaTenDigits } from "@/lib/whatsapp";
import { ensureOutreachTables } from "./outreach-db";

/**
 * Marks a phone as having received the Pro follow-up.
 *
 * The Google Sheet is rewritten from `readings.followup_sent_at`, so an
 * external sender (Make.com) must call this after a successful WhatsApp send.
 * Without it the next sheet sync writes "No" again and the same reader can be
 * messaged twice.
 *
 * `followup_sent_at` keeps the first successful send time; a later duplicate
 * send never moves the timestamp forward.
 */

export interface MarkFollowupInput {
  phone: string;
  name?: string | null;
  template?: string | null;
  providerMessageId?: string | null;
  sentAt?: Date;
}

export interface MarkFollowupResult {
  /** Normalized 10-digit number, or null when the input is not a valid mobile. */
  phone: string | null;
  /** Number of readings rows that now carry a follow-up timestamp. */
  updated: number;
  /** True when this call added an audit row (false for a provider-id replay). */
  inserted: boolean;
}

export async function markFollowupSent(
  input: MarkFollowupInput,
): Promise<MarkFollowupResult> {
  const phone = toIndiaTenDigits(input.phone);
  if (!phone) return { phone: null, updated: 0, inserted: false };

  const sentAt = input.sentAt && !Number.isNaN(input.sentAt.getTime())
    ? input.sentAt
    : new Date();
  const template = (input.template ?? "").trim() || "pro_followup_v4";
  const providerMessageId = input.providerMessageId?.trim() || null;

  await ensureOutreachTables().catch((error) => {
    console.error(
      "[outreach] could not ensure audit tables:",
      error instanceof Error ? error.message : error,
    );
  });

  const updated = await pool.query(
    `UPDATE readings
        SET followup_sent_at = COALESCE(followup_sent_at, $2),
            updated_at = now()
      WHERE premium = false
        AND ultra = false
        AND right(regexp_replace(coalesce(whatsapp_phone, ''), '[^0-9]', '', 'g'), 10) = $1`,
    [phone, sentAt],
  );

  let inserted = false;
  try {
    const audit = providerMessageId
      ? await pool.query(
          `INSERT INTO outreach_sends
             (phone, name, template, provider_message_id, status, sent_at)
           SELECT $1, $2, $3, $4, 'sent', $5
            WHERE NOT EXISTS (
              SELECT 1 FROM outreach_sends WHERE provider_message_id = $4
            )`,
          [phone, input.name ?? null, template, providerMessageId, sentAt],
        )
      : await pool.query(
          `INSERT INTO outreach_sends
             (phone, name, template, provider_message_id, status, sent_at)
           VALUES ($1, $2, $3, NULL, 'sent', $4)`,
          [phone, input.name ?? null, template, sentAt],
        );
    inserted = (audit.rowCount ?? 0) > 0;
  } catch (error) {
    // The timestamp is the source of truth; a failed audit insert must not
    // fail the Make.com callback and trigger a retry.
    console.error(
      "[outreach] could not write outreach_sends:",
      error instanceof Error ? error.message : error,
    );
  }

  return { phone, updated: updated.rowCount ?? 0, inserted };
}
