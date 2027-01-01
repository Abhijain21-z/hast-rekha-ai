"use client";

import { useState } from "react";
import { PDF_PRICE } from "@/lib/flags";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

/**
 * free2 micro-commitment: after the past-event trust check, ask the reader to
 * confirm it matched. Their own "yes" opens the Pro offer right below it — a
 * small yes makes the next yes easier.
 */
export default function MicroCommitment({ onUnlock }: { onUnlock: () => void }) {
  const { L } = useLang();
  const [confirmed, setConfirmed] = useState(false);

  const confirm = () => setConfirmed(true);

  return (
    <motion.section
      {...{
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-30px" },
        transition: { duration: 0.45 },
      }}
      className="mt-4"
    >
      <div className="relative overflow-hidden rounded-3xl border border-gold-400/25 bg-gradient-to-br from-cosmic-900/80 via-cosmic-950/90 to-mystic-900/60 p-5 sm:p-6">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative">
          <AnimatePresence mode="wait" initial={false}>
            {!confirmed ? (
              <motion.div
                key="ask"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10">
                    <ShieldCheck className="h-5 w-5 text-gold-300" />
                  </span>
                  <div>
                    <p className="font-display text-lg text-white">
                      {L({
                        en: "Did these past events match your life?",
                        hi: "अतीत की ये बातें आपके जीवन से मिलीं?",
                      })}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {L({
                        en: "If one honest line felt true, the rest of your report was calculated from the same chart.",
                        hi: "अगर एक बात भी सच लगी, तो आपकी बाकी रिपोर्ट भी उसी कुंडली से बनी है।",
                      })}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={confirm}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/15 px-5 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/25"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {L({ en: "Yes, absolutely right", hi: "हाँ, बिल्कुल सही" })}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="yes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-4 sm:p-5"
              >
                <p className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-200 sm:justify-start">
                  <CheckCircle2 className="h-4 w-4" />
                  {L({
                    en: "You confirmed it yourself — your past matched.",
                    hi: "आपने खुद माना — अतीत सटीक मिला।",
                  })}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {L({
                    en: "When the past is this accurate, unlock the correct direction and remedies for the next 5 years now.",
                    hi: "जब अतीत इतना सटीक है, तो अगले 5 साल की सही दिशा और उपाय अभी अनलॉक करें।",
                  })}
                </p>
                <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={onUnlock}
                    className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold sm:w-auto"
                  >
                    <Sparkles className="h-4 w-4" />
                    {L({ en: `Unlock my Pro report — ₹\${PDF_PRICE}`, hi: `अपनी Pro रिपोर्ट अनलॉक करें — ₹\${PDF_PRICE}` })}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Lock className="h-3 w-3 text-gold-300" />
                    {L({
                      en: "Your report is already prepared — locked under your name.",
                      hi: "आपकी रिपोर्ट पहले से तैयार है — आपके नाम पर लॉक।",
                    })}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
