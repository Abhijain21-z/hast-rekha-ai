"use client";

import { motion } from "framer-motion";
import { ArrowRight, Crown, Flame } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE, PDF_PRICE_ANCHOR, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

/**
 * The closing argument before the final CTA. It frames ₹{PDF_PRICE} as a decision, not
 * an expense: one right choice today can return knowledge worth thousands.
 * The challenge button opens the same paywall as the CTA buttons below.
 */
export default function ProPersuasion({ onUnlock }: { onUnlock?: () => void }) {
  const { L } = useLang();

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55 }}
      className="relative mt-8 overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-cosmic-900/90 via-cosmic-950/95 to-mystic-950/90 p-4 sm:p-6"
    >
      <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative">
        <p className="flex items-center justify-center gap-2 text-center text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
          <Flame className="h-4 w-4" /> {L({ en: "One decision is enough", hi: "एक सही निर्णय ही काफी है" })}
        </p>

        <h2 className="mx-auto mt-2 max-w-2xl text-center font-display text-xl leading-snug text-white sm:text-2xl">
          {L({
            en: "Your complete Vedic kundli report is ready for you",
            hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट आपके लिए तैयार है",
          })}
        </h2>

        <p className="mx-auto mt-3 max-w-3xl text-center text-sm leading-relaxed text-slate-200 sm:text-[15px]">
          {L({
            en: `One right decision today and just ₹${PDF_PRICE} spent today can tell you knowledge worth thousands of rupees.`,
            hi: `आपका आज एक सही निर्णय और आज खर्च किए गए मात्र ₹${PDF_PRICE} आपको हज़ारों रुपये का बहुमूल्य ज्ञान बता सकते हैं।`,
          })}
        </p>

        <div className="mx-auto mt-4 flex max-w-xl flex-col items-center justify-center gap-1 rounded-2xl border border-gold-400/40 bg-gold-400/[0.08] px-4 py-2.5 text-center sm:flex-row sm:gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              {L({ en: "Real value", hi: "वास्तविक कीमत" })}
            </p>
            <p className="font-display text-2xl text-slate-400 line-through">₹{PDF_PRICE_ANCHOR}</p>
          </div>
          <div className="hidden h-10 w-px bg-gold-400/30 sm:block" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              {L({ en: "Today only", hi: "आज मात्र" })}
            </p>
            <p className="font-display text-4xl font-bold gold-text">₹{PDF_PRICE}</p>
          </div>
          <div className="hidden h-10 w-px bg-gold-400/30 sm:block" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
              {L({ en: "You save", hi: "आपकी बचत" })}
            </p>
            <p className="font-display text-xl font-semibold text-emerald-300">
              ₹{PDF_PRICE_ANCHOR - PDF_PRICE}
            </p>
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-2xl text-center font-display text-lg leading-snug text-gold-100 sm:text-xl">
          {L({
            en: "Are you ready to accept this challenge?",
            hi: "क्या आप ये चैलेंज लेने को तैयार हैं?",
          })}
        </p>

        {onUnlock && (
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={onUnlock}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-bold ring-2 ring-gold-200/60 transition hover:brightness-110"
            >
              <Crown className="h-5 w-5" />
              {L({ en: "Accept the challenge", hi: "चैलेंज स्वीकार करें" })}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <p className="mx-auto mt-3 text-center text-xs font-semibold leading-relaxed text-amber-200">
          {L({
            en: `The ₹${PDF_PRICE} offer is only for today — after this the price goes back to ₹${PDF_PRICE_ANCHOR}.`,
            hi: `₹${PDF_PRICE} वाला offer सिर्फ आज के लिए है, इसके बाद कीमत वापस ₹${PDF_PRICE_ANCHOR} हो जाएगी।`,
          })}
        </p>
      </div>
    </motion.section>
  );
}
