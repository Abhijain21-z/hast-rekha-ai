import { describe, expect, it } from "vitest";
import { paymentHelpUrl } from "../support";

describe("paymentHelpUrl", () => {
  it("prefills the pending-back WhatsApp message with order context", () => {
    const url = new URL(
      paymentHelpUrl({
        readingId: "710d8d12-b252-42cd-82e1-b3a24e076ccd",
        plan: "pro",
        amount: 101,
        orderId: "hpp_pro_abc123",
        phone: "9876543210",
        issue: "pending_back",
      }),
    );

    expect(url.origin).toBe("https://wa.me");
    const text = url.searchParams.get("text") ?? "";
    expect(text).toContain("Mera PhonePe payment abhi pending hai");
    expect(text).toContain("/reading/710d8d12-b252-42cd-82e1-b3a24e076ccd");
    expect(text).toContain("Plan: Pro report");
    expect(text).toContain("Amount: ₹101");
    expect(text).toContain("Order ID: hpp_pro_abc123");
    expect(text).toContain("9876543210");
  });
});
