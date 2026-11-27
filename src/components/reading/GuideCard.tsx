"use client";

import { useEffect, useState } from "react";
import { BookOpenCheck, Download, Loader2 } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PRO_GUIDE_ANCHOR } from "@/lib/flags";

/**
 * Pro freebie #1: the "Hast Rekha Complete Guide" PDF (display value
 * ₹{PRO_GUIDE_ANCHOR}). The PDF itself lives outside /public and is streamed
 * by /api/readings/[id]/guide only for an unlocked Pro reading, so the file
 * URL never reaches an unpaid browser.
 */
export default function GuideCard({ readingId }: { readingId: string }) {
  const { L } = useLang();
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let alive = true;
    fetch(`/api/readings/${readingId}/guide`, { method: "HEAD" })
      .then((res) => {
        if (!alive) return;
        setState(res.ok ? "ready" : "error");
      })
      .catch(() => {
        if (alive) setState("error");
      });
    return () => {
      alive = false;
    };
  }, [readingId]);

  return (
    <div className="no-print mt-6 rounded-[2rem] border-2 border-emerald-400/40 bg-cosmic-950/75 bg-gradient-to-br from-emerald-400/10 via-cosmic-800/60 to-gold-400/15 p-6 backdrop-blur-md">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300">✦ {L({ en: "FREE gift", hi: "मुफ़्त उपहार" })}</p>
      <h3 className="mt-2 font-display text-2xl text-white">
        <BookOpenCheck className="mr-2 inline h-6 w-6 text-emerald-300" />
        {L({ en: "Hast Rekha Complete Guide (PDF)", hi: "हस्तरेखा पूर्ण गाइड (PDF)" })}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-200">
        {L({
          en: `Every line, mount and sign explained — the complete palmistry study book, worth ₹${PRO_GUIDE_ANCHOR}, included free with your Pro report.`,
          hi: `हर रेखा, पर्वत और संकेत की पूरी व्याख्या — पूरी हस्तरेखा स्टडी बुक, जिसका मूल्य ₹${PRO_GUIDE_ANCHOR} है, आपकी Pro रिपोर्ट के साथ मुफ़्त।`,
        })}
      </p>

      {state === "ready" ? (
        <a
          href={`/api/readings/${readingId}/guide`}
          download="hast-rekha-complete-guide.pdf"
          className="btn-gold mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
        >
          <Download className="h-4 w-4" /> {L({ en: "Download the book (PDF)", hi: "पुस्तक डाउनलोड करें (PDF)" })}
        </a>
      ) : state === "loading" ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-300" /> {L({ en: "Opening…", hi: "खुल रहा है…" })}
        </p>
      ) : (
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-slate-200">
          {L({
            en: "The download is being prepared right now — please refresh this page in a moment. Your book is already included with your Pro report.",
            hi: "डाउनलोड अभी तैयार हो रहा है — कृपया थोड़ी देर में यह पेज रिफ्रेश करें। आपकी पुस्तक Pro रिपोर्ट के साथ शामिल है।",
          })}
        </p>
      )}

      <p className="mt-3 text-xs italic text-slate-400">
        {L({
          en: `Worth ₹${PRO_GUIDE_ANCHOR} — yours free with Pro.`,
          hi: `₹${PRO_GUIDE_ANCHOR} मूल्य — Pro के साथ आपके लिए मुफ़्त।`,
        })}
      </p>
    </div>
  );
}
