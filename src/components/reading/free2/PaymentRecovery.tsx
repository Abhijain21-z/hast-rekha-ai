"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, MessageCircle, RefreshCw, Star, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import { paymentHelpUrl } from "@/lib/support";

type Stage = "offer" | "form";

const REASONS = [
  { key: "price", hi: "कीमत ज़्यादा लगी", en: "Price felt high" },
  { key: "trust", hi: "भरोसा नहीं हुआ", en: "Did not feel sure" },
  { key: "payment", hi: "पेमेंट में समस्या आई", en: "Payment problem" },
  { key: "more_info", hi: "और जानकारी चाहिए", en: "Wanted more details" },
  { key: "other", hi: "अन्य", en: "Other" },
] as const;

const PREDICTION = [
  { key: "great", hi: "बहुत अच्छी", en: "Very good" },
  { key: "good", hi: "अच्छी", en: "Good" },
  { key: "okay", hi: "ठीक-ठाक", en: "Okay" },
  { key: "poor", hi: "कमज़ोर", en: "Weak" },
] as const;

/**
 * Private decline feedback / review ask.
 *
 * Used by the payment-drop ladder as its final step (review only, no "Back"),
 * and by any flow that opens the recovery message first and lets the reader
 * move on to the private feedback form. Nothing here is public.
 */
