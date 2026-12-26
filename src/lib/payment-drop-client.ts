"use client";

/**
 * Browser-side state for the staged payment-drop offers.
 *
 * When a reader backs out before paying (closes the paywall, presses Back from
 * PhonePe, or returns without a completed payment), the reading page shows a
 * single one-time offer:
 *   1. SAVE50 — Pro report at ₹51 (5-minute timer)
 *   2. a private review/feedback ask
 *
 * The highest stage already shown is stored per reading so reloads and Back
 * presses continue the ladder instead of repeating the first offer. Nothing
 * here unlocks a report; every price is re-validated on the server.
 */

export const PAYMENT_DROP_WINDOW_MS = 5 * 60 * 1000;

export type PaymentDropStage = 1 | 2 | 3;

const STORAGE_PREFIX = "hr-payment-drop:";
/** A stale cycle older than this starts fresh instead of nagging days later. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** In-memory mirror so a blocked localStorage cannot loop the first offer. */
const memoryStages = new Map<string, { stage: number; at: number }>();

/** Fired by any paywall modal when the reader dismisses it without paying. */
export const PAYWALL_DISMISSED_EVENT = "hr:paywall-dismissed";
/** Fired by the drop flow to quietly close any open paywall underneath it. */
export const PAYWALL_FORCE_CLOSE_EVENT = "hr:paywall-force-close";

export interface PaywallLifecycleDetail {
  readingId: string;
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function freshMemoryStage(key: string): number {
  const entry = memoryStages.get(key);
  if (!entry) return 0;
  if (Date.now() - entry.at > MAX_AGE_MS) {
    memoryStages.delete(key);
    return 0;
  }
  return Math.max(0, Math.min(3, Math.floor(entry.stage)));
}

function lifecycleEvent(name: string, readingId: string): CustomEvent<PaywallLifecycleDetail> {
  return new CustomEvent<PaywallLifecycleDetail>(name, { detail: { readingId } });
}

export function emitPaywallDismissed(readingId: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(lifecycleEvent(PAYWALL_DISMISSED_EVENT, readingId));
}

export function emitPaywallForceClose(readingId: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(lifecycleEvent(PAYWALL_FORCE_CLOSE_EVENT, readingId));
}

export function onPaywallDismissed(handler: (readingId: string) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<Partial<PaywallLifecycleDetail>>).detail;
    if (typeof detail?.readingId === "string") handler(detail.readingId);
  };
  window.addEventListener(PAYWALL_DISMISSED_EVENT, listener);
  return () => window.removeEventListener(PAYWALL_DISMISSED_EVENT, listener);
}

export function onPaywallForceClose(handler: (readingId: string) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<Partial<PaywallLifecycleDetail>>).detail;
    if (typeof detail?.readingId === "string") handler(detail.readingId);
  };
  window.addEventListener(PAYWALL_FORCE_CLOSE_EVENT, listener);
  return () => window.removeEventListener(PAYWALL_FORCE_CLOSE_EVENT, listener);
}

/**
 * The next offer stage after `shown` has already been displayed for this
 * reading: none → 2 (SAVE50, the single offer), 2 → 3 (review), 3 → null
 * (done). Stage 1 was the retired SAVE20 step; a legacy stored 1 still
 * advances to SAVE50.
 */
export function nextPaymentDropStage(shown: number): PaymentDropStage | null {
  if (!Number.isFinite(shown) || shown < 2) return 2;
  if (shown < 3) return 3;
  return null;
}

/** Highest drop stage shown for this reading (0 when none). */
export function paymentDropStageShown(readingId: string): number {
  const key = STORAGE_PREFIX + readingId;
  const fromMemory = freshMemoryStage(key);
  const ls = storage();
  if (!ls) return fromMemory;
  try {
    const raw = ls.getItem(key);
    if (!raw) return fromMemory;
    const parsed = JSON.parse(raw) as { stage?: unknown; at?: unknown };
    if (
      typeof parsed.stage !== "number" ||
      !Number.isFinite(parsed.stage) ||
      typeof parsed.at !== "number" ||
      !Number.isFinite(parsed.at)
    ) {
      ls.removeItem(key);
      return fromMemory;
    }
    if (Date.now() - parsed.at > MAX_AGE_MS) {
      ls.removeItem(key);
      return 0;
    }
    return Math.max(fromMemory, Math.max(0, Math.min(3, Math.floor(parsed.stage))));
  } catch {
    try {
      ls.removeItem(key);
    } catch {
      // Ignore.
    }
    return fromMemory;
  }
}

/** Record that `stage` has been shown for this reading. */
export function markPaymentDropStage(readingId: string, stage: PaymentDropStage): void {
  const key = STORAGE_PREFIX + readingId;
  const at = Date.now();
  memoryStages.set(key, { stage, at });
  const ls = storage();
  if (!ls) return;
  try {
    ls.setItem(key, JSON.stringify({ stage, at }));
  } catch {
    // Private mode / quota — the in-memory ladder still works for this visit.
  }
}

/** Clear the ladder once the reader pays or the reading unlocks. */
export function clearPaymentDropStage(readingId: string): void {
  const key = STORAGE_PREFIX + readingId;
  memoryStages.delete(key);
  const ls = storage();
  if (!ls) return;
  try {
    ls.removeItem(key);
  } catch {
    // Ignore.
  }
}

const OFFER_PREFIX = "hr-payment-drop-offer:";
const memoryOffers = new Map<string, number>();

/**
 * Persist the SAVE50 window end so the sticky buy bar can keep the ₹51
 * price (with countdown) alive after the offer popup is dismissed.
 */
export function markSave50Offer(readingId: string, expiresAt: number): void {
  memoryOffers.set(readingId, expiresAt);
  const ls = storage();
  if (!ls) return;
  try {
    ls.setItem(OFFER_PREFIX + readingId, String(expiresAt));
  } catch {
    // Private mode: the in-memory mirror still covers this visit.
  }
}

/** Saved SAVE50 expiry for this reading, or null when absent/expired. */
export function readSave50Offer(readingId: string): number | null {
  const now = Date.now();
  const mem = memoryOffers.get(readingId);
  if (mem && mem > now) return mem;
  const ls = storage();
  if (!ls) return null;
  try {
    const raw = ls.getItem(OFFER_PREFIX + readingId);
    const exp = raw ? Number(raw) : NaN;
    if (Number.isFinite(exp) && exp > now) {
      memoryOffers.set(readingId, exp);
      return exp;
    }
    if (raw) ls.removeItem(OFFER_PREFIX + readingId);
  } catch {
    // Ignore storage errors; treat as no active offer.
  }
  return null;
}

/** Drop the persisted SAVE50 window (paid or unlocked). */
export function clearSave50Offer(readingId: string): void {
  memoryOffers.delete(readingId);
  const ls = storage();
  if (!ls) return;
  try {
    ls.removeItem(OFFER_PREFIX + readingId);
  } catch {
    // Ignore.
  }
}
