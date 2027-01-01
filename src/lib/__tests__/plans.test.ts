import { describe, expect, it } from "vitest";
import {
  BUNDLE_PRICE,
  PDF_PRICE,
  PDF_PRICE_REGULAR,
  PDF_PRICE_SALE,
  isProSaleActive,
  proPriceNow,
} from "../flags";
import { PLAN_PRICES, REPORT_PLANS, includesBook, includesProReport } from "../plans";

describe("plan catalogue", () => {
  it("keeps the regular Pro price at ₹201 and the bundle at ₹201", () => {
    expect(PDF_PRICE_REGULAR).toBe(201);
    expect(BUNDLE_PRICE).toBe(201);
    expect(PLAN_PRICES.bundle).toBe(201);
  });

  it("charges the ₹51 sale price till 7 Jan 2027 IST, then the actual ₹201 price from 8 Jan", () => {
    expect(PDF_PRICE_SALE).toBe(51);
    expect(PDF_PRICE_REGULAR).toBe(201);
    expect(isProSaleActive(new Date("2027-01-01T00:00:00.000Z"))).toBe(true);
    expect(isProSaleActive(new Date("2027-01-07T18:00:00.000Z"))).toBe(true);
    expect(isProSaleActive(new Date("2027-01-07T19:00:00.000Z"))).toBe(false);
    expect(isProSaleActive(new Date("2027-02-01T00:00:00.000Z"))).toBe(false);
    expect(proPriceNow(new Date("2027-01-03T00:00:00.000Z"))).toBe(51);
    expect(proPriceNow(new Date("2027-01-08T00:00:00.000Z"))).toBe(201);
    // The single price source: checkout (PLAN_PRICES.pro) and every display
    // read PDF_PRICE, which is exactly proPriceNow() at module load.
    expect(PDF_PRICE).toBe(proPriceNow());
    expect(PLAN_PRICES.pro).toBe(PDF_PRICE);
  });

  it("no longer offers the Diwali plan to new visitors", () => {
    expect(REPORT_PLANS as readonly string[]).not.toContain("diwali");
    expect(REPORT_PLANS).toEqual(["pro", "bundle", "ultra"]);
  });

  it("Pro now ships the books free — every report plan unlocks the book library", () => {
    expect(includesProReport("bundle")).toBe(true);
    expect(includesBook("bundle")).toBe(true);
    expect(includesBook("ultra")).toBe(true);
    // The Pro report carries the two free books (Hast Rekha guide + Dhandayak).
    expect(includesBook("pro")).toBe(true);
  });
});
