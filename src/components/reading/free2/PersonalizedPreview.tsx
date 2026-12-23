"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { nakshatraAt, rashiAt } from "@/lib/content";
import { formatDate, type ReadingDTO } from "@/lib/dto";
import { byLang } from "@/lib/i18n";
import { AREAS, type PalmReport } from "@/lib/palm";
import ReportDownloadCta from "../ReportDownloadCta";

const AREA_LABEL: Record<string, { en: string; hi: string }> = {
  career: { en: "Career", hi: "करियर" },
  love: { en: "Love", hi: "प्रेम" },
  health: { en: "Health", hi: "स्वास्थ्य" },
  wealth: { en: "Wealth", hi: "धन" },
  family: { en: "Family", hi: "परिवार" },
  spirituality: { en: "Spirituality", hi: "आध्यात्म" },
  travel: { en: "Travel", hi: "यात्रा" },
  fame: { en: "Fame", hi: "प्रतिष्ठा" },
};

/**
 * free2 endowment effect: the reader's own report page, with their name, Moon
 * sign and Nakshatra sharp at the top, page 1 readable, and the rest of the
 * pages blurred inside the same scrollable report box.
 */
export default function PersonalizedPreview({
  reading,
  report,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  onUnlock: () => void;
}) {
  const { L, cl } = useLang();
  const rashi = rashiAt(reading.result.moonRashi);
  const nak = nakshatraAt(reading.result.nakshatra);
  const areaRows = AREAS.slice(0, 6).map((area) => ({
    area,
    label: AREA_LABEL[area]?.[cl === "hi" ? "hi" : "en"] ?? area,
    value: Math.max(5, Math.min(100, Math.round(report.scores[area]))),
  }));
  const firstSections = report.sections.slice(0, 2);

  // The page 1 preview is readable; pages 2–17 are all rendered (blurred) so
  // the reader can scroll the whole 17-page report instead of stopping at 4.
  const hiddenBlocks = report.sections.slice(2).flatMap((section) =>
    section.paragraphs.map((paragraph, index) => ({
      key: `${section.def.key}-${index}`,
      title: section.def.title,
      text: byLang<string>(paragraph, cl),
    })),
  );
  const HIDDEN_PAGES = 16;
  const hiddenPages = Array.from({ length: HIDDEN_PAGES }, (_, pageIndex) =>
    hiddenBlocks.filter((_, blockIndex) => blockIndex % HIDDEN_PAGES === pageIndex),
  );

  return (
    <section className="mt-12">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          ✦ {L({ en: "Prepared for you", hi: "आपके लिए तैयार" })}
        </p>
        <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {L({
            en: `${reading.fullName}'s 17-page Vedic report is ready`,
            hi: `${reading.fullName} की 17-पेज वैदिक रिपोर्ट तैयार है`,
          })}
        </h2>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-200">
          <Lock className="h-3.5 w-3.5" />
          {L({ en: "Page 1 is free — scroll inside the report", hi: "पेज 1 फ्री है — रिपोर्ट के अंदर स्क्रॉल करें" })}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto mt-5 max-w-xl"
      >
        {/* Stacked-sheet effect: the report already exists underneath. */}
        <div className="absolute inset-x-3 -bottom-2 h-full rounded-2xl border border-white/10 bg-white/[0.03]" aria-hidden />
        <div className="absolute inset-x-1.5 -bottom-1 h-full rounded-2xl border border-white/10 bg-white/[0.04]" aria-hidden />

        <div className="relative overflow-hidden rounded-2xl border border-gold-400/35 bg-gradient-to-b from-[#100e24] to-[#0a0917] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <div className="max-h-[430px] overflow-y-auto overscroll-contain">
            {/* Page 1 — readable. */}
            <div className="border-b border-gold-400/25 bg-gold-400/[0.06] px-5 py-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-300">
                  HAST REKHA AI · {L({ en: "VEDIC REPORT", hi: "वैदिक रिपोर्ट" })}
                </p>
                <span className="rounded-full border border-gold-400/30 bg-cosmic-950/60 px-2 py-0.5 text-[10px] font-semibold text-gold-200">
                  {L({ en: "Page 1 / 17", hi: "पेज 1 / 17" })}
                </span>
              </div>
              <p className="mt-1.5 font-display text-2xl text-white">{reading.fullName}</p>
              <p className="mt-0.5 text-sm text-gold-100/90">
                {L(rashi.name)} {L({ en: "Moon sign", hi: "चंद्र राशि" })} · {L(nak.name)} {L({ en: "Nakshatra", hi: "नक्षत्र" })}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {formatDate(reading.birthDate)} · {reading.placeName} · {L({ en: "Report ID", hi: "रिपोर्ट ID" })}{" "}
                {reading.id.slice(0, 8).toUpperCase()}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-sm font-semibold text-gold-200">{L({ en: "Your life-area scores", hi: "आपके जीवन-क्षेत्र स्कोर" })}</p>
              <div className="mt-2 grid gap-1.5">
                {areaRows.map(({ area, label, value }) => (
                  <div key={area} className="flex items-center gap-2">
                    <span className="w-16 shrink-0 text-[11px] text-slate-300">{label}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <span className="block h-full rounded-full bg-gradient-to-r from-mystic-500 to-gold-400" style={{ width: `${value}%` }} />
                    </span>
                    <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-slate-400">{value}%</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {firstSections.map((s) => (
                  <div key={s.def.key}>
                    <p className="text-sm font-semibold text-white">{L(s.def.title)}</p>
                    <p className="mt-1 line-clamp-4 text-xs leading-relaxed text-slate-300">
                      {byLang(s.paragraphs[0] ?? s.def.title, cl)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pages 2–17 — real content, blurred, scrollable. */}
            {hiddenPages.map((blocks, pageIndex) => (
              <div key={pageIndex} className="border-t border-white/10 px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                    {L({ en: `Page ${pageIndex + 2} / 17`, hi: `पेज ${pageIndex + 2} / 17` })}
                  </p>
                  <Lock className="h-3.5 w-3.5 text-gold-300/80" />
                </div>
                <div aria-hidden className="mt-2 select-none space-y-2 blur-[5px]">
                  {blocks.map((block) => (
                    <div key={block.key}>
                      <p className="text-sm font-semibold text-white">{L(block.title)}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{block.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 border-t border-gold-400/25 bg-cosmic-950/90 px-3 py-2.5 text-center text-xs font-semibold text-gold-100">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            {L({
              en: "Pages 2–17 + full analysis + 5-year roadmap + remedies are inside",
              hi: "पेज 2–17 + पूरा विश्लेषण + 5-साल रोडमैप + उपाय अंदर हैं",
            })}
          </div>
        </div>
      </motion.div>

      <ReportDownloadCta onUnlock={onUnlock} className="mt-5" />
      <div className="mt-3 text-center">
        <p className="text-[11px] text-slate-500">
          {L({
            en: "Only you can unlock this page. It was generated from your birth details and palm.",
            hi: "यह पेज सिर्फ़ आप ही अनलॉक कर सकते हैं। यह आपकी जन्म जानकारी और हथेली से बना है।",
          })}
        </p>
      </div>
    </section>
  );
}
