"use client";

import { motion } from "framer-motion";
import { History } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { Bi } from "@/lib/i18n";
import { ProReadMore, ProText } from "./ProTeaser";

export default function PastSection({ items, readingId, unlocked, onUnlocked }: { items: Bi[]; readingId: string; unlocked: boolean; onUnlocked: () => void }) {
  const { t, L } = useLang();

  return (
    <section id="sec-past" className="scroll-mt-28">
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90"><History className="h-4 w-4" /> ✦ {t.report.section} 1</p>
            <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">{t.report.past}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">{t.report.pastSub}</p>
          </div>

          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {items.map((p, i) => {
              const isLast = i === items.length - 1;
              return (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: (i % 2) * 0.08 + Math.floor(i / 2) * 0.06, duration: 0.5 }}
                  className="relative flex gap-3 rounded-2xl border border-gold-400/20 bg-white/[0.03] p-4"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400/15 font-display text-xs text-gold-300">{i + 1}</span>
                  <div className="flex-1">
                    {isLast ? (
                      <ProReadMore readingId={readingId} unlocked={unlocked} onUnlocked={onUnlocked} text={L(p)} className="mt-0" />
                    ) : (
                      <p className="text-sm leading-relaxed text-slate-100">
                        <ProText text={L(p)} unlocked={unlocked} />
                      </p>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </ul>
          <p className="mt-5 text-center text-xs italic text-gold-200/80">{t.report.pastNote}</p>
        </div>
      </div>
    </section>
  );
}
