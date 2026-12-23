import { palmLinks } from "@/content/palm";
import type { Bi } from "@/lib/i18n";
import type { Blog, BlogCat } from "./blogs";

/**
 * Internal promotion links for a blog article.
 *
 * Palm blogs resolve to the palmistry guide pages (pillar + the two most
 * relevant line guides), everything else points at the category hubs. Guide
 * slugs are resolved through `palmLinks`, which drops pages that are not
 * published yet — a blog can never ship a dead link.
 */

const PALM_GUIDES: Record<string, string[]> = {
  "hast-rekha-shastra-kya-hai": ["hast-rekha-palmistry", "which-hand-to-read", "learn-palmistry"],
  "jeevan-rekha-ke-rahasya": ["life-line", "health-line", "hast-rekha-palmistry"],
  "hridaya-rekha-prem-vivah": ["heart-line", "marriage-line", "hast-rekha-palmistry"],
  "mastishk-rekha-se-career": ["career-line", "fate-line", "hast-rekha-palmistry"],
  "bhagya-rekha-dhan-lakshmi": ["fate-line", "money-line", "hast-rekha-palmistry"],
  "hatheli-ke-shubh-chinh": ["palm-signs", "hast-rekha-palmistry", "money-line"],
  "ai-palmistry-future": ["hast-rekha-palmistry", "best-palmistry-india", "palmistry-vs-astrology"],
  "numerology-palm-combo": ["palmistry-vs-astrology", "hast-rekha-palmistry", "fate-line"],
  "left-hand-right-hand": ["which-hand-to-read", "hast-rekha-palmistry", "learn-palmistry"],
  "marriage-line-timing": ["marriage-line", "heart-line", "hast-rekha-palmistry"],
  "money-lines-palm": ["money-line", "fate-line", "hast-rekha-palmistry"],
  "life-line-longevity-myth": ["life-line", "health-line", "hast-rekha-palmistry"],
  "mercury-line-career": ["career-line", "money-line", "hast-rekha-palmistry"],
  "palm-reading-guide-beginners": ["learn-palmistry", "which-hand-to-read", "hast-rekha-palmistry"],
  "simian-line-rare-mark": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "heart-line-relationship-style": ["heart-line", "marriage-line", "hast-rekha-palmistry"],
  "x-mark-wealth": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "money-triangle-wealth": ["money-line", "fate-line", "hast-rekha-palmistry"],
  "mobile-se-hath-ki-rekha-kaise-dekhe": ["learn-palmistry", "which-hand-to-read", "hast-rekha-palmistry"],
  "free-ai-hast-rekha-report-guide": ["learn-palmistry", "hast-rekha-palmistry", "palm-signs"],
  "ai-palm-reading-sach-ya-jhooth": ["palmistry-vs-astrology", "learn-palmistry", "hast-rekha-palmistry"],
  "hath-ki-rekha-kaise-dekhe-with-photo": ["learn-palmistry", "which-hand-to-read", "hast-rekha-palmistry"],
  "hast-rekha-gyan": ["learn-palmistry", "hast-rekha-palmistry", "which-hand-to-read"],
  "palm-moles-meaning": ["palm-signs", "hast-rekha-palmistry", "learn-palmistry"],
  "government-job-line": ["career-line", "fate-line", "sun-line"],
  "ai-palm-report-reality": ["hast-rekha-palmistry", "learn-palmistry", "which-hand-to-read"],
  "love-marriage-signs-palm": ["heart-line", "marriage-line", "hast-rekha-palmistry"],
  "santan-yog-palm": ["marriage-line", "hast-rekha-palmistry", "learn-palmistry"],
  "business-yog-palm": ["career-line", "money-line", "hast-rekha-palmistry"],
  "videsh-yatra-yog-palm": ["fate-line", "hast-rekha-palmistry", "learn-palmistry"],
  "education-line-palm": ["career-line", "learn-palmistry", "hast-rekha-palmistry"],
  "health-line-palm": ["health-line", "life-line", "hast-rekha-palmistry"],
  "broken-lines-palm-meaning": ["learn-palmistry", "hast-rekha-palmistry", "life-line"],
  "palm-mounts-guide": ["hast-rekha-palmistry", "palm-signs", "learn-palmistry"],
  "finger-length-personality": ["hast-rekha-palmistry", "learn-palmistry", "which-hand-to-read"],
  "swastik-temple-signs-palm": ["palm-signs", "hast-rekha-palmistry", "learn-palmistry"],
  "ungliyon-se-roshni-dhan-hani": ["money-line", "fate-line", "palm-signs"],
  "machhli-nishan-hath-ki-rekha": ["money-line", "palm-signs", "hast-rekha-palmistry"],
  "naukri-kab-lagegi-hath-ki-rekha": ["career-line", "fate-line", "government-job-line"],
  "kamal-nishan-hath-ki-rekha": ["palm-signs", "hast-rekha-palmistry", "learn-palmistry"],
  "palm-shapes-earth-air-fire-water": ["learn-palmistry", "hast-rekha-palmistry", "which-hand-to-read"],
  "sun-line-apollo-meaning": ["sun-line", "career-line", "hast-rekha-palmistry"],
  "mystic-cross-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "girdle-of-venus-meaning": ["heart-line", "palm-signs", "hast-rekha-palmistry"],
  "ring-of-solomon-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "children-lines-palm-meaning": ["marriage-line", "learn-palmistry", "hast-rekha-palmistry"],
  "travel-lines-palm-meaning": ["fate-line", "hast-rekha-palmistry", "learn-palmistry"],
  "triangle-marks-palm-meaning": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "island-marks-palm-meaning": ["life-line", "health-line", "hast-rekha-palmistry"],
  "palm-lines-change-over-time": ["learn-palmistry", "hast-rekha-palmistry", "which-hand-to-read"],
  "single-ho-to-girlfriend-boyfriend-kab-milega": ["marriage-line", "heart-line", "hast-rekha-palmistry"],
  "akele-rah-jaoge-kya-single-life-hast-rekha": ["marriage-line", "heart-line", "learn-palmistry"],
  "marriage-line-nahi-hai-to-kya-hoga": ["marriage-line", "heart-line", "palm-signs"],
  "itchy-palm-meaning": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "how-to-read-your-own-palm": ["learn-palmistry", "hast-rekha-palmistry", "which-hand-to-read"],
  "left-hand-vs-right-hand-palmistry": ["which-hand-to-read", "learn-palmistry", "hast-rekha-palmistry"],
  "letter-m-on-palm-meaning": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "marriage-line-palm-meaning": ["marriage-line", "heart-line", "hast-rekha-palmistry"],
  "heart-line-curved-vs-straight": ["heart-line", "marriage-line", "hast-rekha-palmistry"],
  "palm-reading-compatibility": ["heart-line", "marriage-line", "learn-palmistry"],
  "money-line-palm-wealth-signs": ["money-line", "fate-line", "hast-rekha-palmistry"],
  "fate-line-palm-career": ["career-line", "fate-line", "hast-rekha-palmistry"],
  "life-line-myths-debunked": ["life-line", "health-line", "hast-rekha-palmistry"],
  "head-line-palm-meaning": ["learn-palmistry", "career-line", "hast-rekha-palmistry"],
  "ai-palm-reading-online": ["hast-rekha-palmistry", "best-palmistry-india", "palmistry-vs-astrology"],
  "seven-mounts-of-palm": ["hast-rekha-palmistry", "palm-signs", "learn-palmistry"],
  "vedic-vs-western-palmistry": ["palmistry-vs-astrology", "hast-rekha-palmistry", "learn-palmistry"],
  "star-mark-on-palm-meaning": ["palm-signs", "sun-line", "hast-rekha-palmistry"],
  "cross-mark-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "square-mark-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "circle-mark-on-palm-meaning": ["palm-signs", "heart-line", "hast-rekha-palmistry"],
  "dot-mark-on-palm-meaning": ["palm-signs", "health-line", "hast-rekha-palmistry"],
  "grille-mark-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "fork-mark-on-palm-meaning": ["learn-palmistry", "fate-line", "palm-signs"],
  "tassel-mark-on-palm-meaning": ["life-line", "health-line", "palm-signs"],
  "ladder-mark-on-palm-meaning": ["fate-line", "career-line", "palm-signs"],
  "chain-mark-on-palm-meaning": ["life-line", "health-line", "palm-signs"],
  "om-symbol-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "conch-mark-on-palm-meaning": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "chakra-mark-on-palm-meaning": ["fate-line", "palm-signs", "hast-rekha-palmistry"],
  "flag-mark-on-palm-meaning": ["sun-line", "palm-signs", "hast-rekha-palmistry"],
  "umbrella-mark-on-palm-meaning": ["palm-signs", "life-line", "hast-rekha-palmistry"],
  "snake-mark-on-palm-meaning": ["palm-signs", "life-line", "hast-rekha-palmistry"],
  "crescent-moon-mark-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "diamond-mark-on-palm-meaning": ["palm-signs", "money-line", "hast-rekha-palmistry"],
  "letter-v-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "eye-mark-on-palm-meaning": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
  "palm-reading-career-switch": ["career-line", "fate-line", "learn-palmistry"],
  "palm-reading-exam-focus": ["sun-line", "career-line", "learn-palmistry"],
  "palm-money-line-no-growth": ["money-line", "fate-line", "palm-signs"],
  "palm-heart-line-trust": ["heart-line", "marriage-line", "learn-palmistry"],
  "palm-career-after-marriage": ["career-line", "marriage-line", "heart-line"],
  "palm-entrepreneur-vs-employee": ["career-line", "money-line", "fate-line"],
  "palm-finger-gaps-meaning": ["learn-palmistry", "hast-rekha-palmistry", "palm-signs"],
  "palm-nail-shape-caution": ["health-line", "life-line", "hast-rekha-palmistry"],
  "palm-sweaty-palms-lines": ["learn-palmistry", "which-hand-to-read", "hast-rekha-palmistry"],
  "palm-fake-reader-checklist": ["best-palmistry-india", "hast-rekha-palmistry", "palmistry-vs-astrology"],
  "palm-free-vs-paid-report": ["best-palmistry-india", "hast-rekha-palmistry", "palm-signs"],
  "palm-reading-kundli-milan": ["palmistry-vs-astrology", "marriage-line", "heart-line"],
  "palmistry-2027-reality": ["palmistry-vs-astrology", "learn-palmistry", "hast-rekha-palmistry"],
  "palm-moon-mount-intuition": ["palm-signs", "learn-palmistry", "hast-rekha-palmistry"],
};

