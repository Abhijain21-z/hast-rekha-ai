"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { openFreeReadingPopup } from "@/lib/free-popup";
import type { Lang } from "@/lib/i18n";

/**
 * High-visibility free-prediction CTA shown inside every blog article.
 * The copy is deliberately direct: the reader is already on a palm-reading
 * article, so the next useful action is their own free reading.
 */
export default function BlogFreePredictionBanner({ lang }: { lang: Lang }) {
  const hi = lang === "hi";
  return (
    <aside className="relative mt-8 overflow-hidden rounded-3xl border border-gold-400/50 bg-gradient-to-r from-gold-400/20 via-gold-400/10 to-mystic-700/25 p-5 gold-glow sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-gold-400/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base font-bold leading-relaxed text-gold-50 sm:text-lg">
          <Sparkles className="mr-2 inline h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
          {hi ? (
            <>
              अगर आप भी अपने हाथ की रेखाओं का{" "}
              <span className="text-white">Free Prediction</span> करवाना चाहते हैं तो कृपया{" "}
              <Link
                href="/reading"
                onClick={(event) => {
                  event.preventDefault();
                  openFreeReadingPopup();
                }}
                className="text-gold-300 underline decoration-gold-400 decoration-2 underline-offset-4 transition hover:text-white"
              >
                यहाँ क्लिक करें
              </Link>
              .
            </>
          ) : (
            <>
              Want a <span className="text-white">free prediction</span> from your own palm lines?{" "}
              <Link
                href="/reading"
                onClick={(event) => {
                  event.preventDefault();
                  openFreeReadingPopup();
                }}
                className="text-gold-300 underline decoration-gold-400 decoration-2 underline-offset-4 transition hover:text-white"
              >
                Click here
              </Link>
              .
            </>
          )}
        </p>
        <Link
          href="/reading"
          onClick={(event) => {
            event.preventDefault();
            openFreeReadingPopup();
          }}
          className="btn-gold inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          {hi ? "Free Prediction शुरू करें" : "Start free prediction"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
