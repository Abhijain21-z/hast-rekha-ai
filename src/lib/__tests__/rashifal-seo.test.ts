import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RASHIS } from "@/lib/content";
import {
  buildRashifalFaqs,
  rashifalPageDescription,
  rashifalPageKeywords,
  rashifalPageTitle,
  rashifalSignBySlug,
} from "@/content/rashifal-seo";
import { istDateKey, rashifalFor } from "@/lib/rashifal";

/**
 * Guardrails for the 12 daily /rashifal/[sign] pages.
 *
 * A missing slug 404s in Search Console. Every page must have a unique,
 * SERP-sized title, a description inside 160 chars, visible FAQ answers that
 * match the rendered engine output, and its schema component on disk.
 */
describe("per-sign daily rashifal pages — SEO contract", () => {
  const now = new Date("2026-11-09T10:00:00+05:30");
  const dateKey = istDateKey(now);

  it("covers every rashi exactly once", () => {
    const slugs = RASHIS.map((r) => r.key);
    expect(new Set(slugs).size).toBe(12);
    expect(slugs.sort()).toEqual(RASHIS.map((r) => r.key).sort());
    for (const slug of slugs) expect(rashifalSignBySlug(slug)).toBeTruthy();
  });

  it("resolves every slug and rejects unknown ones", () => {
    expect(rashifalSignBySlug("mesha")).toBeTruthy();
    expect(rashifalSignBySlug("not-a-sign")).toBeUndefined();
  });

  it("titles are SERP-sized and carry the brand + focus keyword", () => {
    for (const r of RASHIS) {
      const t = rashifalPageTitle(r);
      expect(t.length).toBeLessThanOrEqual(60);
      expect(t).toContain("Hast Rekha AI");
      expect(t.toLowerCase()).toContain(r.short.hi.toLowerCase());
    }
  });

  it("descriptions stay inside 160 characters", () => {
    for (const r of RASHIS) {
      const d = rashifalPageDescription(r);
      expect(d.length).toBeLessThanOrEqual(160);
      expect(d.length).toBeGreaterThanOrEqual(90);
    }
  });

  it("keywords include sign + horoscope variants", () => {
    for (const r of RASHIS) {
      const k = rashifalPageKeywords(r);
      expect(k.length).toBeGreaterThanOrEqual(4);
      expect(k.some((x) => x.includes("rashifal"))).toBe(true);
      expect(k.some((x) => x.includes("horoscope"))).toBe(true);
    }
  });

  it("FAQs are answered from the same engine the page renders", () => {
    for (const r of RASHIS) {
      const i = RASHIS.findIndex((x) => x.key === r.key);
      const today = rashifalFor(i, "today", now);
      const tomorrow = rashifalFor(i, "tomorrow", now);
      const week = rashifalFor(i, "week", now);
      const faqs = buildRashifalFaqs(r, today, tomorrow, week);
      expect(faqs.length).toBeGreaterThanOrEqual(3);
      // The first FAQ is today's rashifal, so it must echo today's engine output.
      expect(faqs[0].a).toContain(today.message.hi);
      expect(faqs[2].a).toContain(tomorrow.message.hi);
      expect(faqs[4].a).toContain(week.remedy.hi);
      for (const f of faqs) {
        expect(f.q.trim().length).toBeGreaterThan(10);
        expect(f.a.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it("ships the dynamic route and its schema component", () => {
    const root = process.cwd();
    expect(
      existsSync(join(root, "src", "app", "(site)", "rashifal", "[sign]", "page.tsx")),
    ).toBe(true);
    expect(
      existsSync(join(root, "src", "components", "rashifal", "RashifalSignJsonLd.tsx")),
    ).toBe(true);
  });

  it("date key matches the sitemap hint", () => {
    expect(dateKey).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
