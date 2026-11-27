"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Crown, Loader2, MessageSquareHeart, Send, Star } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Modal, Textarea, cn } from "@/components/ui";

type Step = "ask" | "review" | "thanks";

const RATING_LABEL: Record<number, { en: string; hi: string }> = {
  1: { en: "Not useful at all", hi: "बिल्कुल अच्छी नहीं लगी" },
  2: { en: "Could be better", hi: "थोड़ी कमी है" },
  3: { en: "Okay", hi: "ठीक-ठाक है" },
  4: { en: "Good", hi: "अच्छी लगी" },
  5: { en: "Excellent", hi: "बहुत बढ़िया" },
};

/**
 * Back-button exit popup for a free (unpaid) reading.
 *
 * A free reader who presses the browser Back button after reading the preview
 * gets one last chance to convert:
 *   1. "Yes, show me Pro"  -> opens the existing paywall.
 *   2. "Share my review"   -> 1-5 stars + free text, saved to /admin/feedback.
 *
 * The back press is caught with the classic history-guard trick: one extra
 * history entry is pushed once the reader is engaged (8s or 400px of scroll),
 * so the first Back press pops that entry instead of leaving the site. The
 * previous entry is the same reading URL, so the page itself does not change.
 * After the popup is dismissed, the next Back press leaves normally.
 */
