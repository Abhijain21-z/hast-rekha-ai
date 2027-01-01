"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, CalendarDays, Check, Crown, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { SectionHeading, Badge, cn } from "@/components/ui";
import { PREMIUM_PERKS } from "@/lib/premium";
import { BUNDLE_ENABLED, BUNDLE_PRICE, MEMBERSHIP_PRICE, PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import SevaPledge from "@/components/offers/SevaPledge";

export default function Pricing({ heading = true }: { heading?: boolean }) {
  const { t, L } = useLang();

  const bundlePerks = [
    ...PREMIUM_PERKS.slice(0, 5),
    { en: "Complete Pro PDF — print & download", hi: "पूरी प्रो PDF — प्रिंट व डाउनलोड" },
    { en: "The complete Dhandayak (Gupt Khazana) book", hi: "पूरी धनदायक (गुप्त खजाना) पुस्तक" },
    { en: "Dhandayak Achuk Tantrik 47 Upay e-book access (included in bundle)", hi: "धनदायक आचुंक तांत्रिक 47 उपाय e-book एक्सेस (बंडल में शामिल)" },
    { en: "Library link stays private to this report", hi: "लाइब्रेरी का लिंक सिर्फ़ इसी रिपोर्ट पर" },
  ];

  const membershipPerks = [
    { en: "30 Pro reports in a rolling 30 days", hi: "लगातार 30 दिनों में 30 प्रो रिपोर्ट" },
    { en: "5 saved family profiles (with consent)", hi: "5 सहेजी पारिवारिक प्रोफ़ाइल (सहमति के साथ)" },
    { en: "New reports unlock automatically", hi: "नई रिपोर्ट अपने आप अनलॉक" },
    { en: "30-day pass — expires on its own", hi: "30-दिन का पास — समय पर ख़त्म" },
    { en: "No auto-renewal, nothing to cancel", hi: "कोई ऑटो-रिन्यूअल नहीं, कुछ रद्द करने की ज़रूरत नहीं" },
  ];

  return (
    <section id="pricing" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {heading && <SectionHeading eyebrow={t.pricing.eyebrow} title={t.pricing.title} sub={t.pricing.sub} />}

        <div className={cn("grid gap-5", BUNDLE_ENABLED ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3")}>
          {/* Free */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6 }} className="glass flex flex-col rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl text-white">{t.pricing.free}</p>
              <p><span className="font-display text-3xl leading-none text-white">{t.pricing.freePrice}</span> <span className="text-xs text-slate-400">{t.pricing.freeSub}</span></p>
            </div>
            <ul className="mt-5 flex-1 space-y-3">
              {t.pricing.freeList.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="h-3 w-3" /></span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/reading" className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm text-slate-100 transition hover:border-gold-400/50 hover:text-gold-200">
              <Sparkles className="h-4 w-4" /> {t.pricing.chooseFree}
            </Link>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
              {L({ en: "Start with your WhatsApp number and palm photo. 2 life areas free.", hi: "WhatsApp नंबर और हथेली की फ़ोटो से शुरुआत करें। 2 जीवन-क्षेत्र फ्री।" })}
            </p>
          </motion.div>

          {/* Pro */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: 0.08 }} className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-gold-400/60 bg-gradient-to-br from-gold-400/15 via-cosmic-800/80 to-mystic-700/25 p-6 gold-glow">
            <div className="mandala-bg pointer-events-none absolute inset-0 opacity-50" />
            <Badge className="absolute right-4 top-4 px-3 py-1 text-[10px]"><Crown className="h-3 w-3" /> {t.pricing.popular}</Badge>
            <div className="relative flex items-center justify-between">
              <p className="font-display text-xl text-gold-200">{t.pricing.prem}</p>
              <p>
                {isProSaleActive() ? (
                  <>
                    <span className="mr-1.5 align-middle font-display text-lg leading-none text-slate-400 line-through decoration-rose-400/80 decoration-2">₹{PDF_PRICE_REGULAR}</span>
                    <span className="gold-text font-display text-3xl font-bold leading-none">₹{PDF_PRICE_SALE}</span>
                  </>
                ) : (
                  <span className="gold-text font-display text-3xl font-bold leading-none">₹{PDF_PRICE}</span>
                )}{" "}
                <span className="text-xs text-slate-300">{t.pricing.premSub}</span>
              </p>
            </div>
            {isProSaleActive() && (
              <p className="relative mt-2 rounded-xl border border-emerald-400/35 bg-emerald-400/[0.08] px-3 py-1.5 text-center text-[11px] font-semibold text-emerald-100">
                {L({ en: "New Year offer — ₹51 till 7 January", hi: "नए साल का ऑफ़र — ७ जनवरी तक ₹51" })}
              </p>
            )}
            <ul className="relative mt-5 flex-1 space-y-3">
              {t.pricing.premList.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-gold-50">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-400/25 text-gold-200"><Check className="h-3 w-3" /></span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/reading" className="btn-gold relative mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm">
              <Crown className="h-4 w-4" /> {t.pricing.choosePrem}
            </Link>
            <p className="relative mt-3 text-center text-[11px] leading-relaxed text-slate-300">{t.pricing.payNote}</p>
            <p className="relative mt-2 text-center text-[11px] leading-relaxed text-slate-400">
              {L({ en: "Money deducted but report not unlocked? Refund as per policy. ", hi: "पैसे कटे पर रिपोर्ट अनलॉक नहीं हुई? नीति अनुसार रिफंड। " })}
              <Link href="/refund-policy" className="text-gold-300 underline-offset-2 hover:underline">
                {L({ en: "Refund policy", hi: "रिफंड नीति" })}
              </Link>
              {" · "}
              <Link href="/sample-pro-pdf" className="text-gold-300 underline-offset-2 hover:underline">
                {L({ en: "See sample report", hi: "सैंपल रिपोर्ट देखें" })}
              </Link>
            </p>
          </motion.div>

          {/* ₹201 bundle — hidden until the 47 Upay e-book is actually ready. */}
          {BUNDLE_ENABLED && (
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: 0.16 }} className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-mystic-400/55 bg-gradient-to-br from-mystic-600/25 via-cosmic-800/85 to-gold-400/10 p-6">
              <div className="mandala-bg pointer-events-none absolute inset-0 opacity-50" />
              <div className="relative flex items-center justify-between gap-2">
                <p className="font-display text-xl text-mystic-300">
                  {L({ en: "Pro + 47 Upay e-book", hi: "प्रो + 47 उपाय e-book" })}
                </p>
                <Badge className="px-2.5 py-1 text-[10px]"><BookOpen className="h-3 w-3" /> {L({ en: "Best value", hi: "सर्वोत्तम मूल्य" })}</Badge>
              </div>
              <p className="relative mt-3">
                <span className="gold-text font-display text-3xl font-bold leading-none">₹{BUNDLE_PRICE}</span>{" "}
                <span className="text-xs text-slate-300">{L({ en: "one-time · Pro report + Pro PDF + Dhandayak Achuk 47 Upay e-book", hi: "एक बार · प्रो रिपोर्ट + प्रो PDF + धनदायक आचुंक 47 उपाय e-book" })}</span>
              </p>
              <p className="relative mt-3 rounded-xl border border-gold-400/40 bg-gold-400/15 px-3 py-2 text-center text-xs font-semibold leading-relaxed text-gold-100">
                {L({
                  en: "Just ₹100 more unlocks the Dhandayak Achuk Tantrik 47 Upay e-book — a special tantra guide.",
                  hi: "सिर्फ़ ₹100 अतिरिक्त में धनदायक आचुंक तांत्रिक 47 उपाय e-book — विशेष तंत्र गाइड।",
                })}
              </p>
              <ul className="relative mt-5 flex-1 space-y-3">
                {bundlePerks.map((f) => (
                  <li key={f.en} className="flex items-start gap-2.5 text-sm text-slate-100">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mystic-400/25 text-mystic-300"><Check className="h-3 w-3" /></span>
                    {L(f)}
                  </li>
                ))}
              </ul>
              <Link href="/reading" className="btn-gold relative mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm">
                <BookOpen className="h-4 w-4" /> {L({ en: "Get Pro + 47 Upay e-book", hi: "प्रो + 47 उपाय e-book लें" })}
              </Link>
              <p className="relative mt-3 text-center text-xs leading-relaxed text-slate-300">
                {L({ en: "The 47 Upay e-book link appears on your report after payment.", hi: "भुगतान के बाद 47 उपाय e-book का लिंक आपकी रिपोर्ट पर दिखेगा।" })}
              </p>
            </motion.div>
          )}

          {/* Membership */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: 0.24 }} className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-emerald-400/40 bg-gradient-to-br from-emerald-400/10 via-cosmic-800/85 to-mystic-700/20 p-6">
            <div className="mandala-bg pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative flex items-center justify-between gap-2">
              <p className="font-display text-xl text-emerald-200">{L({ en: "Membership", hi: "मेंबरशिप" })}</p>
              <Badge className="px-2.5 py-1 text-[10px]"><CalendarDays className="h-3 w-3" /> {L({ en: "30 days", hi: "30 दिन" })}</Badge>
            </div>
            <p className="relative mt-3">
              <span className="gold-text font-display text-3xl font-bold leading-none">₹{MEMBERSHIP_PRICE}</span>{" "}
              <span className="text-xs text-slate-300">{L({ en: "one-time · 30-day pass", hi: "एक बार · 30-दिन पास" })}</span>
            </p>
            <ul className="relative mt-5 flex-1 space-y-3">
              {membershipPerks.map((f) => (
                <li key={f.en} className="flex items-start gap-2.5 text-sm text-slate-100">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200"><Check className="h-3 w-3" /></span>
                  {L(f)}
                </li>
              ))}
            </ul>
            <Link href="/membership" className="relative mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-100 transition hover:border-emerald-400/80 hover:bg-emerald-400/20">
              <CalendarDays className="h-4 w-4" /> {L({ en: "See membership", hi: "मेंबरशिप देखें" })}
            </Link>
            <p className="relative mt-3 text-center text-[11px] leading-relaxed text-slate-300">
              {L({ en: "Sign-in needed. Access ends automatically.", hi: "लॉगिन ज़रूरी। एक्सेस अपने आप ख़त्म होगा।" })}
            </p>
          </motion.div>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-gradient-to-br from-cosmic-900/80 via-[#120a20]/90 to-mystic-900/70 p-6 shadow-2xl shadow-black/20">
          <h3 className="font-display text-xl text-gold-300 text-center mb-2">हर प्लान में क्या मिलता है — और क्या नहीं</h3>
          <p className="text-xs text-slate-400 text-center mb-6">✓ = शामिल | ✗ = नहीं मिलता</p>
          <div className="space-y-3">
            {[
              { label: "राशि, नक्षत्र, लग्न, पंचांग", free: true, pro: true, bundle: true, tag: "सभी" },
              { label: "2 जीवन-क्षेत्र (स्वभाव + बेसिक स्वास्थ्य)", free: true, pro: true, bundle: true, tag: "सभी" },
              { label: "सभी 12 जीवन-क्षेत्र", free: false, pro: true, bundle: true, tag: "प्रो+" },
              { label: "5 साल की भविष्यवाणी", free: false, pro: true, bundle: true, tag: "प्रो+" },
              { label: "साथी की भविष्यवाणी", free: false, pro: true, bundle: true, tag: "प्रो+" },
              { label: "व्यक्तिगत उपाय", free: false, pro: true, bundle: true, tag: "प्रो+" },
              { label: "PDF डाउनलोड", free: false, pro: true, bundle: true, tag: "प्रो+" },
              { label: "धनदायक आचुंक तांत्रिक 47 उपाय e-book", free: false, pro: false, bundle: true, tag: "बंडल" },
              { label: "200 AI टोकन (चैट)", free: false, pro: true, bundle: true, tag: "प्रो+" },
            ].filter((row) => BUNDLE_ENABLED || !row.label.includes("47 उपाय")).map((row, i) => (
              <div key={row.label} className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm transition ${i % 2 === 0 ? 'bg-white/[0.04] border-white/10' : 'bg-gold-400/[0.04] border-gold-400/15'}`}>
                <span className="font-medium text-slate-100">{row.label}</span>
                <div className="flex gap-2 flex-wrap">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${row.free ? 'bg-emerald-400/20 text-emerald-200' : 'bg-rose-500/20 text-rose-300'}`}>
                    फ्री {row.free ? '✓' : '✗'}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${row.pro ? 'bg-gold-400/20 text-gold-200' : 'bg-rose-500/20 text-rose-300'}`}>
                    ₹{PDF_PRICE} {row.pro ? '✓' : '✗'}
                  </span>
                  {BUNDLE_ENABLED && (
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${row.bundle ? 'bg-mystic-400/20 text-mystic-200' : 'bg-rose-500/20 text-rose-300'}`}>
                      ₹{BUNDLE_PRICE} {row.bundle ? '✓' : '✗'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500 text-center">
            फ्री = निःशुल्क | ₹{isProSaleActive() ? PDF_PRICE_SALE : PDF_PRICE} = प्रो (पूरी प्रो PDF सहित)
            {BUNDLE_ENABLED ? ` | ₹${BUNDLE_PRICE} = प्रो + पूरी प्रो PDF + 47 उपाय e-book` : ""}
          </p>
        </div>

        <div className="mt-8">
          <SevaPledge />
        </div>
      </div>
    </section>
  );
}
