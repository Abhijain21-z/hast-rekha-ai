import { describe, expect, it } from "vitest";
import { computeChart, type ChartInput } from "@/lib/astrology";
import { buildPalmReport } from "@/lib/palm";
import { buildProQA, matchProQA } from "@/lib/pro-qa";

const BIRTH: ChartInput = {
  date: "1990-05-15",
  time: "10:30",
  latitude: 28.6139,
  longitude: 77.209,
  tzOffset: 5.5,
};

function build(name: string) {
  const result = computeChart(BIRTH);
  const report = buildPalmReport({
    fullName: name,
    birthDate: BIRTH.date,
    birthTime: BIRTH.time,
    result,
    now: new Date("2026-01-01T00:00:00.000Z"),
  });
  return buildProQA(report, result.advanced ?? null);
}

describe("pro question bank", () => {
  it("contains 115 numbered answers across six categories", () => {
    const qa = build("Aarav Sharma");
    const all = qa.flatMap((c) => c.items);
    expect(all.length).toBe(115);
    expect(qa.map((c) => c.items.length)).toEqual([15, 20, 20, 20, 20, 20]);
    all.forEach((item, i) => expect(item.n).toBe(i + 1));
  });

  it("answers every question from real palm/chart signals without guarantee claims", () => {
    const qa = build("Meera Iyer");
    for (const item of qa.flatMap((c) => c.items)) {
      expect(item.a.length).toBeGreaterThan(40);
      expect(item.a).not.toContain("गारंटी है");
      expect(item.a).not.toContain("100%");
    }
    const first = qa[0].items[0];
    expect(first.q).toContain("अमीर");
  });

  it("personalises answers per reader", () => {
    const a = build("Aarav Sharma")[0].items[0].a;
    const b = build("Zoya Khan")[0].items[0].a;
    expect(a).not.toBe(b);
  });

  it("matches a free-text question to the closest bank answer", () => {
    const items = build("Aarav Sharma").flatMap((c) => c.items);
    expect(matchProQA("meri shaadi kab hogi", items)?.n).toBe(2);
    expect(matchProQA("business me safalta milegi kya", items)?.n).toBe(8);
    expect(matchProQA("xyzqqq unknown", items)).toBeNull();
  });
});
