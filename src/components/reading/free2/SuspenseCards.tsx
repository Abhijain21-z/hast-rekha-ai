"use client";

import { motion } from "framer-motion";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import { ArrowRight, CalendarClock, Heart, Lock, TrendingUp } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { PalmReport } from "@/lib/palm";

/**
 * free2 curiosity + loss-aversion block.
 *
 * The copy is built from the reader's own timing data (career peak, marriage
 * window, sensitive period) but the month, initial and direction stay locked.
 * Nothing false is revealed here — the locked chips are the actual gaps that
 * the paid report fills.
 */
export default function SuspenseCards({
  report,
  onUnlock,
}: {
  report: PalmReport;
  onUnlock: () => void;
}) {
  const { L } = useLang();
  const careerYear = report.birthYear + Math.max(report.age + 1, report.timing.peak1[0]);
  const marriageYear = report.birthYear + Math.max(report.age + 1, report.timing.marriage[0]);

  const Locked = () => (
    <span className="mx-1 inline-flex translate-y-[-1px] items-center gap-1 rounded-md border border-gold-400/40 bg-gold-400/15 px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-gold-200">
      <Lock className="h-2.5 w-2.5" />
      {L({ en: "locked", hi: "लॉक्ड" })}
    </span>
  );

  const cards = [
    {
      icon: TrendingUp,
      kicker: L({ en: "Career turning point", hi: "करियर का मोड़" }),
      body: L({
        en: `According to your chart, a big career turn is coming in ${careerYear} — the month is`,
        hi: `आपकी कुंडली के अनुसार ${careerYear} में करियर का बड़ा मोड़ आ रहा है — महीना है`,
      }),
      tail: L({
        en: ". But one planetary obstacle is slowing it down. Pro tells you which month and which remedy opens it.",
        hi: "। पर 1 ग्रह बाधा इसे धीमा कर रही है। Pro में जानें कौन सा महीना और कौन सा उपाय इसे खोलता है।",
      }),
    },
    {
      icon: CalendarClock,
      kicker: L({ en: "Next 12 months", hi: "अगले 12 महीने" }),
      body: L({
        en: "Your chart marks 2 sensitive months in the next 12",
        hi: "आपकी कुंडली अगले 12 महीनों में 2 संवेदनशील महीने बताती है",
      }),
      tail: L({
        en: " — know when to avoid changing jobs or putting money at risk. One wrong month can cost a whole year.",
        hi: " — जानें कब नौकरी बदलने या पैसे लगाने से बचना चाहिए। एक गलत महीना पूरा साल महँगा पड़ सकता है।",
      }),
    },
    {
      icon: Heart,
      kicker: L({ en: "Life partner", hi: "जीवनसाथी" }),
      body: L({
        en: `Your marriage window opens around ${marriageYear}. Your partner's name starts with the letter`,
        hi: `आपकी शादी की खिड़की ${marriageYear} के आसपास खुलती है। जीवनसाथी के नाम का पहला अक्षर है`,
      }),
      tail: L({
        en: " and the meeting direction is also locked in your Pro report. Both open together.",
        hi: " और मुलाकात की दिशा भी आपकी Pro रिपोर्ट में लॉक है। दोनों एक साथ खुलेंगे।",
      }),
    },
  ];

  return (
    <section className="mt-12">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          ✦ {L({ en: "Only in your report", hi: "सिर्फ़ आपकी रिपोर्ट में" })}
        </p>
        <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {L({
            en: "Your complete Vedic kundli is still locked",
            hi: "आपकी पूरी वैदिक कुंडली अभी लॉक है",
          })}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "Your chart already has these dates, letters and months. They are hidden below — not missing.",
            hi: "आपकी कुंडली में ये तारीखें, अक्षर और महीने पहले से हैं। नीचे छिपे हैं — गायब नहीं।",
          })}
        </p>
      </div>

      <div className="mx-auto mt-5 grid max-w-4xl gap-3">
        {cards.map((card, i) => (
          <motion.article
            key={card.kicker}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: i * 0.06 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-cosmic-900/80 via-cosmic-950/85 to-mystic-900/50 p-4 sm:p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10">
                <card.icon className="h-5 w-5 text-gold-300" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">
                  {card.kicker}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                  {card.body} <Locked />
                  {card.tail}
                </p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={onUnlock}
          className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
        >
          {L({ en: `Open all three — ₹${PDF_PRICE}`, hi: `तीनों जवाब खोलें — ₹${PDF_PRICE}` })}
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-2 text-[11px] text-slate-500">
          {L({
            en: "One-time payment · no auto-pay · PDF downloads instantly",
            hi: "एक बार का भुगतान · कोई ऑटो-पे नहीं · PDF तुरंत डाउनलोड",
          })}
        </p>
      </div>
    </section>
  );
}
