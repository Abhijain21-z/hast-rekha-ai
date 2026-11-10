/**
 * Discount codes. Client-safe: codes, percentages and copy only.
 *
 * The two-day launch coupons (SAVE50 / SPECIAL50) are retired: the Pro report
 * is now a single fixed price of ₹101 everywhere, with the ₹111 bundle as the
 * only upgrade. The helpers stay so old localStorage values and server requests
 * fail closed instead of being trusted.
 *
 * The server never trusts a client-sent price — it re-resolves the code with
 * `findCoupon()` and recomputes the amount before creating the order.
 */

export interface Coupon {
  code: string;
  percentOff: number;
  label: { en: string; hi: string };
  /** Optional ISO timestamp; the code stops working after it. */
  endsAt?: string;
}

/**
 * No discount codes are active. Keeping this empty means a stale coupon saved
 * in a visitor's browser, an old WhatsApp link or a hand-made API request is
 * rejected by both the paywall and the server-side order route.
 */
export const COUPONS: Record<string, Coupon> = {};

/** True while a code has no deadline, or its deadline has not passed yet. */
export function couponLive(coupon: Coupon, now = Date.now()): boolean {
  if (!coupon.endsAt) return true;
  const end = Date.parse(coupon.endsAt);
  if (!Number.isFinite(end)) return true;
  return now <= end;
}

/**
 * Case-insensitive lookup; returns null for unknown or expired codes.
 * `now` is injectable so tests can check the window deterministically.
 */
export function findCoupon(input: unknown, now = Date.now()): Coupon | null {
  if (typeof input !== "string") return null;
  const code = input.trim().toUpperCase();
  if (!code) return null;
  const coupon = COUPONS[code];
  if (!coupon) return null;
  return couponLive(coupon, now) ? coupon : null;
}

/** Final payable amount after the discount, never below ₹1. */
export function couponPrice(price: number, coupon: Coupon | null): number {
  if (!coupon) return price;
  return Math.max(1, Math.round(price * (1 - coupon.percentOff / 100)));
}

/** localStorage key the old popup wrote; kept so stale values can be cleared. */
export const COUPON_STORAGE_KEY = "hr-coupon";
