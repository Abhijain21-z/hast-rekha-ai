/**
 * Discount codes. Client-safe: codes, percentages and copy only.
 *
 * SPECIAL50 is retired. SAVE50 is the half-price code (₹101 → ₹51) shown in
 * the 5-minute back-from-payment offer popup and re-validated on the server.
 * The Pro report is otherwise a fixed ₹101, with the ₹201 bundle as the only
 * upgrade.
 *
 * SAVE20 is the 20%-off code (₹101 → ₹80) shown in the "Did you like your
 * prediction?" popup with a 30-minute timer and accepted in the Pro paywall's
 * coupon box. CODE99 stays private for payment-flow testing.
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
  /**
   * Round the discounted amount down instead of to the nearest rupee. SAVE20
   * uses this so ₹101 becomes exactly ₹80 (20% is ₹80.80) and ₹201 becomes
   * ₹160, matching the price shown in the popup.
   */
  roundDown?: boolean;
}

/**
 * Active codes. CODE99 is a private payment-flow testing code (owner only):
 * it is never advertised anywhere on the site — no banner, no hint, nothing.
 * The only ways to use it are the hidden `?coupon=CODE99` URL parameter on a
 * reading page or typing it into the paywall's coupon box. 98% off turns the
 * ₹101 Pro report and the ₹201 bundle into a payable ₹2 on live Cashfree.
 */
export const COUPONS: Record<string, Coupon> = {
  CODE99: {
    code: "CODE99",
    percentOff: 98,
    label: { en: "Payment test", hi: "पेमेंट टेस्ट" },
  },
  SAVE20: {
    code: "SAVE20",
    percentOff: 20,
    roundDown: true,
    label: { en: "20% off — end-of-reading offer", hi: "20% छूट — रीडिंग के अंत का ऑफ़र" },
  },
  /**
   * 20-second gift offer shown after a free report is read.
   * ₹101 becomes ₹80 (rounded down) when applied within the 20-second window.
   */
  /**
   * Half-price code shown in the 5-minute back-from-payment offer popup.
   * ₹101 becomes ₹51 (Math.round(50.5) = 51). Typing it in the paywall also
   * works; the server re-validates it in every payment-order route like any
   * other code.
   */
  SAVE50: {
    code: "SAVE50",
    percentOff: 50,
    label: { en: "50% off — private code", hi: "50% छूट — निजी कोड" },
  },
  /**
   * 20-second gift offer shown after a free report is read.
   * ₹101 becomes ₹80 (rounded down) when applied within the 20-second window.
   */
  GIFT20: {
    code: "GIFT20",
    percentOff: 20,
    roundDown: true,
    label: { en: "20% off — gift offer", hi: "20% छूट — Gift offer" },
  },
};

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
  const discounted = price * (1 - coupon.percentOff / 100);
  return Math.max(1, coupon.roundDown ? Math.floor(discounted) : Math.round(discounted));
}

/** localStorage key the paywall reads and writes for the last coupon used. */
export const COUPON_STORAGE_KEY = "hr-coupon";

/** The end-of-reading offer code and the 30-minute window it is shown for. */
export const SAVE20_CODE = "SAVE20";
export const SAVE20_WINDOW_MS = 30 * 60 * 1000;
/** When the visitor's 30-minute SAVE20 window ends (Unix ms). */
export const SAVE20_ENDS_KEY = "hr-save20-ends";

/** The back-from-payment offer code and the 5-minute window it is shown for. */
export const SAVE50_CODE = "SAVE50";
export const SAVE50_WINDOW_MS = 5 * 60 * 1000;

/** The end-of-reading gift offer code and the 20-second window it is shown for. */
export const GIFT20_CODE = "GIFT20";
export const GIFT20_WINDOW_MS = 20 * 1000;

/**
 * Read the coupon saved in this browser. SAVE20 is dropped once its 30-minute
 * window has passed, so a stale code cannot keep discounting future visits.
 * Client-only: returns "" during server rendering.
 */
export function savedCoupon(now = Date.now()): string {
  if (typeof window === "undefined") return "";
  try {
    const code = (window.localStorage.getItem(COUPON_STORAGE_KEY) ?? "").trim().toUpperCase();
    if (!code) return "";
    if (code === SAVE20_CODE) {
      const endsAt = Number(window.localStorage.getItem(SAVE20_ENDS_KEY) ?? 0);
      if (!Number.isFinite(endsAt) || endsAt <= now) {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
        window.localStorage.removeItem(SAVE20_ENDS_KEY);
        return "";
      }
    }
    return code;
  } catch {
    return "";
  }
}
