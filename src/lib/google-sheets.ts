import { and, desc, eq, or, sql } from "drizzle-orm";
import { db, pool } from "@/db";
import { payments, readings, users } from "@/db/schema";
import { NAKSHATRAS, RASHIS } from "@/lib/content";
import { toIndiaTenDigits, toWhatsAppSheetNumber } from "@/lib/whatsapp";
import { ensureOutreachTables } from "./outreach-db";

/**
 * Google Sheet sync for free readers.
 *
 * The sheet is written through a small Google Apps Script web app
 * (`scripts/google-sheet-webhook.gs`). The app POSTs the complete, deduped
 * free-reader table; the script merges it into the "Free Users" tab by phone
 * (or Reading ID) and rewrites it newest-first, so retries never duplicate
 * rows and a plan upgrade updates the existing row in place.
 *
 * Required env vars:
 *   GOOGLE_SHEETS_WEBHOOK_URL     Apps Script /exec URL
 *   GOOGLE_SHEETS_WEBHOOK_SECRET  same secret as the script
 *   GOOGLE_SHEET_URL              optional, link shown in the owner dashboard
 */

export interface GoogleSheetsConfig {
  webhookUrl: string;
  secret: string;
  sheetUrl: string;
  configured: boolean;
}

/** Name of the Pro Users tab in the spreadsheet. */
export const PRO_USERS_SHEET_NAME = "Pro Users";

export const PRO_USERS_SHEET_HEADERS = [
  "Synced (IST)",
  "Created (IST)",
  "Name",
  "WhatsApp (10-digit)",
  "Email",
  "Birth Date",
  "Birth Time",
  "Place",
  "Plan",
  "Report Download Link",
  "Reading ID",
] as const;

export function getGoogleSheetsConfig(): GoogleSheetsConfig {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET?.trim() ?? "";
  const sheetUrl = process.env.GOOGLE_SHEET_URL?.trim() ?? "";
  return {
    webhookUrl,
    secret,
    sheetUrl,
    configured: Boolean(webhookUrl && secret),
  };
}

export const FREE_USERS_SHEET_NAME = "Free Users";

export const FREE_USERS_SHEET_HEADERS = [
  "Synced (IST)",
  "Created (IST)",
  "Name",
  "WhatsApp (10-digit)",
  "Email",
  "Birth Date",
  "Birth Time",
  "Place",
  "Gender",
  "Married",
  "Rashi",
  "Nakshatra",
  "Marketing Opt-in",
  "Follow-up Sent (IST)",
  "Source",
  "Reading ID",
  "User ID",
  "Plan Status",
] as const;

const IST_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function ist(value: Date | string | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return IST_FORMATTER.format(date).replace(",", "");
}

/** Keep a cell from being interpreted as a formula by Google Sheets. */
function sheetSafe(value: string | null | undefined): string {
  const text = value ?? "";
  return /^[=+\-@]/.test(text) ? ` ${text}` : text;
}

/**
 * Sheet value for Make.com / Meta WhatsApp: country code + 10-digit Indian
 * number, digits only (e.g. 919876543210). The sheet headers still say
 * "WhatsApp (10-digit)" so existing Make.com mappings do not break; only the
 * values gain the 91 country code.
 */
function whatsappSheetNumber(phone: string | null | undefined): string {
  return toWhatsAppSheetNumber(phone) ?? "";
}

function rashiLabel(index: unknown): string {
  if (typeof index !== "number" || !Number.isFinite(index)) return "";
  const rashi = RASHIS[((index % 12) + 12) % 12];
  return rashi ? `${rashi.name.hi} (${rashi.name.en})` : "";
}

function nakshatraLabel(index: unknown): string {
  if (typeof index !== "number" || !Number.isFinite(index)) return "";
  const nakshatra = NAKSHATRAS[((index % 27) + 27) % 27];
  return nakshatra ? `${nakshatra.name.hi} (${nakshatra.name.en})` : "";
}

export interface FreeUsersSheetData {
  headers: string[];
  rows: string[][];
  totalReadings: number;
  skippedPaid: number;
}

/**
 * Build the current reader table. One row per phone number (newest
 * reading wins), plus one row per reading when no phone/email exists.
 *
 * All readers are included (free + paid). The "Plan Status" column shows
 * whether the user has upgraded to Pro or Ultra.
 */
