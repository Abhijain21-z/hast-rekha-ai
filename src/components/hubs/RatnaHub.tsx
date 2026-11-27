"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Gem, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { BLOGS, CAT_META, blogImage } from "@/lib/blogs";
import { RASHIS } from "@/lib/content";
import { GRAHAS, RATNAS } from "@/lib/navagraha";

const RATNA_BLOGS = BLOGS.filter((b) => b.cat === "ratna").sort((a, b) => b.date.localeCompare(a.date));
const GRAHA_BY_KEY = new Map(GRAHAS.map((g) => [g.key, g]));

const UI = {
  home: { en: "Home", hi: "होम" },
  hub: { en: "Ratna", hi: "रत्न" },
  graha: { en: "Graha", hi: "ग्रह" },
  rashi: { en: "Rashi", hi: "राशि" },
  minRead: { en: "min read", hi: "मिनट पढ़ें" },
  openGuide: { en: "Open guide", hi: "गाइड खोलें" },
  traditional: { en: "Traditional association", hi: "पारंपरिक संबंध" },
};

const WEARING_RULES = [
  {
    title: { en: "Check the birth chart first", hi: "पहले कुंडली देखें" },
    body: {
      en: "A gem is traditionally matched to the graha, rashi, dasha and the planet's condition in the chart. Choosing only by sun sign can miss the context a jyotishi would check.",
      hi: "रत्न को ग्रह, राशि, दशा और कुंडली में ग्रह की स्थिति से मिलाकर देखा जाता है। सिर्फ़ सूर्य राशि से रत्न चुनने पर वह संदर्भ छूट सकता है जो ज्योतिषी देखते हैं।",
    },
  },
  {
    title: { en: "Prefer a certified stone", hi: "प्रमाणित रत्न चुनें" },
    body: {
      en: "Natural gemstones are expensive and imitations are common. Ask for a recognised lab certificate, and compare natural, treated and lab-grown options before paying.",
      hi: "प्राकृतिक रत्न महँगे होते हैं और नकली रत्न आम हैं। मान्यता प्राप्त लैब का प्रमाणपत्र माँगें, और भुगतान से पहले प्राकृतिक, ट्रीटेड और लैब-ग्रोन विकल्पों की तुलना करें।",
    },
  },
  {
    title: { en: "Weight, metal and finger vary", hi: "वजन, धातु और उंगली अलग होते हैं" },
    body: {
      en: "Traditional manuals give different weights, metals and fingers for different gems and charts. There is no single universal rule that fits every person.",
      hi: "पारंपरिक पुस्तकों में अलग-अलग रत्नों और कुंडलियों के लिए वजन, धातु और उंगली अलग बताई गई है। हर व्यक्ति पर लागू होने वाला एक ही सार्वभौमिक नियम नहीं है।",
    },
  },
  {
    title: { en: "Go slowly with strong gems", hi: "तीव्र रत्नों में सावधानी रखें" },
    body: {
      en: "Blue sapphire, diamond, hessonite and cat's eye are traditionally treated as strong stones. Classical guidance asks for a careful chart check and a trial period rather than instant adoption.",
      hi: "नीलम, हीरा, गोमेद और लहसुनिया को परंपरा में तीव्र रत्न माना जाता है। पुरानी सलाह इन्हें तुरंत अपनाने के बजाय कुंडली की सावधानी से जाँच और एक परीक्षण अवधि की है।",
    },
  },
  {
    title: { en: "A gem is not a substitute", hi: "रत्न किसी का विकल्प नहीं" },
    body: {
      en: "A gemstone is a cultural and religious practice, not a treatment for illness or a fix for financial problems. Keep medical, legal and money decisions with qualified professionals.",
      hi: "रत्न एक सांस्कृतिक और धार्मिक परंपरा है, बीमारी का इलाज या आर्थिक समस्या का पक्का हल नहीं। स्वास्थ्य, कानून और पैसे के फैसले योग्य विशेषज्ञों के साथ ही करें।",
    },
  },
];

