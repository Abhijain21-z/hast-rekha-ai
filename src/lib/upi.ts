/**
 * Direct-UPI helpers shared by the browser and the server.
 *
 * The payee VPA is deliberately NOT in this module: the server route adds it
 * and returns the finished `upi://` link, so the ID never appears in the page
 * HTML or the client bundle. These helpers only build the URL from a VPA that
 * the caller already has.
 */

/** How long the paywall waits after opening the UPI app before it unlocks (2 minutes). */
export const UPI_CONFIRM_DELAY_MS = 120_000;

/** Prefix that marks a payment row as a direct-UPI order (not a gateway order). */
export const UPI_ORDER_PREFIX = "hr_upi_";

/** Report plans that the direct-UPI flow may sell. */
export const UPI_REPORT_PLANS = ["pro", "bundle", "ultra"] as const;
export type UpiReportPlan = (typeof UPI_REPORT_PLANS)[number];

export function isUpiReportPlan(value: unknown): value is UpiReportPlan {
  return typeof value === "string" && (UPI_REPORT_PLANS as readonly string[]).includes(value);
}

export function isDirectUpiOrder(orderId: string): boolean {
  return orderId.startsWith(UPI_ORDER_PREFIX);
}

export interface UpiIntentInput {
  vpa: string;
  payeeName: string;
  amount: number;
  note: string;
  reference: string;
}

/**
 * Build a standard UPI deep link. `tr` is the transaction reference (our order
 * id) and `tn` is the note shown in the payer's UPI app.
 */
export function buildUpiIntent({ vpa, payeeName, amount, note, reference }: UpiIntentInput): string {
  const params = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note.slice(0, 50),
    tr: reference.slice(0, 35),
  });
  return `upi://pay?${params.toString()}`;
}
