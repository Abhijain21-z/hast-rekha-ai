"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Crown,
  FileText,
  Hand,
  HeartHandshake,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  Star,
  Sun,
  Target,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Modal } from "@/components/ui";
import { formatDegree } from "@/lib/format-degree";
import { BUNDLE_PRICE, PDF_PRICE } from "@/lib/flags";
import { supportWhatsAppNumber } from "@/lib/support";
import { buildPartnerReport, prefersDevanagari } from "@/lib/partner";
import { buildPremiumReport } from "@/lib/premium";
import { PANCHANG, rashiAt, tithiName } from "@/lib/content";
import { byLang } from "@/lib/i18n";
import type { PalmReport } from "@/lib/palm";
import type { ReadingDTO } from "@/lib/dto";
import type { Nakshatra, Rashi } from "@/lib/content";
import { firstSentence } from "./ProTeaser";
import FocusSection from "./FocusSection";
import NaturePurposeBlock from "./NaturePurposeBlock";
import PastSection from "./PastSection";
import SamplePdfLink from "./SamplePdfLink";
import SocialProofToast from "./SocialProofToast";
import BookPromo from "./BookPromo";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.55 },
};

/** Split a paragraph after `count` sentences. The tail becomes the blurred teaser. */
function firstSentences(text: string, count: number): { head: string; tail: string } {
  const clean = text.trim();
  if (!clean) return { head: "", tail: "" };
  const parts =
    clean
      .match(/[^।.!?]+[।.!?]+["'”’)\]]?|[^।.!?]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [clean];
  return {
    head: parts.slice(0, count).join(" "),
    tail: parts.slice(count).join(" "),
  };
}

const FREE_LIFE_KEYS = ["personality", "health"];
const FREE_PALM_KEYS = ["life", "head"];
const LOCKED_PALM_KEYS = ["fate", "money", "marriage"];

/**
 * The free reading is deliberately a trust-building preview, not the whole
 * report. Order:
 *   1. The reader's own main problem (two visible lines + blurred rest)
 *   2. Rashi / Nakshatra / Lagna + Panchang — "this calculation is exact"
 *   3. Past Trust-Check
 *   4. Two life areas in full: nature + basic health
 *   5. Palm teaser: life & head line free, fate/money/marriage + raj-yoga locked
 *   6. Life-partner half-open teaser (only for unmarried readers)
 *   7. Five-year roadmap: first year one line, rest locked
 *   8. One clear ₹101 CTA (₹111 with the 900+ books bundle)
 */
export default function FreeReading({
  reading,
  report,
  rashi,
  nak,
  lagna,
  focus,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  rashi: Rashi;
  nak: Nakshatra;
  lagna: Rashi;
  focus: string | null;
  onUnlock: (plan?: "pro" | "bundle") => void;
}) {
  const { t, L, cl } = useLang();
  const r = reading.result;

  // End-of-reading feedback popup: once per session, when the reader reaches
  // the bottom. It offers the fixed ₹101 / ₹111 plans (no coupon codes).
  const [showFeedback, setShowFeedback] = useState(false);
  const feedbackShown = useRef(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const feedbackWhatsAppUrl = `https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent(
    [
      "Namaste Hast Rekha AI team 🙏",
      "Maine apni Free Report dekh li hai, lekin maine Pro Plan nahi liya kyunki ...",
      `Reading: https://www.hastrekhaai.online/reading/${reading.id}`,
    ].join("\n"),
  )}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem("hr-feedback-end-seen")) return;
    } catch {}
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || feedbackShown.current) return;
        feedbackShown.current = true;
        setShowFeedback(true);
        try {
          window.sessionStorage.setItem("hr-feedback-end-seen", "1");
        } catch {}
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cards = [
    {
      label: t.result.moonSign,
      glyph: rashi.symbol,
      name: L(rashi.name),
      sub: `${formatDegree(r.moonDegree)} · ${t.result.lord}: ${L(rashi.lord)}`,
      extra: `${t.result.element}: ${L(rashi.element)}`,
      icon: Moon,
    },
    {
      label: t.result.nakshatra,
      glyph: "✦",
      name: L(nak.name),
      sub: `${t.result.pada} ${r.pada} · ${t.result.lord}: ${L(nak.lord)}`,
      extra: `${t.result.deity}: ${L(nak.deity)} · ${t.result.symbol}: ${L(nak.symbol)}`,
      icon: Star,
    },
    {
      label: t.result.lagna,
      glyph: lagna.symbol,
      name: L(lagna.name),
      sub: `${formatDegree(r.lagnaDegree)} · ${t.result.lord}: ${L(lagna.lord)}`,
      extra: `${t.result.element}: ${L(lagna.element)}`,
      icon: Sun,
    },
  ];

  const sunV = L(rashiAt(r.sunSignVedic).short);
  const sunW = L(rashiAt(r.sunSignWestern).short);

  const freeSections = report.sections.filter(({ def }) => FREE_LIFE_KEYS.includes(def.key));
  const freePalmLines = report.lines.filter(({ def }) => FREE_PALM_KEYS.includes(def.key));
  const lockedPalmLines = report.lines.filter(({ def }) => LOCKED_PALM_KEYS.includes(def.key));

  const unmarried = reading.married === false || r.married === false;
  const partner = useMemo(
    () =>
      unmarried
        ? buildPartnerReport({
            result: r,
            seed: r.julianDay * 1000 + reading.fullName.length,
          })
        : null,
    [unmarried, r, reading.fullName],
  );

  const premium = useMemo(
    () =>
      buildPremiumReport({
        result: r,
        seed: r.julianDay * 1000 + reading.fullName.length,
        fullName: reading.fullName,
        birthYear: Number(reading.birthDate.slice(0, 4)),
      }),
    [r, reading.fullName, reading.birthDate],
  );
  const firstYear = premium.years[0];
  const firstYearEvents = firstYear ? firstSentences(L(firstYear.events), 1) : null;

  return (
    <>
      {/* 1. The problem the reader came for — always first. */}
      <FocusSection
        focus={focus}
        report={report}
        readingId={reading.id}
        unlocked={false}
        onUnlocked={() => onUnlock("pro")}
      />

      {/* 2. Trust strip: the exact Vedic identity + Panchang. */}
      <section id="sec-rashi" className="mt-12 scroll-mt-28">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {L({ en: "Your exact Vedic identity", hi: "आपकी सटीक वैदिक पहचान" })}</p>
            <h2 className="mt-2 font-display text-3xl text-white">
              {L({ en: "Rashi, Nakshatra & Lagna", hi: "राशि, नक्षत्र और लग्न" })}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {L({
                en: "Calculated from your real birth date, time and place — Lahiri ayanamsa, the same standard used by traditional panchangs.",
                hi: "आपकी असली जन्म तिथि, समय और स्थान से गणना — लाहिड़ी अयनांश, वही मानक जो पारंपरिक पंचांग उपयोग करते हैं।",
              })}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-200">
            <Check className="h-3.5 w-3.5" /> {L({ en: "Real astronomy, not guesswork", hi: "असली खगोल-गणना, अनुमान नहीं" })}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
            >
              <div className="glass relative h-full overflow-hidden rounded-3xl p-6">
                <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-mystic-600/20 blur-2xl" />
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <c.icon className="h-3.5 w-3.5 text-gold-300" /> {c.label}
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <span className="zodiac-glyph font-display text-5xl leading-none text-gold-300 drop-shadow-[0_0_16px_rgba(245,194,66,0.55)]">
                    {c.glyph}
                  </span>
                  <div>
                    <p className="font-display text-2xl text-white">{c.name}</p>
                    <p className="mt-1 text-xs text-slate-300">{c.sub}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-slate-400">{c.extra}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Panchang strip — proof that the calculation is complete. */}
        <motion.div {...reveal} className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            [t.result.sunVedic, sunV],
            [t.result.sunWestern, sunW],
            [t.result.tithi, `${tithiName(r.tithi, cl)} · ${L(PANCHANG.paksha[r.paksha])}`],
            [t.result.yoga, byLang<string[]>(PANCHANG.yogas, cl)[r.yoga]],
            [t.result.weekday, byLang<string[]>(PANCHANG.weekdays, cl)[r.weekday]],
            [t.result.moonPhase, `${Math.round(r.moonPhase * 100)}%`],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-2xl px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-slate-500">{k}</p>
              <p className="mt-1 text-sm font-medium text-white">{v}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* 3. Past Trust-Check — free, because it proves accuracy on the reader's own life. */}
      <div className="mt-10">
        <PastSection items={report.past} readingId={reading.id} unlocked onUnlocked={() => {}} />
      </div>

      {/* 3b. Nature, behavior, education, field, soul level & birth purpose — free text that builds trust. */}
      <NaturePurposeBlock reading={reading} report={report} rashi={rashi} />

      {/* 4. Two life areas in full: nature + basic health. */}
      <section id="sec-life" className="mt-14 scroll-mt-28">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {L({ en: "Your two free life areas", hi: "आपके 2 मुफ़्त जीवन-क्षेत्र" })}</p>
            <h2 className="mt-2 font-display text-3xl text-white">
              {L({ en: "Nature & basic health", hi: "स्वभाव और बेसिक स्वास्थ्य" })}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {L({
                en: "Two areas are open in full so you can check the reading against your own life. The other ten life areas are part of Pro.",
                hi: "दो क्षेत्र पूरे खुले हैं ताकि आप रीडिंग को अपने जीवन से मिला सकें। बाकी दस जीवन-क्षेत्र Pro में हैं।",
              })}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1.5 text-xs font-medium text-gold-200">
            <Sparkles className="h-3.5 w-3.5" /> {L({ en: "Free in full", hi: "पूरे मुफ़्त" })}
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {freeSections.map(({ def, paragraphs }, i) => {
            const text = firstSentences(L(paragraphs[0] ?? def.title), 3);
            return (
              <motion.div key={def.key} {...reveal} transition={{ duration: 0.55, delay: i * 0.08 }} className="glass-strong relative overflow-hidden rounded-3xl p-6">
                <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-xl text-white">{L(def.title)}</p>
                    {def.area ? (
                      <span className="shrink-0 rounded-full border border-gold-400/35 bg-gold-400/10 px-2.5 py-1 text-xs font-semibold text-gold-200">
                        {report.scores[def.area]}/100
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {text.head}
                    {text.tail ? (
                      <>
                        {" "}
                        <span aria-hidden className="select-none blur-[5px]">
                          {text.tail}
                        </span>
                      </>
                    ) : null}
                  </p>
                  <p className="mt-4 flex items-center gap-2 text-xs text-emerald-200">
                    <Check className="h-3.5 w-3.5" /> {L({ en: "Matched with your palm and kundli", hi: "आपकी हथेली और कुंडली से मिलाया गया" })}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-300">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
            {L({
              en: "The remaining 10 life areas are locked: love, marriage, money, career, family, travel, spirituality and more.",
              hi: "बाकी 10 जीवन-क्षेत्र लॉक हैं: प्रेम, विवाह, धन, करियर, परिवार, यात्रा, आध्यात्म और अन्य।",
            })}
          </p>
          <div className="flex shrink-0 flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => onUnlock("pro")}
              className="rounded-full border border-gold-400/50 bg-gold-400/10 px-5 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20"
            >
              {L({ en: "Open all 12 — ₹101", hi: "सभी 12 खोलें — ₹101" })}
            </button>
            <SamplePdfLink compact />
          </div>
        </div>
      </section>

      {/* 5. Palm teaser: life + head free; fate/money/marriage + raj yoga locked. */}
      <section id="sec-palm" className="mt-14 scroll-mt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {L({ en: "Palm reading", hi: "हस्तरेखा" })}</p>
        <h2 className="mt-2 flex items-center gap-2 font-display text-3xl text-white">
          <Hand className="h-7 w-7 text-gold-300" /> {L({ en: "What your palm says", hi: "आपकी हथेली क्या कहती है" })}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">
          {L({
            en: "Your palm photo is read with classical palmistry rules — line by line, mount by mount, then matched with your kundli.",
            hi: "आपकी हथेली की फोटो शास्त्रीय हस्तरेखा नियमों से पढ़ी जाती है — रेखा-दर-रेखा, पर्वत-दर-पर्वत, फिर आपकी कुंडली से मिलाई जाती है।",
          })}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {freePalmLines.map(({ def, variant, strength }, i) => (
            <motion.div key={def.key} {...reveal} transition={{ duration: 0.55, delay: i * 0.08 }} className="glass-strong rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-white">{L(def.name)}</p>
                  <p className="mt-1 text-xs text-slate-500">{L(def.location)}</p>
                </div>
                <span className="shrink-0 rounded-full border border-gold-400/35 bg-gold-400/10 px-2.5 py-1 text-xs font-semibold text-gold-200">
                  {Math.round(strength)}%
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">{firstSentence(L(variant.text))}</p>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-200">
                <Check className="h-3.5 w-3.5" /> {L({ en: "Free line reading", hi: "मुफ़्त रेखा-पाठ" })}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {lockedPalmLines.map(({ def, variant }) => (
            <div key={def.key} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-lg text-white">{L(def.name)}</p>
                <Lock className="h-4 w-4 shrink-0 text-gold-300" />
              </div>
              <p aria-hidden className="mt-3 select-none text-sm leading-relaxed text-slate-300 blur-[6px]">
                {firstSentence(L(variant.text))}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-3xl border border-gold-400/35 bg-gradient-to-br from-gold-400/12 via-cosmic-800/70 to-mystic-700/20 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 font-display text-xl text-white">
                <Lock className="h-5 w-5 text-gold-300" />
                {L({ en: "Your raj-yoga signs are locked", hi: "आपके राज योग चिह्न लॉक हैं" })}
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {L({
                  en: "Fate line, money triangle, marriage lines and the auspicious raj-yoga marks on your palm are read in detail only in the Pro report.",
                  hi: "भाग्य रेखा, धन त्रिकोण, विवाह रेखाएँ और हथेली के शुभ राज योग चिह्न — इनका विस्तृत पाठ सिर्फ Pro रिपोर्ट में मिलता है।",
                })}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => onUnlock("pro")}
                className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                <Crown className="h-4 w-4" /> {L({ en: "Unlock palm secrets — ₹101", hi: "हथेली के रहस्य खोलें — ₹101" })}
              </button>
              <SamplePdfLink compact />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {report.signs.slice(0, 2).map((s) => (
              <div key={s.key} className="rounded-2xl border border-gold-400/20 bg-cosmic-950/40 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-gold-100">
                  <Sparkles className="h-4 w-4 text-gold-300" /> {L(s.name)}
                </p>
                <p aria-hidden className="mt-2 select-none text-xs leading-relaxed text-slate-300 blur-[6px]">
                  {firstSentence(L(s.text))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Life-partner half-open teaser (unmarried readers only). */}
      {unmarried && partner && (
        <section id="sec-partner" className="mt-14 scroll-mt-28">
          <motion.div {...reveal} className="relative overflow-hidden rounded-[2rem] border-2 border-mystic-400/40 bg-gradient-to-br from-mystic-600/20 via-cosmic-800/75 to-gold-400/10 p-6 sm:p-8">
            <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
            <div className="relative">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-mystic-400">
                <HeartHandshake className="h-4 w-4" /> {t.partner.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl text-white">{t.partner.title}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">{t.partner.sub}</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-mystic-400/30 bg-mystic-600/15 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-mystic-400">{t.partner.name}</p>
                  <p className="mt-2 font-display text-2xl tracking-wide text-gold-300">
                    {(prefersDevanagari(cl) ? partner.syllablesDev : partner.syllablesRom).join(" · ")}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{L(partner.nameHint)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-mystic-400">{t.partner.when}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-100">{L(partner.age)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { label: t.partner.nature, text: partner.nature },
                  { label: t.partner.looks, text: partner.looks },
                  { label: t.partner.wealth, text: partner.wealth },
                  { label: t.partner.career, text: partner.career },
                  { label: t.partner.direction, text: partner.direction },
                  { label: t.partner.meeting, text: partner.meeting },
                ].map((b) => (
                  <div key={b.label} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-mystic-400">
                      {b.label} <Lock className="h-3.5 w-3.5 text-gold-300" />
                    </p>
                    <p aria-hidden className="mt-2 select-none text-sm leading-relaxed text-slate-100 blur-[6px]">
                      {firstSentence(L(b.text))}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-gold-400/30 bg-gold-400/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-relaxed text-gold-100">
                  {L({
                    en: "Unlock the complete partner report: nature, looks, money, career, direction, how you meet and how to recognise them.",
                    hi: "पूरी जीवनसाथी रिपोर्ट खोलें: स्वभाव, रूप, धन, करियर, दिशा, मुलाक़ात कैसे होगी और पहचान कैसे करें।",
                  })}
                </p>
                <div className="flex shrink-0 flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUnlock("pro")}
                    className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    <HeartHandshake className="h-4 w-4" /> {L({ en: "Open partner report — ₹101", hi: "जीवनसाथी रिपोर्ट खोलें — ₹101" })}
                  </button>
                  <SamplePdfLink compact />
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* 7. Five-year roadmap: first year one line visible, rest locked. */}
      <section id="sec-roadmap" className="mt-14 scroll-mt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {L({ en: "Next five years", hi: "अगले पाँच वर्ष" })}</p>
        <h2 className="mt-2 flex items-center gap-2 font-display text-3xl text-white">
          <CalendarDays className="h-7 w-7 text-gold-300" /> {L({ en: "Your 5-year roadmap", hi: "आपका 5-वर्षीय रोडमैप" })}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {L({
            en: "The first year is a preview. Years 2–5, the mistakes to avoid, the upay and the mantra for each year are in Pro.",
            hi: "पहला साल झलक के तौर पर। साल 2–5, किन गलतियों से बचें, हर साल का उपाय और मंत्र — सब Pro में।",
          })}
        </p>

        {firstYear && firstYearEvents && (
          <motion.div {...reveal} className="glass-strong mt-6 overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center gap-3 border-b border-gold-400/20 bg-gradient-to-r from-gold-400/15 to-transparent px-5 py-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/20 font-display text-lg text-gold-200">
                {String(firstYear.calendarYear).slice(2)}
              </span>
              <div>
                <p className="font-display text-xl text-white">
                  {firstYear.calendarYear} · {L(firstYear.theme)}
                </p>
                <p className="text-xs text-slate-400">
                  {t.premium.age} {firstYear.ageRange[0]}–{firstYear.ageRange[1]} · {L({ en: "first year preview", hi: "पहले साल की झलक" })}
                </p>
              </div>
            </div>
            <div className="p-5">
              <p className="text-sm leading-relaxed text-slate-100">
                {firstYearEvents.head}
                {firstYearEvents.tail ? (
                  <>
                    {" "}
                    <span aria-hidden className="select-none blur-[6px]">
                      {firstYearEvents.tail}
                    </span>
                  </>
                ) : null}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { label: t.premium.mistakes, text: firstYear.mistakes },
                  { label: t.premium.upay, text: firstYear.upay },
                  { label: t.premium.stotra, text: firstYear.stotra },
                ].map((b) => (
                  <div key={b.label} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                    <p className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {b.label} <Lock className="h-3.5 w-3.5 text-gold-300" />
                    </p>
                    <p aria-hidden className="mt-2 select-none text-sm leading-relaxed text-slate-200 blur-[6px]">
                      {firstSentence(L(b.text))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div className="mt-4 space-y-2">
          {premium.years.slice(1).map((y) => (
            <div key={y.calendarYear} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/10 font-display text-sm text-gold-200">
                {String(y.calendarYear).slice(2)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {y.calendarYear} · {L(y.theme)}
                </p>
                <p aria-hidden className="mt-1 select-none truncate text-xs text-slate-300 blur-[5px]">
                  {firstSentence(L(y.events))}
                </p>
              </div>
              <Lock className="h-4 w-4 shrink-0 text-gold-300" />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-gold-400/35 bg-gold-400/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed text-gold-100">
            {L({
              en: "See all five years with exact timing, career field, gemstone method and personal upay.",
              hi: "पाँचों साल सटीक समय, कार्य-क्षेत्र, रत्न विधि और व्यक्तिगत उपाय के साथ देखें।",
            })}
          </p>
          <div className="flex shrink-0 flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => onUnlock("pro")}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <CalendarDays className="h-4 w-4" /> {L({ en: "Open 5-year roadmap — ₹101", hi: "5-वर्षीय रोडमैप खोलें — ₹101" })}
            </button>
            <SamplePdfLink compact />
          </div>
        </div>
      </section>

      {/* 8. One clear Pro CTA. */}
      <motion.div
        {...reveal}
        className="relative mt-10 overflow-hidden rounded-3xl border-2 border-gold-400/50 bg-gradient-to-br from-gold-400/20 via-cosmic-800/75 to-mystic-700/25 p-6 text-center sm:p-8 gold-glow"
      >
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">
            <Crown className="h-4 w-4" /> {L({ en: "Your complete report is ready", hi: "आपकी पूरी रिपोर्ट तैयार है" })}
          </p>
          <p className="mt-3 font-display text-2xl text-white sm:text-3xl">
            {L({
              en: "You have seen the proof. Now see the future.",
              hi: "आपने सबूत देख लिया। अब अपना भविष्य देखें।",
            })}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {L({
              en: "All 12 life areas, the exact turning point of your main problem, the full partner report, 5-year roadmap, personal upay and printable PDF — plus 200 AI chat tokens.",
              hi: "सभी 12 जीवन-क्षेत्र, आपकी मुख्य समस्या का सटीक मोड़, पूरी जीवनसाथी रिपोर्ट, 5-वर्षीय रोडमैप, व्यक्तिगत उपाय और प्रिंट करने योग्य PDF — साथ में 200 AI चैट टोकन।",
            })}
          </p>
          <div className="mt-4 flex items-baseline justify-center gap-2">
            <span className="font-display text-4xl font-bold gold-text">₹{PDF_PRICE}</span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
              {L({ en: "one-time · full report", hi: "एक बार · पूरी रिपोर्ट" })}
            </span>
          </div>
          <Button size="lg" className="mt-5" onClick={() => onUnlock("pro")} icon={<Sparkles className="h-5 w-5" />}>
            {L({ en: `Unlock full report — ₹${PDF_PRICE}`, hi: `पूरी रिपोर्ट अनलॉक करें — ₹${PDF_PRICE}` })}
          </Button>
          <button
            type="button"
            onClick={() => onUnlock("bundle")}
            className="mt-3 block w-full rounded-2xl border border-gold-400/40 bg-gold-400/10 px-4 py-3 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20 sm:mx-auto sm:max-w-xl"
          >
            {L({
              en: `✅ Add 900+ rare astrology books for just ₹10 more — total ₹${BUNDLE_PRICE}`,
              hi: `✅ सिर्फ़ ₹10 अधिक में 900+ दुर्लभ ज्योतिष पुस्तकें जोड़ें — कुल ₹${BUNDLE_PRICE}`,
            })}
          </button>
          <p className="mt-3 text-xs text-slate-400">
            {L({
              en: "One-time payment · instant full report · PDF download · 200 AI chat tokens",
              hi: "एक बार का भुगतान · तुरंत पूरी रिपोर्ट · PDF डाउनलोड · 200 AI चैट टोकन",
            })}
          </p>
          <Link
            href="/sample-pro-pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-gold-200 underline decoration-gold-400/40 underline-offset-4 transition hover:text-gold-100"
          >
            {L({ en: "See the complete sample Pro PDF first", hi: "पहले पूरी सैंपल Pro PDF देखें" })} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.div>

      {/* Sentinel for the end-of-reading feedback popup. */}
      <div ref={endRef} className="h-1 w-full" aria-hidden />

      {/* End-of-reading feedback popup: asks why the reader did not buy Pro,
          links the sample PDF and offers the fixed ₹101 / ₹111 plans. */}
      <Modal
        open={showFeedback}
        onClose={() => setShowFeedback(false)}
        title={L({ en: "A small question 🙏", hi: "एक छोटा सा सवाल 🙏" })}
        wide
      >
        <div className="space-y-4 text-sm leading-relaxed text-slate-200">
          <p>
            {L({
              en: "You have seen your Free Report, but that information was not complete. May we ask why you did not take the Pro Plan? Did you face any problem?",
              hi: "जैसा कि आपने अपनी Free Report देख ली है, परन्तु वह जानकारी संपूर्ण नहीं थी। क्या हम जान सकते हैं कि आपने Pro Plan क्यों नहीं लिया? क्या आपको कोई समस्या आई?",
            })}
          </p>

          <div className="rounded-2xl border border-mystic-400/30 bg-mystic-500/10 p-4">
            <p>
              {L({
                en: "📄 In the sample PDF you can see how detailed the predictions and how accurate the remedies are in the Pro Report.",
                hi: "📄 दी गई Sample PDF में आप देख सकते हैं कि Pro Report में आपको कितनी डिटेल्ड प्रेडिक्शन और सटीक उपाय मिलेंगे।",
              })}
            </p>
            <a
              href="/sample-pro-pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-400/10 px-4 py-2 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20"
            >
              <FileText className="h-4 w-4" />
              {L({ en: "View Sample PDF", hi: "Sample PDF देखें" })}
            </a>
          </div>

          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/[0.08] p-4">
            <p className="font-semibold text-emerald-100">
              {L({
                en: "Your Pro report is ready at the fixed price — no coupon needed:",
                hi: "आपकी Pro रिपोर्ट फिक्स कीमत पर तैयार है — किसी कूपन की ज़रूरत नहीं:",
              })}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setShowFeedback(false);
                  onUnlock("pro");
                }}
                className="rounded-xl border border-gold-400/50 bg-gold-400/15 px-4 py-3 text-left text-sm font-semibold text-gold-100 transition hover:bg-gold-400/25"
              >
                ₹{PDF_PRICE} · {L({ en: "Complete Pro report", hi: "पूरी Pro रिपोर्ट" })}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFeedback(false);
                  onUnlock("bundle");
                }}
                className="rounded-xl border border-emerald-400/50 bg-emerald-400/15 px-4 py-3 text-left text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/25"
              >
                ₹{BUNDLE_PRICE} · {L({ en: "Pro + 900+ books", hi: "Pro + 900+ पुस्तकें" })}
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-300">
              {L({
                en: "The ₹111 bundle adds the complete 900+ rare astrology books library for just ₹10 more.",
                hi: "₹111 के बंडल में सिर्फ़ ₹10 अधिक देकर 900+ दुर्लभ ज्योतिष पुस्तकों की पूरी लाइब्रेरी मिलती है।",
              })}
            </p>
          </div>

          <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-slate-300">
            {L({
              en: "If you have any question about the report or payment, just reply to this message!",
              hi: "अगर आपको रिपोर्ट या पेमेंट से जुड़ा कोई भी सवाल है, तो बस इस मैसेज का रिप्लाई करें!",
            })}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              className="w-full sm:flex-1"
              icon={<Crown className="h-4 w-4" />}
              onClick={() => {
                setShowFeedback(false);
                onUnlock("pro");
              }}
            >
              {L({ en: `Unlock Pro — ₹${PDF_PRICE}`, hi: `Pro अनलॉक करें — ₹${PDF_PRICE}` })}
            </Button>
            <a
              href={feedbackWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/25 sm:flex-1"
            >
              <MessageCircle className="h-4 w-4" />
              {L({ en: "Reply on WhatsApp", hi: "WhatsApp पर रिप्लाई करें" })}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setShowFeedback(false)}
            className="w-full text-center text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
          >
            {L({ en: "No, thanks", hi: "नहीं, धन्यवाद" })}
          </button>
        </div>
      </Modal>

      {/* Social-proof "payment received" toast — floats near the top while
          scrolling, rotating through sample Pro buyers every ~30s. */}
      <SocialProofToast />

      {/* Book promotion at the end of the free reading */}
      <BookPromo className="mx-auto mt-12 max-w-2xl" />

    </>
  );
}
