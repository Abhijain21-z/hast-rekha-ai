import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildUpiIntent,
  isDirectUpiOrder,
  isUpiReportPlan,
  UPI_ORDER_PREFIX,
} from "../upi";

/**
 * The direct-UPI flow hides the payee VPA from the page and the client bundle.
 * These tests pin the URL shape the UPI apps receive and guard the shared
 * module against someone pasting the real ID back into client-safe code.
 */

describe("buildUpiIntent", () => {
  it("builds a standard UPI deep link with the amount and reference", () => {
    const link = buildUpiIntent({
      vpa: "payee@bank",
      payeeName: "Hast Rekha AI",
      amount: 101,
      note: "Hast Rekha AI Pro report",
      reference: "hr_upi_pro_abc123",
    });
    expect(link.startsWith("upi://pay?")).toBe(true);

    const params = new URL(link).searchParams;
    expect(params.get("pa")).toBe("payee@bank");
    expect(params.get("pn")).toBe("Hast Rekha AI");
    expect(params.get("am")).toBe("101.00");
    expect(params.get("cu")).toBe("INR");
    expect(params.get("tn")).toBe("Hast Rekha AI Pro report");
    expect(params.get("tr")).toBe("hr_upi_pro_abc123");
  });

  it("caps the note and reference at the UPI app limits", () => {
    const params = new URL(
      buildUpiIntent({
        vpa: "payee@bank",
        payeeName: "Hast Rekha AI",
        amount: 201,
        note: "x".repeat(120),
        reference: "r".repeat(80),
      }),
    ).searchParams;
    expect(params.get("tn")).toHaveLength(50);
    expect(params.get("tr")).toHaveLength(35);
  });

  it("never hard-codes the real payee in the shared module", () => {
    const source = readFileSync(new URL("../upi.ts", import.meta.url), "utf8");
    expect(source).not.toContain("9522333669");
  });

  it("keeps the payee out of client-safe modules", () => {
    for (const file of ["../premium.ts", "../flags.ts"]) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      expect(source).not.toMatch(/9522333669@/i);
    }
  });
});

describe("order helpers", () => {
  it("recognises direct-UPI order ids only", () => {
    expect(isDirectUpiOrder(`${UPI_ORDER_PREFIX}pro_1`)).toBe(true);
    expect(isDirectUpiOrder("order_cashfree_1")).toBe(false);
    expect(isDirectUpiOrder("")).toBe(false);
  });

  it("allows only the report plans in the direct-UPI flow", () => {
    expect(isUpiReportPlan("pro")).toBe(true);
    expect(isUpiReportPlan("bundle")).toBe(true);
    expect(isUpiReportPlan("ultra")).toBe(true);
    expect(isUpiReportPlan("membership")).toBe(false);
    expect(isUpiReportPlan("book")).toBe(false);
    expect(isUpiReportPlan(undefined)).toBe(false);
  });
});
