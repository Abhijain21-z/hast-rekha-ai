"use client";

import { useEffect, useState } from "react";
import { BookOpen, Download, ExternalLink, Library, Loader2 } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { BOOK_COPY } from "@/lib/premium";
import { BUNDLE_ENABLED, BUNDLE_PRICE, PDF_PRICE } from "@/lib/flags";

/**
 * Books unlocked by a paid Pro / bundle / Ultra Pro report (₹{PDF_PRICE} and up).
 *
 * Every book-entitled reading gets the Dhandayak (Gupt Khazana) PDF and the
 * OmniRush Granth library — 900+ rare tantra-mantra texts, read-only online,
 * offered as a SPECIAL OFFER with Pro.
 */
export default function BookCard({ readingId, onAddBundle }: { readingId: string; onAddBundle?: () => void }) {
  const { L } = useLang();
  const [url, setUrl] = useState<string | null>(null);
  const [library, setLibrary] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "none" | "error">("loading");

  useEffect(() => {
    let alive = true;
    fetch(`/api/readings/${readingId}/book`)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: { url?: string | null; library?: string | null }) => {
        if (!alive) return;
        setUrl(data.url ?? null);
        setLibrary(data.library ?? null);
        setState(data.url ? "ready" : "none");
      })
      .catch(() => {
        if (alive) setState("error");
      });
    return () => {
      alive = false;
    };
  }, [readingId]);

  return (
    <div className="no-print mt-6 rounded-[2rem] border-2 border-mystic-400/45 bg-cosmic-950/75 bg-gradient-to-br from-gold-400/12 via-cosmic-800/60 to-mystic-600/20 p-6 backdrop-blur-md">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">✦ {L({ en: "GRANTH & DHANDAYAK", hi: "ग्रंथ व धनदायक" })}</p>
      <h3 className="mt-2 font-display text-2xl text-white">
        <BookOpen className="mr-2 inline h-6 w-6 text-gold-300" />
        {L(BOOK_COPY.title)}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-200">{L(BOOK_COPY.sub)}</p>

      {state === "ready" && url ? (
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm">
            <Download className="h-4 w-4" /> {L(BOOK_COPY.cta)}
          </a>
          {library ? (
            <a href={library} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-gold-400/10 px-6 py-3 text-sm text-gold-100 transition hover:bg-gold-400/20">
              <Library className="h-4 w-4" /> {L({ en: "Open OmniRush Granth (900+ books)", hi: "ओमनीरश ग्रंथालय खोलें (900+ पुस्तकें)" })}
            </a>
          ) : null}
        </div>
      ) : state === "loading" ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-gold-300" /> {L(BOOK_COPY.opening)}
        </p>
      ) : (
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-slate-200">
          {L(state === "error" ? BOOK_COPY.err : BOOK_COPY.soon)}
        </p>
      )}

      {state === "ready" && library && (
        <p className="mt-4 text-xs leading-relaxed text-emerald-100/90">
          {L({
            en: "🎁 SPECIAL OFFER — FREE with Pro: OmniRush Granth — 900+ rare tantra-mantra texts (read-only online): रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक (हिंदी), विगिआन भैरव तंत्र and more.",
            hi: "🎁 विशेष ऑफ़र — Pro के साथ FREE: ओमनीरश ग्रंथालय — 900+ दुर्लभ तंत्र-मंत्र ग्रंथ (सिर्फ़ पढ़ने के लिए ऑनलाइन): रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक (हिंदी), विगिआन भैरव तंत्र और अन्य।",
          })}
        </p>
      )}

      {/* The ₹201 bundle adds the Dhandayak Achuk Tantrik 47 Upay e-book. Hidden
          until the e-book is ready, so nothing undelivered is advertised. */}
      {BUNDLE_ENABLED && state === "ready" && (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-mystic-400/35 bg-mystic-500/10 p-4 text-sm leading-relaxed text-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-mystic-100">{L({ en: "Dhandayak Achuk Tantrik 47 Upay", hi: "धनदायक आचुंक तांत्रिक 47 उपाय" })}</p>
            <p className="mt-1 text-xs text-slate-300">
              {L({
                en: `A special tantra e-book, coming soon with the Pro + 47 Upay bundle.`,
                hi: `एक विशेष तंत्र e-book — प्रो + 47 उपाय बंडल में जल्द ही शामिल होगी।`,
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddBundle}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-mystic-400/50 bg-mystic-500/15 px-5 py-2.5 text-xs font-semibold text-mystic-100 transition hover:bg-mystic-500/25"
          >
            <ExternalLink className="h-4 w-4" />
            {L({ en: `Add — ₹${BUNDLE_PRICE}`, hi: `जोड़ें — ₹${BUNDLE_PRICE}` })}
          </button>
        </div>
      )}

      <p className="mt-3 text-xs italic text-slate-400">{L(BOOK_COPY.private)}</p>
    </div>
  );
}
