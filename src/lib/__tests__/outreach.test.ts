import { describe, expect, it } from "vitest";
import { buildProFollowUpMessage, proFollowUpUrl } from "../outreach";

describe("pro follow-up copy", () => {
  it("offers Pro at ₹101 and the 900+ books bundle at ₹111", () => {
    const message = buildProFollowUpMessage("Aarav Sharma");
    expect(message).toContain("₹101");
    expect(message).toContain("₹111");
    expect(message).toContain("900+");
    expect(message).toContain("पूरी Pro PDF");
    expect(message).toContain("नमस्ते Aarav जी");
  });

  it("has no retired Diwali wording or the old ₹199 bundle price", () => {
    const message = buildProFollowUpMessage("Test");
    expect(message).not.toContain("199");
    expect(message).not.toMatch(/diwali|दिवाली|DIWALI/i);
  });

  it("links to pricing with the follow-up UTM tags", () => {
    const url = new URL(proFollowUpUrl());
    expect(url.pathname).toBe("/pricing");
    expect(url.searchParams.get("utm_source")).toBe("whatsapp");
    expect(url.searchParams.get("utm_medium")).toBe("followup");
    expect(url.searchParams.get("utm_campaign")).toBe("pro_followup");
  });
});
