"use client";

import { motion } from "framer-motion";
import { Lock, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { PalmReport } from "@/lib/palm";
import ReportDownloadCta from "./ReportDownloadCta";

/** Split a paragraph into sentences for the free teaser. */
function sentences(text: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  return (
    clean
      .match(/[^।.!?]+[।.!?]+["'”’)\]]?|[^।.!?]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [clean]
  );
}

/**
 * The free preview of a long report section: only the first line of the first
 * sentence stays readable and the rest of the real text stays in place under a
 * blur, so the reader can check the tone without reading the paid analysis.
 */
function teaser(text: string, fallback: string): { visible: string; hidden: string } {
  const parts = sentences(text);
  if (!parts.length) return { visible: "", hidden: fallback };
  return {
    visible: parts.slice(0, 1).join(" "),
    hidden: parts.slice(1).join(" ") || fallback,
  };
}

/**
 * The report has more sections than the six free points. Every card shows only
 * the first line of its teaser; everything after that is blurred, so the reader
 * can check the tone of the real analysis before buying the complete report.
 */
export default function LockedReportPoints({
  report,
  onUnlock,
}: {
  report: PalmReport;
  onUnlock?: () => void;
}) {
  const { L, cl } = useLang();
  const hi = cl === "hi";
  const vars = report.vars[cl];

  const section = (key: string) =>
    report.sections.find((s) => s.def.key === key)?.paragraphs ?? [];
  const sectionText = (key: string) => section(key).map((p) => L(p)).join(" ");

  const marriage = sectionText("marriage");
  const family = sectionText("family");
  const travel = sectionText("travel");
  const wealth = sectionText("wealth");
  const lucky = sectionText("lucky");
  const spirituality = sectionText("spirituality");
  const health = sectionText("health");

  const turning = report.timing.turning
    .slice(0, 3)
    .map((t) => `${t.age} ${hi ? "वर्ष" : "yrs"} (${t.label[cl]})`)
    .join(", ");

  const items: { title: { en: string; hi: string }; text: string }[] = [
    {
      title: { en: "Marriage & Life Partner", hi: "विवाह एवं जीवनसाथी" },
      text: marriage,
    },
    {
      title: { en: "Children & Home Life", hi: "संतान एवं गृहस्थ जीवन" },
      text: `${hi
        ? "आपकी संतान रेखा और गुरु पर्वत संतान सुख, उनके स्वभाव और आपके साथ बनने वाले संबंध का संकेत देते हैं।"
        : "Your children line and Mount of Jupiter indicate the happiness children bring, their nature and the bond they share with you."} ${family}`,
    },
    {
      title: { en: "Foreign Travel & Relocation", hi: "विदेश यात्रा एवं विस्थापन" },
      text: travel,
    },
    {
      title: { en: "Property, Vehicle & Savings", hi: "संपत्ति, वाहन एवं बचत" },
      text: wealth,
    },
    {
      title: { en: "Lucky Number & Colour", hi: "भाग्यशाली अंक एवं रंग" },
      text: `${hi
        ? `आपका जीवन-पथ अंक ${report.lifePath} है। आपके लिए शुभ रंग ${vars.color} और शुभ दिन ${vars.day} बताया जाता है।`
        : `Your life-path number is ${report.lifePath}. Tradition associates you with the colour ${vars.color} and the day ${vars.day}.`} ${lucky}`,
    },
    {
      title: { en: "Special Money Remedies", hi: "धन संबंधी विशेष उपाय" },
      text: [2, 3, 6, 7].map((i) => (report.suggestions[i] ? L(report.suggestions[i]) : "")).join(" "),
    },
    {
      title: { en: "Your Special Secret Mantra (to awaken your luck)", hi: "आपके लिए विशेष गुप्त मंत्र (किस्मत जगाने वाला)" },
      text: `${hi
        ? `आपका व्यक्तिगत मंत्र है — ${vars.mantra}। इसे ${vars.day} को 11 या 108 बार जपने की परंपरा है।`
        : `Your personal mantra is ${vars.mantra}. Tradition recommends chanting it 11 or 108 times on ${vars.day}.`} ${spirituality}`,
    },
    {
      title: { en: "Lucky Gemstone & Metal", hi: "भाग्यशाली रत्न एवं धातु" },
      text: `${report.suggestions[0] ? L(report.suggestions[0]) : ""} ${
        hi
          ? `शुभ रत्न को ${vars.day} के दिन सोने या चाँदी में जड़वाकर धारण करने की परंपरा है। धारण से पहले उसे कच्चे दूध और स्वच्छ जल से शुद्ध करें। रत्न के साथ साधारण धातु की अंगूठी पहनना धातु-संतुलन के लिए शुभ माना जाता है।`
          : `Tradition sets the lucky gem in gold or silver and wears it on ${vars.day}. Purify it with raw milk and clean water before the first wear. A simple metal ring worn with the gem is said to balance its effect.`
      }`,
    },
    {
      title: { en: "Your Next 3-Year Roadmap", hi: "अगले 3 साल का roadmap" },
      text: hi
        ? `आपके जीवन के बड़े मोड़ — ${turning}। इन वर्षों में लिए गए निर्णय आपकी दिशा बदल सकते हैं। ${report.suggestions[8] ? L(report.suggestions[8]) : ""} इन निर्णयों को लिखित योजना में बदलें और हर छह महीने में प्रगति जाँचें।`
        : `The major turning points in your life — ${turning}. Decisions taken around these years can change your direction. ${report.suggestions[8] ? L(report.suggestions[8]) : ""} Turn these decisions into a written plan and review your progress every six months.`,
    },
    {
      title: { en: "Health & Longevity", hi: "स्वास्थ्य एवं दीर्घायु" },
      text: health,
    },
  ];

  const filler = hi
    ? "आपकी हस्तरेखा और जन्म कुंडली के आधार पर इस विषय का आगे का विस्तृत विश्लेषण, सटीक समय और उपाय पूरी वैदिक कुंडली रिपोर्ट में दिए गए हैं।"
    : "The rest of this analysis, its exact timing and the remedies are in your complete Vedic kundli report.";

  return (
    <section id="sec-locked-points" className="mt-8 scroll-mt-28">
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item, i) => {
          const { visible, hidden } = teaser(item.text, filler);
          return (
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

              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                <span className="line-clamp-1">{visible}</span>
                <span aria-hidden className="mt-1 block select-none text-slate-300 opacity-60 blur-[5px]">
                  {hidden}
                </span>
              </p>

              {onUnlock ? (
                <button
                  type="button"
                  onClick={onUnlock}
                  className="mt-2 flex items-center gap-1.5 text-left text-xs font-semibold text-gold-300 underline-offset-4 hover:text-gold-100 hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {hi ? "पूरी वैदिक कुंडली रिपोर्ट में आगे पढ़ें" : "Continue in your complete Vedic kundli report"}
                </button>
              ) : (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-gold-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {hi ? "पूरी वैदिक कुंडली रिपोर्ट में आगे पढ़ें" : "Continue in your complete Vedic kundli report"}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      {onUnlock && <ReportDownloadCta onUnlock={onUnlock} className="mt-5" />}

      <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
        {hi
          ? "ये पारंपरिक संकेत हैं, वैज्ञानिक तथ्य नहीं।"
          : "These are traditional indications, not scientific facts."}
      </p>
    </section>
  );
}
