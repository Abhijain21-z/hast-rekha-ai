import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearPaymentDropStage,
  clearSave50Offer,
  markPaymentDropStage,
  markSave50Offer,
  nextPaymentDropStage,
  paymentDropStageShown,
  readSave50Offer,
} from "../payment-drop-client";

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

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-23T10:00:00.000Z"));
  vi.stubGlobal("window", { localStorage: fakeLocalStorage() });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("payment drop offer", () => {
  it("goes straight to SAVE50, then review, then stops", () => {
    expect(nextPaymentDropStage(0)).toBe(2);
    expect(nextPaymentDropStage(1)).toBe(2);
    expect(nextPaymentDropStage(2)).toBe(3);
    expect(nextPaymentDropStage(3)).toBeNull();
    expect(nextPaymentDropStage(Number.NaN)).toBe(2);
  });

  it("remembers the highest stage per reading", () => {
    expect(paymentDropStageShown(READING_ID)).toBe(0);

    markPaymentDropStage(READING_ID, 1);
    expect(paymentDropStageShown(READING_ID)).toBe(1);
    expect(paymentDropStageShown("another-reading")).toBe(0);

    markPaymentDropStage(READING_ID, 2);
    expect(paymentDropStageShown(READING_ID)).toBe(2);
  });

  it("expires a stale ladder after 24 hours and drops malformed storage", () => {
    markPaymentDropStage(READING_ID, 2);
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1);

    expect(paymentDropStageShown(READING_ID)).toBe(0);
    expect(window.localStorage.length).toBe(0);

    window.localStorage.setItem(`hr-payment-drop:${READING_ID}`, "{not-json");
    expect(paymentDropStageShown(READING_ID)).toBe(0);
    expect(window.localStorage.length).toBe(0);
  });

  it("clears the ladder once the reading is unlocked", () => {
    markPaymentDropStage(READING_ID, 3);
    clearPaymentDropStage(READING_ID);
    expect(paymentDropStageShown(READING_ID)).toBe(0);
  });

  it("keeps the SAVE50 window alive for the sticky bar until it expires", () => {
    expect(readSave50Offer(READING_ID)).toBeNull();
    markSave50Offer(READING_ID, Date.now() + 60_000);
    expect(readSave50Offer(READING_ID)).toBeGreaterThan(Date.now());
    vi.advanceTimersByTime(61_000);
    expect(readSave50Offer(READING_ID)).toBeNull();
    markSave50Offer(READING_ID, Date.now() + 60_000);
    clearSave50Offer(READING_ID);
    expect(readSave50Offer(READING_ID)).toBeNull();
  });
});
