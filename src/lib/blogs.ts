import blogsJson from "@/content/blogs.json";
import blogsUs01 from "@/content/blogs-us-01.json";
import blogsUs02 from "@/content/blogs-us-02.json";
import blogsUs03 from "@/content/blogs-us-03.json";
import blogsUs04 from "@/content/blogs-us-04.json";
import blogsUs05 from "@/content/blogs-us-05.json";
import blogsUs06 from "@/content/blogs-us-06.json";
import blogsUs07 from "@/content/blogs-us-07.json";
import blogsUs08 from "@/content/blogs-us-08.json";
import blogsUs09 from "@/content/blogs-us-09.json";
import blogsUs10 from "@/content/blogs-us-10.json";
import blogsDaily from "@/content/blogs-daily.json";
import blogsLove from "@/content/blogs-love.json";
import blogsRashi2027 from "@/content/blogs-rashi-2027.json";
import blogsSingle01 from "@/content/blogs-single-01.json";
import blogsSingle02 from "@/content/blogs-single-02.json";
import blogsLong01 from "@/content/blogs-long-01.json";
import blogsLong02 from "@/content/blogs-long-02.json";
import blogsLong03 from "@/content/blogs-long-03.json";
import blogsLong04 from "@/content/blogs-long-04.json";
import blogsLong05 from "@/content/blogs-long-05.json";
import blogsLong06 from "@/content/blogs-long-06.json";
import blogsLong07 from "@/content/blogs-long-07.json";
import blogsLong08 from "@/content/blogs-long-08.json";
import blogsLong09 from "@/content/blogs-long-09.json";
import blogsLong10 from "@/content/blogs-long-10.json";
import blogsLong11 from "@/content/blogs-long-11.json";
import extraJson from "@/content/blogs-extra.json";
import { BLOG_ART } from "./blog-art";
import type { Bi } from "./i18n";

export type BlogCat = "palm" | "graha" | "ratna" | "upay" | "rashi";

export interface Blog {
  slug: string;
  cat: BlogCat;
  title: Bi;
  excerpt: Bi;
  tags: { en: string[]; hi: string[] };
  date: string;
  mins: number;
  intro: Bi[];
  /**
   * `img` is optional so the old archive keeps its single in-article figure.
   * Long-form posts can attach one illustration per section without changing
   * the shape of existing JSON files.
   */
  sections: {
    h: Bi;
    p: Bi[];
    img?: string;
    imgAlt?: Bi;
    imgCaption?: Bi;
  }[];
  extra?: { h: Bi; p: Bi[] };
  tip: Bi;
}

const EXTRA = extraJson as Record<string, { h: Bi; p: Bi[] }>;

/**
 * Retired posts stay in the JSON archive but are not published: the Diwali
 * guide is seasonal and its campaign is over. Filtering here removes it from
 * the index, the sitemap, related-post lists and direct routes in one place.
 */
const RETIRED_BLOG_SLUGS = new Set<string>(["diwali-pujan-vidhi"]);

/**
 * US-audience English series. Kept in its own file so the long-running Hindi
 * archive stays untouched; the series is prepended so the newest batch leads
 * the /blog listing.
 */
const US_SERIES: Blog[] = [
  ...(blogsUs07 as Blog[]),
  ...(blogsUs08 as Blog[]),
  ...(blogsUs09 as Blog[]),
  ...(blogsUs10 as Blog[]),
  ...(blogsUs01 as Blog[]),
  ...(blogsUs02 as Blog[]),
  ...(blogsUs03 as Blog[]),
  ...(blogsUs04 as Blog[]),
  ...(blogsUs05 as Blog[]),
  ...(blogsUs06 as Blog[]),
];

export const BLOGS: Blog[] = [
  ...(blogsDaily as Blog[]),
  ...(blogsRashi2027 as Blog[]),
  ...(blogsLove as Blog[]),
  ...(blogsLong04 as Blog[]),
  ...(blogsLong05 as Blog[]),
  ...(blogsLong06 as Blog[]),
  ...(blogsLong07 as Blog[]),
  ...(blogsLong08 as Blog[]),
  ...(blogsLong09 as Blog[]),
  ...(blogsLong10 as Blog[]),
  ...(blogsLong11 as Blog[]),
  ...(blogsLong01 as Blog[]),
  ...(blogsLong02 as Blog[]),
  ...(blogsLong03 as Blog[]),
  ...(blogsSingle01 as Blog[]),
  ...(blogsSingle02 as Blog[]),
  ...US_SERIES,
  ...(blogsJson as Blog[]),
]
  .filter((b) => !RETIRED_BLOG_SLUGS.has(b.slug))
  .map((b) => ({ ...b, extra: EXTRA[b.slug], mins: b.mins + 3 }));

