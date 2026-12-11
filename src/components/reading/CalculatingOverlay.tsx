"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";

const THRESHOLDS = [0, 20, 44, 66, 86];

export default function CalculatingOverlay({ progress, palmScan = false, palmPreview = null }: { progress: number | null; palmScan?: boolean; palmPreview?: string | null }) {
  const { t, L } = useLang();
  const open = progress !== null;
  const p = progress ?? 0;
  const stepIndex = THRESHOLDS.filter((th) => p >= th).length - 1;
  // The progress bar crawls 1→99% over ~7.2s, so the first ~3 seconds land
  // below ~42%. That is the palm-photo scan beat; no extra timer is needed.
  const scanning = open && palmScan && p < 42;

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[95] flex items-center justify-center bg-cosmic-950/90 p-4 backdrop-blur-md">
          <motion.div initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} className="glass-strong relative w-full max-w-md overflow-hidden rounded-[2rem] p-8 text-center">
            <div className="mandala-bg pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative">
              {/* Palm-photo scan for the first three seconds, then the chart
                  calculation rings. */}
              {scanning ? (
                <div className="relative mx-auto h-44 w-36 overflow-hidden rounded-[1.5rem] border border-gold-400/40 bg-cosmic-900/70">
                  {palmPreview ? (
                    <>
                      {/* The reader's own uploaded palm, not a stock image. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={palmPreview} alt="" className="h-full w-full object-cover" />
                      <motion.div
                        aria-hidden
                        className="absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-gold-300/45 to-transparent"
                        initial={{ top: "-20%" }}
                        animate={{ top: "105%" }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                      />
                      {/* Lens: a circular magnifier that travels over the palm. */}
                      <motion.div
                        aria-hidden
                        data-scan-lens
                        className="absolute z-10 h-16 w-16 rounded-full border-2 border-gold-300 bg-gold-200/[0.08] shadow-[0_0_26px_rgba(245,194,66,0.7)] backdrop-brightness-125 backdrop-saturate-150"
                        initial={{ left: "6%", top: "8%" }}
                        animate={{ left: ["6%", "62%", "20%", "6%"], top: ["8%", "24%", "58%", "8%"] }}
                        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <span className="absolute left-1/2 top-1/2 h-px w-9 -translate-x-1/2 bg-gold-200/70" />
                        <span className="absolute left-1/2 top-1/2 h-9 w-px -translate-y-1/2 bg-gold-200/70" />
                        <span className="absolute inset-2 rounded-full border border-gold-200/30" />
                      </motion.div>
                      {/* Corner brackets: screening HUD. */}
                      <span className="pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-gold-300/70" />
                      <span className="pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-gold-300/70" />
                      <span className="pointer-events-none absolute bottom-6 left-1.5 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-gold-300/70" />
                      <span className="pointer-events-none absolute bottom-6 right-1.5 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-gold-300/70" />
                    </>
                  ) : (
                    <Image src="/images/hand.png" alt="" fill sizes="144px" className="blend-screen object-contain p-2 opacity-90" />
                  )}
                  <div className="pointer-events-none absolute inset-0 border-[3px] border-gold-300/20" />
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cosmic-950/80 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-200">
                    {palmPreview
                      ? L({ en: "AI lens · scanning palm", hi: "AI लेंस · हथेली स्कैन" })
                      : L({ en: "Scanning palm", hi: "हथेली स्कैन" })}
                  </span>
                </div>
              ) : (
                <div className="relative mx-auto h-40 w-40">
                  <div className="absolute inset-0 rounded-full border border-dashed border-gold-400/40" style={{ animation: "halo-spin 14s linear infinite" }} />
                  <div className="absolute inset-3 rounded-full border border-mystic-500/40" style={{ animation: "halo-spin 9s linear infinite reverse" }} />
                  <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                    <circle cx="60" cy="60" r="54" fill="none" stroke="url(#pg)" strokeWidth="5" strokeLinecap="round" strokeDasharray={2 * Math.PI * 54} strokeDashoffset={2 * Math.PI * 54 * (1 - p / 100)} style={{ transition: "stroke-dashoffset 0.15s linear" }} />
                    <defs>
                      <linearGradient id="pg" x1="0" x2="1">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#f5c242" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-[22%]" style={{ animation: "hand-float 4s ease-in-out infinite" }}>
                    <Image src="/images/hand.png" alt="" fill sizes="100px" className="blend-screen object-contain" />
                  </div>
                </div>
              )}

              <p className="mt-5 font-display text-5xl font-bold gold-text tabular-nums">{p}%</p>
              <h2 className="mt-2 font-display text-xl text-white">
                {p >= 100
                  ? t.progress.done
                  : scanning
                    ? L({ en: "Reading your palm lines…", hi: "आपकी हथेली की रेखाएँ पढ़ी जा रही हैं…" })
                    : t.progress.title}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {scanning
                  ? L({ en: "Life line, head line, mounts and signs — read with classical palmistry rules.", hi: "जीवन रेखा, मस्तिष्क रेखा, पर्वत और चिह्न — शास्त्रीय हस्तरेखा नियमों से।" })
                  : t.progress.sub}
              </p>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-mystic-500 via-gold-400 to-gold-300" style={{ width: `${p}%`, transition: "width 0.15s linear" }} />
              </div>

              <ul className="mt-5 space-y-2 text-left">
                {t.progress.steps.map((s, i) => {
                  const done = i < stepIndex || p >= 100;
                  const current = i === stepIndex && p < 100;
                  return (
                    <li key={s} className={cn("flex items-center gap-2.5 text-sm transition-colors", done ? "text-emerald-300" : current ? "text-gold-200" : "text-slate-500")}>
                      <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs", done ? "border-emerald-400/60 bg-emerald-400/15" : current ? "border-gold-400/60 bg-gold-400/15" : "border-white/15")}>
                        {done ? <Check className="h-3 w-3" /> : current ? <Loader2 className="h-3 w-3 animate-spin" /> : i + 1}
                      </span>
                      {s}
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
