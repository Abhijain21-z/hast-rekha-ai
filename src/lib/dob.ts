/**
 * Date-of-birth helpers shared by the form inputs and display formatting.
 *
 * The API and database store dates as ISO `YYYY-MM-DD`. Readers in India type
 * and read them as `dd/mm/yyyy`, so every on-screen DOB field and label uses
 * that order regardless of the browser's own locale.
 */

const MIN_YEAR = 1800;
const MAX_YEAR = 2100;

/** Convert an ISO date (or ISO timestamp) to `dd/mm/yyyy`, or "" if invalid. */
export function formatIsoAsDdMmYyyy(iso: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec((iso ?? "").trim());
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Parse a typed/pasted `dd/mm/yyyy` string into strict ISO `YYYY-MM-DD`.
 * Rejects impossible calendar dates (31 Feb, month 13, etc.) and years
 * outside the range the forms accept. Returns "" when incomplete or invalid.
 */
export function parseDdMmYyyyToIso(text: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return "";
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < MIN_YEAR || year > MAX_YEAR) return "";
  if (month < 1 || month > 12) return "";
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) return "";
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/** Keep only up to 8 digits and insert `/` after the day and month. */
export function maskDobInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}