export async function buildFreeUsersSheetData(): Promise<FreeUsersSheetData> {
  const [readingRows, paidRows, memberRows] = await Promise.all([
    db
      .select({
        id: readings.id,
        userId: readings.userId,
        name: readings.fullName,
        phone: readings.whatsappPhone,
        email: users.email,
        birthDate: readings.birthDate,
        birthTime: readings.birthTime,
        placeName: readings.placeName,
        gender: readings.gender,
        married: readings.married,
        marketingOptIn: readings.marketingOptIn,
        followupSentAt: readings.followupSentAt,
        createdAt: readings.createdAt,
        result: readings.result,
        premium: readings.premium,
        ultra: readings.ultra,
      })
      .from(readings)
      .leftJoin(users, eq(users.id, readings.userId))
      .orderBy(desc(readings.createdAt))
      .limit(10_000),
    db
      .select({
        phone: payments.customerPhone,
        readingId: payments.readingId,
        plan: payments.plan,
      })
      .from(payments)
      .where(eq(payments.status, "paid")),
    db
      .select({ id: users.id })
      .from(users)
      .where(sql`${users.membershipUntil} > now()`),
  ]);

  // Plan label comes from the paid payment, not from `readings.ultra`: Pro now
  // includes the books, so fulfilment sets `ultra` for Pro buyers too.
  const paidPlanByPhone = new Map<string, "pro" | "ultra">();
  const paidPlanByReading = new Map<string, "pro" | "ultra">();
  for (const row of paidRows) {
    const plan: "pro" | "ultra" = row.plan === "ultra" ? "ultra" : "pro";
    const phone = toIndiaTenDigits(row.phone);
    if (phone && paidPlanByPhone.get(phone) !== "ultra") paidPlanByPhone.set(phone, plan);
    if (row.readingId && paidPlanByReading.get(row.readingId) !== "ultra") {
      paidPlanByReading.set(row.readingId, plan);
    }
  }

  const memberIds = new Set(memberRows.map((row) => row.id));

  const syncedAt = ist(new Date());
  const seen = new Set<string>();
  const rows: string[][] = [];
  let skippedPaid = 0;

  for (const row of readingRows) {
    const phone = toIndiaTenDigits(row.phone);

    // Paid plan wins; legacy unlocks (no payment row) fall back to the flags.
    const paidPlan =
      paidPlanByReading.get(row.id) ?? (phone ? paidPlanByPhone.get(phone) : undefined);
    let planStatus = "Free";
    if (paidPlan === "ultra") {
      planStatus = "Ultra";
    } else if (paidPlan) {
      planStatus = "Pro";
    } else if (row.userId && memberIds.has(row.userId)) {
      planStatus = "Pro";
    } else if (row.ultra) {
      planStatus = "Ultra";
    } else if (row.premium) {
      planStatus = "Pro";
    }

    const key = phone
      ? `phone:${phone}`
      : row.email
        ? `email:${row.email.toLowerCase()}`
        : `reading:${row.id}`;
    if (seen.has(key)) continue;
    seen.add(key);

    rows.push([
      syncedAt,
      ist(row.createdAt),
      sheetSafe(row.name),
      whatsappSheetNumber(phone),
      sheetSafe(row.email),
      row.birthDate ?? "",
      row.birthTime ?? "",
      sheetSafe(row.placeName),
      row.gender ?? "",
      row.married === true ? "Yes" : row.married === false ? "No" : "",
      rashiLabel(row.result?.moonRashi),
      nakshatraLabel(row.result?.nakshatra),
      row.marketingOptIn ? "Yes" : "No",
      row.followupSentAt ? ist(row.followupSentAt) : "No",
      row.userId ? "Account" : "Guest",
      row.id,
      row.userId ?? "",
      planStatus,
    ]);
  }

  return {
    headers: [...FREE_USERS_SHEET_HEADERS],
    rows,
    totalReadings: readingRows.length,
    skippedPaid,
  };
}

export interface SheetSyncResult {
  ok: boolean;
  configured: boolean;
  dryRun: boolean;
  rowCount: number;
  totalReadings: number;
  skippedPaid: number;
  syncedAt: string;
  sheetUrl: string;
  error?: string;
}

/**
 * POST the complete free-reader table to the Apps Script webhook. The script
 * merges by phone/Reading ID and rewrites the tab newest-first, so this is
 * safe to retry.
 */
