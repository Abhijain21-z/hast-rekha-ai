"use client";

import { useState } from "react";
import { PDF_PRICE } from "@/lib/flags";
import { motion } from "framer-motion";
import { UserRound, Heart, Gem, Coins, Briefcase, Activity, Plane, Users, Sparkles, Landmark, Flame, Crown, type LucideIcon } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { Area, PalmReport } from "@/lib/palm";
import type { Rashi } from "@/lib/content";
import { AgeRange, DecadeBars, LifeGraph, Meter, RadarChart, Tilt } from "./ReportCharts";
import { PdfDividerButton, ProPaywallModal, type ProPlan } from "./ProPaywall";
import { ProReadMore, ProText, firstSentence } from "./ProTeaser";
import SamplePredictionModal from "./SamplePredictionModal";
import SamplePdfLink from "./SamplePdfLink";

const ICONS: Record<string, LucideIcon> = { UserRound, Heart, Gem, Coins, Briefcase, Activity, Plane, Users, Sparkles, Landmark, Flame };
const AREA_COLORS: Record<string, string> = { career: "#fbbf24", love: "#fb7185", health: "#34d399", wealth: "#f5c242", family: "#60a5fa", spirituality: "#c084fc", travel: "#22d3ee", fame: "#f97316" };
const RASHI_KEY: Record<string, "career" | "love" | "health" | "finance"> = { career: "career", love: "love", health: "health", wealth: "finance" };

