import { describe, expect, it } from "vitest";
import { computeChart, type ChartInput } from "@/lib/astrology";
import { ANATOMY, buildPalmReport } from "@/lib/palm";
import { hasPalmSignal, sanitizePalmFeatures, type PalmFeatures } from "@/lib/palm-features";
import { buildFree3 } from "@/lib/free3";

const BIRTH: ChartInput = {
  date: "1990-05-15",
  time: "10:30",
  latitude: 28.6139,
  longitude: 77.209,
  tzOffset: 5.5,
};

const FIXED_NOW = new Date("2026-01-01T00:00:00.000Z");

function baseInput(name = "Aarav Sharma", date = BIRTH.date) {
  const result = computeChart({ ...BIRTH, date }, { fullName: name, now: FIXED_NOW });
  return { fullName: name, birthDate: date, birthTime: BIRTH.time, result, now: FIXED_NOW };
}

const FEATURES = sanitizePalmFeatures({
  hand: "right",
  fingers: "long",
  thumb: "flexible",
  joined: true,
  lines: {
    heart: { clarity: "clear", length: "long", breaks: 0, fork: true },
    head: { clarity: "faint", length: "short", breaks: 2, fork: false },
    life: { clarity: "clear", length: "long", breaks: 0, fork: false },
    fate: { clarity: "moderate", length: "medium", breaks: 0, fork: false },
    money: { clarity: "faint", length: "short", breaks: 1, fork: false },
    sun: { clarity: "clear", length: "long", breaks: 0, fork: false },
  },
  mounts: { venus: "full", jupiter: "flat", saturn: "normal", moon: "full" },
  signs: ["star", "triangle"],
  cautions: ["break"],
  quality: "good",
  confidence: 0.86,
  summary: "test features",
}) as PalmFeatures;

describe("palm features sanitizer", () => {
  it("normalizes casing, clamps numbers and drops unknown keys", () => {
    const s = sanitizePalmFeatures({
      hand: "RIGHT",
      lines: {
        heart: { clarity: "CLEAR", length: "long", breaks: 9, fork: "yes" },
        bogus: { clarity: "clear" },
      },
      mounts: { venus: "full", jupiter: "huge" },
      signs: ["star", "made-up", 42],
      cautions: ["grille", "nope"],
      confidence: 5,
      quality: "weird",
    });
    expect(s).not.toBeNull();
    expect(s!.hand).toBe("right");
    expect(s!.lines.heart?.clarity).toBe("clear");
    expect(s!.lines.heart?.breaks).toBe(3);
    expect(s!.lines.heart?.fork).toBe(false);
    expect((s!.lines as Record<string, unknown>).bogus).toBeUndefined();
    expect(s!.mounts.venus).toBe("full");
    expect(s!.mounts.jupiter).toBeUndefined();
    expect(s!.signs).toEqual(["star"]);
    expect(s!.cautions).toEqual(["grille"]);
    expect(s!.confidence).toBe(1);
    expect(s!.quality).toBe("unknown");
    expect(hasPalmSignal(s)).toBe(true);
  });

  it("returns null for non-objects and flags empty features as no signal", () => {
    expect(sanitizePalmFeatures(null)).toBeNull();
    expect(sanitizePalmFeatures("nope")).toBeNull();
    const empty = sanitizePalmFeatures({ hand: "unknown", lines: {}, mounts: {}, signs: [], cautions: [] });
    expect(hasPalmSignal(empty)).toBe(false);
  });
});

describe("palm engine with detected features", () => {
  it("picks line, mount, thumb, finger and sign variants from the features", () => {
    const report = buildPalmReport({ ...baseInput(), palmFeatures: FEATURES });

    const heartDef = ANATOMY.lines.find((l) => l.key === "heart")!;
    const headDef = ANATOMY.lines.find((l) => l.key === "head")!;
    const heart = report.lines.find((l) => l.def.key === "heart")!;
    const head = report.lines.find((l) => l.def.key === "head")!;
    expect(heart.variant.label.hi).toBe(heartDef.variants[0].label.hi);
    expect(heart.strength).toBeGreaterThanOrEqual(72);
    expect(head.variant.label.hi).toBe(headDef.variants[1].label.hi);
    expect(head.strength).toBeLessThan(72);

    const venusDef = ANATOMY.mounts.find((m) => m.key === "venus")!;
    const jupiterDef = ANATOMY.mounts.find((m) => m.key === "jupiter")!;
    const venus = report.mounts.find((m) => m.def.key === "venus")!;
    const jupiter = report.mounts.find((m) => m.def.key === "jupiter")!;
    expect(venus.variant.label.hi).toBe(venusDef.variants[0].label.hi);
    expect(venus.strength).toBeGreaterThanOrEqual(70);
    expect(jupiter.variant.label.hi).toBe(jupiterDef.variants[1].label.hi);
    expect(jupiter.strength).toBeLessThan(70);

    expect(report.thumb).toBe(ANATOMY.thumb[2]);
    expect(report.fingers).toBe(ANATOMY.fingers[0]);
    expect(report.signs.map((s) => s.key)).toEqual(expect.arrayContaining(["star", "triangle"]));
    expect(report.cautions.map((c) => c.key)).toEqual(["break"]);
    expect(report.palmFeatures).toEqual(FEATURES);
  });

  it("is deterministic and keeps the seeded path when features are absent", () => {
    const a = buildPalmReport({ ...baseInput(), palmFeatures: FEATURES });
    const b = buildPalmReport({ ...baseInput(), palmFeatures: FEATURES });
    expect(a).toEqual(b);

    const plain = buildPalmReport(baseInput());
    expect(plain.palmFeatures).toBeNull();
    expect(plain).toEqual(buildPalmReport(baseInput()));
  });
});

describe("free3 preview with features and child age", () => {
  it("uses the detected Life/Head join in the opening paragraph", () => {
    const report = buildPalmReport({ ...baseInput(), palmFeatures: FEATURES });
    const text = buildFree3("Aarav Sharma", report, null, "Delhi", null, null, null);
    expect(text.paragraphs[0]).toContain("आरंभ एक साथ है");
  });

  it("does not print marriage ages for a child's palm", () => {
    const input = baseInput("Bal Sharma", "2016-05-15");
    const report = buildPalmReport(input);
    const text = buildFree3("Bal Sharma", report, null, "Delhi", null, "marriage", null);
    expect(report.age).toBeLessThan(18);
    expect(text.partnerLine).not.toContain("विवाह का संकेत");
    expect(text.focusAnswer).not.toContain("गंभीर रिश्ते");
  });
});
