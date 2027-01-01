import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { RASHIS } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const metadata: Metadata = {
  title: "राशिफल 2027 — 12 राशियों का वार्षिक भविष्यफल | Hast Rekha AI",
  description:
    "राशिफल 2027: मेष से मीन तक 12 राशियों का सालभर का भविष्यफल — करियर, धन, प्रेम-विवाह और स्वास्थ्य। 2027 वार्षिक रिपोर्ट फ्री में 2 जीवन-क्षेत्र, पूरी रिपोर्ट नए साल ऑफ़र में ₹51 (7 जनवरी तक)।",
  keywords: [
    "rashifal 2027",
    "2027 rashifal hindi",
    "varshik rashifal 2027",
    "2027 horoscope hindi",
    "12 rashi 2027 bhavishya",
    "mesh rashifal 2027",
    "2027 rashifal in hindi",
  ],
  alternates: { canonical: "/rashifal-2027" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/rashifal-2027`,
    siteName: "Hast Rekha AI",
    title: "राशिफल 2027 — 12 राशियों का वार्षिक भविष्यफल",
    description:
      "मेष से मीन तक — 2027 में करियर, धन, प्रेम-विवाह और स्वास्थ्य कैसा रहेगा। अपनी राशि चुनें।",
    locale: "hi_IN",
    images: [{ url: "/images/hand.png", width: 832, height: 1216, alt: "Rashifal 2027 — Hast Rekha AI" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "राशिफल 2027 — 12 राशियों का वार्षिक भविष्यफल",
    description: "अपनी राशि का 2027 वार्षिक भविष्यफल पढ़ें — करियर, धन, प्रेम, स्वास्थ्य।",
    images: ["/images/hand.png"],
  },
  robots: { index: true, follow: true },
};

export default function Rashifal2027IndexPage() {
  const sale = isProSaleActive();
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
        <Link href="/" className="hover:text-gold-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-200">राशिफल 2027</span>
      </nav>

      <header className="mt-8 text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold-400/90">
          <CalendarDays className="h-4 w-4" /> वार्षिक भविष्यफल · Yearly Horoscope
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">
          राशिफल २०२७ <span className="text-gold-200">— 12 राशियों का सालभर का भविष्यफल</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
          मेष से मीन तक — 2027 में आपकी राशि के लिए करियर, धन, प्रेम-विवाह और स्वास्थ्य के संकेत,
          साथ में साल का शुभ समय और उपाय। अपनी राशि चुनें और पूरा साल एक नज़र में देखें।
        </p>
        {sale && (
          <p className="mx-auto mt-5 max-w-2xl rounded-2xl border border-emerald-400/35 bg-emerald-400/[0.08] px-4 py-3 text-sm leading-relaxed text-emerald-50">
            ✨ २०२७ वार्षिक रिपोर्ट — आपका पूरा साल, महीना-दर-महीना।{" "}
            <span className="text-slate-400 line-through">₹{PDF_PRICE_REGULAR}</span>{" "}
            <b className="text-emerald-300">₹{PDF_PRICE_SALE}</b> (७ जनवरी तक) · 2 जीवन-क्षेत्र फ्री
          </p>
        )}
      </header>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RASHIS.map((r) => (
          <Link
            key={r.key}
            href={`/rashifal-2027/${r.key}`}
            className="glass group flex items-center gap-4 rounded-3xl p-5 transition hover:border-gold-400/50 hover:shadow-lg hover:shadow-gold-400/10"
          >
            <span className="font-display text-4xl leading-none text-gold-300 drop-shadow-[0_0_14px_rgba(245,194,66,0.4)]">
              {r.symbol}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg text-white group-hover:text-gold-200">
                {r.short.hi} राशिफल 2027
              </span>
              <span className="block text-xs text-slate-400">
                {r.short.en} · {r.dates} · स्वामी {r.lord.hi}
              </span>
              <span className="mt-1 block text-[13px] text-slate-300">
                {r.traits.hi.slice(0, 3).join(" · ")}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-gold-300 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </div>

      <section className="glass-strong mt-14 rounded-[2rem] border border-gold-400/20 p-6 sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">
              <Sparkles className="h-3.5 w-3.5" /> Personal prediction
            </p>
            <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
              राशि सामान्य है — आपकी कुंडली अलग है
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              राशिफल सबके लिए एक जैसा संकेत देता है। आपकी जन्म-कुंडली और हथेली की रेखाएँ आपके अपने
              2027 की महीना-दर-महीना तस्वीर बताती हैं — 2 जीवन-क्षेत्र मुफ़्त पढ़ें, पूरी रिपोर्ट{" "}
              {sale ? `नए साल ऑफ़र में ₹${PDF_PRICE_SALE}` : `₹${PDF_PRICE_REGULAR}`} में।
            </p>
          </div>
          <Link
            href="/reading"
            className="btn-gold inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            अपना 2027 जानें <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