export default function DetailedSections({
  report,
  rashi,
  readingId,
  unlocked,
  onUnlocked,
  focusArea,
}: {
  report: PalmReport;
  rashi: Rashi;
  readingId: string;
  unlocked: boolean;
  onUnlocked: () => void;
  /** The reader's chosen life concern; its section is shown first. */
  focusArea?: Area | null;
}) {
  const { t, L } = useLang();
  const [payPlan, setPayPlan] = useState<ProPlan | null>(null);
  const [sampleOpen, setSampleOpen] = useState(false);
  const { timing, birthYear, age } = report;
  const yr = (a: number) => birthYear + a;
  const rangeLabel = (r: [number, number]) => `${r[0]}–${r[1]} · ${yr(r[0])}–${yr(r[1])}`;

  const radarData = (["career", "love", "health", "wealth", "family", "spirituality", "travel", "fame"] as const).map((a) => ({ label: t.report.areas[a], value: report.scores[a] }));

  // Keep the report's natural order except for the reader's concern, which
  // moves to the top. Array.prototype.sort is stable, so the rest is unchanged.
  const orderedSections = focusArea
    ? [...report.sections].sort((a, b) => {
        const aFocus = a.def.area === focusArea ? 0 : 1;
        const bFocus = b.def.area === focusArea ? 0 : 1;
        return aFocus - bFocus;
      })
    : report.sections;

  return (
    <section id="sec-detailed" className="scroll-mt-28">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.report.section} 4</p>
        <h2 className="mt-2 font-display text-3xl text-white">{t.report.detailed}</h2>
        <p className="mt-1 text-sm text-slate-400">{t.report.detailedSub}</p>
      </div>

      <div className="space-y-6">
        {orderedSections.flatMap(({ def, paragraphs }, idx) => {
          const Icon = ICONS[def.icon] ?? Sparkles;
          const color = def.area ? AREA_COLORS[def.area] : "#f5c242";
          const rashiKey = RASHI_KEY[def.key];
          const isFocus = Boolean(focusArea && def.area === focusArea);
          const node = (
            <motion.div key={def.key} initial={{ opacity: 0, y: 40, rotateX: 10 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.65, ease: "easeOut" }} style={{ transformPerspective: 1200 }}>
              <Tilt max={3}>
                <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl" style={{ background: `${color}22` }} />
                  <div className="print-detail-grid relative grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
                    <div>
                      <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border" style={{ borderColor: `${color}55`, background: `${color}1f`, color }}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-500">
                            <span>{t.report.section} 4.{idx + 1}</span>
                            {isFocus && (
                              <span className="rounded-full border border-gold-400/40 bg-gold-400/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-gold-200">
                                {L({ en: "Your main concern", hi: "आपकी मुख्य समस्या" })}
                              </span>
                            )}
                          </p>
                          <h3 className="font-display text-xl text-white sm:text-2xl">{L(def.title)}</h3>
                        </div>
                      </div>
                      <div className="mt-5 space-y-3">
                        {unlocked ? (
                          <>
                            {paragraphs.slice(0, -1).map((p, i) => (
                              <motion.p key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.08 }} className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                                <ProText text={L(p)} unlocked={unlocked} />
                              </motion.p>
                            ))}
                            {rashiKey && (
                              <div className="mt-4 rounded-2xl border border-gold-400/20 bg-gold-400/5 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">{t.report.byRashi} · {rashi.symbol} {L(rashi.short)}</p>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{L(rashi.predictions[rashiKey])}</p>
                              </div>
                            )}
                            {paragraphs.length > 0 && (
                              <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + paragraphs.length * 0.08 }}>
                                <ProReadMore readingId={readingId} unlocked={unlocked} onUnlocked={onUnlocked} text={L(paragraphs[paragraphs.length - 1])} className="mt-4" />
                              </motion.div>
                            )}
                          </>
                        ) : (
                          <>
                            {/* Free version: one line only, then the Pro ask. */}
                            <p className="line-clamp-1 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                              {firstSentence(L(paragraphs[0] ?? def.title))}
                            </p>
                            <div className="mt-4 rounded-2xl border border-gold-400/35 bg-gold-400/[0.08] p-4">
                              <p className="text-sm font-semibold text-gold-100">
                                {L({
                                  en: "Your complete Vedic kundli report gives you the vistrat (detailed) analysis of this field.",
                                  hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट में इस क्षेत्र का विस्तृत (detailed) विश्लेषण मिलेगा।",
                                })}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                {L({
                                  en: "5-year predictions, exact timing, personal upay and remedies — all based on your own chart. Do you want to see your complete report?",
                                  hi: "5 साल की भविष्यवाणी, सटीक समय, व्यक्तिगत उपाय और रत्न — सब आपकी कुंडली के अनुसार। क्या आप अपनी पूरी वैदिक कुंडली रिपोर्ट देखना चाहते हैं?",
                                })}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPayPlan("pro")}
                                  className="btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
                                >
                                  <Crown className="h-4 w-4" />
                                  {L({ en: `Yes, show my complete Vedic kundli report — ₹\${PDF_PRICE}`, hi: `हाँ, मेरी पूरी वैदिक कुंडली रिपोर्ट दिखाएँ — ₹\${PDF_PRICE}` })}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSampleOpen(true)}
                                  className="inline-flex items-center gap-2 rounded-full border border-gold-400/45 bg-cosmic-900/60 px-4 py-2.5 text-sm font-medium text-gold-100 transition hover:border-gold-400/70 hover:bg-gold-400/10"
                                >
                                  <Sparkles className="h-4 w-4" />
                                  {L({ en: "Sample prediction", hi: "सैंपल भविष्यवाणी देखें" })}
                                </button>
                                <SamplePdfLink className="self-center px-1" />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Visual per section */}
                    <div className="flex flex-col justify-center rounded-2xl border border-white/8 bg-black/20 p-4">
                      {def.visual === "radar" && <RadarChart data={radarData} />}
                      {def.visual === "meter" && def.area && (
                        <div className="space-y-4">
                          <Meter value={report.scores[def.area]} label={t.report.areas[def.area]} color={color} />
                          {def.key === "travel" && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {timing.travelAges.map((a) => (
                                <span key={a} className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">✈ {yr(a)} · {a} {t.report.age}</span>
                              ))}
                            </div>
                          )}
                          {def.key === "career" && <AgeRange nowLabel={t.report.now} currentAge={age} birthYear={birthYear} ranges={[{ from: timing.peak1[0], to: timing.peak1[1], label: `${t.report.peak} 1` }, { from: timing.peak2[0], to: timing.peak2[1], label: `${t.report.peak} 2`, color: "linear-gradient(90deg,#f5c242,#fbeab8)" }]} />}
                          {(def.key === "health" || def.key === "family" || def.key === "spirituality" || def.key === "wealth" || def.key === "love") && (
                            <div className="grid grid-cols-2 gap-3 pt-1">
                              {report.mounts.filter((m) => m.def.area === def.area).slice(0, 2).map((m) => (
                                <div key={m.def.key} className="rounded-xl bg-white/5 p-3">
                                  <p className="text-xs text-slate-400">{L(m.def.name)}</p>
                                  <p className="font-display text-lg text-white">{m.strength}%</p>
                                </div>
                              ))}
                              {report.lines.filter((l) => l.def.area === def.area).slice(0, 2).map((l) => (
                                <div key={l.def.key} className="rounded-xl bg-white/5 p-3">
                                  <p className="text-xs text-slate-400">{L(l.def.name)}</p>
                                  <p className="font-display text-lg text-white">{l.strength}%</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {def.visual === "range" && (
                        <div>
                          <p className="text-xs text-slate-400">{t.report.marriageWindow}</p>
                          <p className="font-display text-2xl text-gold-300">{rangeLabel(timing.marriage)}</p>
                          <AgeRange nowLabel={t.report.now} currentAge={age} birthYear={birthYear} ranges={[{ from: timing.marriage[0], to: timing.marriage[1], label: "♥", color: "linear-gradient(90deg,#fb7185,#f5c242)" }]} />
                        </div>
                      )}
                      {def.visual === "bars" && (
                        <div>
                          <p className="mb-2 text-xs text-slate-400">{t.report.wealthDecades}</p>
                          <DecadeBars data={report.decades} ageLabel={t.report.age} />
                          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="rounded-xl bg-white/5 p-2"><p className="text-slate-400">{t.report.moneyStart}</p><p className="text-gold-200">{rangeLabel(timing.moneyStart)}</p></div>
                            <div className="rounded-xl bg-white/5 p-2"><p className="text-slate-400">{t.report.peak} 1</p><p className="text-gold-200">{rangeLabel(timing.peak1)}</p></div>
                            <div className="rounded-xl bg-white/5 p-2"><p className="text-slate-400">{t.report.peak} 2</p><p className="text-gold-200">{rangeLabel(timing.peak2)}</p></div>
                          </div>
                        </div>
                      )}
                      {def.visual === "graph" && (
                        <div>
                          <LifeGraph points={report.graph} luckyAges={timing.luckyAges} turning={timing.turning.map((tp) => ({ age: tp.age, label: L(tp.label) }))} currentAge={age} birthYear={birthYear} nowLabel={t.report.now} ageLabel={t.report.age} />
                          <div className="mt-3 flex flex-wrap gap-2">
                            {timing.luckyAges.map((a) => (
                              <span key={a} className="rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-xs text-gold-100">★ {yr(a)}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Tilt>
            </motion.div>
          );
          // "Download Complete PDF" gate sits in the gap between every section box.
          return idx < orderedSections.length - 1
            ? [node, <PdfDividerButton key={`pdf-${def.key}`} readingId={readingId} unlocked={unlocked} onUnlocked={onUnlocked} />]
            : [node];
        })}
      </div>

      <ProPaywallModal
        key={payPlan ?? "closed"}
        open={payPlan !== null}
        onClose={() => setPayPlan(null)}
        readingId={readingId}
        defaultPlan={payPlan ?? "pro"}
        onUnlocked={() => {
          setPayPlan(null);
          onUnlocked();
        }}
      />
      <SamplePredictionModal
        open={sampleOpen}
        onClose={() => setSampleOpen(false)}
        readingId={readingId}
        onUnlocked={onUnlocked}
      />
    </section>
  );
}