export async function syncFreeUsersToSheet(
  options: { dryRun?: boolean } = {},
): Promise<SheetSyncResult> {
  const config = getGoogleSheetsConfig();
  const syncedAt = new Date().toISOString();
  const dryRun = options.dryRun === true;

  let data: FreeUsersSheetData;
  try {
    data = await buildFreeUsersSheetData();
  } catch (error) {
    return {
      ok: false,
      configured: config.configured,
      dryRun,
      rowCount: 0,
      totalReadings: 0,
      skippedPaid: 0,
      syncedAt,
      sheetUrl: config.sheetUrl,
      error: `database: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  const base: Omit<SheetSyncResult, "ok" | "error"> = {
    configured: config.configured,
    dryRun,
    rowCount: data.rows.length,
    totalReadings: data.totalReadings,
    skippedPaid: data.skippedPaid,
    syncedAt,
    sheetUrl: config.sheetUrl,
  };

  if (dryRun) {
    return { ...base, ok: true };
  }

  if (!config.configured) {
    return {
      ...base,
      ok: false,
      error: "GOOGLE_SHEETS_WEBHOOK_URL / GOOGLE_SHEETS_WEBHOOK_SECRET is not set",
    };
  }

  let runId: string | null = null;
  try {
    await ensureOutreachTables();
    const inserted = await pool.query<{ id: string }>(
      `INSERT INTO outreach_sync_runs (status) VALUES ('running') RETURNING id`,
    );
    runId = inserted.rows[0]?.id ?? null;
  } catch (error) {
    // The sync itself must not fail because the audit table could not be made.
    console.error(
      "[google-sheets] could not start sync log:",
      error instanceof Error ? error.message : error,
    );
  }

  try {
    const res = await fetch(config.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: config.secret,
        sheetName: FREE_USERS_SHEET_NAME,
        headers: data.headers,
        rows: data.rows,
        syncedAt,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const json = (await res.json().catch(() => null)) as
      | { ok?: boolean; count?: number; error?: string }
      | null;

    if (!res.ok || !json?.ok) {
      throw new Error(json?.error || `Google Sheet webhook returned ${res.status}`);
    }

    if (runId) {
      await pool
        .query(
          `UPDATE outreach_sync_runs SET status='success', row_count=$1, finished_at=now() WHERE id=$2`,
          [data.rows.length, runId],
        )
        .catch(() => {});
    }

    return { ...base, ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (runId) {
      await pool
        .query(
          `UPDATE outreach_sync_runs SET status='error', row_count=$1, error=$2, finished_at=now() WHERE id=$3`,
          [data.rows.length, message.slice(0, 1000), runId],
        )
        .catch(() => {});
    }
    return { ...base, ok: false, error: message };
  }
}

export interface ProUsersSheetData {
  headers: string[];
  rows: string[][];
  totalPro: number;
}

/**
 * Build the Pro / Ultra buyer table. One row per reading that has been
 * unlocked to Pro/Ultra (or has a paid payment). Each row includes a permanent
 * PDF download link (`/api/report/<token>`) when a report PDF token exists.
 */
export async function buildProUsersSheetData(): Promise<ProUsersSheetData> {
  const [proReadings, paidRows, chunkRows] = await Promise.all([
    db
      .select({
        id: readings.id,
        userId: readings.userId,
        name: readings.fullName,
        phone: readings.whatsappPhone,
        email: users.email,
        birthDate: readings.birthDate,
        birthTime: readings.birthTime,
        placeName: readings.placeName,
        premium: readings.premium,
        ultra: readings.ultra,
        createdAt: readings.createdAt,
      })
      .from(readings)
      .leftJoin(users, eq(users.id, readings.userId))
      .where(or(eq(readings.premium, true), eq(readings.ultra, true)))
      .orderBy(desc(readings.createdAt))
      .limit(10_000),
    db
      .select({
        readingId: payments.readingId,
        plan: payments.plan,
        status: payments.status,
      })
      .from(payments)
      .where(eq(payments.status, "paid")),
    db
      .select({
        readingId: sql<string>`c.reading_id`,
        token: sql<string>`c.token`,
      })
      .from(sql`reading_report_chunks c`),
  ]);

  const paidByReading = new Map<string, string>();
  for (const row of paidRows) {
    if (row.readingId && row.status === "paid" && !paidByReading.has(row.readingId)) {
      paidByReading.set(row.readingId, row.plan);
    }
  }

  const tokenByReading = new Map<string, string>();
  for (const row of chunkRows) {
    if (row.readingId && row.token && !tokenByReading.has(row.readingId)) {
      tokenByReading.set(row.readingId, row.token);
    }
  }

  const seen = new Set<string>();
  const rows: string[][] = [];
  const syncedAt = ist(new Date());

  for (const row of proReadings) {
    const paidPlan = paidByReading.get(row.id);
    const plan =
      paidPlan === "ultra" ? "Ultra" : paidPlan ? "Pro" : row.ultra ? "Ultra" : "Pro";
    const token = tokenByReading.get(row.id);
    const downloadLink = token ? `https://hastrekhaai.online/api/report/${token}` : "";
    const key = row.userId ?? row.id;
    if (seen.has(key)) continue;
    seen.add(key);

    rows.push([
      syncedAt,
      ist(row.createdAt),
      sheetSafe(row.name),
      whatsappSheetNumber(row.phone),
      sheetSafe(row.email),
      row.birthDate ?? "",
      row.birthTime ?? "",
      sheetSafe(row.placeName),
      plan,
      downloadLink,
      row.id,
    ]);
  }

  return {
    headers: [...PRO_USERS_SHEET_HEADERS],
    rows,
    totalPro: rows.length,
  };
}

export interface ProSheetSyncResult {
  ok: boolean;
  configured: boolean;
  dryRun: boolean;
  rowCount: number;
  totalPro: number;
  syncedAt: string;
  sheetUrl: string;
  /** Dry run only: the reading ids behind the rows, for owner-side support. */
  readingIds?: string[];
  error?: string;
}

/**
 * POST the Pro/Ultra buyer table to the Apps Script webhook under the
 * "Pro Users" tab. The script merges by phone/Reading ID, so retries never
 * duplicate rows.
 */
export async function syncProUsersToSheet(
  options: { dryRun?: boolean } = {},
): Promise<ProSheetSyncResult> {
  const config = getGoogleSheetsConfig();
  const syncedAt = new Date().toISOString();
  const dryRun = options.dryRun === true;

  let data: ProUsersSheetData;
  try {
    data = await buildProUsersSheetData();
  } catch (error) {
    return {
      ok: false,
      configured: config.configured,
      dryRun,
      rowCount: 0,
      totalPro: 0,
      syncedAt,
      sheetUrl: config.sheetUrl,
      error: `database: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  const base: Omit<ProSheetSyncResult, "ok" | "error"> = {
    configured: config.configured,
    dryRun,
    rowCount: data.rows.length,
    totalPro: data.totalPro,
    syncedAt,
    sheetUrl: config.sheetUrl,
  };

  if (dryRun) return { ...base, ok: true, readingIds: data.rows.map((row) => row[10]) };

  if (!config.configured) {
    return {
      ...base,
      ok: false,
      error: "GOOGLE_SHEETS_WEBHOOK_URL / GOOGLE_SHEETS_WEBHOOK_SECRET is not set",
    };
  }

  let runId: string | null = null;
  try {
    await ensureOutreachTables();
    const inserted = await pool.query<{ id: string }>(
      `INSERT INTO outreach_sync_runs (status) VALUES ('running') RETURNING id`,
    );
    runId = inserted.rows[0]?.id ?? null;
  } catch (error) {
    console.error(
      "[google-sheets] could not start Pro sync log:",
      error instanceof Error ? error.message : error,
    );
  }

  try {
    const res = await fetch(config.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: config.secret,
        sheetName: PRO_USERS_SHEET_NAME,
        headers: data.headers,
        rows: data.rows,
        syncedAt,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const json = (await res.json().catch(() => null)) as
      | { ok?: boolean; count?: number; error?: string }
      | null;

    if (!res.ok || !json?.ok) {
      throw new Error(json?.error || `Google Sheet webhook returned ${res.status}`);
    }

    if (runId) {
      await pool
        .query(
          `UPDATE outreach_sync_runs SET status='success', row_count=$1, finished_at=now() WHERE id=$2`,
          [data.rows.length, runId],
        )
        .catch(() => {});
    }

    return { ...base, ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (runId) {
      await pool
        .query(
          `UPDATE outreach_sync_runs SET status='error', row_count=$1, error=$2, finished_at=now() WHERE id=$3`,
          [data.rows.length, message.slice(0, 1000), runId],
        )
        .catch(() => {});
    }
    return { ...base, ok: false, error: message };
  }
}

export interface LastSheetSync {
  startedAt: string;
  finishedAt: string | null;
  rowCount: number;
  status: string;
  error: string | null;
}

/** Latest sync run for the owner dashboard; null when nothing has run yet. */
export async function getLastSheetSync(): Promise<LastSheetSync | null> {
  try {
    await ensureOutreachTables();
    const result = await pool.query<{
      started_at: Date | string;
      finished_at: Date | string | null;
      row_count: number;
      status: string;
      error: string | null;
    }>(
      `SELECT started_at, finished_at, row_count, status, error
       FROM outreach_sync_runs
       ORDER BY started_at DESC
       LIMIT 1`,
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      startedAt:
        row.started_at instanceof Date ? row.started_at.toISOString() : String(row.started_at),
      finishedAt:
        row.finished_at instanceof Date ? row.finished_at.toISOString() : row.finished_at,
      rowCount: row.row_count,
      status: row.status,
      error: row.error,
    };
  } catch {
    return null;
  }
}
