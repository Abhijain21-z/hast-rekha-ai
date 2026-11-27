"use client";

/**
 * Browser-side state for a direct-UPI payment.
 *
 * The paywall saves the pending order in localStorage before it hands the
 * browser to the UPI app. If the tab reloads, or the modal is closed while the
 * timer is running, the reading page can finish the same confirmation instead
 * of asking the reader to pay again.
 */

export interface PendingUpiPayment {
  paymentId: string;
  readingId: string;
  plan: string;
  /** Unix ms when the UPI app was opened. */
  startedAt: number;
  /** Server-provided wait before the unlock is treated as successful. */
  confirmAfterMs: number;
}

export interface UpiConfirmResult {
  ok: boolean;
  status?: string;
  readingId?: string | null;
  plan?: string;
  amount?: number;
  retryAfterMs?: number;
  error?: string;
}

const STORAGE_KEY = "hr-upi-pending";
/** A stale entry older than this is ignored instead of unlocking days later. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

function isPending(value: unknown): value is PendingUpiPayment {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<PendingUpiPayment>;
  return (
    typeof row.paymentId === "string" &&
    row.paymentId.startsWith("hr_upi_") &&
    typeof row.readingId === "string" &&
    typeof row.plan === "string" &&
    typeof row.startedAt === "number" &&
    Number.isFinite(row.startedAt) &&
    typeof row.confirmAfterMs === "number" &&
    Number.isFinite(row.confirmAfterMs)
  );
}

export function savePendingUpi(payment: PendingUpiPayment): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payment));
  } catch {
    // Private mode / quota — the timer in the open paywall still works.
  }
}

export function readPendingUpi(readingId?: string): PendingUpiPayment | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPending(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() - parsed.startedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (readingId && parsed.readingId !== readingId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Remove the saved entry, but only when it matches the caller's id(s). */
export function clearPendingUpi(paymentId?: string, readingId?: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (isPending(parsed)) {
      if (paymentId && parsed.paymentId !== paymentId) return;
      if (readingId && parsed.readingId !== readingId) return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function upiRemainingMs(payment: PendingUpiPayment): number {
  return Math.max(0, payment.startedAt + payment.confirmAfterMs - Date.now());
}

export async function confirmUpiPayment(paymentId: string): Promise<UpiConfirmResult> {
  try {
    const res = await fetch("/api/payments/upi/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as UpiConfirmResult;
    if (res.ok && data.status === "PAID") return { ...data, ok: true };
    if (res.status === 425 && data.status === "PENDING") return { ...data, ok: false };
    return {
      ...data,
      ok: false,
      error: data.error || "Payment could not be confirmed. Please try again.",
    };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