/**
 * New Year 2027 rashi series: each article belongs to one Moon sign, so its
 * promotion row points at that sign's evergreen guide, today's rashifal and
 * the free reading page instead of the generic hub alone.
 */
const RASHI_2027_SERIES: Record<string, { key: string; en: string; hi: string }> = {
  "mesh-rashi-new-year-2027-rashifal": { key: "mesha", en: "Mesh", hi: "मेष" },
  "vrishabh-rashi-new-year-2027-rashifal": { key: "vrishabha", en: "Vrishabh", hi: "वृषभ" },
  "mithun-rashi-new-year-2027-rashifal": { key: "mithuna", en: "Mithun", hi: "मिथुन" },
  "kark-rashi-new-year-2027-rashifal": { key: "karka", en: "Kark", hi: "कर्क" },
  "simha-rashi-new-year-2027-rashifal": { key: "simha", en: "Simha", hi: "सिंह" },
  "kanya-rashi-new-year-2027-rashifal": { key: "kanya", en: "Kanya", hi: "कन्या" },
  "tula-rashi-new-year-2027-rashifal": { key: "tula", en: "Tula", hi: "तुला" },
  "vrishchik-rashi-new-year-2027-rashifal": { key: "vrishchika", en: "Vrishchik", hi: "वृश्चिक" },
  "dhanu-rashi-new-year-2027-rashifal": { key: "dhanu", en: "Dhanu", hi: "धनु" },
  "makar-rashi-new-year-2027-rashifal": { key: "makara", en: "Makar", hi: "मकर" },
  "kumbh-rashi-new-year-2027-rashifal": { key: "kumbha", en: "Kumbh", hi: "कुंभ" },
  "meen-rashi-new-year-2027-rashifal": { key: "meena", en: "Meen", hi: "मीन" },
};

