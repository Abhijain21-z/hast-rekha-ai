import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./site";

/**
 * WhatsApp helpers.
 *
 * Sending is intentionally env-gated: nothing leaves the server until both
 * WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set, and Meta has
 * approved the rashifal template. The rest of the app can safely ship before
 * those credentials exist.
 */

export const DAILY_TEMPLATE_NAME = "rashifal_3day";
export const DAILY_TEMPLATE_LANG = "hi";

export interface WhatsAppConfig {
  token: string;
  phoneNumberId: string;
  apiVersion: string;
  configured: boolean;
}

export interface WhatsAppTemplateComponent {
  type: "body";
  parameters: { type: "text"; text: string }[];
}

export class WhatsAppSendError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "WhatsAppSendError";
  }
}

/** Strip a number down to the 10-digit Indian mobile form, or return null. */
function extractTenDigits(input: string | null | undefined): string | null {
  if (typeof input !== "string" || !input) return null;
  const digits = input.replace(/\D/g, "");
  let ten: string | null = null;
  if (digits.length === 10) ten = digits;
  else if (digits.length === 11 && digits.startsWith("0")) ten = digits.slice(1);
  else if (digits.length === 12 && digits.startsWith("91")) ten = digits.slice(2);
  else if (digits.length === 13 && digits.startsWith("091")) ten = digits.slice(3);
  return ten && /^[6-9]\d{9}$/.test(ten) ? ten : null;
}

/** 9876543210 / +91 98765 43210 / 09876543210 -> 919876543210 */
export function normalizeWhatsAppPhone(input: string | null | undefined): string | null {
  const ten = extractTenDigits(input);
  return ten ? `91${ten}` : null;
}

/**
 * Meta's inbound `from` / status `recipient_id` is already digits-only, but
 * Make.com and manual admin input can be looser. Accept 10-digit Indian
 * numbers, +91 forms, and any other 8-15 digit international number.
 */
export function normalizeWaId(input: string | null | undefined): string | null {
  if (typeof input !== "string") return null;
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;
  const ten = extractTenDigits(digits);
  if (ten) return `91${ten}`;
  if (digits.length >= 8 && digits.length <= 15) return digits;
  return null;
}

/** Inbound WhatsApp senders arrive as 919876543210 -> 9876543210. */
export function toIndiaTenDigits(input: string | null | undefined): string | null {
  return extractTenDigits(input);
}

/**
 * Google Sheet / Make.com recipient format: 91 + 10-digit Indian number,
 * digits only (e.g. 919876543210). Safe to run repeatedly; 91-prefixed input
 * does not get a second 91.
 */
export function toWhatsAppSheetNumber(
  input: string | null | undefined,
): string | null {
  const ten = extractTenDigits(input);
  return ten ? `91${ten}` : null;
}

/** 919876543210 -> 9876543210; international numbers return null. */
export function phoneFromWaId(input: string | null | undefined): string | null {
  const waId = normalizeWaId(input);
  return waId ? extractTenDigits(waId) : null;
}

/** The personalized click-through link used in the twice-weekly reminder. */
export function buildDailyRashifalUrl(rashiKey: string): string {
  const url = new URL("/rashifal", SITE_URL);
  url.searchParams.set("sign", rashiKey);
  url.searchParams.set("utm_source", "whatsapp");
  url.searchParams.set("utm_medium", "weekly");
  url.searchParams.set("utm_campaign", "rashifal_reminder");
  return url.toString();
}

/** Today's calendar date in India, matching the rashifal page's date. */
export { istDateKey } from "./rashifal";

/** Stable 32-bit FNV-1a hash, used only to assign reminder days. */
function stableHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Two reminder weekdays per subscriber, `0 = Monday … 6 = Sunday`.
 *
 * The days come from the subscriber id, so they are stable across cron runs:
 * `d` and `d + 3`. Every reader gets two different days, three or four days
 * apart, and the cohort is spread evenly across the week (each weekday carries
 * roughly 2/7 of subscribers).
 */
export function rashifalWeekdays(subscriberId: string): [number, number] {
  const first = stableHash(subscriberId) % 7;
  return [first, (first + 3) % 7];
}

/** `0 = Monday … 6 = Sunday` for an India date key (`YYYY-MM-DD`). */
export function istWeekday(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

/** True when today is one of the subscriber's two assigned reminder days. */
export function isRashifalDay(subscriberId: string, dateKey: string): boolean {
  const weekday = istWeekday(dateKey);
  return rashifalWeekdays(subscriberId).includes(weekday);
}

/** Recognize the opt-out replies we advertise in the template and privacy page. */
export function isStopMessage(text: string | null | undefined): boolean {
  if (typeof text !== "string" || !text) return false;
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[.!?,]+$/g, "")
    .replace(/\s+/g, " ");
  return /^(stop|unsubscribe|opt out|band|band karo|बंद|बंद करो|रोको)$/i.test(cleaned);
}

