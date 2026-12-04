"use client";

import { motion } from "framer-motion";
import { Lock, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { PalmReport } from "@/lib/palm";

/** First `count` sentences of a paragraph — keeps each teaser to two lines. */
function firstSentences(text: string, count: number): string {
  const clean = text.trim();
  if (!clean) return "";
  const parts =
    clean
      .match(/[^।.!?]+[।.!?]+["'”’)\]]?|[^।.!?]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [clean];
  return parts.slice(0, count).join(" ");
}

/**
 * The report has more sections than the six free points. Their titles stay
 * visible and the first two lines of the real, personalised text sit behind a
 * blur, so the reader can see exactly what the Pro report adds without being
 * able to read it for free.
 */
export default function LockedReportPoints({ report }: { report: PalmReport }) {
  const { L, cl } = useLang();
  const hi = cl === "hi";
  const vars = report.vars[cl];

  const section = (key: string) =>
    report.sections.find((s) => s.def.key === key)?.paragraphs ?? [];

  const marriage = section("marriage");
  const travel = section("travel");
  const wealth = section("wealth");
  const lucky = section("lucky");
  const spirituality = section("spirituality");
  const health = section("health");

  const turning = report.timing.turning
    .slice(0, 3)
    .map((t) => `${t.age} ${hi ? "वर्ष" : "yrs"} (${t.label[cl]})`)
    .join(", ");

  const items: { title: { en: string; hi: string }; text: string }[] = [
    {
      title: { en: "Marriage & Life Partner", hi: "विवाह एवं जीवनसाथी" },
      text: marriage[0] ? L(marriage[0]) : "",
    },
    {
      title: { en: "Children & Home Life", hi: "संतान एवं गृहस्थ जीवन" },
      text: hi
        ? "आपकी संतान रेखा और गुरु पर्वत संतान सुख, उनके स्वभाव और आपके साथ बनने वाले संबंध का संकेत देते हैं।"
        : "Your children line and Mount of Jupiter indicate the happiness children bring, their nature and the bond they share with you.",
    },
    {
      title: { en: "Foreign Travel & Relocation", hi: "विदेश यात्रा एवं विस्थापन" },
      text: travel[0] ? L(travel[0]) : "",
    },
    {
      title: { en: "Property, Vehicle & Savings", hi: "संपत्ति, वाहन एवं बचत" },
      text: wealth[0] ? L(wealth[0]) : "",
    },
    {
      title: { en: "Lucky Number & Colour", hi: "भाग्यशाली अंक एवं रंग" },
      text: hi
        ? `आपका जीवन-पथ अंक ${report.lifePath} है। आपके लिए शुभ रंग ${vars.color} और शुभ दिन ${vars.day} बताया जाता है।`
        : `Your life-path number is ${report.lifePath}. Tradition associates you with the colour ${vars.color} and the day ${vars.day}.`,
    },
    {
      title: { en: "Special Money Remedies", hi: "धन संबंधी विशेष उपाय" },
      text: report.suggestions[2] ? L(report.suggestions[2]) : "",
    },
    {
      title: { en: "Your Special Secret Mantra (to awaken your luck)", hi: "आपके लिए विशेष गुप्त मंत्र (किस्मत जगाने वाला)" },
      text: hi
        ? `आपका व्यक्तिगत मंत्र है — ${vars.mantra}। इसे ${vars.day} को 11 या 108 बार जपने की परंपरा है। ${firstSentences(spirituality[0] ? L(spirituality[0]) : "", 1)}`
        : `Your personal mantra is ${vars.mantra}. Tradition recommends chanting it 11 or 108 times on ${vars.day}. ${firstSentences(spirituality[0] ? L(spirituality[0]) : "", 1)}`,
    },
    {
      title: { en: "Lucky Gemstone & Metal", hi: "भाग्यशाली रत्न एवं धातु" },
      text: report.suggestions[0] ? L(report.suggestions[0]) : "",
    },
    {
      title: { en: "Your Next 3-Year Roadmap", hi: "अगले 3 साल का roadmap" },
      text: hi
        ? `आपके जीवन के बड़े मोड़ — ${turning}। इन वर्षों में लिए गए निर्णय आपकी दिशा बदल सकते हैं।`
        : `The major turning points in your life — ${turning}. Decisions taken around these years can change your direction.`,
    },
    {
      title: { en: "Health & Longevity", hi: "स्वास्थ्य एवं दीर्घायु" },
      text: health[0] ? L(health[0]) : "",
    },
  ];

  return (
    <section id="sec-locked-points" className="mt-12 scroll-mt-28">
      <div className="mb-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          🔒 {hi ? "PRO में और भी" : "MORE IN PRO"}
        </p>
        <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {hi ? "आपकी रिपोर्ट में ये भी है" : "Your report also covers"}
        </h2>
        <p className="mx-auto mt-1 max-w-2xl text-sm text-slate-400">
          {hi
            ? "इन विषयों के शीर्षक आपके सामने हैं — पूरी जानकारी PRO PLAN में विस्तार से मिलेगी।"
            : "The titles are visible here — the full details are unlocked in the PRO PLAN."}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item, i) => (
          <motion.div
            key={item.title.en}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: Math.min(i, 4) * 0.04 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
                <Lock className="h-3.5 w-3.5" />
              </span>
              <h3 className="font-display text-base leading-snug text-white sm:text-lg">
                {L(item.title)}
              </h3>
            </div>

            <p
              aria-hidden
              className="mt-2 select-none text-sm leading-relaxed text-slate-300 opacity-70 blur-[4px]"
            >
              {firstSentences(item.text, 2) ||
                (hi ? "आपकी हस्तरेखा से जुड़ी व्यक्तिगत जानकारी।" : "Personal details read from your palm.")}
            </p>

            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-gold-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              {hi ? "यह जानने के लिए PRO PLAN लें" : "Get the PRO PLAN to know this"}
            </p>
          </motion.div>
        ))}
      </div>

      <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
        {hi
          ? "ये पारंपरिक संकेत हैं, वैज्ञानिक तथ्य नहीं।"
          : "These are traditional indications, not scientific facts."}
      </p>
    </section>
  );
}
