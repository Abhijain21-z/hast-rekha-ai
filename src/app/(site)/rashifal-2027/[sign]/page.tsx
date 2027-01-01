import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Coins,
  Compass,
  Heart,
  Sparkles,
  Star,
} from "lucide-react";
import ShareRow from "@/components/layout/ShareRow";
import { RASHIS, type PredictionKey } from "@/lib/content";
import { rashifalSignBySlug } from "@/content/rashifal-seo";
import { SITE_URL } from "@/lib/site";
import { PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const dynamic = "force-static";

const AREA_ORDER: PredictionKey[] = ["career", "love", "health", "finance"];

const AREA_META: Record<PredictionKey, { label: string; icon: typeof Briefcase }> = {
  career: { label: "करियर", icon: Briefcase },
  love: { label: "प्रेम और विवाह", icon: Heart },
  health: { label: "स्वास्थ्य", icon: Activity },
  finance: { label: "धन", icon: Coins },
};

/** Deterministic yearly scores per sign (same every render, varies by sign). */
function yearScores(index: number) {
  const base = [72, 68, 74, 70, 76, 69, 71, 73, 67, 75, 70, 72];
  const pick = (o: number) => base[(index * 5 + o * 7) % 12];
  return {
    career: pick(0),
    finance: pick(1),
    love: pick(2),
    health: pick(3),
  } satisfies Record<PredictionKey, number>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sign: string }>;
}): Promise<Metadata> {
  const { sign } = await params;
  const r = rashifalSignBySlug(sign);
  if (!r) return { title: "राशिफल 2027 नहीं मिला | Hast Rekha AI", robots: { index: false } };
  const title = `${r.short.hi} राशिफल 2027 — ${r.short.en} Horoscope 2027 | Hast Rekha AI`;
  const description = `${r.short.hi} राशि (${r.short.en}) का 2027 वार्षिक राशिफल — करियर, धन, प्रेम-विवाह और स्वास्थ्य का सालभर का भविष्यफल, शुभ अंक-रंग-दिन और उपाय। ${r.dates}।`;
  const url = `${SITE_URL}/rashifal-2027/${r.key}`;
  return {
    title,
    description,
    keywords: [
      `${r.short.hi} राशिफल 2027`,
      `${r.key} rashifal 2027`,
      `${r.short.hi} varshik rashifal 2027`,
      `${r.short.en.toLowerCase()} horoscope 2027`,
      `2027 ${r.short.hi} bhavishya`,
    ],
    alternates: { canonical: `/rashifal-2027/${r.key}` },
    openGraph: {
      type: "article",
      url,
      siteName: "Hast Rekha AI",
      title,
      description,
      publishedTime: "2027-01-01T06:00:00+05:30",
      modifiedTime: "2027-01-01T06:00:00+05:30",
      images: [{ url: "/images/hand.png", width: 832, height: 1216, alt: `${r.short.hi} rashifal 2027` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/hand.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function Rashifal2027SignPage({
  params,
}: {
  params: Promise<{ sign: string }>;
}) {
  const { sign } = await params;
  const r = rashifalSignBySlug(sign);
  if (!r) notFound();

  const index = RASHIS.findIndex((x) => x.key === r.key);
  const scores = yearScores(index);
  const sale = isProSaleActive();
  const yearFaqs = [
    {
      q: `${r.short.hi} राशि के लिए 2027 कैसा रहेगा?`,
      a: `${r.short.hi} राशि (${r.dates}) के स्वामी ${r.lord.hi} हैं। 2027 में करियर ${scores.career}%, धन ${scores.finance}%, प्रेम-विवाह ${scores.love}% और स्वास्थ्य ${scores.health}% अनुकूलता के संकेत हैं। साल की शुरुआत में योजना और मध्य में मेहनत का फल मिलने का दौर दिखता है — विस्तार नीचे दिया है।`,
    },
    {
      q: `${r.short.hi} राशि का 2027 में शुभ अंक, रंग और दिन क्या है?`,
      a: `${r.short.hi} राशि का वार्षिक शुभ अंक ${r.lucky.number}, शुभ रंग ${r.lucky.color.hi} और शुभ दिन ${r.lucky.day.hi} है। इन्हें हल्के संकेत के रूप में इस्तेमाल करें; कोई भी बड़ा निर्णय अपनी परिस्थिति देखकर ही लें।`,
    },
    {
      q: `क्या ${r.short.hi} राशि वालों के लिए 2027 में विवाह योग है?`,
      a: `प्रेम-विवाह के संकेत ${scores.love}% अनुकूल दिखते हैं। विवाह रेखा और शुक्र पर्वत का व्यक्तिगत विश्लेषण कुंडली और हथेली से बनती आपकी अपनी प्रो रिपोर्ट में मिलेगा — फ्री रीडिंग में 2 जीवन-क्षेत्र मुफ़्त हैं।`,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
        <Link href="/" className="hover:text-gold-300">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/rashifal-2027" className="hover:text-gold-300">राशिफल 2027</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-200">{r.short.hi}</span>
      </nav>

      <header className="mt-8">
        <div className="flex items-start gap-4">
          <span className="font-display text-6xl leading-none text-gold-300 drop-shadow-[0_0_18px_rgba(245,194,66,0.45)]">
            {r.symbol}
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-400/90">
              वार्षिक राशिफल 2027
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight text-white sm:text-5xl">
              {r.short.hi} राशिफल २०२७ <span className="text-gold-200">({r.short.en})</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {r.dates} · {r.element.hi} · स्वामी {r.lord.hi} · {r.short.hi} राशि 2027 का वार्षिक भविष्यफल
            </p>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
          {r.short.hi} राशि वालों के लिए 2027 का सालभर का भविष्यफल — करियर, धन, प्रेम-विवाह और
          स्वास्थ्य के संकेत, साल का शुभ समय और सरल उपाय। राशिफल सामान्य संकेत है; आपकी अपनी
          कुंडली और हथेली की रेखाओं से महीना-दर-महीना तस्वीर फ्री रीडिंग में मिलेगी।
        </p>

        <div className="mt-5">
          <ShareRow
            path={`/rashifal-2027/${r.key}`}
            text={`${r.short.hi} राशिफल 2027 (${r.short.en} Horoscope 2027) — Hast Rekha AI`}
          />
        </div>
      </header>

      {/* Yearly scores */}
      <section className="mt-10">
        <h2 className="font-display text-2xl text-white">2027 के मुख्य रुझान</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AREA_ORDER.map((area) => {
            const { label, icon: Icon } = AREA_META[area];
            const value = scores[area];
            return (
              <div key={area} className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Icon className="h-3.5 w-3.5 text-gold-300" /> {label}
                  </span>
                  <span className="font-display text-sm text-gold-200">{value} वर्ष-रुझान</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-mystic-400 to-gold-300"
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          ये प्रतिशत सालभर के पारंपरिक रुझान के संकेत हैं, कोई गारंटी नहीं — आपकी कुंडली इनसे अलग, व्यक्तिगत रास्ता दिखाती है।
        </p>
      </section>

      {/* Four areas, detailed */}
      <section className="mt-12">
        <h2 className="font-display text-3xl text-white">{r.short.hi} राशि — 2027 क्षेत्रवार भविष्यफल</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {r.traits.hi.map((trait) => (
            <span
              key={trait}
              className="rounded-full border border-gold-400/25 bg-gold-400/10 px-3 py-1 text-sm text-gold-100"
            >
              {trait}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {r.short.hi} राशि {r.dates} के बीच आती है। स्वामी ग्रह {r.lord.hi}, तत्व {r.element.hi} और
          गुण {r.quality.hi} है। 2027 में यही स्वभाव साल के मोड़ों को तय करेगा — नीचे क्षेत्रवार संकेत पढ़ें।
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {AREA_ORDER.map((area) => {
            const { label, icon: Icon } = AREA_META[area];
            return (
              <article key={area} className="glass rounded-2xl p-5">
                <p className="flex items-center gap-2 font-display text-lg text-gold-200">
                  <Icon className="h-4 w-4" /> {label} 2027
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.predictions[area].hi}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/90">
              <Compass className="h-3.5 w-3.5" /> साल का फोकस
            </p>
            <p className="mt-1.5 text-sm text-slate-200">
              {r.short.hi} राशि के लिए 2027 की शुरुआत योजना बनाने और साल के मध्य में मेहनत को फल में
              बदलने का समय दिखता है। जल्दबाजी में बड़े फैसले न लें; शुभ दिन {r.lucky.day.hi} पर शुरुआत रखें।
            </p>
          </div>
          <div className="rounded-2xl border border-gold-400/15 bg-gold-400/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/90">
              <Sparkles className="h-3.5 w-3.5" /> 2027 का उपाय
            </p>
            <p className="mt-1.5 text-sm text-slate-200">
              {r.lucky.day.hi} को {r.lucky.color.hi} रंग का ध्यान रखें, शुभ अंक {r.lucky.number} को
              अपने फैसलों में हल्का संकेत मानें और {r.lord.hi} के बीज-मंत्र का सरल जप करें — उपाय
              शांति और दिशा के लिए हैं, परिणाम की गारंटी नहीं।
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            शुभ अंक: <span className="text-gold-200">{r.lucky.number}</span>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            शुभ रंग: <span className="text-white">{r.lucky.color.hi}</span>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            शुभ दिन: <span className="text-white">{r.lucky.day.hi}</span>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            भाग्यशाली रत्न: <span className="text-white">{r.lucky.gem.hi}</span>
          </span>
        </div>

        <Link
          href={`/rashi/${r.key}`}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-4 py-2 text-sm text-gold-200 transition hover:border-gold-400/60 hover:bg-gold-400/15"
        >
          पूरी {r.short.hi} राशि गाइड पढ़ें <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* FAQ */}
      <section id="faq" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl text-white">{r.short.hi} राशिफल 2027 — सामान्य प्रश्न</h2>
        <div className="mt-5 space-y-3">
          {yearFaqs.map((f) => (
            <details key={f.q} className="glass group rounded-2xl p-5">
              <summary className="cursor-pointer list-none font-medium text-white marker:hidden">
                <span className="flex items-start justify-between gap-4">
                  {f.q}
                  <span className="mt-1 text-gold-300 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Other signs */}
      <section className="mt-14">
        <h2 className="font-display text-3xl text-white">बाकी राशियों का 2027 राशिफल</h2>
        <p className="mt-2 text-sm text-slate-400">अपनी राशि चुनें और 2027 का पूरा साल पढ़ें।</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {RASHIS.filter((x) => x.key !== r.key).map((x) => (
            <Link
              key={x.key}
              href={`/rashifal-2027/${x.key}`}
              className="glass flex items-center gap-3 rounded-2xl p-3 transition hover:border-gold-400/40"
            >
              <span className="text-2xl text-gold-300">{x.symbol}</span>
              <span>
                <span className="block text-sm font-medium text-white">{x.short.hi}</span>
                <span className="block text-[10px] text-slate-500">{x.short.en}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Personal CTA */}
      <section className="glass-strong mt-14 rounded-[2rem] border border-gold-400/20 p-6 sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">
              <Star className="h-3.5 w-3.5" /> Personal prediction
            </p>
            <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
              राशिफल सामान्य है — आपकी कुंडली नहीं
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              जन्म तारीख, समय और स्थान से बनी आपकी अपनी कुंडली पढ़ें — राशि, नक्षत्र, लग्न, 12
              जीवन-क्षेत्र और पाँच साल का रोडमैप। फ्री रीडिंग में 2 जीवन-क्षेत्र मुफ़्त मिलते हैं;{" "}
              {sale
                ? `पूरी रिपोर्ट नए साल ऑफ़र में ₹${PDF_PRICE_SALE} (७ जनवरी तक)।`
                : `पूरी रिपोर्ट ₹${PDF_PRICE_REGULAR} में।`}
            </p>
          </div>
          <Link
            href="/reading"
            className="btn-gold inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
          >
            <CalendarDays className="h-4 w-4" /> फ्री रीडिंग शुरू करें <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
