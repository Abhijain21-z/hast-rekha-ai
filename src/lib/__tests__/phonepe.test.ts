import { createHash, createHmac } from "crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getPhonePeOrderStatus,
  isPhonePeOrder,
  newPhonePeOrderId,
  phonepeApiBase,
  phonepeAuthUrl,
  phonepeMode,
  resetPhonePeTokenCache,
  toPaise,
  verifyPhonePeWebhook,
} from "../phonepe";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  resetPhonePeTokenCache();
});

describe("PhonePe order ids", () => {
  it("uses a routable prefix, the plan code and only allowed characters", () => {
    const id = newPhonePeOrderId("pro");
    expect(id.startsWith("hpp_pro_")).toBe(true);
    expect(id.length).toBeLessThanOrEqual(63);
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(isPhonePeOrder(id)).toBe(true);
  });

  it("falls back to a generic code for unknown plans and never collides", () => {
    expect(newPhonePeOrderId("mystery").startsWith("hpp_pay_")).toBe(true);
    const ids = new Set(Array.from({ length: 200 }, () => newPhonePeOrderId("membership")));
    expect(ids.size).toBe(200);
  });

  it("does not claim PayU or Cashfree ids", () => {
    expect(isPhonePeOrder("hrp_pro_abc")).toBe(false);
    expect(isPhonePeOrder("hr_pro_abc")).toBe(false);
    expect(isPhonePeOrder(null)).toBe(false);
  });
});

describe("toPaise", () => {
  it("converts rupees to integer paise", () => {
    expect(toPaise(101)).toBe(10100);
    expect(toPaise(21)).toBe(2100);
    expect(toPaise(21.5)).toBe(2150);
    expect(toPaise(0.1 + 0.2)).toBe(30);
  });
});

describe("PhonePe environment", () => {
  it("defaults to production and the production hosts", () => {
    vi.stubEnv("PHONEPE_MODE", "");
    expect(phonepeMode()).toBe("production");
    expect(phonepeApiBase()).toBe("https://api.phonepe.com/apis/pg");
    expect(phonepeAuthUrl()).toBe("https://api.phonepe.com/apis/identity-manager/v1/oauth/token");
  });

  it("switches every host to UAT when PHONEPE_MODE=sandbox", () => {
    vi.stubEnv("PHONEPE_MODE", "sandbox");
    expect(phonepeMode()).toBe("sandbox");
    expect(phonepeApiBase()).toBe("https://api-preprod.phonepe.com/apis/pg-sandbox");
    expect(phonepeAuthUrl()).toBe("https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token");
  });
});

const BODY = '{"event":"checkout.order.completed","payload":{"merchantOrderId":"hpp_pro_123","state":"COMPLETED"}}';

describe("verifyPhonePeWebhook", () => {
  it("accepts a SHA256(username:password) authorization header", () => {
    const expected = createHash("sha256").update("user:pass", "utf8").digest("hex");
    expect(
      verifyPhonePeWebhook({
        rawBody: BODY,
        authorization: expected,
        username: "user",
        password: "pass",
      }),
    ).toEqual({ ok: true, method: "sha" });
  });

  it("rejects a wrong or missing SHA authorization header", () => {
    expect(
      verifyPhonePeWebhook({
        rawBody: BODY,
        authorization: "deadbeef",
        username: "user",
        password: "pass",
      }),
    ).toEqual({ ok: false, method: "sha" });
    expect(
      verifyPhonePeWebhook({ rawBody: BODY, authorization: null, username: "user", password: "pass" }),
    ).toEqual({ ok: false, method: "sha" });
  });

  it("accepts an HMAC-SHA256 signature in hex or base64", () => {
    const hex = createHmac("sha256", "secret").update(BODY, "utf8").digest("hex");
    const base64 = createHmac("sha256", "secret").update(BODY, "utf8").digest("base64");
    for (const signature of [hex, base64]) {
      expect(
        verifyPhonePeWebhook({
          rawBody: BODY,
          checksumKeyId: "key-id",
          checksumSignature: signature,
          hmacSecret: "secret",
        }),
      ).toEqual({ ok: true, method: "hmac" });
    }
  });

  it("rejects a tampered body or missing HMAC headers", () => {
    const signature = createHmac("sha256", "secret").update(BODY, "utf8").digest("hex");
    expect(
      verifyPhonePeWebhook({
        rawBody: BODY.replace("hpp_pro_123", "hpp_pro_999"),
        checksumKeyId: "key-id",
        checksumSignature: signature,
        hmacSecret: "secret",
      }),
    ).toEqual({ ok: false, method: "hmac" });
    expect(
      verifyPhonePeWebhook({
        rawBody: BODY,
        checksumKeyId: null,
        checksumSignature: null,
        hmacSecret: "secret",
      }),
    ).toEqual({ ok: false, method: "hmac" });
  });

  it("prefers HMAC when both methods are configured and HMAC headers are present", () => {
    const signature = createHmac("sha256", "secret").update(BODY, "utf8").digest("hex");
    expect(
      verifyPhonePeWebhook({
        rawBody: BODY,
        authorization: "wrong",
        checksumKeyId: "key-id",
        checksumSignature: signature,
        username: "user",
        password: "pass",
        hmacSecret: "secret",
      }),
    ).toEqual({ ok: true, method: "hmac" });
  });

  it("reports 'none' when no secret is configured (the route then re-checks the order)", () => {
    expect(verifyPhonePeWebhook({ rawBody: BODY })).toEqual({ ok: true, method: "none" });
  });
});

describe("getPhonePeOrderStatus", () => {
  it("refreshes the token and retries once when PhonePe answers 401", async () => {
    vi.stubEnv("PHONEPE_CLIENT_ID", "client-id");
    vi.stubEnv("PHONEPE_CLIENT_SECRET", "client-secret");
    vi.stubEnv("PHONEPE_CLIENT_VERSION", "1");
    vi.stubEnv("PHONEPE_MODE", "sandbox");

    const calls: string[] = [];
    const fetchMock = vi.fn(async (url: string | URL | Request) => {
      const href = String(url);
      calls.push(href);
      if (href.includes("/v1/oauth/token")) {
        return new Response(
          JSON.stringify({
            access_token: `token-${calls.length}`,
            expires_at: Math.floor(Date.now() / 1000) + 600,
          }),
          { status: 200 },
        );
      }
      if (href.includes("/status")) {
        const statusCalls = calls.filter((call) => call.includes("/status")).length;
        if (statusCalls === 1) return new Response("{}", { status: 401 });
        return new Response(
          JSON.stringify({
            orderId: "OMO123",
            state: "COMPLETED",
            amount: 10100,
            paymentDetails: [{ transactionId: "TXN1", paymentMode: "UPI_QR", state: "COMPLETED" }],
          }),
          { status: 200 },
        );
      }
      return new Response("{}", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const status = await getPhonePeOrderStatus("hpp_pro_test");
    expect(status?.state).toBe("COMPLETED");
    expect(status?.amountPaise).toBe(10100);
    expect(calls.filter((call) => call.includes("/v1/oauth/token"))).toHaveLength(2);
    expect(calls.filter((call) => call.includes("/status"))).toHaveLength(2);
  });

  it("returns null without a network call when PhonePe is not configured", async () => {
    vi.stubEnv("PHONEPE_CLIENT_ID", "");
    vi.stubEnv("PHONEPE_CLIENT_SECRET", "");
    vi.stubEnv("PHONEPE_CLIENT_VERSION", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(await getPhonePeOrderStatus("hpp_pro_test")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
