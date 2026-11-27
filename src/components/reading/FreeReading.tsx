"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Check,
  Crown,
  Hand,
  HeartHandshake,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  Star,
  Sun,
  Target,
  Timer,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Modal } from "@/components/ui";
import { formatDegree } from "@/lib/format-degree";
import { PDF_PRICE } from "@/lib/flags";
import {
  couponPrice,
  findCoupon,
  COUPON_STORAGE_KEY,
  SAVE20_CODE,
  SAVE20_ENDS_KEY,
  SAVE20_WINDOW_MS,
} from "@/lib/coupons";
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
import ExitIntentModal from "./ExitIntent";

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
 *   8. One clear ₹101 CTA (₹201 with the 47 Upay e-book bundle)
 */
export default function FreeReading({
  reading,
  report,
  rashi,
  nak,
  lagna,
  focus,
  onUnlock: onUnlockRequest,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  rashi: Rashi;
  nak: Nakshatra;
  lagna: Rashi;
  focus: string | null;
  onUnlock: (plan?: "pro" | "bundle", coupon?: string) => void;
}) {
  const { t, L, cl } = useLang();
  const r = reading.result;

  // End-of-reading offer: when the reader reaches the bottom, ask whether the
  // prediction felt right. "Yes" reveals the SAVE20 coupon with a 30-minute
  // timer; "Apply Code" opens the paywall already priced at ₹80. Any Pro button
  // tap cancels the popup so it never covers the paywall.
  type EndOfferStep = "ask" | "offer" | "declined";
  const [endStep, setEndStep] = useState<EndOfferStep | null>(null);
  const [offerEndsAt, setOfferEndsAt] = useState<number | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const offerShown = useRef(false);
  const offerTimer = useRef<number | null>(null);
  const unlockClicked = useRef(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const unlock = (plan: "pro" | "bundle" = "pro", coupon?: string) => {
    unlockClicked.current = true;
    onUnlockRequest(plan, coupon);
  };

  const save20Price = couponPrice(PDF_PRICE, findCoupon(SAVE20_CODE));

  const feedbackWhatsAppUrl = `https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent(
    [
      "Namaste Hast Rekha AI team 🙏",
      "Maine apni Free Report dekh li hai. Mujhe apni report ke baare me kuch baat karni hai.",
      `Reading: https://www.hastrekhaai.online/reading/${reading.id}`,
    ].join("\n"),
  )}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem("hr-end-offer-seen")) return;
    } catch {}
    const el = endRef.current;
    if (!el) return;
    // Scroll-based rather than IntersectionObserver: a fast flick to the footer
    // jumps past the 1px sentinel, and an observer would never see it intersect.
    // Checking the sentinel's position on every scroll catches both "reached it"
    // and "already scrolled past it".
    const maybeSchedule = () => {
      if (offerShown.current || unlockClicked.current || offerTimer.current !== null) return;
      if (el.getBoundingClientRect().top > window.innerHeight) return;
      // A short pause lets the reader see the final pitch before the question.
      offerTimer.current = window.setTimeout(() => {
        offerTimer.current = null;
        if (offerShown.current || unlockClicked.current) return;
        offerShown.current = true;
        setEndStep("ask");
        try {
          window.sessionStorage.setItem("hr-end-offer-seen", "1");
        } catch {}
      }, 3000);
    };
    window.addEventListener("scroll", maybeSchedule, { passive: true });
    window.addEventListener("resize", maybeSchedule);
    maybeSchedule();
    return () => {
      window.removeEventListener("scroll", maybeSchedule);
      window.removeEventListener("resize", maybeSchedule);
      if (offerTimer.current !== null) {
        window.clearTimeout(offerTimer.current);
        offerTimer.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (endStep !== "offer") return;
    const id = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [endStep]);

  const remainingMs = offerEndsAt !== null ? Math.max(0, offerEndsAt - clock) : 0;
  const offerExpired = endStep === "offer" && offerEndsAt !== null && remainingMs <= 0;
  const timerMinutes = String(Math.floor(remainingMs / 60000)).padStart(2, "0");
  const timerSeconds = String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, "0");

  useEffect(() => {
    if (!offerExpired) return;
    try {
      if (window.localStorage.getItem(COUPON_STORAGE_KEY) === SAVE20_CODE) {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
        window.localStorage.removeItem(SAVE20_ENDS_KEY);
      }
    } catch {}
  }, [offerExpired]);

  function startSave20Offer() {
    let endsAt = Date.now() + SAVE20_WINDOW_MS;
    try {
      const stored = Number(window.localStorage.getItem(SAVE20_ENDS_KEY) ?? 0);
      if (Number.isFinite(stored) && stored > Date.now()) endsAt = stored;
      window.localStorage.setItem(COUPON_STORAGE_KEY, SAVE20_CODE);
      window.localStorage.setItem(SAVE20_ENDS_KEY, String(endsAt));
    } catch {}
    setOfferEndsAt(endsAt);
    setClock(Date.now());
    setEndStep("offer");
  }

  function applySave20() {
    if (offerEndsAt === null || Date.now() >= offerEndsAt) return;
    setEndStep(null);
    unlock("pro", SAVE20_CODE);
  }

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
        onUnlocked={() => unlock("pro")}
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
              onClick={() => unlock("pro")}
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
                onClick={() => unlock("pro")}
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
                    onClick={() => unlock("pro")}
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
              onClick={() => unlock("pro")}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <CalendarDays className="h-4 w-4" /> {L({ en: "Open 5-year roadmap — ₹101", hi: "5-वर्षीय रोडमैप खोलें — ₹101" })}
            </button>
            <SamplePdfLink compact />
          </div>
        </div>
      </section>

      {/* 7b. Past Trust-Check — 10 quick yes/no questions. It's placed below the ₹101 roadmap
          suggestion (not at the start) because this is the moment the reader sees the ₹101 offer. */}
      <div className="mt-14 overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/10 via-cosmic-800/50 to-mystic-700/20 p-5 sm:p-6">
        <p className="text-center text-sm leading-relaxed text-gold-100 sm:text-base">
          {L({
            en: "If your answers to these 10 questions match, you must definitely take the Pro Plan PDF — so you get all the information.",
            hi: "यदि इन 10 प्रश्नों के उत्तर सही हैं तो आपको अवश्य ही Pro Plan PDF लेना चाहिए ताकि सारी जानकारी आपको मिल सके।",
          })}
        </p>
      </div>
      <div className="mt-6">
        <PastSection items={report.past} readingId={reading.id} unlocked onUnlocked={() => {}} />
      </div>

      {/* 8. One clear Pro CTA — the last thing a free reader sees. */}
      <motion.div
        {...reveal}
        className="relative mt-10 overflow-hidden rounded-3xl border-2 border-gold-400/50 bg-gradient-to-br from-gold-400/20 via-cosmic-800/75 to-mystic-700/25 p-6 text-center sm:p-8 gold-glow"
      >
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">
            <Crown className="h-4 w-4" /> {L({ en: "Before you close this page", hi: "इस पेज को बंद करने से पहले" })}
          </p>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-2xl leading-snug text-white sm:text-3xl">
            {L({
              en: `Complete kundli + palmistry — for which others charge thousands — is here for just ₹${PDF_PRICE}.`,
              hi: `संपूर्ण कुंडली + हस्तरेखा — जिसके हज़ारों रुपये लिए जाते हैं — यहाँ मात्र ₹${PDF_PRICE} में।`,
            })}
          </h2>
          <div className="mx-auto mt-5 max-w-3xl space-y-3 text-left text-sm leading-relaxed text-slate-200 sm:text-[15px]">
            <p>
              {L({
                en: "Hast Rekha Panditji and other software charge thousands for a complete kundli or palm reading. We give you both together — the kundli and the palmistry of every life area — for just ₹101.",
                hi: "हस्तरेखा पंडितजी या अन्य सॉफ़्टवेयर संपूर्ण कुंडली या हस्तरेखा के हज़ारों रुपये चार्ज करते हैं। हम कुंडली के साथ हस्तरेखा — यानी संपूर्ण क्षेत्र की रिपोर्ट — मात्र ₹101 में उपलब्ध करा रहे हैं।",
              })}
            </p>
            <p>
              {L({
                en: "Still thinking of not taking it? Because your planetary dasha and the doshas in your kundli are exactly what is holding you back on the path to progress. The decision is yours — try Pro once.",
                hi: "फिर भी आप इसे न लेने की सोच रहे हैं? क्योंकि आपकी ग्रह-दशा और कुंडली के दोष ही आपको अपनी तरक्की के रास्ते पर आगे बढ़ने से रोक रहे हैं। निर्णय आप ही के हाथ में है — एक बार Pro आज़माकर देखिए।",
              })}
            </p>
            <p>
              {L({
                en: "You spend thousands on things that have no value, but not on this Pro kundli — which has your complete past–future, the next 5-year roadmap, weaknesses, upay, lucky numbers, a special mantra for you and much more, plus the Dhandayak book and the book that teaches Hast Rekha science. Everything together is worth more than ₹2,000 — and you get it for just ₹101.",
                hi: "आप हज़ारों रुपये उन चीज़ों में खर्च कर देते हैं जिनका कोई मूल्य नहीं, पर इस Pro कुंडली के लिए खर्च नहीं करना चाहते — जिसमें आपके संपूर्ण past–future, अगले 5 साल का roadmap, कमियाँ, उपाय, शुभ अंक, आपके लिए विशेष मंत्र और बहुत कुछ है। साथ में धनदायक पुस्तक और हस्तरेखा विज्ञान सीखने की पुस्तक — सब कुछ, जिसकी कुल कीमत ₹2,000 से अधिक होती है, जो आपको मात्र ₹101 में मिल रही है।",
              })}
            </p>
          </div>
          <div className="mt-5 flex items-baseline justify-center gap-2">
            <span className="font-display text-5xl font-bold gold-text">₹{PDF_PRICE}</span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
              {L({ en: "only · one time", hi: "मात्र · एक बार" })}
            </span>
          </div>
          <div className="mt-5 flex justify-center">
            <Button size="lg" className="w-full max-w-md" onClick={() => unlock("pro")} icon={<Sparkles className="h-5 w-5" />}>
              {L({ en: "Get My Pro Report", hi: "Get My Pro Report" })}
            </Button>
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-400/[0.09] px-4 py-3 text-sm font-semibold text-emerald-100 sm:mx-auto sm:max-w-xl">
            <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            {L({
              en: "✅ FREE with Pro + SPECIAL OFFER: Hast Rekha Complete Guide (worth ₹500) + Dhandayak book + OmniRush Granth",
              hi: "✅ Pro के साथ FREE + विशेष ऑफ़र: हस्तरेखा पूर्ण गाइड (₹500 मूल्य) + धनदायक पुस्तक + ओमनीरश ग्रंथालय",
            })}
          </p>
          <p className="mt-3 text-left text-xs leading-relaxed text-gold-100/90 sm:mx-auto sm:max-w-xl">
            {L({
              en: "🎁 OmniRush Granth — 300+ rare tantra-mantra texts, read-only online (see them here): रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक (हिंदी), विगिआन भैरव तंत्र and hundreds more.",
              hi: "🎁 ओमनीरश ग्रंथालय — 300+ दुर्लभ तंत्र-मंत्र ग्रंथ, सिर्फ़ पढ़ने के लिए ऑनलाइन (यहीं देखें): रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक (हिंदी), विगिआन भैरव तंत्र और सैकड़ों अन्य।",
            })}
          </p>
          <p className="mt-3 text-xs text-slate-400">
            {L({
              en: "One-time payment · Pro PDF downloads instantly · 2 books + 300+ granth SPECIAL OFFER FREE",
              hi: "एक बार का भुगतान · Pro PDF तुरंत डाउनलोड · 2 पुस्तकें + 300+ ग्रंथ विशेष ऑफ़र FREE",
            })}
          </p>
          <p className="mt-4 font-display text-base italic text-gold-300">
            {L({
              en: "The suggestion is ours, the decision is yours. Sitaram 🙏",
              hi: "आगे आपकी मर्ज़ी — सुझाव हमारा, निर्णय आपका। सीताराम 🙏",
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

      {/* End-of-reading offer: Yes → SAVE20 with a 30-minute timer; the code is
          applied and the secure Cashfree page opens from the paywall. */}
      <Modal
        open={endStep !== null}
        onClose={() => setEndStep(null)}
        title={
          endStep === "offer"
            ? L({ en: "A special offer for you 🎁", hi: "आपके लिए विशेष ऑफ़र 🎁" })
            : endStep === "declined"
              ? L({ en: "Thank you 🙏", hi: "धन्यवाद 🙏" })
              : L({ en: "One small question 🙏", hi: "एक छोटा सा सवाल 🙏" })
        }
        wide
      >
        {endStep === "ask" && (
          <div className="space-y-5 text-center">
            <div>
              <p className="font-display text-xl leading-snug text-white sm:text-2xl">
                {L({
                  en: "Did you like your free prediction?",
                  hi: "आपको अपनी Free Prediction अच्छी लगी?",
                })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {L({
                  en: "Your honest answer helps us improve.",
                  hi: "आपका ईमानदार जवाब हमारे लिए ज़रूरी है।",
                })}
              </p>
            </div>
            <div className="grid gap-3">
              <Button size="lg" onClick={startSave20Offer} icon={<Sparkles className="h-5 w-5" />}>
                {L({ en: "Yes, I liked it 👍", hi: "हाँ, बहुत अच्छी लगी 👍" })}
              </Button>
              <button
                type="button"
                onClick={() => setEndStep("declined")}
                className="rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-white/35 hover:bg-white/[0.08] hover:text-white"
              >
                {L({ en: "No 🙏", hi: "नहीं 🙏" })}
              </button>
            </div>
          </div>
        )}

        {endStep === "offer" && (
          <div className="space-y-5 text-center">
            <div>
              <p className="font-display text-xl leading-snug text-white sm:text-2xl">
                {L({
                  en: "Then you must see the Pro report once.",
                  hi: "तो आपको Pro Report एक बार अवश्य देखना चाहिए।",
                })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {L({
                  en: "Your complete kundli + palmistry, 5-year roadmap, life partner, upay, gemstone and mantra — all in one PDF.",
                  hi: "आपकी पूरी कुंडली + हस्तरेखा, 5 साल का roadmap, जीवनसाथी, उपाय, रत्न और मंत्र — सब कुछ एक PDF में।",
                })}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-dashed border-gold-400/60 bg-gold-400/[0.08] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">
                {L({ en: "Special coupon", hi: "विशेष कूपन" })}
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tracking-[0.2em] text-white">SAVE20</p>
              <p className="mt-1 text-sm font-semibold text-emerald-300">
                {L({ en: "20% OFF", hi: "20% छूट" })}
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-cosmic-950/60 px-4 py-1.5 text-sm font-semibold text-gold-100">
                <Timer className="h-4 w-4" />
                {offerExpired ? (
                  L({ en: "Expired", hi: "समय समाप्त" })
                ) : (
                  <span className="font-mono tabular-nums">
                    {timerMinutes}:{timerSeconds}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {L({ en: "Code valid for 30 minutes", hi: "कोड 30 मिनट के लिए मान्य है" })}
              </p>
            </div>

            <div className="flex items-baseline justify-center gap-3">
              <span className="font-display text-2xl text-slate-400 line-through">₹{PDF_PRICE}</span>
              <span className="font-display text-4xl font-bold gold-text">₹{save20Price}</span>
            </div>

            {offerExpired ? (
              <>
                <p className="text-sm font-medium text-rose-300">
                  {L({
                    en: "This code has expired.",
                    hi: "इस कोड की समय-सीमा समाप्त हो गई है।",
                  })}
                </p>
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    setEndStep(null);
                    unlock("pro");
                  }}
                  icon={<Crown className="h-5 w-5" />}
                >
                  {L({ en: `Get Pro Report — ₹${PDF_PRICE}`, hi: `Pro Report लें — ₹${PDF_PRICE}` })}
                </Button>
              </>
            ) : (
              <Button size="lg" className="w-full" onClick={applySave20} icon={<Sparkles className="h-5 w-5" />}>
                {L({ en: "Apply Code", hi: "Apply Code" })}
              </Button>
            )}
            <p className="text-xs leading-relaxed text-slate-400">
              {L({
                en: "One tap applies the code and opens the secure payment page.",
                hi: "एक टैप में कोड लागू होकर सुरक्षित पेमेंट पेज खुलेगा।",
              })}
            </p>
            <button
              type="button"
              onClick={() => setEndStep(null)}
              className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
            >
              {L({ en: "No, thanks", hi: "नहीं, धन्यवाद" })}
            </button>
          </div>
        )}

        {endStep === "declined" && (
          <div className="space-y-4 text-center text-sm leading-relaxed text-slate-200">
            <p className="font-display text-xl text-white">
              {L({
                en: "Thank you for your honest answer 🙏",
                hi: "आपके ईमानदार जवाब के लिए धन्यवाद 🙏",
              })}
            </p>
            <p>
              {L({
                en: "If you have any question about your report, message us on WhatsApp — we reply personally.",
                hi: "अगर आपको अपनी रिपोर्ट से जुड़ा कोई सवाल है, तो WhatsApp पर लिखें — हम खुद जवाब देते हैं।",
              })}
            </p>
            <a
              href={feedbackWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" />
              {L({ en: "Message on WhatsApp", hi: "WhatsApp पर लिखें" })}
            </a>
            <button
              type="button"
              onClick={() => setEndStep(null)}
              className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
            >
              {L({ en: "Close", hi: "बंद करें" })}
            </button>
          </div>
        )}
      </Modal>

      {/* Social-proof "payment received" toast — floats near the top while
          scrolling, rotating through sample Pro buyers every ~30s. */}
      <SocialProofToast />

      {/* Back-button exit popup: Pro paywall or a saved review. */}
      <ExitIntentModal
        readingId={reading.id}
        fullName={reading.fullName}
        onUnlock={() => unlock("pro")}
      />

    </>
  );
}