/** Recognize the "START" reply promised by the opt-out confirmation. */
export function isStartMessage(text: string | null | undefined): boolean {
  if (typeof text !== "string" || !text) return false;
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[.!?,]+$/g, "")
    .replace(/\s+/g, " ");
  return /^(start|resume|opt in|shuru|shuru karo|शुरू|शुरू करो|फिर से शुरू)$/i.test(cleaned);
}

/** Meta signs webhook bodies with HMAC-SHA256; verify before trusting STOP replies. */
export function verifyMetaSignature(
  rawBody: string,
  signature: string | null | undefined,
  secret: string,
): boolean {
  if (!signature || !secret || !signature.startsWith("sha256=")) return false;
  const received = signature.slice("sha256=".length);
  if (!/^[a-f0-9]{64}$/i.test(received)) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  try {
    return timingSafeEqual(Buffer.from(received, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

/** Meta body parameters: {{1}} name, {{2}} rashi, {{3}} personalized link. */
export function buildDailyTemplateComponents(
  name: string,
  rashiName: string,
  url: string,
): WhatsAppTemplateComponent[] {
  return [
    {
      type: "body",
      parameters: [
        { type: "text", text: name },
        { type: "text", text: rashiName },
        { type: "text", text: url },
      ],
    },
  ];
}

export function getWhatsAppConfig(): WhatsAppConfig {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || "v23.0";
  return {
    token,
    phoneNumberId,
    apiVersion,
    configured: Boolean(token && phoneNumberId),
  };
}

export function whatsappConfigured(): boolean {
  return getWhatsAppConfig().configured;
}

export interface SendDailyRashifalInput {
  /** 10-digit Indian number or any format normalizeWhatsAppPhone accepts. */
  to: string;
  name: string;
  rashiName: string;
  url: string;
  templateName?: string;
  languageCode?: string;
}

/**
 * Send one approved template through Meta's WhatsApp Cloud API. Shared by the
 * daily rashifal and the transactional Pro-report message.
 */
async function sendTemplate(
  to: string,
  templateName: string,
  languageCode: string,
  components: WhatsAppTemplateComponent[],
): Promise<string> {
  const config = getWhatsAppConfig();
  if (!config.configured) {
    throw new WhatsAppSendError(503, "WhatsApp sender is not configured");
  }

  const body = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: languageCode },
      components,
    },
  };

  const res = await fetch(
    `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    },
  );

  const json = (await res.json().catch(() => null)) as
    | { messages?: { id?: string }[]; error?: { message?: string } }
    | null;

  if (!res.ok) {
    throw new WhatsAppSendError(
      res.status,
      json?.error?.message || `WhatsApp API returned ${res.status}`,
    );
  }

  const messageId = json?.messages?.[0]?.id;
  if (!messageId) {
    throw new WhatsAppSendError(502, "WhatsApp API did not return a message id");
  }
  return messageId;
}

/**
 * Send a free-form text message to a raw Meta wa_id. Unlike
 * `sendTextMessage`, this accepts international numbers too, which the live
 * inbox needs for manual replies.
 */
export async function sendTextMessageToWaId(to: string, body: string): Promise<string> {
  const config = getWhatsAppConfig();
  if (!config.configured) {
    throw new WhatsAppSendError(503, "WhatsApp sender is not configured");
  }
  const waId = normalizeWaId(to);
  if (!waId) throw new WhatsAppSendError(400, "Invalid WhatsApp number");
  const res = await fetch(
    `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: waId,
        type: "text",
        text: { body: body.slice(0, 4096) },
      }),
      signal: AbortSignal.timeout(10_000),
    },
  );
  const json = (await res.json().catch(() => null)) as
    | { messages?: { id?: string }[]; error?: { message?: string } }
    | null;
  if (!res.ok) {
    throw new WhatsAppSendError(
      res.status,
      json?.error?.message || `WhatsApp API returned ${res.status}`,
    );
  }
  const id = json?.messages?.[0]?.id;
  if (!id) throw new WhatsAppSendError(502, "WhatsApp API did not return a message id");
  return id;
}

/**
 * Send a free-form text message via WhatsApp Cloud API.
 * Used for AI chatbot replies (within 24-hour window).
 */
export async function sendTextMessage(to: string, body: string): Promise<string> {
  const normalized = normalizeWhatsAppPhone(to);
  if (!normalized) throw new Error("Invalid phone number");
  return sendTextMessageToWaId(normalized, body);
}

