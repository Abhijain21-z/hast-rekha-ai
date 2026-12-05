"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

/**
 * Shown while the server builds a reading (DB lookup + astro calculations).
 * The bar moves immediately, slows down near the end and never shows 100%
 * before the real report is ready to paint.
 */
export default function ReadingLoading() {
  const { L } = useLang();
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 96) return value;
        return Math.min(96, value + Math.max(1, Math.round((100 - value) / 20)));
      });
    }, 320);
    return () => window.clearInterval(timer);
  }, []);

  const hint =
    progress < 35
      ? L({ en: "Calculating your birth chart and planetary positions…", hi: "जन्म कुंडली और ग्रहों की स्थिति की गणना हो रही है…" })
      : progress < 75
        ? L({ en: "Reading your palm lines and life areas…", hi: "हथेली की रेखाओं और जीवन-क्षेत्रों का विश्लेषण हो रहा है…" })
        : L({ en: "Writing your personalised report…", hi: "आपकी व्यक्तिगत रिपोर्ट लिखी जा रही है…" });

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="glass-strong w-full rounded-3xl border border-gold-400/30 p-6 text-center shadow-2xl shadow-black/30 sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 shadow-[0_0_60px_-14px_rgba(245,194,66,0.65)]">
          <Sparkles className="h-8 w-8 animate-pulse text-gold-300" aria-hidden="true" />
        </div>

        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-300/90">
          ✦ {L({ en: "Hast Rekha AI", hi: "हस्त रेखा AI" })}
        </p>
        <h1 className="mt-2 font-display text-2xl leading-snug text-white sm:text-3xl">
          {L({ en: "Your report is being prepared…", hi: "आपकी रिपोर्ट तैयार हो रही है…" })}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">{hint}</p>

        <div className="mx-auto mt-7 max-w-sm">
          <div className="flex items-end justify-between gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              {L({ en: "Progress", hi: "प्रगति" })}
            </span>
            <span className="font-display text-2xl font-semibold leading-none text-gold-200">{progress}%</span>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={L({ en: "Report progress", hi: "रिपोर्ट की प्रगति" })}
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-gold-400 via-amber-300 to-gold-400"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            <span>1</span>
            <span>{L({ en: "Please do not close this page", hi: "कृपया यह पेज बंद न करें" })}</span>
            <span>100</span>
          </div>
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-slate-500">
          {L({ en: "Traditional belief, not a scientific fact.", hi: "पारंपरिक मान्यता, वैज्ञानिक तथ्य नहीं।" })}
        </p>
      </div>
    </section>
  );
}