export const CAT_META: Record<BlogCat, { label: Bi; image: string }> = {
  palm: { label: { en: "Hast Rekha", hi: "हस्तरेखा" }, image: "/images/blog-palm.svg" },
  graha: { label: { en: "Navagraha", hi: "नवग्रह" }, image: "/images/blog-graha.svg" },
  ratna: { label: { en: "Ratna", hi: "रत्न" }, image: "/images/blog-ratna.svg" },
  upay: { label: { en: "Upay & Mantra", hi: "उपाय व मंत्र" }, image: "/images/blog-upay.svg" },
  rashi: { label: { en: "Rashi & Nakshatra", hi: "राशि व नक्षत्र" }, image: "/images/blog-rashi.svg" },
};

export function getBlog(slug: string) {
  return BLOGS.find((b) => b.slug === slug);
}

/**
 * Hero artwork for a blog — a title-matched illustration when one exists,
 * otherwise the category illustration so a freshly added blog never renders
 * a broken image.
 */
export function blogImage(blog: Blog): string {
  return BLOG_ART[blog.slug]?.hero ?? CAT_META[blog.cat].image;
}

/** Lighter in-article illustration, same fallback rule as {@link blogImage}. */
export function blogInlineImage(blog: Blog): string {
  return BLOG_ART[blog.slug]?.inline ?? CAT_META[blog.cat].image;
}

export function searchBlogs(query: string, cat: BlogCat | "all"): Blog[] {
  const q = query.trim().toLowerCase();
  return BLOGS.filter((b) => {
    if (cat !== "all" && b.cat !== cat) return false;
    if (!q) return true;
    const hay = [
      b.title.en, b.title.hi, b.excerpt.en, b.excerpt.hi,
      ...b.tags.en, ...b.tags.hi,
      ...b.sections.flatMap((s) => [s.h.en, s.h.hi, ...s.p.flatMap((p) => [p.en, p.hi])]),
      b.extra ? [b.extra.h.en, b.extra.h.hi, ...b.extra.p.flatMap((p) => [p.en, p.hi])] : [],
    ].join(" ").toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
}

/**
 * Hand-picked related posts where tag overlap is too sparse for the scorer to
 * find the right neighbours (for example a brand-new long-tail article).
 * Slugs that no longer exist are ignored, so retiring a post cannot break a page.
 */
const RELATED_OVERRIDES: Record<string, string[]> = {
  "ungliyon-se-roshni-dhan-hani": ["money-lines-palm", "money-triangle-wealth", "x-mark-wealth"],
  // The three long-form guides form one reading funnel: photograph the palm,
  // get a free report, then judge what the report can and cannot claim.
  "mobile-se-hath-ki-rekha-kaise-dekhe": [
    "free-ai-hast-rekha-report-guide",
    "ai-palm-reading-sach-ya-jhooth",
    "palm-reading-guide-beginners",
  ],
  "free-ai-hast-rekha-report-guide": [
    "mobile-se-hath-ki-rekha-kaise-dekhe",
    "ai-palm-reading-sach-ya-jhooth",
    "ai-palm-report-reality",
  ],
  "ai-palm-reading-sach-ya-jhooth": [
    "free-ai-hast-rekha-report-guide",
    "mobile-se-hath-ki-rekha-kaise-dekhe",
    "ai-palmistry-future",
  ],
};

export function relatedBlogs(blog: Blog, n = 3) {
  const pinned = (RELATED_OVERRIDES[blog.slug] ?? [])
    .map((slug) => BLOGS.find((b) => b.slug === slug))
    .filter((b): b is Blog => Boolean(b));
  if (pinned.length >= n) return pinned.slice(0, n);

  const tags = new Set(
    [...blog.tags.en.map((t) => t.toLowerCase()), ...blog.tags.hi].map((t) => t.trim())
  );
  const scored = BLOGS.filter((b) => b.slug !== blog.slug && !pinned.some((p) => p.slug === b.slug))
    .map((b) => {
      const shared = [...b.tags.en.map((t) => t.toLowerCase()), ...b.tags.hi]
        .map((t) => t.trim())
        .filter((t) => tags.has(t)).length;
      const sameCat = b.cat === blog.cat ? 3 : 0;
      const newer = b.date > blog.date ? 1 : 0;
      return { b, score: shared * 4 + sameCat + newer };
    })
    .sort((x, y) => y.score - x.score || (x.b.date < y.b.date ? 1 : -1))
    .map((x) => x.b);
  return [...pinned, ...scored].slice(0, n);
}
