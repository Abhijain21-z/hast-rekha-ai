"use client";

/**
 * Browser-side state for a hosted-gateway checkout (PhonePe).
 *
 * The paywall saves the order in localStorage right before handing the browser
 * to PhonePe. When the reader presses Back without paying, the reading page
 * uses this entry to check the authoritative status once and show a reassuring
 * notice with WhatsApp help instead of losing them silently.
 */

export interface PendingGatewayOrder {
  provider: "phonepe";
  orderId: string;
  readingId: string;
  plan: string;
  amount: number;
  phone: string;
  /** Unix ms when the gateway page was opened. */
  startedAt: number;
  /** Set once the reassuring "don't worry" notice has been shown. */
  noticeShownAt?: number;
}

export type PendingGatewayOrderInput = Omit<
  PendingGatewayOrder,
  "provider" | "startedAt" | "noticeShownAt"
>;

const STORAGE_KEY = "hr-gateway-pending";
/** A stale entry older than this is ignored instead of prompting days later. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isPending(value: unknown): value is PendingGatewayOrder {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<PendingGatewayOrder>;
  return (
    row.provider === "phonepe" &&
    typeof row.orderId === "string" &&
    row.orderId.startsWith("hpp_") &&
    typeof row.readingId === "string" &&
    row.readingId.length > 0 &&
    typeof row.plan === "string" &&
    typeof row.amount === "number" &&
    Number.isFinite(row.amount) &&
    typeof row.phone === "string" &&
    typeof row.startedAt === "number" &&
    Number.isFinite(row.startedAt) &&
    (row.noticeShownAt === undefined ||
      (typeof row.noticeShownAt === "number" && Number.isFinite(row.noticeShownAt)))
  );
}

export function savePendingOrder(order: PendingGatewayOrderInput): void {
  const ls = storage();
  if (!ls) return;
  const pending: PendingGatewayOrder = {
    ...order,
    provider: "phonepe",
    startedAt: Date.now(),
  };
  try {
    ls.setItem(STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Private mode / quota — the back notice is a nice-to-have, never a blocker.
  }
}

export function readPendingOrder(readingId?: string): PendingGatewayOrder | null {
  const ls = storage();
  if (!ls) return null;
  try {
    const raw = ls.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPending(parsed)) {
      ls.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() - parsed.startedAt > MAX_AGE_MS) {
      ls.removeItem(STORAGE_KEY);
      return null;
    }
    if (readingId && parsed.readingId !== readingId) return null;
    return parsed;
  } catch {
    try {
      ls.removeItem(STORAGE_KEY);
    } catch {
      // Ignore.
    }
    return null;
  }
}

export function markPendingOrderNoticeShown(orderId: string): void {
  const ls = storage();
  if (!ls) return;
  try {
    const raw = ls.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!isPending(parsed) || parsed.orderId !== orderId) return;
    ls.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, noticeShownAt: Date.now() }));
  } catch {
    // Ignore — the caller already showed the notice for this pass.
  }
}

/** Remove the saved entry, but only when it matches the caller's id(s). */
export function clearPendingOrder(orderId?: string, readingId?: string): void {
  const ls = storage();
  if (!ls) return;
  try {
    const raw = ls.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (isPending(parsed)) {
      if (orderId && parsed.orderId !== orderId) return;
      if (readingId && parsed.readingId !== readingId) return;
    }
    ls.removeItem(STORAGE_KEY);
  } catch {
    try {
      ls.removeItem(STORAGE_KEY);
    } catch {
      // Ignore.
    }
  }
}