export default function RatnaHub() {
  const { L } = useLang();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-gold-200">{L(UI.home)}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-300">{L(UI.hub)}</span>
      </nav>

      <header className="mt-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ Ratna Guide</p>
        <h1 className="mx-auto mt-3 max-w-3xl font-display text-3xl leading-tight text-white sm:text-5xl">
          {L({
            en: "Ratna: the nine gems of the Navagraha",
            hi: "रत्न: नवग्रहों से जुड़े नौ प्रमुख रत्न",
          })}
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {L({
            en: "In traditional Jyotish each graha has a gemstone. Ruby for the Sun, pearl for the Moon, coral for Mars, emerald for Mercury, yellow sapphire for Jupiter, diamond for Venus, blue sapphire for Saturn, hessonite for Rahu and cat's eye for Ketu. This hub explains the associations, the rashi-wise list and the practical checks to make before wearing any stone.",
            hi: "पारंपरिक ज्योतिष में हर ग्रह का एक रत्न माना जाता है — सूर्य के लिए माणिक, चंद्र के लिए मोती, मंगल के लिए मूंगा, बुध के लिए पन्ना, गुरु के लिए पुखराज, शुक्र के लिए हीरा, शनि के लिए नीलम, राहु के लिए गोमेद और केतु के लिए लहसुनिया। यह पृष्ठ इन संबंधों, राशि-अनुसार सूची और रत्न धारण से पहले की व्यावहारिक जाँच को समझाता है।",
          })}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          {[
            { href: "#ratna-list", label: { en: "9 gems", hi: "नौ रत्न" } },
            { href: "#rashi-gems", label: { en: "Rashi-wise gems", hi: "राशि अनुसार रत्न" } },
            { href: "#ratna-rules", label: { en: "Before wearing", hi: "धारण से पहले" } },
            { href: "#ratna-blogs", label: { en: `${RATNA_BLOGS.length} articles`, hi: `${RATNA_BLOGS.length} लेख` } },
          ].map((item) => (
            <a key={item.href} href={item.href} className="rounded-full border border-gold-400/30 bg-gold-400/5 px-3.5 py-1.5 text-gold-200 transition hover:border-gold-400/60 hover:bg-gold-400/10">
              {L(item.label)}
            </a>
          ))}
        </div>
      </header>

      <section id="ratna-list" className="mt-14 scroll-mt-28" aria-labelledby="ratna-list-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">The Nine Gems</p>
        <h2 id="ratna-list-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "One gem for each graha", hi: "हर ग्रह का एक प्रमुख रत्न" })}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "These are the nine primary ratna of classical lists. The colour swatch is only an illustration, not a test of a real stone.",
            hi: "ये शास्त्रीय सूचियों के नौ प्रमुख रत्न हैं। नीचे का रंग केवल चित्रण है, असली रत्न की पहचान का पैमाना नहीं।",
          })}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RATNAS.map((r) => {
            const graha = GRAHA_BY_KEY.get(r.grahaKey);
            return (
              <article key={r.key} className="glass flex h-full flex-col rounded-3xl p-5 transition hover:border-gold-400/40">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 h-12 w-12 shrink-0 rounded-full border border-white/25 shadow-[inset_-4px_-6px_10px_rgba(0,0,0,0.35),inset_3px_4px_8px_rgba(255,255,255,0.35)]"
                    style={{ background: r.color }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-white">{L(r.name)}</h3>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{r.english} · {L(r.graha)}</p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{L(r.note)}</p>
                <dl className="mt-4 space-y-1.5 border-t border-white/8 pt-3 text-xs">
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.graha)}:</dt>
                    <dd className="text-gold-200">
                      {graha ? (
                        <Link href={`/graha#graha-list`} className="hover:text-gold-100">{L(graha.name)}</Link>
                      ) : (
                        L(r.graha)
                      )}
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.rashi)}:</dt>
                    <dd className="text-slate-300">
                      {r.rashis.length > 0
                        ? r.rashis.map((key) => RASHIS.find((x) => x.key === key)).filter((x) => Boolean(x)).map((x) => x && L(x.short)).join(", ")
                        : L({ en: "No rashi lordship", hi: "किसी राशि का स्वामी नहीं" })}
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.traditional)}:</dt>
                    <dd className="text-slate-300">{L(r.theme)}</dd>
                  </div>
                </dl>
                <Link href={`/blog/${r.blog}`} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 transition hover:text-gold-100">
                  {L({ en: "Read the guide", hi: "गाइड पढ़ें" })} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section id="rashi-gems" className="mt-16 scroll-mt-28" aria-labelledby="rashi-gems-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Rashi &amp; Ratna</p>
        <h2 id="rashi-gems-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Traditional gem by rashi", hi: "राशि के अनुसार पारंपरिक रत्न" })}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "The table below follows the gem already listed in each rashi guide on this site. It is a starting point for study, not a prescription — the full chart decides whether a stone suits a person.",
            hi: "नीचे दी तालिका इस साइट की हर राशि गाइड में दिए रत्न पर आधारित है। इसे पढ़ाई की शुरुआत मानें, नुस्खा नहीं — रत्न किसी को सूट करेगा या नहीं, यह पूरी कुंडली से देखा जाता है।",
          })}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RASHIS.map((r) => (
            <Link key={r.key} href={`/rashi/${r.key}`} className="glass group flex items-center gap-3 rounded-2xl p-4 transition hover:border-gold-400/40">
              <span aria-hidden="true" className="text-2xl text-gold-300">{r.symbol}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base text-white group-hover:text-gold-200">{L(r.short)}</span>
                <span className="block text-xs text-slate-500">{L(r.lord)} · <span className="text-gold-300/90">{L(r.lucky.gem)}</span></span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold-300 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      <section id="ratna-rules" className="mt-16 scroll-mt-28" aria-labelledby="ratna-rules-title">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-gold-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Practical Checks</p>
            <h2 id="ratna-rules-title" className="mt-1 font-display text-3xl text-white">
              {L({ en: "Five things to check before wearing a gem", hi: "रत्न धारण करने से पहले पाँच बातें" })}
            </h2>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {WEARING_RULES.map((rule, i) => (
            <div key={rule.title.en} className="glass rounded-3xl p-6">
              <span className="font-display text-2xl text-gold-300/70">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-display text-lg text-gold-100">{L(rule.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{L(rule.body)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="ratna-blogs" className="mt-16 scroll-mt-28" aria-labelledby="ratna-blogs-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Deep Dives</p>
        <h2 id="ratna-blogs-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Gemstone articles in Hindi", hi: "रत्नों पर विस्तृत लेख" })}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "Start with the planet-to-gem mapping, then read the traditional wearing method and the Rudraksha guide.",
            hi: "पहले ग्रह और रत्न का संबंध पढ़ें, फिर धारण की पारंपरिक विधि और रुद्राक्ष गाइड देखें।",
          })}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RATNA_BLOGS.map((b) => (
            <Link key={b.slug} href={`/blog/${b.slug}`} className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition hover:border-gold-400/40">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image src={blogImage(b)} alt={L(b.title)} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full border border-gold-400/40 bg-cosmic-950/70 px-3 py-1 text-[11px] text-gold-200 backdrop-blur">{L(CAT_META[b.cat].label)}</span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-base leading-snug text-white group-hover:text-gold-200">{L(b.title)}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">{L(b.excerpt)}</p>
                <p className="mt-3 flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" /> {b.mins} {L(UI.minRead)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="ratna-next-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Keep Reading</p>
        <h2 id="ratna-next-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Continue with the grahas and rashis", hi: "ग्रह और राशि के साथ आगे बढ़ें" })}
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/graha", title: { en: "Navagraha hub", hi: "नवग्रह गाइड" }, body: { en: "Meanings, weekdays and rashi lords for all nine grahas.", hi: "नौ ग्रहों के अर्थ, वार और राशि स्वामी।" } },
            { href: "/rashi", title: { en: "12 Rashis", hi: "12 राशियाँ" }, body: { en: "Detailed nature, career and relationship guides.", hi: "स्वभाव, करियर और रिश्तों की विस्तृत गाइड।" } },
            { href: "/rashifal", title: { en: "Daily Rashifal", hi: "आज का राशिफल" }, body: { en: "Today's short reading for every sign.", hi: "हर राशि के लिए आज का छोटा राशिफल।" } },
            { href: "/palmistry-vs-astrology", title: { en: "Palmistry vs astrology", hi: "हस्तरेखा और ज्योतिष" }, body: { en: "How the palm and the chart are read together.", hi: "हथेली और कुंडली को साथ कैसे पढ़ा जाता है।" } },
            { href: "/blog", title: { en: "All articles", hi: "सभी लेख" }, body: { en: "Browse palmistry, graha, ratna, upay and rashi writing.", hi: "हस्तरेखा, ग्रह, रत्न, उपाय और राशि के लेख।" } },
            { href: "/reading", title: { en: "Free AI reading", hi: "निःशुल्क AI रीडिंग" }, body: { en: "Enter birth details and read your own chart.", hi: "जन्म विवरण भरकर अपनी कुंडली पढ़ें।" } },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="glass group rounded-2xl p-5 transition hover:border-gold-400/40">
              <h3 className="font-display text-lg text-white group-hover:text-gold-200">{L(item.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{L(item.body)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-gold-300">
                {L(UI.openGuide)} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Gem className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
          <div>
            <h2 className="font-display text-lg text-white">{L({ en: "A note on gemstones", hi: "रत्नों के बारे में एक ज़रूरी बात" })}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {L({
                en: "Gemstone astrology is a traditional belief system, not a scientific treatment. This page does not promise wealth, health, marriage or success, and no result is guaranteed. Buy only from a seller who provides a clear certificate and return policy, and keep medical, legal and financial decisions with qualified professionals.",
                hi: "रत्न ज्योतिष एक पारंपरिक मान्यता है, वैज्ञानिक इलाज नहीं। यह पृष्ठ धन, स्वास्थ्य, विवाह या सफलता का वादा नहीं करता और किसी परिणाम की गारंटी नहीं देता। रत्न ऐसे विक्रेता से लें जो स्पष्ट प्रमाणपत्र और वापसी नीति दे, और स्वास्थ्य, कानून व पैसे के फैसले योग्य विशेषज्ञों के साथ करें।",
              })}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {L({ en: "Last reviewed: November 2026", hi: "अंतिम समीक्षा: नवंबर 2026" })}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
