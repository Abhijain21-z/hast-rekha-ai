import { describe, expect, it } from "vitest";
import { COUPONS, couponLive, couponPrice, findCoupon } from "../coupons";

/**
 * Coupon behaviour. SAVE50 is a private code (never advertised) and must stay
 * server-validated; the retired launch codes stay dead so a stale browser
 * value, an old WhatsApp link or a hand-made API request cannot bring them
 * back.
 */

const beforeAnyDeadline = 0;
const farFuture = Date.parse("2030-01-01T00:00:00Z");

describe("findCoupon", () => {
  it("keeps CODE99 and SAVE50 private, and SAVE20/GIFT20 as the reading offers", () => {
    expect(Object.keys(COUPONS)).toEqual(["CODE99", "SAVE20", "SAVE50", "GIFT20"]);

    const code99 = findCoupon("code99");
    expect(code99).not.toBeNull();
    expect(couponPrice(101, code99!)).toBe(2);
    expect(couponPrice(201, code99!)).toBe(4);

    const save20 = findCoupon("save20");
    expect(save20).not.toBeNull();
    expect(couponPrice(101, save20!)).toBe(80);
    expect(couponPrice(201, save20!)).toBe(160);

    const save50 = findCoupon(" save50 ");
    expect(save50).not.toBeNull();
    expect(couponPrice(101, save50!)).toBe(51);
    expect(couponPrice(201, save50!)).toBe(101);
  });

  it("rejects the retired launch codes in any casing and with spaces", () => {
    expect(findCoupon("SPECIAL50", beforeAnyDeadline)).toBeNull();
    expect(findCoupon(" special50 ", farFuture)).toBeNull();
    expect(findCoupon("DIWALI26", beforeAnyDeadline)).toBeNull();
  });

  it("rejects unknown, empty and non-string input", () => {
    expect(findCoupon("FREE100")).toBeNull();
    expect(findCoupon("")).toBeNull();
    expect(findCoupon(null)).toBeNull();
    expect(findCoupon(50)).toBeNull();
  });
});

describe("couponLive", () => {
  it("still honours a hypothetical future code, so the helper stays generic", () => {
    const code = {
      code: "TEST",
      percentOff: 10,
      label: { en: "Test", hi: "टेस्ट" },
      endsAt: "2030-01-01T00:00:00Z",
    };
    expect(couponLive(code, beforeAnyDeadline)).toBe(true);
    expect(couponLive(code, farFuture + 1)).toBe(false);
  });

  it("treats codes without a deadline as always live", () => {
    expect(couponLive({ code: "TEST", percentOff: 10, label: { en: "", hi: "" } }, farFuture)).toBe(true);
  });
});

describe("couponPrice", () => {
  it("applies the active codes and ignores retired ones", () => {
    expect(couponPrice(101, findCoupon("SAVE50"))).toBe(51);
    expect(couponPrice(201, findCoupon("SPECIAL50"))).toBe(201);
    expect(couponPrice(1000, findCoupon("save50"))).toBe(500);
  });

  it("returns the list price without a coupon", () => {
    expect(couponPrice(101, null)).toBe(101);
    expect(couponPrice(201, null)).toBe(201);
  });

  it("never drops below ₹1", () => {
    expect(couponPrice(1, { code: "X", percentOff: 100, label: { en: "", hi: "" } })).toBe(1);
  });
});
