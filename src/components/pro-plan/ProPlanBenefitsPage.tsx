"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Baby,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Crown,
  Download,
  FileText,
  Flame,
  Hand,
  Hash,
  Heart,
  HeartHandshake,
  HeartPulse,
  ListChecks,
  MessageCircle,
  Plane,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import { PRO_INCLUDES } from "@/components/reading/ProIncludes";
import { supportWhatsAppNumber } from "@/lib/support";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.55 },
};

/** Short, promise-safe "what you get" bullets for the summary strip. */
const QUICK_POINTS = [
  {
    icon: FileText,
    hi: "पूरी वैदिक रिपोर्ट PDF — तुरंत डाउनलोड",
    en: "Complete Vedic report PDF — instant download",
  },
  {
    icon: Hand,
    hi: "आपकी ही हथेली फ़ोटो का Vision विश्लेषण",
    en: "Vision analysis of your own palm photo",
  },
  {
    icon: CalendarRange,
    hi: "अगले 5 साल का रोडमैप, वर्ष-दर-वर्ष",
    en: "Next 5-year roadmap, year by year",
  },
  {
    icon: Sparkles,
    hi: "115 सवालों के विस्तृत उत्तर",
    en: "Detailed answers to 115 questions",
  },
] as const;

/** What the free preview shows vs what Pro unlocks — honest comparison. */
const COMPARE: { hi: string; en: string; free: boolean; pro: boolean }[] = [
  { hi: "संकेतों की झलक (20 संकेत + 10 टीज़र)", en: "Signals glimpse (20 points + 10 teasers)", free: true, pro: true },
  { hi: "पूरी 12-क्षेत्र वैदिक रिपोर्ट", en: "Full 12-area Vedic report", free: false, pro: true },
  { hi: "115 सवालों के विस्तृत उत्तर", en: "Detailed answers to 115 questions", free: false, pro: true },
  { hi: "हथेली फ़ोटो का Vision AI विश्लेषण", en: "Vision AI analysis of your palm photo", free: false, pro: true },
  { hi: "मुख्य समस्या का मोड़ + सही समय", en: "Main-problem turning point + right timing", free: false, pro: true },
  { hi: "अगले 5 साल का वर्ष-दर-वर्ष रोडमैप", en: "Next 5-year year-by-year roadmap", free: false, pro: true },
  { hi: "गुप्त मंत्र, रत्न, अंक-रंग-दिन", en: "Secret mantra, gem, lucky number-colour-day", free: false, pro: true },
  { hi: "9 व्यावहारिक उपाय", en: "9 practical upay", free: false, pro: true },
  { hi: "पूरी रिपोर्ट की PDF डाउनलोड", en: "Full report PDF download", free: false, pro: true },
];

/** How payment unlock works — the trust flow, step by step. */
const FLOW = [
  {
    hi: "Free रिपोर्ट पढ़ें",
    en: "Read the free report",
    textHi: "पहले संकेतों की झलक देखें — पूरी रिपोर्ट का अंदाज़ा मिलेगा।",
    textEn: "See the signals glimpse first — you will know what the full report looks like.",
  },
  {
    hi: `₹${PDF_PRICE} भुगतान करें`,
    en: `Pay ₹${PDF_PRICE}`,
    textHi: "UPI (GPay, PhonePe, Paytm, BHIM) से एक बार का भुगतान — कोई ऑटो-पे नहीं।",
    textEn: "One-time UPI payment (GPay, PhonePe, Paytm, BHIM) — no auto-pay.",
  },
  {
    hi: "PDF तुरंत डाउनलोड",
    en: "PDF downloads instantly",
    textHi: "भुगतान सफल होते ही PDF इसी पेज पर डाउनलोड होगी और Pro रिपोर्ट खुल जाएगी।",
    textEn: "As soon as payment succeeds, the PDF downloads on this page and the Pro report opens.",
  },
  {
    hi: "समस्या हो तो WhatsApp",
    en: "Problem? WhatsApp us",
    textHi: "PDF न मिले या कोई दिक्कत आए तो टीम तुरंत आपकी रिपोर्ट भेज देगी।",
    textEn: "If the PDF does not reach you or anything goes wrong, our team will send your report right away.",
  },
] as const;