/** Category hubs used when a blog has no matching palmistry guide yet. */
const CAT_HUBS: Record<BlogCat, { href: string; label: Bi }[]> = {
  palm: [],
  graha: [
    { href: "/graha", label: { en: "Navagraha hub", hi: "नवग्रह गाइड" } },
    { href: "/ratna", label: { en: "Gemstone guide", hi: "रत्न गाइड" } },
    { href: "/rashifal", label: { en: "Today's rashifal", hi: "आज का राशिफल" } },
  ],
  ratna: [
    { href: "/ratna", label: { en: "Ratna hub", hi: "रत्न गाइड" } },
    { href: "/graha", label: { en: "Navagraha guide", hi: "नवग्रह गाइड" } },
    { href: "/rashi", label: { en: "Explore the 12 Rashis", hi: "12 राशियाँ देखें" } },
  ],
  upay: [
    { href: "/rashifal", label: { en: "Daily rashifal", hi: "आज का राशिफल" } },
    { href: "/graha", label: { en: "Navagraha guide", hi: "नवग्रह गाइड" } },
    { href: "/blog", label: { en: "All articles", hi: "सभी लेख" } },
  ],
  rashi: [
    { href: "/rashi", label: { en: "Explore the 12 Rashis", hi: "12 राशियाँ देखें" } },
  ],
};

/** Resolve the in-article promotion links for one blog. */
export function blogDeepLinks(blog: Blog): { href: string; label: Bi }[] {
  const series = RASHI_2027_SERIES[blog.slug];
  if (series) {
    return [
      { href: `/rashi/${series.key}`, label: { en: `${series.en} Rashi guide`, hi: `${series.hi} राशि गाइड` } },
      { href: `/rashifal/${series.key}`, label: { en: `Today's ${series.en} rashifal`, hi: `आज का ${series.hi} राशिफल` } },
      { href: "/reading", label: { en: "Free palm reading on Hastrekha AI", hi: "Hastrekha AI पर मुफ़्त रिपोर्ट" } },
    ];
  }
  if (blog.cat !== "palm") return CAT_HUBS[blog.cat];
  return palmLinks(PALM_GUIDES[blog.slug] ?? ["hast-rekha-palmistry"]).map((l) => ({
    href: `/${l.slug}`,
    label: l.label,
  }));
}
