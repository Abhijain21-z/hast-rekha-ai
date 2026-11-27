"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Compass, Layers, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { BLOGS, CAT_META, blogImage } from "@/lib/blogs";
import { RASHIS } from "@/lib/content";
import { GRAHAS } from "@/lib/navagraha";

const GRAHA_BLOGS = BLOGS.filter((b) => b.cat === "graha").sort((a, b) => b.date.localeCompare(a.date));
const RASHI_BY_KEY = new Map(RASHIS.map((r) => [r.key, r]));

const UI = {
  home: { en: "Home", hi: "होम" },
  hub: { en: "Navagraha", hi: "नवग्रह" },
  gem: { en: "Traditional gem", hi: "पारंपरिक रत्न" },
  rashi: { en: "Rashi", hi: "राशि" },
  focus: { en: "Life area", hi: "जीवन-क्षेत्र" },
  read: { en: "Read related article", hi: "संबंधित लेख पढ़ें" },
  minRead: { en: "min read", hi: "मिनट पढ़ें" },
  lord: { en: "Ruling graha", hi: "स्वामी ग्रह" },
  guide: { en: "Guide", hi: "गाइड" },
  noRashi: { en: "No rashi lordship", hi: "किसी राशि का स्वामी नहीं" },
};

export default function GrahaHub() {
  const { lang, L } = useLang();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-gold-200">{L(UI.home)}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-300">{L(UI.hub)}</span>
      </nav>

      <header className="mt-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ Navagraha Guide</p>
        <h1 className="mx-auto mt-3 max-w-3xl font-display text-3xl leading-tight text-white sm:text-5xl">
          {L({
            en: "Navagraha: the nine grahas and their traditional role",
            hi: "नवग्रह: नौ ग्रह, उनका स्वभाव और जीवन पर पारंपरिक प्रभाव",
          })}
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {L({
            en: "Vedic astrology reads the sky through nine grahas — Surya to Ketu. Each one is studied for a different life area: confidence, mind, courage, intellect, wisdom, love, discipline, ambition and detachment. This page brings the traditional meanings, rashi lordships and related reading together in one place.",
            hi: "वैदिक ज्योतिष आकाश को नौ ग्रहों के ज़रिए देखता है — सूर्य से केतु तक। हर ग्रह को जीवन के एक अलग क्षेत्र से जोड़कर समझा जाता है: आत्मविश्वास, मन, साहस, बुद्धि, ज्ञान, प्रेम, अनुशासन, महत्वाकांक्षा और वैराग्य। इस पृष्ठ पर इन नौ ग्रहों का पारंपरिक अर्थ, राशि स्वामित्व और संबंधित लेख एक जगह मिलेंगे।",
          })}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          {[
            { href: "#graha-list", label: { en: "9 grahas", hi: "नौ ग्रह" } },
            { href: "#rashi-lords", label: { en: "12 rashi lords", hi: "12 राशि स्वामी" } },
            { href: "#graha-blogs", label: { en: `${GRAHA_BLOGS.length} articles`, hi: `${GRAHA_BLOGS.length} लेख` } },
          ].map((item) => (
            <a key={item.href} href={item.href} className="rounded-full border border-gold-400/30 bg-gold-400/5 px-3.5 py-1.5 text-gold-200 transition hover:border-gold-400/60 hover:bg-gold-400/10">
              {L(item.label)}
            </a>
          ))}
        </div>
      </header>

      <section id="graha-list" className="mt-14 scroll-mt-28" aria-labelledby="graha-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">The Nine Grahas</p>
            <h2 id="graha-list-title" className="mt-1 font-display text-3xl text-white">
              {L({ en: "One graha at a time", hi: "नौ ग्रह, एक-एक करके" })}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-slate-400">
            {L({
              en: "Below, each graha is described through its traditional significations, weekday, gem and the rashis it rules.",
              hi: "नीचे हर ग्रह का पारंपरिक कारकत्व, उसका वार, रत्न और जिन राशियों का वह स्वामी माना जाता है — सब सरल भाषा में।",
            })}
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GRAHAS.map((g) => {
            const ruled = g.rashiKeys.map((key) => RASHI_BY_KEY.get(key)).filter((r) => Boolean(r));
            return (
              <article key={g.key} className="glass flex h-full flex-col rounded-3xl p-5 transition hover:border-gold-400/40">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-2xl text-gold-200">
                    {g.symbol}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-white">{L(g.name)}</h3>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{g.english} · {L(g.day)}</p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{L(g.detail)}</p>
                <dl className="mt-4 space-y-1.5 border-t border-white/8 pt-3 text-xs">
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.gem)}:</dt>
                    <dd className="text-gold-200">{L(g.gem)}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.rashi)}:</dt>
                    <dd className="text-slate-300">
                      {ruled.length > 0 ? ruled.map((r) => r && L(r.short)).join(", ") : L(UI.noRashi)}
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{L(UI.focus)}:</dt>
                    <dd className="text-slate-300">{L(g.theme)}</dd>
                  </div>
                </dl>
                <Link href={`/blog/${g.blog}`} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 transition hover:text-gold-100">
                  {L(UI.read)} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section id="rashi-lords" className="mt-16 scroll-mt-28" aria-labelledby="rashi-lords-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Rashi &amp; Graha</p>
        <h2 id="rashi-lords-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Which graha rules which rashi", hi: "कौन सा ग्रह किस राशि का स्वामी है" })}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "In classical Jyotish every rashi has a ruling graha. This table keeps the twelve signs, their lords and the gem traditionally suggested for each sign in one view. Tap a rashi to read its detailed guide.",
            hi: "शास्त्रीय ज्योतिष में हर राशि का एक स्वामी ग्रह होता है। इस तालिका में बारह राशियाँ, उनके स्वामी और परंपरागत रूप से जोड़े जाने वाले रत्न एक साथ हैं। किसी राशि पर टैप करके उसकी विस्तृत गाइड पढ़ सकते हैं।",
          })}
        </p>
        <div className="mt-5 overflow-x-auto rounded-3xl border border-white/10">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-white/5 text-[11px] uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">{L(UI.rashi)}</th>
                <th className="px-4 py-3 font-semibold">{L(UI.lord)}</th>
                <th className="px-4 py-3 font-semibold">{L(UI.gem)}</th>
                <th className="px-4 py-3 text-right font-semibold">{L(UI.guide)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {RASHIS.map((r) => (
                <tr key={r.key} className="transition hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <span className="mr-2 text-lg text-gold-300">{r.symbol}</span>
                    <span className="text-white">{L(r.short)}</span>
                    <span className="ml-1.5 text-[11px] text-slate-500">{r.dates}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{L(r.lord)}</td>
                  <td className="px-4 py-3 text-gold-200">{L(r.lucky.gem)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/rashi/${r.key}`} className="inline-flex items-center gap-1 text-xs text-gold-300 hover:text-gold-100">
                      {L(UI.guide)} <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="graha-lenses-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">How To Read</p>
        <h2 id="graha-lenses-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Three simple lenses for any graha", hi: "किसी भी ग्रह को समझने के तीन सरल पैमाने" })}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: { en: "Rashi lordship", hi: "राशि स्वामित्व" },
              body: {
                en: "A graha expresses itself through the rashi it rules. Sun in Leo, Moon in Cancer and Mars in Aries or Scorpio are read as comfortable placements in classical texts.",
                hi: "ग्रह अपनी स्वामी राशि के ज़रिए स्वयं को व्यक्त करता है। शास्त्रीय ग्रंथों में सूर्य को सिंह, चंद्र को कर्क और मंगल को मेष या वृश्चिक में सहज स्थिति माना जाता है।",
              },
            },
            {
              icon: Layers,
              title: { en: "House placement", hi: "भाव की स्थिति" },
              body: {
                en: "The same graha behaves differently in each of the twelve houses. Its house shows the life area where its themes are most visible — work, home, money, learning or relationships.",
                hi: "एक ही ग्रह बारह भावों में अलग-अलग तरह से काम करता है। उसका भाव बताता है कि उसके विषय जीवन के किस क्षेत्र में सबसे ज़्यादा दिखते हैं — काम, घर, धन, पढ़ाई या रिश्ते।",
              },
            },
            {
              icon: Compass,
              title: { en: "Transit and dasha", hi: "गोचर और दशा" },
              body: {
                en: "Transits and dashas are timing tools. They describe phases that ask for patience, effort or change; they are not fixed verdicts about a person's future.",
                hi: "गोचर और दशा समय देखने के साधन हैं। ये ऐसे दौर बताते हैं जिनमें धैर्य, मेहनत या बदलाव की ज़रूरत होती है; ये किसी के भविष्य का पक्का फैसला नहीं होते।",
              },
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title.en} className="glass rounded-3xl p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-gold-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl text-gold-100">{L(card.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{L(card.body)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="graha-blogs" className="mt-16 scroll-mt-28" aria-labelledby="graha-blogs-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Deep Dives</p>
        <h2 id="graha-blogs-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Navagraha articles in Hindi", hi: "नवग्रह पर विस्तृत लेख" })}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "From Sade Sati to Kaal Sarp Dosha, these articles separate classical description from popular fear and keep the practical remedies simple.",
            hi: "साढ़े साती से काल सर्प दोष तक — ये लेख शास्त्रीय विवरण को लोकप्रिय डर से अलग रखते हैं और उपायों को सरल और व्यावहारिक रखते हैं।",
          })}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {GRAHA_BLOGS.map((b) => (
            <Link key={b.slug} href={`/blog/${b.slug}`} className="glass group flex flex-col gap-3 rounded-2xl p-3 transition hover:border-gold-400/40 hover:shadow-lg hover:shadow-gold-400/5 sm:flex-row">
              <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-32">
                <Image src={blogImage(b)} alt={L(b.title)} fill sizes="(max-width:640px) 100vw, 128px" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.18em] text-gold-400/80">{L(CAT_META[b.cat].label)}</p>
                <h3 className="mt-1 font-display text-base leading-snug text-white group-hover:text-gold-200">{L(b.title)}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{L(b.excerpt)}</p>
                <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" /> {b.mins} {L(UI.minRead)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="graha-next-title">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">Keep Reading</p>
        <h2 id="graha-next-title" className="mt-1 font-display text-3xl text-white">
          {L({ en: "Connect the grahas with the rest of the site", hi: "ग्रहों को बाकी ज्ञान से जोड़ें" })}
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/ratna", title: { en: "Gemstones (Ratna)", hi: "रत्न गाइड" }, body: { en: "Nine gems, their grahas and the traditional wearing rules.", hi: "नौ रत्न, उनके ग्रह और धारण की पारंपरिक बातें।" } },
            { href: "/rashi", title: { en: "12 Rashis", hi: "12 राशियाँ" }, body: { en: "Nature, career, love and compatibility for every sign.", hi: "हर राशि का स्वभाव, करियर, प्रेम और मिलान।" } },
            { href: "/rashifal", title: { en: "Daily Rashifal", hi: "आज का राशिफल" }, body: { en: "A short daily reading for all twelve signs.", hi: "बारहों राशियों के लिए छोटा दैनिक राशिफल।" } },
            { href: "/hast-rekha-palmistry", title: { en: "Palmistry guide", hi: "हस्तरेखा शास्त्र" }, body: { en: "Lines, mounts and signs read together with the chart.", hi: "रेखाएँ, पर्वत और चिह्न, कुंडली के साथ।" } },
            { href: "/fate-line", title: { en: "Fate line", hi: "भाग्य रेखा" }, body: { en: "The traditional career and direction line on the palm.", hi: "हथेली पर करियर और दिशा की पारंपरिक रेखा।" } },
            { href: "/money-line", title: { en: "Money line", hi: "धन रेखा" }, body: { en: "How palmists read financial signs — without promises.", hi: "हस्तरेखा में धन के संकेत कैसे पढ़े जाते हैं — बिना वादों के।" } },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="glass group rounded-2xl p-5 transition hover:border-gold-400/40">
              <h3 className="font-display text-lg text-white group-hover:text-gold-200">{L(item.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{L(item.body)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-gold-300">
                {L({ en: "Open", hi: "खोलें" })} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 className="font-display text-lg text-white">{L({ en: "A note on how to use this page", hi: "इस पृष्ठ का सही उपयोग" })}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {L({
            en: "This page introduces traditional Jyotish beliefs for study and cultural context. It is not a scientific claim, a medical opinion or a guaranteed prediction. For a personal reading, combine the chart with your own judgement; for health, money or legal matters, consult the appropriate professional.",
            hi: "यह पृष्ठ पारंपरिक ज्योतिषीय मान्यताओं का परिचय और सांस्कृतिक संदर्भ देता है। यह वैज्ञानिक तथ्य, चिकित्सकीय सलाह या परिणाम की गारंटी नहीं है। व्यक्तिगत निर्णय के लिए कुंडली के साथ अपनी समझ भी जोड़ें; स्वास्थ्य, पैसे या कानूनी मामलों में संबंधित विशेषज्ञ से सलाह लें।",
          })}
        </p>
        <p className="mt-3 text-xs text-slate-500">
          {L({ en: "Last reviewed: November 2026", hi: "अंतिम समीक्षा: नवंबर 2026" })}
        </p>
      </section>
    </div>
  );
}
