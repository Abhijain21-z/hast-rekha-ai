import { describe, expect, it } from "vitest";
import { toReadingDTO } from "@/lib/dto";
import type { Reading } from "@/db/schema";
import type { PalmFeatures } from "@/lib/palm-features";

const FEATURES = {
  v: 1,
  hand: "right",
  lines: { heart: { clarity: "clear", length: "long", breaks: 0, fork: false } },
  mounts: {},
  signs: [],
  cautions: [],
  quality: "good",
  confidence: 0.8,
  summary: "test features",
  analyzedAt: "2026-01-01T00:00:00.000Z",
  engine: "gemini",
  shape: "unknown",
  fingers: "unknown",
  thumb: "unknown",
  joined: null,
} as unknown as PalmFeatures;

function row(overrides: Partial<Reading>): Reading {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    userId: null,
    title: "t",
    fullName: "Aarav Sharma",
    birthDate: "1990-05-15",
    birthTime: "10:30",
    timeUnknown: false,
    placeName: "Delhi",
    latitude: 28.6,
    longitude: 77.2,
    tzOffset: 5.5,
    result: {} as never,
    palmImage: "data:image/jpeg;base64,AAAA",
    palmSeed: 123,
    palmFeatures: FEATURES,
    palmHand: "right",
    whatsappPhone: "+919999999999",
    gender: "male",
    married: false,
    notes: null,
    isFavorite: false,
    premium: false,
    premiumUtr: null,
    premiumAt: null,
    ultra: false,
    diwaliPdf: false,
    marketingOptIn: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  } as Reading;
}

describe("toReadingDTO palm feature gate", () => {
  it("returns null palmFeatures for a free (locked) reading even when stored", () => {
    const dto = toReadingDTO(row({ premium: false }));
    expect(dto.palmFeatures).toBeNull();
    expect(dto.premium).toBe(false);
  });

  it("passes palmFeatures through for a Pro reading", () => {
    const dto = toReadingDTO(row({ premium: true, premiumAt: new Date() }));
    expect(dto.palmFeatures).toEqual(FEATURES);
  });

  it("never ships the palm image or whatsapp number", () => {
    const dto = toReadingDTO(row({ premium: true })) as unknown as Record<string, unknown>;
    expect(dto.palmImage).toBeUndefined();
    expect(dto.whatsappPhone).toBeUndefined();
  });
});
