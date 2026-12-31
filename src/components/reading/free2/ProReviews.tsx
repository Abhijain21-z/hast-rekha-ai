"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BadgeCheck, MessageSquareQuote, Star } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import testimonials from "@/content/testimonials.json";

type Review = {
  id: string;
  name: string;
  rating: number;
  text: string;
  verifiedPro?: boolean;
  createdAt?: string;
};

type Testimonial = {
  name: string;
  rating: number;
  quote: { en: string; hi: string };
};

/** Fisher–Yates shuffle, used to vary which six curated stories appear. */
function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Real reviews first, then the reader stories already collected in
 * `testimonials.json`, so the section always shows six positive 5-star cards.
 * The "Verified Pro" badge is only ever shown for a real API row linked to a
 * paid reading — never for the curated stories.
 */
export default function ProReviews() {
  const { L, cl } = useLang();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Fetch only when the section is about to enter the viewport: most readers
  // never scroll this far, so the request stays off their critical path.
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetch("/api/reviews")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled) return;
          const rows = Array.isArray(data?.reviews) ? (data.reviews as Review[]) : [];
          setReviews(rows);
        })
        .catch(() => {
          if (!cancelled) setReviews([]);
        });
    };

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        cancelled = true;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const curated = useMemo<Review[]>(
    () =>
      (testimonials as Testimonial[])
        .filter((t) => t.rating === 5)
        .map((t, i) => ({
          id: `curated-${i}`,
          name: t.name,
          rating: 5,
          text: t.quote[cl === "hi" ? "hi" : "en"],
        })),
    [cl],
  );

  const shown = useMemo(() => {
    if (!reviews) return [];
    const merged: Review[] = reviews.filter((r) => r.rating >= 4);
    for (const story of shuffled(curated)) {
      if (merged.length >= 6) break;
      if (merged.some((r) => r.name === story.name)) continue;
      merged.push(story);
    }
    return merged.slice(0, 6);
  }, [reviews, curated]);

  const average = useMemo(() => {
    if (!shown.length) return null;
    return (shown.reduce((sum, r) => sum + r.rating, 0) / shown.length).toFixed(1);
  }, [shown]);

  return (
    <section id="sec-pro-reviews" ref={sectionRef} className="mt-12 scroll-mt-28">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          ✦ {L({ en: "Reader experiences", hi: "पाठकों के अनुभव" })}
        </p>
        <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {L({ en: "What our Pro users say", hi: "हमारे Pro यूज़र्स क्या कहते हैं" })}
        </h2>
        {average && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-200">
            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
            {average} / 5 · {shown.length} {L({ en: "reviews", hi: "समीक्षाएँ" })}
          </p>
        )}
      </div>

      {reviews === null ? (
        <div className="mx-auto mt-5 grid max-w-4xl gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="mx-auto mt-5 max-w-3xl rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-8 text-center">
          <MessageSquareQuote className="mx-auto h-8 w-8 text-gold-300/70" />
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {L({
              en: "No reviews yet. Real reader reviews appear here as soon as they are submitted.",
              hi: "अभी कोई समीक्षा उपलब्ध नहीं है। असली पाठक समीक्षाएँ आते ही यहाँ दिखेंगी।",
            })}
          </p>
        </div>
      ) : (
        <div className="mx-auto mt-5 grid max-w-4xl gap-3 sm:grid-cols-2">
          {shown.map((review) => (
            <article
              key={review.id}
              className={cn(
                "relative flex flex-col rounded-2xl border p-4 sm:p-5",
                review.rating >= 4
                  ? "border-emerald-400/20 bg-emerald-400/[0.04]"
                  : "border-white/10 bg-white/[0.03]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
                        i < Math.round(review.rating) ? "fill-gold-400 text-gold-400" : "text-slate-600",
                      )}
                    />
                  ))}
                </div>
                {review.verifiedPro && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[10px] font-semibold text-gold-200">
                    <BadgeCheck className="h-3 w-3" />
                    {L({ en: "Verified Pro", hi: "Verified Pro यूज़र" })}
                  </span>
                )}
              </div>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-200">“{review.text}”</p>
              <p className="mt-3 border-t border-white/8 pt-2.5 text-xs font-semibold text-slate-300">
                — {review.name.split(/\s+/)[0]}
              </p>
            </article>
          ))}
        </div>
      )}

      <p className="mx-auto mt-4 max-w-2xl text-center text-[11px] leading-relaxed text-slate-500">
        {L({
          en: "Some stories were shared by readers earlier; the Verified Pro badge appears only on a review linked to a paid Pro reading.",
          hi: "कुछ अनुभव पाठकों ने पहले साझा किए थे; Verified Pro बैज सिर्फ़ भुगतान-सत्यापित Pro रीडिंग से जुड़ी समीक्षा पर दिखता है।",
        })}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/reviews"
          className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-5 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20"
        >
          {L({ en: "See all reviews", hi: "सारे रिव्यू देखें" })}
        </Link>
        <Link
          href="/reviews#write-review"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
        >
          {L({ en: "Write a review", hi: "अपना रिव्यू लिखें" })}
        </Link>
      </div>
    </section>
  );
}
