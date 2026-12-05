"use client";

import Image from "next/image";
import { ArrowUpRight, Check, Heart } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import { SHREEVA_URL } from "@/lib/site";

const UI = {
  brand: { en: "SHREEVA AI ASTROLOGER", hi: "श्रीVA AI एस्ट्रोलॉजर" },
  title: {
    en: "Know your soulmate's name, direction and marriage timing",
    hi: "जानिए आपके सोलमेट का नाम, दिशा और विवाह का समय",
  },
  body: {
    en: "Get an AI-powered soulmate sketch and a Vedic astrology prediction.",
    hi: "अपने सोलमेट का AI-पावर्ड स्केच और वैदिक ज्योतिष भविष्यवाणी प्राप्त करें",
  },
  about: {
    en: "ShreeVA AI Astrologer is an AI + Vedic astrology website. It tells you about your future life partner — their nature, name initial, direction and marriage timing — and also creates an AI sketch of your future partner. If you are single and want to see what your future soulmate may look like, see your sketch below.",
    hi: "श्रीVA AI एस्ट्रोलॉजर एक AI + वैदिक ज्योतिष वेबसाइट है। यह आपके होने वाले जीवनसाथी के बारे में बताती है — उनका स्वभाव, नाम का पहला अक्षर, दिशा और विवाह का समय — और साथ ही आपके future partner का AI sketch (चित्र) भी बनाती है। अगर आप single हैं और देखना चाहते हैं कि आपका होने वाला soulmate कैसा दिखेगा, तो नीचे अपना sketch देखें।",
  },
  point1: {
    en: "Your future partner's name initial, direction and marriage timing",
    hi: "आपके भविष्य के जीवनसाथी का नाम अक्षर, दिशा और विवाह का समय",
  },
  point2: {
    en: "Soulmate sketch, personality analysis and marriage timing — all in one place",
    hi: "सोलमेट स्केच, व्यक्तित्व विश्लेषण और विवाह समय — एक ही जगह",
  },
  cta: { en: "See your future soulmate's sketch", hi: "आपके होने वाले soulmate का sketch देखें" },
  ctaCard: { en: "See soulmate sketch", hi: "सोलमेट स्केच देखें" },
  cardTitle: { en: "Your Soulmate Sketch", hi: "आपका सोलमेट स्केच" },
  cardBody: {
    en: "ShreeVA AI Astrologer uses AI + Vedic astrology to reveal your future partner's nature, name initial, direction and marriage timing — and creates their AI sketch.",
    hi: "श्रीVA AI एस्ट्रोलॉजर AI + वैदिक ज्योतिष से आपके होने वाले जीवनसाथी का स्वभाव, नाम अक्षर, दिशा और विवाह समय बताता है — और उनका AI sketch भी बनाता है।",
  },
  compactBody: {
    en: "Soulmate sketch · Name initial · Marriage timing",
    hi: "सोलमेट स्केच · नाम अक्षर · विवाह समय",
  },
  note: { en: "Traditional belief, not a scientific fact.", hi: "पारंपरिक मान्यता, वैज्ञानिक तथ्य नहीं।" },
};

/**
 * Promotion for the sister site, ShreeVA AI Astrologer
 * (shreevaaiastrologer.hastrekhaai.online).
 *
 * `section` is the large homepage banner, `card` is the compact banner used at
 * the end of the free reading and on the blog index, and `compact` is the small
 * footer tile that keeps the link on every page. Every variant is a direct
 * outbound link and opens in a new tab so an in-progress reading is not lost.
 */
export default function ShreevaPromo({
  variant = "section",
  className,
}: {
  variant?: "section" | "card" | "compact";
  className?: string;
}) {
  const { L } = useLang();

  if (variant === "compact") {
    return (
      <a
        href={SHREEVA_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "group flex items-center gap-3 rounded-2xl border border-gold-400/30 bg-gold-400/[0.07] p-3 transition hover:border-gold-400/70 hover:bg-gold-400/[0.12]",
          className,
        )}
      >
        <Image
          src="/images/shreeva-logo.jpg"
          alt="श्रीVA AI Astrologer — Your Soulmate Sketch"
          width={1254}
          height={1254}
          sizes="56px"
          className="h-12 w-12 shrink-0 rounded-xl border border-gold-400/40 object-cover"
        />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-gold-100">{L(UI.cardTitle)}</span>
          <span className="block truncate text-xs text-slate-400">{L(UI.compactBody)}</span>
        </span>
        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-gold-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    );
  }

  if (variant === "card") {
    return (
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl border border-gold-400/40 bg-gradient-to-br from-gold-400/12 via-cosmic-900/90 to-mystic-700/20 p-5 sm:p-6",
          className,
        )}
      >
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0">
            <div className="absolute inset-0 rounded-2xl bg-gold-400/20 blur-xl" />
            <Image
              src="/images/shreeva-logo.jpg"
              alt="श्रीVA AI Astrologer — Your Soulmate Sketch"
              width={1254}
              height={1254}
              sizes="112px"
              className="relative h-28 w-28 rounded-2xl border border-gold-400/40 object-cover shadow-2xl shadow-black/40"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-gold-400/90">
              ✦ {L(UI.brand)}
            </p>
            <h3 className="mt-1 font-display text-xl leading-snug text-white sm:text-2xl">
              {L(UI.cardTitle)}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{L(UI.cardBody)}</p>
            <p className="mt-2 text-[11px] text-slate-500">{L(UI.note)}</p>
          </div>
          <a
            href={SHREEVA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
          >
            <Heart className="h-4 w-4" /> {L(UI.ctaCard)} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className={cn("relative py-16", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-gold-400/35 bg-gradient-to-br from-gold-400/14 via-cosmic-900/85 to-mystic-700/25 p-6 shadow-2xl shadow-black/30 sm:p-10">
          <div className="mandala-bg pointer-events-none absolute inset-0 opacity-40" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gold-400/15 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[0.8fr_1.2fr]">
            <div className="flex justify-center">
              <div className="relative w-full max-w-[300px]">
                <div className="absolute inset-[7%] rounded-[2rem] bg-gold-400/20 blur-2xl" />
                <Image
                  src="/images/shreeva-logo.jpg"
                  alt="श्रीVA AI Astrologer — Your Soulmate Sketch"
                  width={1254}
                  height={1254}
                  sizes="(max-width: 640px) 70vw, 300px"
                  className="relative h-auto w-full rounded-[2rem] border border-gold-400/40 object-cover shadow-2xl shadow-black/50"
                />
              </div>
            </div>
            <div className="text-center md:text-left">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-gold-400/90 sm:text-base">
                ✦ {L(UI.brand)}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
                {L(UI.title)}
              </h2>
              <p className="mt-3 text-base font-medium leading-relaxed text-gold-100">{L(UI.body)}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{L(UI.about)}</p>
              <ul className="mt-4 space-y-2">
                {[UI.point1, UI.point2].map((point) => (
                  <li
                    key={point.en}
                    className="flex items-start justify-center gap-2 text-sm leading-relaxed text-slate-300 md:justify-start"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>{L(point)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
                <a
                  href={SHREEVA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
                >
                  <Heart className="h-4 w-4" /> {L(UI.cta)} <ArrowUpRight className="h-4 w-4" />
                </a>
                <span className="text-xs text-slate-500">{L(UI.note)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