export default function PaymentRecovery({
  open,
  initialStage,
  hideBack = false,
  readingId,
  fullName,
  onClose,
  onRetry,
  onSubmitted,
}: {
  open: boolean;
  initialStage: Stage;
  /** Used by the drop ladder's final review ask, which has no offer to go back to. */
  hideBack?: boolean;
  readingId: string;
  fullName?: string | null;
  onClose: () => void;
  onRetry: () => void;
  onSubmitted?: () => void;
}) {
  const { L } = useLang();
  const [stage, setStage] = useState<Stage>(initialStage);
  const [reason, setReason] = useState<string>("");
  const [problem, setProblem] = useState("");
  const [prediction, setPrediction] = useState<string>("");
  const [accuracy, setAccuracy] = useState(60);
  const [rating, setRating] = useState(4);
  const [text, setText] = useState("");
  const [name, setName] = useState((fullName ?? "").split(/\s+/)[0] ?? "");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // The parent remounts this popup with a fresh key every time it opens, so
  // `stage`, `done` and `error` start clean without a reset effect.

  async function submit() {
    if (!reason && !text.trim()) {
      setError(
        L({ en: "Pick a reason or write a line — even one line helps us.", hi: "एक कारण चुनें या एक पंक्ति लिखें — एक पंक्ति भी मदद करती है।" }),
      );
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/exit-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          name: name.trim(),
          rating,
          text,
          lang: "hi",
          reason,
          problem,
          accuracy,
          predictionRating: prediction,
          source: "payment_decline",
        }),
      });
      if (!res.ok) throw new Error("failed");
      setDone(true);
      onSubmitted?.();
    } catch {
      setError(
        L({
          en: "Could not save just now. Please try again, or message us on WhatsApp.",
          hi: "अभी सेव नहीं हो सका। दोबारा कोशिश करें या WhatsApp पर लिखें।",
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
          className="fixed inset-0 z-[124] flex items-end justify-center bg-cosmic-950/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ y: 40, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="glass-strong relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] p-5 sm:p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={L({ en: "Close", hi: "बंद करें" })}
              className="absolute right-3.5 top-3.5 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {done ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
                <h3 className="mt-3 font-display text-xl text-white">
                  {L({ en: "Thank you — your feedback is saved", hi: "धन्यवाद — आपकी बात सेव हो गई" })}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                  {L({
                    en: "Our team reads every answer. If you shared a contact, we will try to help.",
                    hi: "हमारी टीम हर जवाब पढ़ती है। अगर आपने संपर्क दिया है, तो हम मदद करने की कोशिश करेंगे।",
                  })}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-200 transition hover:border-gold-400/50"
                >
                  {L({ en: "Close", hi: "बंद करें" })}
                </button>
              </div>
            ) : stage === "offer" ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
                  ✦ {L({ en: "Payment incomplete", hi: "पेमेंट अधूरा" })}
                </p>
                <h3 className="mt-2 font-display text-xl leading-snug text-white sm:text-2xl">
                  {L({
                    en: "Your payment did not complete",
                    hi: "आपकी पेमेंट सफलतापूर्वक नहीं हो पाई",
                  })}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {L({
                    en: "Your Pro report is still ready and locked. If there was a technical problem, our WhatsApp team will help you complete the payment.",
                    hi: "आपकी Pro रिपोर्ट अभी भी तैयार है और लॉक है। अगर कोई तकनीकी समस्या है तो हमारी WhatsApp टीम पेमेंट पूरा करने में मदद करेगी।",
                  })}
                </p>
                <p className="mt-2 rounded-xl border border-gold-400/25 bg-gold-400/[0.06] px-3 py-2 text-xs leading-relaxed text-gold-100">
                  {L({
                    en: "Paid but did not get the report? Send the payment screenshot on WhatsApp — we will check and unlock it.",
                    hi: "पैसे कट गए पर रिपोर्ट नहीं मिली? WhatsApp पर पेमेंट स्क्रीनशॉट भेजें — हम जाँचकर रिपोर्ट खोल देंगे।",
                  })}
                </p>
                <div className="mt-5 grid gap-2.5">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {L({ en: "Try again", hi: "पुनः आगे बढ़ें" })}
                  </button>
                  <a
                    href={paymentHelpUrl({ readingId, plan: "pro", issue: "checkout_closed" })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-5 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {L({ en: "Contact on WhatsApp", hi: "WhatsApp पर संपर्क करें" })}
                  </a>
                  <button
                    type="button"
                    onClick={() => setStage("form")}
                    className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
                  >
                    {L({ en: "Give your review", hi: "अपना रिव्यू दें" })}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
                  ✦ {L({ en: "One minute of your time", hi: "आपका एक मिनट" })}
                </p>
                <h3 className="mt-2 pr-6 font-display text-xl leading-snug text-white sm:text-2xl">
                  {L({
                    en: "Why did you not take the Pro plan?",
                    hi: "आपने Pro प्लान क्यों नहीं लिया?",
                  })}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {L({
                    en: "This stays private. Your honest answer helps us fix the real problem.",
                    hi: "यह सिर्फ़ हम तक रहेगा। आपका सच्चा जवाब हमें असली समस्या ठीक करने में मदद करेगा।",
                  })}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {REASONS.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setReason(r.key)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs transition",
                        reason === r.key
                          ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                          : "border-white/15 text-slate-300 hover:border-gold-400/40",
                      )}
                    >
                      {L({ en: r.en, hi: r.hi })}
                    </button>
                  ))}
                </div>

                <label className="mt-4 block text-xs font-semibold text-slate-300">
                  {L({ en: "What problem did you face? Can we help solve it?", hi: "आपको क्या समस्या आई? क्या हम उसे हल करने में मदद करें?" })}
                  <textarea
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    rows={2}
                    maxLength={600}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-gold-400/60"
                    placeholder={L({ en: "Write freely…", hi: "खुलकर लिखें…" })}
                  />
                </label>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-300">
                    {L({ en: "How did the free prediction feel?", hi: "आपको फ्री प्रेडिक्शन कैसी लगी?" })}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {PREDICTION.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setPrediction(p.key)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs transition",
                          prediction === p.key
                            ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                            : "border-white/15 text-slate-300 hover:border-gold-400/40",
                        )}
                      >
                        {L({ en: p.en, hi: p.hi })}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span>{L({ en: "How accurate was it for you?", hi: "वह आपके लिए कितने प्रतिशत सटीक थी?" })}</span>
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

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-300">
                      {L({ en: "Star rating", hi: "स्टार रेटिंग" })}
                    </p>
                    <div className="mt-1 flex gap-1">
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
                              "h-6 w-6 transition",
                              n <= rating ? "fill-gold-400 text-gold-400" : "text-slate-600",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex-1 text-xs font-semibold text-slate-300">
                    {L({ en: "Name (optional)", hi: "नाम (वैकल्पिक)" })}
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value.slice(0, 40))}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 outline-none focus:border-gold-400/60"
                      placeholder={L({ en: "Your name", hi: "आपका नाम" })}
                    />
                  </label>
                </div>

                <label className="mt-3 block text-xs font-semibold text-slate-300">
                  {L({ en: "Comment", hi: "कमेंट" })}
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={2}
                    maxLength={600}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-gold-400/60"
                    placeholder={L({ en: "Anything else you want to tell us…", hi: "कोई और बात जो बताना चाहें…" })}
                  />
                </label>

                {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}

                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={sending}
                  className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {sending
                    ? L({ en: "Saving…", hi: "सेव हो रहा है…" })
                    : L({ en: "Send feedback", hi: "फीडबैक भेजें" })}
                </button>
                {!hideBack && (
                  <button
                    type="button"
                    onClick={() => setStage("offer")}
                    className="mt-2 w-full rounded-full px-4 py-2 text-xs text-slate-400 transition hover:text-gold-200"
                  >
                    {L({ en: "Back", hi: "वापस" })}
                  </button>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
