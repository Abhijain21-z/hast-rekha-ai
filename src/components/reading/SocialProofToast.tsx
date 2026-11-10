"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, MapPin } from "lucide-react";

/**
 * A small "payment received" social-proof toast shown over the free reading.
 *
 * It cycles through sample Pro buyers: each toast is visible for 4s (enough
 * to read), then a 4s hidden gap precedes the next one. The "delivered
 * successfully" confirmation is a solid green button-style badge with bold
 * text so it is easy to read. It is fixed near the top of the viewport so it
 * stays in view while the visitor scrolls.
 */

interface Sample {
  name: string;
  city: string;
}

const SAMPLES: Sample[] = [
  { name: "Manish Kumar", city: "Indore" },
  { name: "Priya Sharma", city: "Jaipur" },
  { name: "Rahul Verma", city: "Lucknow" },
  { name: "Sunita Devi", city: "Patna" },
  { name: "Amit Patel", city: "Ahmedabad" },
];

const SHOW_MS = 4000;
const GAP_MS = 4000;
const START_DELAY_MS = 3000;

export default function SocialProofToast() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let i = 0;
    const loop = () => {
      setIndex(i);
      setVisible(true);
      timer.current = setTimeout(() => {
        setVisible(false);
        timer.current = setTimeout(() => {
          i = (i + 1) % SAMPLES.length;
          loop();
        }, GAP_MS);
      }, SHOW_MS);
    };
    timer.current = setTimeout(loop, START_DELAY_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const sample = SAMPLES[index];

  return (
    <AnimatePresence>
      {visible && sample && (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: -18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.97 }}
          transition={{ duration: 0.35 }}
          className="fixed right-3 top-[104px] z-40 w-[calc(100%-24px)] max-w-[320px]"
        >
          <Link
            href="/pro-users"
            className="flex items-start gap-3 rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-cosmic-800 to-cosmic-950 p-3.5 shadow-2xl shadow-black/50"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                {sample.name}
                <span className="inline-flex items-center gap-0.5 text-[11px] font-normal text-slate-300">
                  <MapPin className="h-3 w-3 text-emerald-300" /> {sample.city}
                </span>
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-slate-300">
                paid ₹101 &amp; received Pro report PDF
              </span>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                <BadgeCheck className="h-3.5 w-3.5" /> Delivered Successfully
              </span>
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
