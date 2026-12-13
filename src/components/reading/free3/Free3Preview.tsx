"use client";

import { Crown, Lock } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { ReadingDTO } from "@/lib/dto";
import { PDF_PRICE } from "@/lib/flags";
import { buildFree3 } from "@/lib/free3";
import type { PalmReport } from "@/lib/palm";

/**
 * free3 free report: one continuous, personalised Hindi preview, then the
 * locked-secrets block. No section bars or cards around the reading itself —
 * it reads like a short letter from a palmist.
 */
export default function Free3Preview({
  reading,
  report,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  onUnlock: () => void;
}) {
  const { L } = useLang();
  const text = buildFree3(reading.fullName, report);

  return (
    <section className="mt-10">
      <div className="mx-auto max-w-3xl">
        {text.paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
                : "mt-5 text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/[0.08] via-cosmic-900/75 to-mystic-900/30 p-5 sm:p-7">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10">
              <Lock className="h-4 w-4 text-gold-200" />
            </span>
            <h2 className="font-display text-lg leading-snug text-white sm:text-xl">
              {text.lockedHeading}
            </h2>
          </div>

          <ul className="mt-5 space-y-4">
            {text.bullets.map((bullet) => (
              <li key={bullet.title} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                <div className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                  <p className="font-semibold text-gold-200">{bullet.title}</p>
                  <p className="mt-1 text-slate-300">{bullet.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 rounded-2xl border border-gold-400/25 bg-cosmic-950/55 px-4 py-3 text-sm font-medium leading-relaxed text-gold-100">
            {text.twentyPercent}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-slate-300">{text.cta}</p>

          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onUnlock}
              className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold sm:w-auto sm:text-base"
            >
              <Crown className="h-4 w-4" />
              {L({
                en: `Unlock the complete Pro report — ₹${PDF_PRICE}`,
                hi: `प्रो रिपोर्ट अनलॉक करें – ₹${PDF_PRICE}`,
              })}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
