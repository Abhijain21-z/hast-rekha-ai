import { describe, expect, it } from "vitest";
import { buildProFollowUpMessage, proFollowUpUrl } from "../outreach";

describe("pro follow-up copy", () => {
  it("offers the ₹101 Pro report and does not advertise the paused ₹201 bundle", () => {
    const message = buildProFollowUpMessage("Aarav Sharma");
    expect(message).toContain("₹101");
    expect(message).not.toContain("₹201");
    expect(message).not.toContain("47 उपाय");
    expect(message).toContain("300+");
    expect(message).toContain("पूरी PDF");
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
