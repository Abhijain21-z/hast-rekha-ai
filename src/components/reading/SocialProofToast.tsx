"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

interface ProofItem {
  name: string;
  city: string;
  amount: number;
  at: string;
}

const SHOW_MS = 4000;
const GAP_MS = 7000;
const FIRST_DELAY_MS = 5000;
const DISMISS_KEY = "hr-sp-dismissed";

function timeAgo(iso: string, hi: boolean): string {
  const mins = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (mins < 60) return hi ? `${mins} मिनट पहले` : `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return hi ? `${hrs} घंटे पहले` : `${hrs}h ago`;
}

/**
 * Rotating social-proof toast for free (unlocked) reports. Shows REAL recent
 * buyers from /api/social-proof (first name + city only), a few seconds at a
 * time. Never fabricates buyers — order is shuffled per session.
 */
export default function SocialProofToast() {
  const { L, cl } = useLang();
  const [items, setItems] = useState<ProofItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY)) {
        setDismissed(true);
        return;
      }
    } catch {
      // storage blocked — toast still works for this mount
    }
    let alive = true;
    fetch("/api/social-proof", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!alive || !Array.isArray(j?.items)) return;
        const arr = (j.items as ProofItem[]).filter((it) => it?.name && Number(it.amount) >= 100 && Number(it.amount) <= 102);
        for (let i = arr.length - 1; i > 0; i--) {
          const k = Math.floor(Math.random() * (i + 1));
          const tmp = arr[i];
          arr[i] = arr[k];
          arr[k] = tmp;
        }
        setItems(arr);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (dismissed || !items.length) return;
    let alive = true;
    const timers: number[] = [];
    const cycle = (i: number, delay: number) => {
      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setIdx(i % items.length);
          setVisible(true);
          timers.push(
            window.setTimeout(() => {
              if (!alive) return;
              setVisible(false);
              cycle(i + 1, GAP_MS);
            }, SHOW_MS),
          );
        }, delay),
      );
    };
    cycle(0, FIRST_DELAY_MS);
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [items, dismissed]);

  if (dismissed || !items.length) return null;
  const item = items[idx % items.length];
  const hi = cl === "hi";
  const who = `${item.name}${item.city ? ` (${item.city})` : ""}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`${idx}-${item.at}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.35 }}
          className="no-print fixed bottom-4 left-4 z-[70] max-w-[19rem]"
        >
          <div className="relative flex items-start gap-2.5 rounded-2xl border border-gold-400/35 bg-cosmic-950/95 p-3.5 pr-9 shadow-2xl backdrop-blur-md">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
              <BadgeCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm leading-snug text-slate-100">
                {hi
                  ? `${who} ने मात्र ₹${item.amount} में Pro report सफलतापूर्वक प्राप्त की`
                  : `${who} just bought the Pro report for ₹${item.amount}`}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {timeAgo(item.at, hi)} · {L({ en: "Verified payment", hi: "सत्यापित भुगतान" })}
              </p>
            </div>
            <button
              type="button"
              aria-label={L({ en: "Close", hi: "बंद करें" })}
              className="absolute right-2 top-2 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              onClick={() => {
                setVisible(false);
                setDismissed(true);
                try {
                  window.sessionStorage.setItem(DISMISS_KEY, "1");
                } catch {
                  // ignore
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
