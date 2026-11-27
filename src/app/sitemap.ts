import type { MetadataRoute } from "next";
import { BLOGS } from "@/lib/blogs";
import { PALM_PAGES, PALM_UPDATED } from "@/content/palm";
import { RASHIS } from "@/lib/content";
import { BOOK_PROMO } from "@/lib/flags";
import { SITE_URL } from "@/lib/site";

const BASE = SITE_URL;
const STATIC_UPDATED = new Date("2026-10-24T00:00:00+05:30");
// New knowledge hubs shipped after the last sitewide static update.
const HUBS_UPDATED = new Date("2026-11-27T00:00:00+05:30");
const HUB_PATHS = new Set(["/graha", "/ratna"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // /login and /register are deliberately noindex, so they must not be in the
  // sitemap (Google reports indexable/noindex conflicts as crawl noise).
  const staticPages = [
    "", "/rashifal", "/chat", "/rashi", "/graha", "/ratna", "/reading", "/pricing", "/sample-pro-pdf", "/blog", ...(BOOK_PROMO ? ["/upay"] : []), "/about", "/contact", "/privacy-policy", "/terms", "/refund-policy", "/disclaimer",
  ].map((p) => ({
    url: `${BASE}${p}`,
    lastModified: p === "" || p === "/blog" || p === "/rashifal" ? now : HUB_PATHS.has(p) ? HUBS_UPDATED : STATIC_UPDATED,
    changeFrequency: (p === "" || p === "/blog" || p === "/rashifal" ? "daily" : "weekly") as MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: p === "" ? 1 : p === "/reading" || p === "/blog" || p === "/rashifal" ? 0.9 : HUB_PATHS.has(p) ? 0.85 : 0.7,
  }));
  const blogPages = BLOGS.map((b) => ({
    url: `${BASE}/blog/${b.slug}`,
    lastModified: new Date(b.date),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  // Palmistry guides: hreflang points at the same URL plus its ?lang=en twin.
  const palmPages = PALM_PAGES.map((p) => ({
    url: `${BASE}/${p.slug}`,
    lastModified: new Date(PALM_UPDATED),
    changeFrequency: "monthly" as const,
    priority: p.kind === "pillar" ? 0.9 : 0.8,
    alternates: {
      languages: {
        hi: `${BASE}/${p.slug}`,
        en: `${BASE}/${p.slug}?lang=en`,
      },
    },
  }));
  // Evergreen per-sign guides. These target "mesh rashi", "aries rashi" and
  // "[sign] swabhav" queries that the single /rashi hub cannot rank for.
  const rashiPages = RASHIS.map((r) => ({
    url: `${BASE}/rashi/${r.key}`,
    lastModified: STATIC_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.82,
  }));
  // Daily per-sign rashifal. The content changes every day, so the sitemap
  // advertises a fresh lastModified and a daily crawl hint.
  const rashifalPages = RASHIS.map((r) => ({
    url: `${BASE}/rashifal/${r.key}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));
  return [...staticPages, ...rashifalPages, ...rashiPages, ...palmPages, ...blogPages];
}
