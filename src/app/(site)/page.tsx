import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/home/Hero";
import PanditjiPromo from "@/components/home/PanditjiPromo";
import ShreevaPromo from "@/components/promo/ShreevaPromo";
import PalmLines from "@/components/home/PalmLines";
import HowItWorks from "@/components/home/HowItWorks";
import ZodiacShowcase from "@/components/home/ZodiacShowcase";
import Features from "@/components/home/Features";
import Pricing from "@/components/home/Pricing";
import Reviews from "@/components/home/Reviews";
import FAQ from "@/components/home/FAQ";
import FaqJsonLd from "@/components/home/FaqJsonLd";
import About from "@/components/home/About";
import RishisSection from "@/components/home/RishisSection";
import StartCta from "@/components/home/StartCta";
import ConstellationBackdrop from "@/components/layout/Constellations";
import { SITE_URL } from "@/lib/site";
import { BLOGS, blogImage } from "@/lib/blogs";
import { byLang, type Lang } from "@/lib/i18n";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

/**
 * The home page carries the primary keywords in its own title/description
 * instead of inheriting the layout default, and points a canonical at the
 * clean URL so the ?lang= variants never compete with it.
 */
export const metadata: Metadata = {
  title: "हस्तरेखा AI — Palmistry, Hath Ki Rekha & Kundli Vishleshan",
  description:
    `हस्तरेखा पामिस्ट्री और कुंडली का विश्लेषण — हाथ की रेखा (hath ki rekha) का मतलब, राशि, नक्षत्र और 2 जीवन-क्षेत्र फ्री; सभी 12 जीवन-क्षेत्र ₹${PDF_PRICE} प्रो रिपोर्ट में, हिंदी व English में।`,
  keywords: [
    "hastrekha palmistry",
    "hast rekha palmistry",
    "हस्तरेखा",
    "हाथ की रेखा",
    "hath ki rekha",
    "palmistry in hindi",
    "free palm reading",
    "palm lines meaning",
    "हस्तरेखा पढ़े",
    "कुंडली",
    "हस्तरेखा से भविष्य",
  ],
  alternates: { canonical: SITE_URL },
  other: {
    "mitgo-verification": "b9baaaa3-0661-4e75-bab2-97cfa6f7eac8",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Hast Rekha AI",
    title: "Hastrekha Palmistry — Hast Rekha AI",
    description:
      "Free palm reading and Kundli analysis — palm lines, Rashi, Nakshatra and 12 life areas, in Hindi and English.",
    images: [{ url: "/images/hand.png", width: 832, height: 1216, alt: "Golden palm with glowing hast rekha lines" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hastrekha Palmistry — Hast Rekha AI",
    description: "Free palm reading and Kundli analysis, Hindi and English.",
    images: ["/images/hand.png"],
  },
};

export default function HomePage() {
  return (
    <div className="relative">
      <ConstellationBackdrop />
      <div className="relative">
        {/* New-year campaign strip — self-hides after 7 Jan 2027 (IST). */}
        {isProSaleActive() && (
          <div className="border-b border-emerald-400/30 bg-emerald-500/[0.07]">
            <p className="mx-auto max-w-7xl px-4 py-2.5 text-center text-sm font-medium leading-relaxed text-emerald-100 sm:px-6 lg:px-8">
              ✨ २०२७ वार्षिक रिपोर्ट — आपका पूरा साल, महीना-दर-महीना। २ जीवन-क्षेत्र फ्री, पूरी रिपोर्ट नए साल ऑफ़र में{" "}
              <span className="text-slate-400 line-through">₹{PDF_PRICE_REGULAR}</span> <b className="text-emerald-300">₹{PDF_PRICE_SALE}</b> (७ जनवरी तक — ८ जनवरी से कीमत ₹{PDF_PRICE_REGULAR}) ·{" "}
              <span className="text-emerald-200/70">2027 Varshik Report — your full year, month by month. 2 areas free, full report at ₹{PDF_PRICE_SALE} till 7 January — ₹{PDF_PRICE_REGULAR} from 8 January.</span>{" "}
              <Link href="/reading" className="font-semibold text-gold-200 underline underline-offset-2 hover:text-gold-100">
                अपना २०२७ जानें
              </Link>
            </p>
          </div>
        )}
        <Hero />
        <PanditjiPromo />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="section-divider mt-6" /></div>
        <PalmLines />
        <StartCta
          eyebrow={{ en: "Your palm, explained", hi: "आपकी हथेली, विस्तार से" }}
          title={{ en: "These lines are on your hand too", hi: "यही रेखाएँ आपके हाथ पर भी हैं" }}
          sub={{
            en: `Reading takes about 60 seconds. Free: 2 life areas (nature + basic health). All 12 life areas are in the ₹${PDF_PRICE} Pro report.`,
            hi: `रीडिंग में लगभग 60 सेकंड लगते हैं। फ्री में 2 जीवन-क्षेत्र (स्वभाव + बेसिक स्वास्थ्य) मिलते हैं; सभी 12 जीवन-क्षेत्र ₹${PDF_PRICE} प्रो रिपोर्ट में हैं।`,
          }}
        />
        <RishisSection />
        <HowItWorks />
        <StartCta
          compact
          eyebrow={{ en: "Step 1 of 1", hi: "बस एक कदम" }}
          title={{ en: "Start free — 2 life areas free", hi: "मुफ़्त शुरू करें — 2 जीवन-क्षेत्र फ्री" }}
          sub={{
            en: `Name, WhatsApp number, date of birth and a photo of your palm — that is what the free reading needs. All 12 life areas are in the ₹${PDF_PRICE} Pro report.`,
            hi: `नाम, WhatsApp नंबर, जन्म तिथि और हथेली की फोटो — मुफ़्त रीडिंग के लिए इतना चाहिए। सभी 12 जीवन-क्षेत्र ₹${PDF_PRICE} प्रो रिपोर्ट में हैं।`,
          }}
          note={{ en: "No payment for the free report", hi: "मुफ़्त रिपोर्ट के लिए कोई भुगतान नहीं" }}
        />
        <ZodiacShowcase />
        <Features />
        <StartCta
          eyebrow={{ en: "Free · instant", hi: "निःशुल्क · तुरंत" }}
          title={{ en: "What do your lines say about you?", hi: "आपकी रेखाएँ आपके बारे में क्या कहती हैं?" }}
          sub={{
            en: "Career, money, marriage and health — read together with your kundli, in Hindi or English.",
            hi: "करियर, धन, विवाह और स्वास्थ्य — आपकी कुंडली के साथ, हिंदी या English में।",
          }}
        />

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="border-t border-white/10 pt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">लेख</p>
            <h2 className="mt-2 font-display text-3xl text-white">हथेली के निशानों पर विस्तृत लेख</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              तारा, क्रॉस, ॐ, शंख, सीढ़ी और दुर्लभ चिह्नों की परंपरागत व्याख्या — साथ में हस्तरेखा, ग्रह, रत्न और उपाय के द्विभाषी लेख।
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                "star-mark-on-palm-meaning",
                "cross-mark-on-palm-meaning",
                "om-symbol-on-palm-meaning",
                "money-line-palm-wealth-signs",
                "fate-line-palm-career",
                "seven-mounts-of-palm",
              ].map((slug) => {
                const b = BLOGS.find((x) => x.slug === slug);
                if (!b) return null;
                const lang: Lang = "hi";
                return (
                  <Link
                    key={slug}
                    href={`/blog/${slug}`}
                    className="glass group flex flex-col overflow-hidden rounded-3xl border border-white/10 transition hover:border-gold-400/50 hover:shadow-xl hover:shadow-gold-400/10"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image
                        src={blogImage(b)}
                        alt={b.title.hi}
                        fill
                        sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-gold-400/40 bg-cosmic-950/70 px-3 py-1 text-xs text-gold-200 backdrop-blur">
                        {byLang<string[]>(b.tags, lang).slice(0, 1)[0]}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-lg leading-snug text-white group-hover:text-gold-200">{b.title.hi}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{b.excerpt.hi}</p>
                      <div className="mt-4 inline-flex items-center gap-1 text-gold-300">
                        पढ़ें <ArrowRight className="h-3.5 w-3.5 self-center transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <StartCta
          compact
          eyebrow={{ en: "Palmistry + Kundli", hi: "हस्तरेखा + कुंडली" }}
          title={{ en: "Read your full report in one go", hi: "अपनी पूरी रिपोर्ट एक बार में पढ़ें" }}
          sub={{
            en: `2 life areas free first; all 12 life areas and the complete Vedic PDF are in the ₹${PDF_PRICE} Pro report.`,
            hi: `पहले 2 जीवन-क्षेत्र मुफ़्त; सभी 12 जीवन-क्षेत्र और पूरी वैदिक PDF ₹${PDF_PRICE} प्रो रिपोर्ट में हैं।`,
          }}
        />

        <Pricing />
        <Reviews />
        <FAQ />
        <FaqJsonLd />
        <About />
        {/* Background video — muted loop, low opacity, smooth scroll */}
        <section className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-cosmic-900/60 via-[#1a1030]/70 to-mystic-800/40 my-12 mx-4 sm:mx-6 lg:mx-8 p-6 sm:p-12 shadow-2xl shadow-black/20">
          <video loop muted playsInline preload="none" className="absolute inset-0 w-full h-full object-cover opacity-[0.12] pointer-events-none select-none z-0" aria-hidden="true">
            <source src="/assets/krsn.mp4" type="video/mp4" />
          </video>
          <div className="relative z-10 text-center">
            <h2 className="font-display text-2xl sm:text-3xl text-white">हस्तरेखा — अपने भविष्य को जानें</h2>
            <p className="mt-3 text-slate-300 text-sm max-w-xl mx-auto">अपनी हथेली का फोटो अपलोड करें और कुंडली के साथ 2 जीवन-क्षेत्र मुफ़्त देखें; सभी 12 जीवन-क्षेत्र ₹{PDF_PRICE} प्रो रिपोर्ट में हैं।</p>
            <Link
              href="/reading"
              data-cta-guide
              className="btn-gold cta-glow mt-6 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
            >
              अपनी हस्तरेखा जानें <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Sister site: AI soulmate sketch + Vedic marriage prediction. */}
        <ShreevaPromo />
      </div>
    </div>
  );
}
