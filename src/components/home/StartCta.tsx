"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

/**
 * Repeatable "start your reading" strip.
 *
 * The gold button carries `data-cta-guide`, so the floating hand in
 * `<CtaGuide />` can find it and point at whichever copy is on screen.
 */
export default function StartCta({
  eyebrow,
  title,
  sub,
  note,
  compact = false,
}: {
  eyebrow?: { en: string; hi: string };
  title?: { en: string; hi: string };
  sub?: { en: string; hi: string };
  note?: { en: string; hi: string };
  compact?: boolean;
}) {
  const { t, L } = useLang();

  const kicker = eyebrow ?? { en: "Free · 60 seconds", hi: "निःशुल्क · 60 सेकंड" };
  const heading = title ?? { en: "Know your palm reading now", hi: "अपनी हस्तरेखा अभी जानें" };
  const body =
    sub ?? {
      en: "Enter your birth details and get the free 12 life-area report — no payment needed.",
      hi: "जन्म विवरण भरें और 12 जीवन-क्षेत्र की मुफ़्त रिपोर्ट पाएँ — कोई शुल्क नहीं।",
    };
  const footnote = note ?? { en: "Free reading · Pro PDF optional", hi: "रीडिंग मुफ़्त · Pro PDF वैकल्पिक" };

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div
        className={`relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-r from-mystic-800/40 via-cosmic-900/60 to-mystic-800/40 ${
          compact ? "px-5 py-5 sm:px-7 sm:py-6" : "px-6 py-6 sm:px-8 sm:py-8"
        }`}
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-mystic-500/10 blur-3xl" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-400/90">{L(kicker)}</p>
            <h3 className="mt-1 font-display text-xl text-white sm:text-2xl">{L(heading)}</h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">{L(body)}</p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-2 sm:items-end">
            <Link
              href="/reading"
              data-cta-guide
              className="btn-gold cta-glow inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm"
            >
              {t.hero.cta} <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="text-[11px] text-slate-400">{L(footnote)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