export default function ExitIntentModal({
  readingId,
  fullName,
  onUnlock,
}: {
  readingId: string;
  fullName: string;
  onUnlock: () => void;
}) {
  const { L, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("ask");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shownRef = useRef(false);

  // Catch the browser Back button once the reader has actually engaged with
  // the free report. Before that, Back behaves exactly as the reader expects.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storageKey = `hr-exit-popup:${readingId}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) shownRef.current = true;
    } catch {}

    let armed = false;
    let disposed = false;

    const arm = () => {
      if (disposed || armed || shownRef.current) return;
      armed = true;
      try {
        // Keep Next.js's own history state (`__NA` etc.) intact.
        window.history.pushState({ ...(window.history.state ?? {}), hrExitGuard: true }, "");
      } catch {}
    };

    const onPop = () => {
      if (disposed || !armed || shownRef.current) return;
      shownRef.current = true;
      try {
        window.sessionStorage.setItem(storageKey, "1");
      } catch {}
      setStep("ask");
      setOpen(true);
    };

    window.addEventListener("popstate", onPop);

    // 8 seconds on the page, or 400px of reading — whichever comes first.
    const timer = window.setTimeout(arm, 8_000);
    const onScroll = () => {
      if (window.scrollY > 400) arm();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (window.scrollY > 400) arm();

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
    };
  }, [readingId]);

  function close() {
    setOpen(false);
    setError(null);
  }

  function openPaywall() {
    close();
    onUnlock();
  }

  async function submitReview() {
    if (!rating && !text.trim()) {
      setError(L({ en: "Pick a star rating or write a few words first.", hi: "पहले स्टार रेटिंग चुनें या कुछ शब्द लिखें।" }));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/exit-feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ readingId, rating, text: text.trim(), lang }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      setStep("thanks");
    } catch {
      setError(
        L({
          en: "Your review could not be saved. Please check your connection and try again.",
          hi: "आपकी राय सेव नहीं हो पाई। इंटरनेट जाँचकर दोबारा कोशिश करें।",
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  const activeRating = hover || rating;
  const ratingLabel = RATING_LABEL[activeRating];

  return (
    <Modal
      open={open}
      onClose={close}
      wide
      title={
        step === "review"
          ? L({ en: "Your review", hi: "आपकी राय" })
          : step === "thanks"
            ? L({ en: "Thank you", hi: "धन्यवाद" })
            : L({ en: "Wait — one question", hi: "रुकिए — एक सवाल" })
      }
    >
      {step === "ask" && (
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 gold-glow">
            <Crown className="h-7 w-7 text-gold-300" />
          </div>
          <div>
            <p className="font-display text-xl leading-snug text-white sm:text-2xl">
              {L({
                en: "Why don't you want to see the Pro report?",
                hi: "आप Pro रिपोर्ट क्यों नहीं देखना चाहते?",
              })}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {L({
                en: "Your free report ends here. Tell us what is stopping you — or unlock the complete report in one tap.",
                hi: "आपकी free रिपोर्ट यहीं रुकी है। बताइए क्या कमी लग रही है — या एक टैप में पूरी रिपोर्ट खोलिए।",
              })}
            </p>
          </div>
          <div className="grid gap-3">
            <Button size="lg" onClick={openPaywall} icon={<Crown className="h-5 w-5" />}>
              {L({ en: "Yes, I want to see it", hi: "हाँ, मैं देखना चाहता/चाहती हूँ" })}
            </Button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep("review");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/[0.06] px-5 py-3 text-sm font-medium text-gold-100 transition hover:border-gold-400/70 hover:bg-gold-400/10"
            >
              <MessageSquareHeart className="h-4 w-4" />
              {L({ en: "I want to share my feedback / review", hi: "मैं अपनी राय / रिव्यू देना चाहता/चाहती हूँ" })}
            </button>
          </div>
          <button
            type="button"
            onClick={close}
            className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
          >
            {L({ en: "No, not right now", hi: "नहीं, अभी नहीं" })}
          </button>
        </div>
      )}

      {step === "review" && (
        <div className="space-y-5">
          <div className="text-center">
            <p className="font-display text-xl leading-snug text-white">
              {L({ en: "How did the free report feel?", hi: "Free रिपोर्ट कैसी लगी?" })}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {L({
                en: "Your honest rating helps other readers decide.",
                hi: "आपकी सच्ची रेटिंग दूसरे पाठकों की मदद करती है।",
              })}
            </p>
          </div>

          <div className="flex justify-center gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                aria-label={`${n} star`}
                aria-pressed={rating === n}
                className="rounded-full p-1 transition hover:scale-110"
              >
                <Star
                  className={cn(
                    "h-9 w-9 transition-colors sm:h-10 sm:w-10",
                    activeRating >= n ? "fill-gold-400 text-gold-400" : "text-slate-600",
                  )}
                />
              </button>
            ))}
          </div>
          <p className={cn("min-h-5 text-center text-sm font-medium", activeRating ? "text-gold-200" : "text-slate-500")}>
            {ratingLabel ? L(ratingLabel) : L({ en: "Tap a star", hi: "स्टार चुनें" })}
          </p>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={1200}
            placeholder={L({
              en: `What did you like or dislike, ${fullName.split(" ")[0]}? (optional)`,
              hi: `${fullName.split(" ")[0]}, आपको क्या अच्छा या कम लगा? (वैकल्पिक)`,
            })}
          />

          {error && <p className="text-sm font-medium text-rose-300">{error}</p>}

          <Button
            size="lg"
            className="w-full"
            onClick={submitReview}
            disabled={busy || (!rating && !text.trim())}
            icon={busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          >
            {L({ en: "Send my review", hi: "मेरी राय भेजें" })}
          </Button>
          <div className="flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep("ask");
              }}
              className="text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
            >
              {L({ en: "Back", hi: "वापस" })}
            </button>
            <button
              type="button"
              onClick={close}
              className="text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
            >
              {L({ en: "Close", hi: "बंद करें" })}
            </button>
          </div>
        </div>
      )}

      {step === "thanks" && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
          <div>
            <p className="font-display text-xl leading-snug text-white">
              {L({ en: "Thank you! Your review is saved.", hi: "धन्यवाद! आपकी राय सुरक्षित हो गई।" })}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {L({
                en: "We read every review personally — it helps us improve the report.",
                hi: "हम हर राय खुद पढ़ते हैं — इससे हम रिपोर्ट और बेहतर बनाते हैं।",
              })}
            </p>
          </div>
          <Button size="lg" className="w-full" onClick={openPaywall} icon={<Crown className="h-5 w-5" />}>
            {L({ en: "Now show me the Pro report", hi: "अब Pro रिपोर्ट दिखाइए" })}
          </Button>
          <button
            type="button"
            onClick={close}
            className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
          >
            {L({ en: "Close", hi: "बंद करें" })}
          </button>
        </div>
      )}
    </Modal>
  );
}
