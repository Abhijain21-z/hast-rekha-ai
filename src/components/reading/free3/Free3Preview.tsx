"use client";

import { useState } from "react";

import { Crown, Lock, MessageCircle, Moon, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { ReadingDTO } from "@/lib/dto";
import { PDF_PRICE } from "@/lib/flags";
import { SITE_URL } from "@/lib/site";
import { supportWhatsAppNumber } from "@/lib/support";
import { parseFocus } from "@/lib/focus";
import { trackEvent } from "@/lib/track-client";
import { buildFree3, type Free3Point } from "@/lib/free3";
import type { PalmReport } from "@/lib/palm";

/** Renders one numbered list of "sign / yoga" points with a Pro line each. */
function PointBlock({
  heading,
  points,
  footer,
  icon,
  onUnlock,
}: {
  heading: string;
  points: Free3Point[];
  footer: string;
  icon: React.ReactNode;
  onUnlock: () => void;
}) {
  if (points.length === 0) return null;

  return (
    <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
          {icon}
        </span>
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">{heading}</h3>
      </div>

      <ol className="mt-4 space-y-4">
        {points.map((point, i) => (
          <li key={`${point.title}-${i}`} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-[11px] font-bold text-gold-200">
              {i + 1}
            </span>
            <div className="text-sm leading-relaxed sm:text-[15px]">
              <p className="font-semibold text-gold-200">{point.title}</p>
              <p className="mt-1 text-slate-300">{point.body}</p>
              <p className="mt-1 text-[13px] font-medium text-slate-400">{point.pro}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-sm leading-relaxed text-slate-300">{footer}</p>
        <button
          type="button"
          onClick={onUnlock}
          className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-200"
        >
          <Crown className="h-4 w-4" />
          Pro रिपोर्ट खोलें — ₹{PDF_PRICE}
        </button>
      </div>
    </div>
  );
}

/**
 * free3 free report: one continuous, personalised Hindi preview, then the
 * locked-secrets block. No section bars or cards around the reading itself —
 * it reads like a short letter from a palmist.
 */
export default function Free3Preview({
  reading,
  report,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  onUnlock: () => void;
}) {
  const { L } = useLang();
  const text = buildFree3(reading.fullName, report, reading.result?.advanced ?? null, reading.placeName, reading.result?.moonRashi ?? null, parseFocus(reading.notes));
  const [pollDone, setPollDone] = useState<string | null>(null);
  const pollOptions = [
    { key: "got_it", label: "जो चाहिए था मिल गया ✓" },
    { key: "price", label: "कीमत ज़्यादा लगी" },
    { key: "later", label: "बाद में सोचूँगा" },
    { key: "not_found", label: "मुझे वो मिला ही नहीं जो चाहिए था" },
  ];
  const faqs = [
    {
      q: "Payment के बाद Pro report नहीं मिली तो?",
      a: "बिल्कुल निश्चिंत रहें। जैसे ही payment complete होगी, तुरंत PDF download हो जाएगी और साथ ही Pro report खुल जाएगी। अगर फिर भी कोई दिक्कत आए, तो हमारी team तुरंत आपकी मदद करेगी।",
    },
    {
      q: "क्या ₹101 कीमत ज़्यादा तो नहीं है?",
      a: "बिल्कुल नहीं। बाकी apps और ज्योतिषियों की आम दक्षिणा ₹501 से शुरू होती है। आप ख़ुद सोचिए — आपकी कुंडली report की कीमत क्या ₹101 भी नहीं हो सकती?",
    },
    {
      q: "क्या ये report random या fake तो नहीं है?",
      a: "बिल्कुल नहीं। ये report proper कुंडली और हस्तरेखा software से calculate की जाती है — हर व्यक्ति के लिए अलग, उसकी जन्म-कुंडली और हथेली के हिसाब से बनती है।",
    },
    {
      q: "और कोई प्रश्न हो तो?",
      a: "कोई भी सवाल हो, हमारी team से सीधे WhatsApp पर बात करें — हम आपकी मदद के लिए यहीं हैं।",
    },
  ];

  return (
    <section className="mt-10">
      {text.focusAnswer && (
        <div className="mx-auto mb-6 max-w-3xl rounded-3xl border border-gold-400/40 bg-gold-400/[0.08] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">आपके सवाल का सीधा जवाब</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-[15px]">{text.focusAnswer}</p>
        </div>
      )}
      <div className="mx-auto max-w-3xl">
        {text.paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
                : "mt-5 text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">Your Palmistry Score</h3>
        <div className="mt-4 space-y-3">
          {text.scores.map((s) => (
            <div key={s.label}>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-slate-200">{s.label}</span>
                <span className="font-bold text-gold-200">{s.value}/100</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-white/10">
                <div className="h-2 rounded-full bg-gradient-to-r from-gold-400 to-amber-300" style={{ width: `${s.value}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">बाकी scores — स्वास्थ्य, परिवार, यात्रा, आध्यात्म, यश — Pro report में unlock होंगे।</p>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">आज के लिए</h3>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-gold-200">Lucky Number: {text.lucky.number}</span>
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-slate-200">रंग: {text.lucky.color}</span>
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-slate-200">शुभ दिन: {text.lucky.day}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{text.rashifalToday}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-200"><span className="font-bold text-gold-200">शुभ समय:</span> {text.dateTeaser}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">{text.partnerLine}</p>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/25 bg-cosmic-900/60 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
            <Sparkles className="h-4 w-4 text-gold-200" />
          </span>
          <div>
            <h3 className="font-display text-base leading-snug text-white sm:text-lg">{text.bhakti.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{text.bhakti.body}</p>
          </div>
        </div>
      </div>

      <PointBlock
        heading={text.signsHeading}
        points={text.signs}
        footer={text.signsFooter}
        icon={<Sparkles className="h-4 w-4 text-gold-200" />}
        onUnlock={onUnlock}
      />

      <div className="mx-auto mt-8 max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-sm font-bold text-gold-200">
          <Sparkles className="h-4 w-4" /> आपका सबसे मज़बूत दौर: {text.goldenPhase}
        </span>
      </div>

      <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-rose-400/25 bg-rose-500/[0.06] p-5">
        {text.rukawatBadge && (
          <p className="text-sm font-bold text-rose-200">सबसे बड़ी रुकावट: {text.rukawatBadge}</p>
        )}
        <p className="text-sm leading-relaxed text-slate-300">एक छोटा उपाय (free): {text.miniUpay}</p>
      </div>

      <PointBlock
        heading={text.kundliHeading}
        points={text.kundli}
        footer={text.kundliFooter}
        icon={<Moon className="h-4 w-4 text-gold-200" />}
        onUnlock={onUnlock}
      />

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/[0.08] via-cosmic-900/75 to-mystic-900/30 p-5 sm:p-7">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10">
              <Lock className="h-4 w-4 text-gold-200" />
            </span>
            <h2 className="font-display text-lg leading-snug text-white sm:text-xl">
              {text.lockedHeading}
            </h2>
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-cosmic-950/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">आपकी Pro report</p>
            <p className="mt-1 font-display text-lg text-white">{reading.fullName.trim().split(/\s+/)[0]} जी की संपूर्ण वैदिक रिपोर्ट</p>
            <p className="mt-0.5 text-[11px] text-slate-400">जन्म {reading.birthDate.split("-").reverse().join("/")} · {reading.placeName}</p>
            <div className="mt-3 space-y-2" aria-hidden="true">
              <div className="h-2.5 w-full rounded bg-white/15 blur-[3px]" />
              <div className="h-2.5 w-11/12 rounded bg-white/10 blur-[3px]" />
              <div className="h-2.5 w-4/5 rounded bg-white/15 blur-[3px]" />
              <div className="h-2.5 w-3/5 rounded bg-white/10 blur-[3px]" />
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Unlock करने पर यही पृष्ठ साफ़ दिखेगा — करीब 20 पृष्ठ, 12 जीवन-क्षेत्र, 5 साल का रोडमैप।</p>
          </div>

          <ul className="mt-5 space-y-4">
            {text.bullets.map((bullet) => (
              <li key={bullet.title} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                <div className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                  <p className="font-semibold text-gold-200">{bullet.title}</p>
                  <p className="mt-1 text-slate-300">{bullet.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 rounded-2xl border border-gold-400/25 bg-cosmic-950/55 px-4 py-3 text-sm font-medium leading-relaxed text-gold-100">
            {text.twentyPercent}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-slate-300">{text.cta}</p>

          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onUnlock}
              className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold sm:w-auto sm:text-base"
            >
              <Crown className="h-4 w-4" />
              {L({
                en: `Unlock the complete Pro report — ₹${PDF_PRICE}`,
                hi: `प्रो रिपोर्ट अनलॉक करें – ₹${PDF_PRICE}`,
              })}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${text.shareHook} ${SITE_URL}/reading/${reading.id}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp पर दोस्तों को भेजें
            </a>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">एक मिनट — आपकी राय?</h3>
        {pollDone ? (
          <p className="mt-2 text-sm leading-relaxed text-slate-300">धन्यवाद! आपकी राय note कर ली गई है।</p>
        ) : (
          <>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">आप free report में क्या ढूँढ रहे थे?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {pollOptions.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => {
                    setPollDone(o.key);
                    trackEvent("exit_poll", reading.id, { reason: o.key });
                  }}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">अक्सर पूछे जाने वाले सवाल (FAQ)</h3>
        <div className="mt-4 space-y-4">
          {faqs.map((f) => (
            <div key={f.q}>
              <p className="text-sm font-bold text-gold-200">{f.q}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-white/10 pt-4">
          <a
            href={`https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent("Namaste, mujhe meri hastrekha report ke baare me ek sawal poochna hai.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp पर सवाल पूछें
          </a>
        </div>
      </div>
    </section>
  );
}