export async function sendDailyRashifalTemplate(input: SendDailyRashifalInput): Promise<string> {
  const config = getWhatsAppConfig();
  if (!config.configured) {
    throw new WhatsAppSendError(503, "WhatsApp sender is not configured");
  }

  const to = normalizeWhatsAppPhone(input.to);
  if (!to) throw new WhatsAppSendError(400, "Invalid WhatsApp number");

  const templateName =
    input.templateName?.trim() ||
    process.env.WHATSAPP_RASHIFAL_TEMPLATE_NAME?.trim() ||
    process.env.WHATSAPP_DAILY_TEMPLATE_NAME?.trim() ||
    DAILY_TEMPLATE_NAME;
  const languageCode =
    input.languageCode?.trim() ||
    process.env.WHATSAPP_DAILY_TEMPLATE_LANG?.trim() ||
    DAILY_TEMPLATE_LANG;

  return sendTemplate(
    to,
    templateName,
    languageCode,
    buildDailyTemplateComponents(
      input.name.slice(0, 60),
      input.rashiName.slice(0, 60),
      input.url,
    ),
  );
}

export interface SendProReportInput {
  /** The payer's number, in any format normalizeWhatsAppPhone accepts. */
  to: string;
  name: string;
  url: string;
  templateName?: string;
  languageCode?: string;
}

/**
 * Transactional Pro-report link. Meta utility template parameters:
 * {{1}} first name, {{2}} private report URL. The template must be approved
 * before this can deliver; until then the send throws and the caller logs it
 * without touching the unlocked report.
 */
export async function sendProReportTemplate(input: SendProReportInput): Promise<string> {
  const to = normalizeWhatsAppPhone(input.to);
  if (!to) throw new WhatsAppSendError(400, "Invalid WhatsApp number");

  const templateName =
    input.templateName?.trim() ||
    process.env.WHATSAPP_REPORT_TEMPLATE_NAME?.trim() ||
    "pro_report_ready";
  const languageCode =
    input.languageCode?.trim() ||
    process.env.WHATSAPP_REPORT_TEMPLATE_LANG?.trim() ||
    DAILY_TEMPLATE_LANG;

  return sendTemplate(to, templateName, languageCode, [
    {
      type: "body",
      parameters: [
        { type: "text", text: input.name.slice(0, 60) },
        { type: "text", text: input.url },
      ],
    },
  ]);
}

/**
 * Ten-minute nudge for a free reading that is still locked.
 *
 * Uses a WhatsApp utility/marketing template approved by Meta:
 * {{1}} first name, {{2}} Moon-sign rashi, {{3}} the reader's chosen problem,
 * {{4}} the private unlock link. The approved template body keeps the ₹101
 * price fixed, so the price can never drift from the website.
 */
export async function sendProReminderTemplate(input: {
  to: string;
  name: string;
  rashi: string;
  problem: string;
  url: string;
  templateName?: string;
  languageCode?: string;
}): Promise<string> {
  const to = normalizeWhatsAppPhone(input.to);
  if (!to) throw new WhatsAppSendError(400, "Invalid WhatsApp number");

  const templateName =
    input.templateName?.trim() ||
    process.env.WHATSAPP_PRO_REMINDER_TEMPLATE_NAME?.trim() ||
    "pro_reminder_10min";
  const languageCode =
    input.languageCode?.trim() ||
    process.env.WHATSAPP_PRO_REMINDER_TEMPLATE_LANG?.trim() ||
    DAILY_TEMPLATE_LANG;

  return sendTemplate(to, templateName, languageCode, [
    {
      type: "body",
      parameters: [
        { type: "text", text: input.name.slice(0, 60) },
        { type: "text", text: input.rashi.slice(0, 60) },
        { type: "text", text: input.problem.slice(0, 120) },
        { type: "text", text: input.url },
      ],
    },
  ]);
}

/**
 * Follow-up message for free readers who opted into marketing.
 * Uses a WhatsApp marketing template (must be approved by Meta first).
 *
 * The plan details (₹101 Pro, with both free books and the 300+ Granth
 * library) live inside the approved template body, and the "Plan dekhein" URL
 * button is static, so this call only fills {{1}} with the reader's name.
 * The ₹201 47 Upay e-book bundle is paused until that e-book is ready.
 */
export async function sendProFollowUpTemplate(input: {
  to: string;
  name: string;
  templateName?: string;
  languageCode?: string;
}): Promise<string> {
  const to = normalizeWhatsAppPhone(input.to);
  if (!to) throw new WhatsAppSendError(400, "Invalid WhatsApp number");

  const templateName =
    input.templateName?.trim() ||
    process.env.WHATSAPP_PRO_FOLLOWUP_TEMPLATE_NAME?.trim() ||
    "pro_followup_v4";
  const languageCode =
    input.languageCode?.trim() ||
    process.env.WHATSAPP_PRO_FOLLOWUP_TEMPLATE_LANG?.trim() ||
    DAILY_TEMPLATE_LANG;

  return sendTemplate(to, templateName, languageCode, [
    {
      type: "body",
      parameters: [{ type: "text", text: input.name.slice(0, 60) }],
    },
  ]);
}
