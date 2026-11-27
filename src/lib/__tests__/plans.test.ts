import { describe, expect, it } from "vitest";
import { BUNDLE_PRICE, PDF_PRICE } from "../flags";
import { PLAN_PRICES, REPORT_PLANS, includesBook, includesProReport } from "../plans";

describe("plan catalogue", () => {
  it("keeps Pro at ₹101 and prices the bundle at ₹201", () => {
    expect(PDF_PRICE).toBe(101);
    expect(BUNDLE_PRICE).toBe(201);
    expect(PLAN_PRICES.pro).toBe(101);
    expect(PLAN_PRICES.bundle).toBe(201);
  });

  it("no longer offers the Diwali plan to new visitors", () => {
    expect(REPORT_PLANS as readonly string[]).not.toContain("diwali");
    expect(REPORT_PLANS).toEqual(["pro", "bundle", "ultra"]);
  });

  it("Pro now ships the books free — every report plan unlocks the book library", () => {
    expect(includesProReport("bundle")).toBe(true);
    expect(includesBook("bundle")).toBe(true);
    expect(includesBook("ultra")).toBe(true);
    // The ₹101 Pro carries the two free books (Hast Rekha guide + Dhandayak).
    expect(includesBook("pro")).toBe(true);
  });
});
