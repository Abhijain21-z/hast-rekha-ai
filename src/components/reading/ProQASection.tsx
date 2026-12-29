"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ScrollText } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { buildPalmReport } from "@/lib/palm";
import { buildProQA } from "@/lib/pro-qa";
import type { ReadingDTO } from "@/lib/dto";

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.55 } };

export default function ProQASection({ reading }: { reading: ReadingDTO }) {
  const { L } = useLang();
  const qa = useMemo(() => {
    const report = buildPalmReport({
      fullName: reading.fullName,
      birthDate: reading.birthDate,
      birthTime: reading.birthTime,
      palmSeed: reading.palmSeed,
      palmFeatures: reading.palmFeatures,
      result: reading.result,
    });
    return buildProQA(report, reading.result?.advanced ?? null);
  }, [reading]);

  return (
    <section id="sec-proqa" className="mt-14 scroll-mt-28">
      <motion.div {...reveal} className="rounded-[2rem] border border-gold-400/30 bg-cosmic-900/70 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">
          <ScrollText className="mr-2 inline h-4 w-4" />
          {L({ en: "Pro Report · Detailed Q&A", hi: "Pro Report · विस्तृत प्रश्नोत्तरी" })}
        </p>
        <h3 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {L({ en: "Answers to Your 115 Questions", hi: "आपके 115 प्रश्नों के विस्तृत उत्तर" })}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          {L({
            en: "These answers are built from your own palm lines, mounts, signs and kundli yogas and dashas. They describe tendencies and windows — never fixed dates or guarantees. The final decision is always yours.",
            hi: "ये उत्तर आपकी अपनी हथेली की रेखाओं, पर्वतों, चिह्नों और कुंडली के योगों व दशाओं से बने हैं। ये झुकाव और समय-खिड़कियाँ बताते हैं — निश्चित तारीख़ या गारंटी कभी नहीं। अंतिम निर्णय हमेशा आपका अपना है।",
          })}
        </p>

        {qa.map((cat) => (
          <div key={cat.key} className="mt-8">
            <h4 className="font-display text-lg text-gold-200">
              {cat.title} ({cat.items[0]?.n}–{cat.items[cat.items.length - 1]?.n})
            </h4>
            <div className="mt-3 space-y-3">
              {cat.items.map((item) => (
                <div key={item.n} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <p className="text-sm font-bold text-gold-100">
                    {item.n}. {item.q}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-200">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