function Cell({ ok, label }: { ok: boolean; label: string }) {
  return ok ? (
    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${label === "pro" ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-slate-300"}`}>
      <BadgeCheck className="h-4 w-4" />
      <span className="sr-only">✓</span>
    </span>
  ) : (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-slate-500">
      <X className="h-3.5 w-3.5" />
      <span className="sr-only">—</span>
    </span>
  );
}

export default function ProPlanBenefitsPage() {
  const { t, L, cl } = useLang();
  const hi = cl === "hi";

  return (
    <div className="relative">
      <section className="mx-auto max-w-4xl px-4 pt-16 text-center sm:px-6 lg:px-8">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          <Crown className="h-4 w-4" /> {L({ en: `Pro Plan · ₹${PDF_PRICE} one-time`, hi: `Pro plan · ₹${PDF_PRICE} एक बार` })}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-white sm:text-5xl">
          {L({ en: "What you get in the Pro plan", hi: "Pro plan में क्या मिलेगा" })}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300/90">
          {L({
            en: `One payment of ₹${PDF_PRICE} unlocks your complete Vedic kundli report — made from your own birth details and palm photo. The PDF downloads on this page the moment payment succeeds, and your Pro report opens right there.`,
            hi: `₹${PDF_PRICE} के एक बार के भुगतान से आपकी पूरी वैदिक कुंडली रिपोर्ट खुल जाती है — आपके अपने जन्म विवरण और हथेली फ़ोटो से बनी हुई। भुगतान सफल होते ही PDF इसी पेज पर डाउनलोड होगी और Pro रिपोर्ट वहीं खुल जाएगी।`,
          })}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/reading" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
            <Sparkles className="h-4 w-4" />
            {L({ en: `Get my Pro report — ₹${PDF_PRICE}`, hi: `मेरी Pro रिपोर्ट लें — ₹${PDF_PRICE}` })}
          </Link>
          <Link
            href="/sample-pro-pdf"
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-5 py-3 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20"
          >
            <FileText className="h-4 w-4" />
            {L({ en: "See sample report first", hi: "पहले सैंपल रिपोर्ट देखें" })}
          </Link>
        </div>
      </section>

      {/* Quick wins strip */}
      <section className="mx-auto mt-10 grid max-w-6xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {QUICK_POINTS.map((p, i) => (
          <motion.div
            key={p.hi}
            {...reveal}
            transition={{ ...reveal.transition, delay: i * 0.05 }}
            className="glass flex items-center gap-3 rounded-2xl p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
              <p.icon className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium leading-snug text-slate-100">{hi ? p.hi : p.en}</p>
          </motion.div>
        ))}
      </section>

      {/* Everything inside Pro — detailed, point by point (same source as the
          report's own "what's included" list). */}
      <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          {...reveal}
          className="relative overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-cosmic-900/95 via-cosmic-950/95 to-mystic-950/90 p-5 sm:p-7"
        >
          <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative">
            <div className="text-center">
              <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
                <Crown className="h-4 w-4" /> {L({ en: "Everything in your complete Vedic kundli report", hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट में क्या-क्या मिलेगा" })}
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl font-display text-2xl leading-snug text-white sm:text-3xl">
                {L({ en: "Your complete report — point by point", hi: "आपकी पूरी रिपोर्ट — point wise" })}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                {L({
                  en: `One-time payment of ₹${PDF_PRICE}. Everything listed below is included in your PRO PDF.`,
                  hi: `₹${PDF_PRICE} का एक बार का भुगतान। नीचे दी गई हर चीज़ आपकी PRO PDF में शामिल है।`,
                })}
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PRO_INCLUDES.map((item, i) => (
                <motion.div
                  key={item.title.en}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.4, delay: Math.min(i % 6, 5) * 0.03 }}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-200">
                    <item.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[15px] leading-snug text-white">{L(item.title)}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{L(item.text)}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Free vs Pro comparison */}
      <section className="mx-auto mt-12 max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div {...reveal} className="glass-strong overflow-hidden rounded-3xl p-5 sm:p-7">
          <h2 className="text-center font-display text-xl text-white sm:text-2xl">
            {L({ en: "Free report vs Pro report", hi: "Free रिपोर्ट बनाम Pro रिपोर्ट" })}
          </h2>
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-white/[0.04] text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3 font-semibold">{L({ en: "What you get", hi: "क्या मिलेगा" })}</th>
                  <th className="px-3 py-3 text-center font-semibold">{L({ en: "Free", hi: "Free" })}</th>
                  <th className="px-3 py-3 text-center font-semibold text-gold-300">Pro · ₹{PDF_PRICE}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.hi} className="border-t border-white/8">
                    <td className="px-4 py-3 text-slate-200">{hi ? row.hi : row.en}</td>
                    <td className="px-3 py-3 text-center"><Cell ok={row.free} label="free" /></td>
                    <td className="px-3 py-3 text-center"><Cell ok={row.pro} label="pro" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            {L({
              en: "Free shows a glimpse so you can judge the quality. Pro opens everything — including the vision read of your own palm photo.",
              hi: "Free में झलक दिखती है ताकि आप गुणवत्ता परख सकें। Pro में सब खुलता है — आपकी ही हथेली फ़ोटो का Vision विश्लेषण सहित।",
            })}
          </p>
        </motion.div>
      </section>

      {/* How it works after payment */}
      <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-xl text-white sm:text-2xl">
          {L({ en: "What happens after payment", hi: "भुगतान के बाद क्या होगा" })}
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map((step, i) => (
            <motion.div
              key={step.hi}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass rounded-2xl p-4"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400/15 font-display text-sm text-gold-300">{i + 1}</span>
              <h3 className="mt-3 font-display text-[15px] text-white">{hi ? step.hi : step.en}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{hi ? step.textHi : step.textEn}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA + help line */}
      <section className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        <motion.div
          {...reveal}
          className="relative overflow-hidden rounded-3xl border-2 border-gold-400/50 bg-gradient-to-br from-gold-400/15 via-cosmic-800/75 to-mystic-700/25 p-6 text-center sm:p-8"
        >
          <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative">
            <h2 className="mx-auto max-w-xl font-display text-2xl leading-snug text-white sm:text-3xl">
              {L({
                en: `Your complete report is ready — unlock it for ₹${PDF_PRICE}`,
                hi: `आपकी पूरी रिपोर्ट तैयार है — ₹${PDF_PRICE} में अनलॉक करें`,
              })}
            </h2>
            <p className="mx-auto mt-3 flex max-w-xl items-start justify-center gap-2 text-sm leading-relaxed text-slate-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>
                {L({
                  en: "Pay once — the PDF downloads on this page right after payment and your Pro report opens instantly. If anything goes wrong, message us on WhatsApp and we will send your report.",
                  hi: "एक बार भुगतान करें — पेमेंट के तुरंत बाद PDF इसी पेज पर डाउनलोड होगी और Pro रिपोर्ट खुल जाएगी। कोई दिक्कत आए तो WhatsApp पर संदेश करें, हम आपकी रिपोर्ट भेज देंगे।",
                })}
              </span>
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/reading" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-bold">
                <Sparkles className="h-4 w-4" />
                {L({ en: `Unlock Pro — ₹${PDF_PRICE}`, hi: `Pro अनलॉक करें — ₹${PDF_PRICE}` })}
              </Link>
              <a
                href={`https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent("Namaste, mujhe Pro plan ke baare me sawal poochna hai.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
              >
                <MessageCircle className="h-4 w-4" />
                {L({ en: "Ask on WhatsApp", hi: "WhatsApp पर पूछें" })}
              </a>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
              {L({
                en: "Traditional guidance, not a scientific guarantee. One-time payment · PDF downloads instantly.",
                hi: "ये पारंपरिक मान्यताएँ हैं, वैज्ञानिक गारंटी नहीं। एक बार का भुगतान · PDF तुरंत डाउनलोड।",
              })}
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
