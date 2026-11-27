/**
 * Server-only direct-UPI configuration.
 *
 * Import this module only from route handlers / server components. It holds the
 * payee VPA, which must never reach the browser bundle. The client receives a
 * finished `upi://` intent from /api/payments/upi/intent instead.
 */
import { buildUpiIntent, UPI_CONFIRM_DELAY_MS } from "./upi";

/**
 * The owner's UPI ID. `UPI_PAYEE_VPA` can override it without a code change;
 * the fallback keeps production working if the env var is not set.
 */
export const UPI_PAYEE_VPA = (process.env.UPI_PAYEE_VPA || "9522333669@JIO").trim();
export const UPI_PAYEE_NAME = (process.env.UPI_PAYEE_NAME || "Hast Rekha AI").trim();

/**
 * The "payment assumed successful" delay. Forty seconds by default, matching
 * the owner's instruction. `UPI_CONFIRM_DELAY_MS` can override it.
 */
export const UPI_CONFIRM_AFTER_MS = Math.max(
  5_000,
  Number(process.env.UPI_CONFIRM_DELAY_MS) || UPI_CONFIRM_DELAY_MS,
);

export function directUpiIntent(input: { amount: number; note: string; reference: string }): string {
  return buildUpiIntent({
    vpa: UPI_PAYEE_VPA,
    payeeName: UPI_PAYEE_NAME,
    ...input,
  });
}
