import type { NextConfig } from "next";

/**
 * Legacy URLs Google still has from earlier crawls (Search Console reports them
 * as "Duplicate without user-selected canonical", "Not found (404)" or
 * "Excluded by 'noindex'"). Each one 308-redirects to the closest live page, so
 * the old URL never dead-ends and the next crawl consolidates it.
 *
 * - The "how it works" section lives on the home page (`#how-it-works`).
 * - `/rashi/<sign>` is now a real 12-page landing set, so the old redirects for
 *   those exact sign keys were removed. Colloquial aliases (`/rashi/mesh`,
 *   `/rashi/singh`, ...) still redirect to the canonical sign page.
 * - `/rashi/desh-shani` (removed Shani-transit page) points at the sade-sati
 *   article.
 * - `/blog/life-line-meaning-palmistry` is an old English slug of the life-line
 *   post; it lives on as /blog/jeevan-rekha-ke-rahasya.
 *
 * Redirects run before the filesystem in Next.js, so a real route cannot win
 * over a redirect with the same source. That is why the 12 exact-sign entries
 * are intentionally absent here.
 */
const RASHI_ALIASES: Record<string, string> = {
  mesh: "mesha",
  vrish: "vrishabha",
  mithun: "mithuna",
  kark: "karka",
  singh: "simha",
  makar: "makara",
  meen: "meena",
};

const nextConfig: NextConfig = {
  // AVIF first: the sample-report pages are large PNGs, and AVIF cuts them by
  // more than half on supporting browsers (WebP remains the fallback).
  images: {
    formats: ["image/avif", "image/webp"],
    // Cap generated widths: nothing on the site displays wider than ~1200px,
    // so 2048/3840 variants only cost download, decode and scroll repaint.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
  },
  // The report PDF is generated in Node routes (payment webhook/verify and the
  // download endpoint). Vercel's file tracing must include the embedded
  // Devanagari font, which is read from disk at runtime.
  outputFileTracingIncludes: {
    "/api/**/*": ["./src/assets/fonts/**/*", "./src/assets/books/**/*"],
  },
  async redirects() {
    return [
      // Older spelling variants of the life-line post.
      { source: "/blog/lifeline-meaning-palmistry", destination: "/blog/jeevan-rekha-ke-rahasya", permanent: true },
      ...Object.entries(RASHI_ALIASES).map(([alias, sign]) => ({
        source: `/rashi/${alias}`,
        destination: `/rashi/${sign}`,
        permanent: true,
      })),
      { source: "/rashi/desh-shani", destination: "/blog/sade-sati-upay", permanent: true },
      { source: "/blog/life-line-meaning-palmistry", destination: "/blog/jeevan-rekha-ke-rahasya", permanent: true },
      // Older English URLs still crawled by Google. They 404 today; each one
      // now points at the live page that carries the same intent.
      { source: "/astrology-guide", destination: "/blog/barah-rashiyon-ka-swabhav", permanent: true },
      { source: "/palm-reading", destination: "/hast-rekha-palmistry", permanent: true },
      { source: "/zodiac", destination: "/rashi", permanent: true },
      { source: "/blog/ai-palmistry-revolution", destination: "/blog/ai-palmistry-future", permanent: true },
      { source: "/blog/complete-guide-palmistry-astrology", destination: "/hast-rekha-palmistry", permanent: true },
      { source: "/blog/hastrekha-vigyan-history", destination: "/blog/hast-rekha-shastra-kya-hai", permanent: true },
      { source: "/blog/lucky-numbers-colors", destination: "/blog/numerology-palm-combo", permanent: true },
      { source: "/blog/marriage-prediction-astrology", destination: "/blog/marriage-line-timing", permanent: true },
      // Former high-impression posts that no longer exist as separate URLs.
      // Each one keeps its crawl equity on the live page that answers the
      // same query, instead of dead-ending at a 404.
      { source: "/blog/marriage-line-age", destination: "/blog/marriage-line-timing", permanent: true },
      { source: "/blog/heart-line-love-life", destination: "/blog/hridaya-rekha-prem-vivah", permanent: true },
      { source: "/blog/missing-fate-line", destination: "/fate-line", permanent: true },
      { source: "/blog/understanding-palm-lines", destination: "/blog/palm-reading-guide-beginners", permanent: true },
      { source: "/blog/vedic-astrology-beginners", destination: "/blog/barah-rashiyon-ka-swabhav", permanent: true },
      // Colloquial sign spellings for the new daily rashifal pages, matching
      // the existing /rashi aliases.
      ...Object.entries(RASHI_ALIASES).map(([alias, sign]) => ({
        source: `/rashifal/${alias}`,
        destination: `/rashifal/${sign}`,
        permanent: true,
      })),
      // The Diwali campaign is over: retire the festival hub and the seasonal
      // puja guide, consolidating their crawl equity onto the live pages.
      { source: "/diwali-2026", destination: "/rashifal", permanent: true },
      { source: "/blog/diwali-pujan-vidhi", destination: "/blog", permanent: true },
    ];
  },
};

export default nextConfig;
