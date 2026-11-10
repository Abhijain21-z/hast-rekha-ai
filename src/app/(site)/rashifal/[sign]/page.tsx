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
  Sunrise,
} from "lucide-react";
import RashifalSignJsonLd from "@/components/rashifal/RashifalSignJsonLd";
import ShareRow from "@/components/layout/ShareRow";
import { RASHIS, type PredictionKey } from "@/lib/content";
import {
  formatRashifalDate,
  formatRashifalWeek,
  istDateKey,
  rashifalFor,
} from "@/lib/rashifal";
import {
  buildRashifalFaqs,
  rashifalPageDescription,
  rashifalPageKeywords,
  rashifalPageTitle,
  rashifalSignBySlug,
} from "@/content/rashifal-seo";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sign: string }>;
}): Promise<Metadata> {
  const { sign } = await params;
  const r = rashifalSignBySlug(sign);
  if (!r) return { title: "Rashifal not found | Hast Rekha AI", robots: { index: false } };

  const title = rashifalPageTitle(r);
  const description = rashifalPageDescription(r);
  const url = `${SITE_URL}/rashifal/${r.key}`;
  const dateKey = istDateKey();

  return {
    title,
    description,
    keywords: rashifalPageKeywords(r),
    alternates: { canonical: `/rashifal/${r.key}` },
    openGraph: {
      type: "article",
      url,
      siteName: "Hast Rekha AI",
      title,
      description,
      publishedTime: `${dateKey}T06:00:00+05:30`,
      modifiedTime: `${dateKey}T06:00:00+05:30`,
      images: [{ url: "/images/hand.png", width: 832, height: 1216, alt: `${r.short.hi} rashifal` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/hand.png"],
    },
  };
}

const AREA_ORDER: PredictionKey[] = ["career", "love", "health", "finance"];

const AREA_META: Record<PredictionKey, { label: string; icon: typeof Briefcase }> = {
  career: { label: "करियर", icon: Briefcase },
  love: { label: "प्रेम", icon: Heart },
  health: { label: "स्वास्थ्य", icon: Activity },
  finance: { label: "धन", icon: Coins },
};

function ScoreBar({ area, value }: { area: PredictionKey; value: number }) {
  const { label, icon: Icon } = AREA_META[area];
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Icon className="h-3.5 w-3.5 text-gold-300" /> {label}
        </span>
        <span className="font-display text-sm text-gold-200">{value}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-gradient-to-r from-mystic-400 to-gold-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function Chips({
  mood,
  luckyNumber,
  luckyColor,
  luckyDay,
}: {
  mood: string;
  luckyNumber: number;
  luckyColor: string;
  luckyDay: string;
}) {
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
        मूड: <span className="text-white">{mood}</span>
      </span>
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
        शुभ अंक: <span className="text-gold-200">{luckyNumber}</span>
      </span>
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
        शुभ रंग: <span className="text-white">{luckyColor}</span>
      </span>
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
        शुभ दिन: <span className="text-white">{luckyDay}</span>
      </span>
    </div>
  );
}

export default async function RashifalSignPage({ params }: { params: Promise<{ sign: string }> }) {
  const { sign } = await params;
  const r = rashifalSignBySlug(sign);
  if (!r) notFound();

  const index = RASHIS.findIndex((x) => x.key === r.key);
  const now = new Date();
  const today = rashifalFor(index, "today", now);
  const tomorrow = rashifalFor(index, "tomorrow", now);
  const week = rashifalFor(index, "week", now);
  const faqs = buildRashifalFaqs(r, today, tomorrow, week);

  const todayText = formatRashifalDate(today.dateKey, "hi", { weekday: true, year: true });
  const tomorrowText = formatRashifalDate(tomorrow.dateKey, "hi", { weekday: true, year: true });
  const weekText =
    week.weekStartKey && week.weekEndKey
      ? formatRashifalWeek(week.weekStartKey, week.weekEndKey, "hi")
      : "";

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <RashifalSignJsonLd rashi={r} dateKey={today.dateKey} faqs={faqs} />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
        <Link href="/" className="hover:text-gold-300">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/rashifal" className="hover:text-gold-300">Rashifal</Link>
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
              Daily Rashifal
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight text-white sm:text-5xl">
              {r.short.hi} राशिफल आज <span className="text-gold-200">({r.short.en})</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {todayText} · {r.dates} · {r.element.hi} · स्वामी {r.lord.hi}
            </p>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
          {r.short.hi} राशि वालों के लिए आज का राशिफल, कल का राशिफल और इस हफ्ते का राशिफल एक ही
          पेज पर। नीचे आज का मूड, करियर, प्रेम, स्वास्थ्य और धन का संकेत, शुभ अंक-रंग-दिन और आज का
          उपाय दिया गया है। यह पेज हर दिन भारतीय समय के अनुसार अपडेट होता है।
        </p>

        <div className="mt-5">
          <ShareRow
            path={`/rashifal/${r.key}`}
            text={`${r.short.hi} राशिफल आज (${r.short.en} Horoscope) — Hast Rekha AI`}
          />
        </div>
      </header>

      <section className="mt-12">
        <h2 className="font-display text-3xl text-white">आज का {r.short.hi} राशिफल</h2>
        <p className="mt-1 text-sm text-slate-400">{todayText}</p>

        <div className="glass-strong mt-5 rounded-[2rem] border border-gold-400/20 p-5 sm:p-7">
          <p className="text-lg leading-relaxed text-slate-100">{today.message.hi}</p>

          <div className="mt-5">
            <Chips
              mood={today.mood.hi}
              luckyNumber={today.luckyNumber}
              luckyColor={today.luckyColor.hi}
              luckyDay={today.luckyDay.hi}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AREA_ORDER.map((area) => (
              <ScoreBar key={area} area={area} value={today.scores[area]} />
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/90">
                <Compass className="h-3.5 w-3.5" /> आज का फोकस
              </p>
              <p className="mt-1.5 text-sm text-slate-200">{today.focus.hi}</p>
            </div>
            <div className="rounded-2xl border border-gold-400/15 bg-gold-400/[0.06] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/90">
                <Sparkles className="h-3.5 w-3.5" /> आज का उपाय
              </p>
              <p className="mt-1.5 text-sm text-slate-200">{today.remedy.hi}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-4 lg:grid-cols-2">
        <article className="glass rounded-3xl p-5 sm:p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300/90">
            <Sunrise className="h-4 w-4" /> कल का राशिफल
          </p>
          <p className="mt-1 text-xs text-slate-400">{tomorrowText}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-200">{tomorrow.message.hi}</p>
          <div className="mt-4">
            <Chips
              mood={tomorrow.mood.hi}
              luckyNumber={tomorrow.luckyNumber}
              luckyColor={tomorrow.luckyColor.hi}
              luckyDay={tomorrow.luckyDay.hi}
            />
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-300">
            <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300" /> फोकस: {tomorrow.focus.hi}
          </p>
        </article>

        <article className="glass rounded-3xl p-5 sm:p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300/90">
            <CalendarDays className="h-4 w-4" /> इस हफ्ते का राशिफल
          </p>
          <p className="mt-1 text-xs text-slate-400">{weekText}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-200">{week.message.hi}</p>
          <div className="mt-4">
            <Chips
              mood={week.mood.hi}
              luckyNumber={week.luckyNumber}
              luckyColor={week.luckyColor.hi}
              luckyDay={week.luckyDay.hi}
            />
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-300">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300" /> उपाय: {week.remedy.hi}
          </p>
        </article>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-3xl text-white">{r.short.hi} राशि का स्वभाव</h2>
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
          {r.short.hi} राशि {r.dates} के बीच आती है। इसका स्वामी ग्रह {r.lord.hi}, तत्व {r.element.hi}{" "}
          और गुण {r.quality.hi} है। राशिफल रोज बदलता है, लेकिन स्वभाव स्थिर रहता है — इसलिए दोनों को
          साथ पढ़ें।
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {AREA_ORDER.map((area) => {
            const { label, icon: Icon } = AREA_META[area];
            return (
              <article key={area} className="glass rounded-2xl p-5">
                <p className="flex items-center gap-2 font-display text-lg text-gold-200">
                  <Icon className="h-4 w-4" /> {label}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.predictions[area].hi}</p>
              </article>
            );
          })}
        </div>

        <Link
          href={`/rashi/${r.key}`}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-4 py-2 text-sm text-gold-200 transition hover:border-gold-400/60 hover:bg-gold-400/15"
        >
          पूरी {r.short.hi} राशि गाइड पढ़ें <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section id="faq" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl text-white">{r.short.hi} राशिफल — सामान्य प्रश्न</h2>
        <div className="mt-5 space-y-3">
          {faqs.map((f) => (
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

      <section className="mt-14">
        <h2 className="font-display text-3xl text-white">बाकी राशियों का राशिफल</h2>
        <p className="mt-2 text-sm text-slate-400">
          अपनी राशि चुनें और आज, कल और इस हफ्ते का राशिफल पढ़ें।
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {RASHIS.filter((x) => x.key !== r.key).map((x) => (
            <Link
              key={x.key}
              href={`/rashifal/${x.key}`}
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
              जन्म तारीख, समय और स्थान से बनी आपकी अपनी कुंडली पढ़ें — राशि, नक्षत्र, लग्न, 12 जीवन-क्षेत्र
              और पाँच साल का रोडमैप। फ्री रीडिंग बिना लॉगिन शुरू होती है।
            </p>
          </div>
          <Link
            href="/reading"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-cosmic-950 transition hover:bg-gold-300"
          >
            फ्री रीडिंग शुरू करें <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
