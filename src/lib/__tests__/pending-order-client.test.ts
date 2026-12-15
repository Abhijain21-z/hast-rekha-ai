import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearPendingOrder,
  markPendingOrderNoticeShown,
  readPendingOrder,
  savePendingOrder,
} from "../pending-order-client";

function fakeLocalStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

const READING_ID = "710d8d12-b252-42cd-82e1-b3a24e076ccd";

function savePhonePeOrder(overrides: Partial<Parameters<typeof savePendingOrder>[0]> = {}) {
  savePendingOrder({
    orderId: "hpp_pro_abc123",
    readingId: READING_ID,
    plan: "pro",
    amount: 101,
    phone: "9876543210",
    ...overrides,
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-15T10:00:00.000Z"));
  vi.stubGlobal("window", { localStorage: fakeLocalStorage() });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("pending gateway order storage", () => {
  it("saves a PhonePe checkout and reads it back for the same reading", () => {
    savePhonePeOrder();

    const pending = readPendingOrder(READING_ID);
    expect(pending).toMatchObject({
      provider: "phonepe",
      orderId: "hpp_pro_abc123",
      readingId: READING_ID,
      plan: "pro",
      amount: 101,
      phone: "9876543210",
      startedAt: Date.parse("2026-12-15T10:00:00.000Z"),
    });
    expect(pending?.noticeShownAt).toBeUndefined();
  });

  it("ignores an order that belongs to a different reading without deleting it", () => {
    savePhonePeOrder();

    expect(readPendingOrder("another-reading")).toBeNull();
    expect(readPendingOrder(READING_ID)?.orderId).toBe("hpp_pro_abc123");
  });

  it("expires a stale order after 24 hours and removes it from storage", () => {
    savePhonePeOrder();
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1);

    expect(readPendingOrder(READING_ID)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("drops malformed storage instead of throwing", () => {
    window.localStorage.setItem("hr-gateway-pending", "{not-json");

    expect(readPendingOrder(READING_ID)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("marks the reassuring notice as shown once per order", () => {
    savePhonePeOrder();
    vi.advanceTimersByTime(5_000);

    markPendingOrderNoticeShown("hpp_pro_abc123");
    expect(readPendingOrder(READING_ID)?.noticeShownAt).toBe(Date.parse("2026-12-15T10:00:05.000Z"));

    // A different order id must not touch the stored notice flag.
    markPendingOrderNoticeShown("hpp_pro_other");
    expect(readPendingOrder(READING_ID)?.noticeShownAt).toBe(Date.parse("2026-12-15T10:00:05.000Z"));
  });

  it("clears only when the order id or reading id matches", () => {
    savePhonePeOrder();

    clearPendingOrder("hpp_pro_other");
    expect(readPendingOrder(READING_ID)).not.toBeNull();

    clearPendingOrder(undefined, "another-reading");
    expect(readPendingOrder(READING_ID)).not.toBeNull();

    clearPendingOrder("hpp_pro_abc123");
    expect(readPendingOrder(READING_ID)).toBeNull();
  });
});
