"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CheckCircle2, Star, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";

const STORAGE_PREFIX = "hr-pro-review:";

export function proReviewAsked(readingId: string) {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + readingId) === "1";
  } catch {
    return false;
  }
}

function markAsked(readingId: string) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + readingId, "1");
  } catch {
    // Ignore private-mode storage errors; the popup simply may show again.
  }
}

/**
 * free2 post-purchase review popup.
 *
 * Shown once, right after the Pro payment unlocks the report. The review is
 * posted with the reading id, so the API can attach it to a genuinely paid
 * reading and set the "Verified Pro" badge — no badge can be claimed by text.
 */
export default function PostPurchaseReview({
  open,
  readingId,
  fullName,
  onClose,
}: {
  open: boolean;
  readingId: string;
  fullName: string;
  onClose: () => void;
}) {
  const { L } = useLang();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [accuracy, setAccuracy] = useState(85);
  const [name, setName] = useState(fullName.split(/\s+/)[0] ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function later() {
    markAsked(readingId);
    onClose();
  }

  async function submit() {
    if (text.trim().length < 10) {
      setError(
        L({
          en: "Please write at least 10 characters — one honest line is enough.",
          hi: "कम से कम 10 अक्षर लिखें — एक सच्ची पंक्ति काफ़ी है।",
        }),
      );
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          name: name.trim() || fullName,
          rating,
          text: text.trim(),
          accuracy,
          lang: "hi",
        }),
      });
      if (!res.ok) throw new Error("failed");
      markAsked(readingId);
      setDone(true);
      window.setTimeout(onClose, 2200);
    } catch {
      setError(
        L({
          en: "Could not save the review just now. Please try once more.",
          hi: "रिव्यू अभी सेव नहीं हो सका। एक बार फिर कोशिश करें।",
        }),
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[93] flex items-end justify-center bg-cosmic-950/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ y: 40, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="glass-strong relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[1.75rem] p-5 sm:p-6"
          >
            {!done && (
              <button
                type="button"
                onClick={later}
                aria-label={L({ en: "Close", hi: "बंद करें" })}
                className="absolute right-3.5 top-3.5 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {done ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
                <h3 className="mt-3 font-display text-xl text-white">
                  {L({ en: "Thank you! Your review is live", hi: "धन्यवाद! आपका रिव्यू जुड़ गया है" })}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-300">
                  {L({
                    en: "It now appears on our Pro reviews section and the public Reviews page.",
                    hi: "यह अब हमारे Pro रिव्यू सेक्शन और पब्लिक रिव्यू पेज पर दिखेगा।",
                  })}
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
                  ✦ {L({ en: "Pro unlocked", hi: "Pro अनलॉक" })}
                </p>
                <h3 className="mt-2 pr-6 font-display text-xl leading-snug text-white">
                  {L({
                    en: "How did you like your Pro kundli? Leave your review",
                    hi: "आपकी Pro कुंडली कैसी लगी? अपना रिव्यू दें",
                  })}
                </h3>

                <div className="mt-4 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} star`}
                      className="p-0.5"
                    >
                      <Star
                        className={cn(
                          "h-7 w-7 transition",
                          n <= rating ? "fill-gold-400 text-gold-400" : "text-slate-600",
                        )}
                      />
                    </button>
                  ))}
                </div>

                <label className="mt-3 block text-xs font-semibold text-slate-300">
                  {L({ en: "What did you get / like best in Pro?", hi: "Pro में आपको क्या मिला / सबसे अच्छा क्या लगा?" })}
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    maxLength={1200}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-gold-400/60"
                    placeholder={L({
                      en: "e.g. The 5-year roadmap and the marriage section were very detailed…",
                      hi: "जैसे — 5 साल का रोडमैप और विवाह वाला हिस्सा बहुत विस्तृत था…",
                    })}
                  />
                </label>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span>{L({ en: "How accurate did it feel?", hi: "कितनी सटीक लगी?" })}</span>
                    <span className="text-gold-200">{accuracy}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={accuracy}
                    onChange={(e) => setAccuracy(Number(e.target.value))}
                    className="mt-2 w-full accent-gold-400"
                    aria-label={L({ en: "Accuracy percent", hi: "सटीकता प्रतिशत" })}
                  />
                </div>

                <label className="mt-3 block text-xs font-semibold text-slate-300">
                  {L({ en: "Name (optional)", hi: "नाम (वैकल्पिक)" })}
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, 40))}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 outline-none focus:border-gold-400/60"
                    placeholder={L({ en: "Your name", hi: "आपका नाम" })}
                  />
                </label>

                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] leading-relaxed text-slate-400">
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-gold-300" />
                  {L({
                    en: "Your review will show a Verified Pro user badge automatically.",
                    hi: "आपके रिव्यू पर अपने आप Verified Pro यूज़र बैज दिखेगा।",
                  })}
                </p>

                {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}

                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={sending}
                  className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {sending
                    ? L({ en: "Sending…", hi: "भेजा जा रहा है…" })
                    : L({ en: "Send review", hi: "रिव्यू भेजें" })}
                </button>
                <button
                  type="button"
                  onClick={later}
                  className="mt-2 w-full rounded-full px-4 py-2 text-xs text-slate-400 transition hover:text-gold-200"
                >
                  {L({ en: "Later", hi: "बाद में" })}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
