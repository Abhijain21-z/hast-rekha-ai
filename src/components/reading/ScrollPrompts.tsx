"use client";

import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Modal } from "@/components/ui";
import { PREMIUM_PRICE } from "@/lib/premium";
import { ProPaywallModal, type ProPlan } from "./ProPaywall";

/** Fill `{placeholders}` in a translated template. */
function tpl(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
}

/**
 * Scroll-triggered asks while the visitor reads the prediction:
 *
 * - after every 10th scroll — "download the complete PDF?" → ₹101 Pro paywall
 *   (stops as soon as the report is unlocked).
 *
 * One "scroll" = one continuous finger-swipe / mouse-wheel gesture. A burst of
 * scroll events counts once; bursts are separated by BURST_GAP_MS of silence.
 * Counts pause while any popup or paywall is open.
 */
const BURST_GAP_MS = 380;
const PDF_EVERY = 10;
/** Cap the complete-PDF popup to 3 gentle asks per visit. */
const MAX_PDF_ASKS = 3;

/** Any open app modal (all Modal overlays share this z-layer) pauses counting. */
function anyModalOpen() {
  return !!document.querySelector('[class*="z-[9"]');
}

export default function ScrollPrompts({
  readingId,
  unlocked,
  onUnlocked,
}: {
  readingId: string;
  unlocked: boolean;
  onUnlocked: () => void;
}) {
  const { t } = useLang();
  const [askPdf, setAskPdf] = useState(false);
  const [payPlan, setPayPlan] = useState<ProPlan | null>(null);

  // Live reading state for the scroll listener, which is bound only once.
  const latest = useRef({ unlocked });
  useEffect(() => {
    latest.current = { unlocked };
  }, [unlocked]);

  const asked = useRef({ pdf: 0 });
  const counter = useRef({ gestures: 0, inBurst: false, timer: 0 });

  useEffect(() => {
    const c = counter.current;
    const a = asked.current;
    function onScroll() {
      if (!c.inBurst) {
        c.inBurst = true;
        // Ignore bursts that happen under an open popup/paywall.
        if (!anyModalOpen()) {
          c.gestures += 1;
          const n = c.gestures;
          if (n % PDF_EVERY === 0 && !latest.current.unlocked && a.pdf < MAX_PDF_ASKS) {
            a.pdf += 1;
            setAskPdf(true);
          }
        }
      }
      window.clearTimeout(c.timer);
      c.timer = window.setTimeout(() => {
        c.inBurst = false;
      }, BURST_GAP_MS);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(c.timer);
    };
  }, []);

  return (
    <>
      {/* The ₹101 / ₹201 / ₹351 paywall, opened by both asks */}
      <ProPaywallModal
        key={payPlan ?? "closed"}
        open={payPlan !== null}
        onClose={() => setPayPlan(null)}
        readingId={readingId}
        defaultPlan={payPlan ?? "pro"}
        onUnlocked={() => {
          setPayPlan(null);
          onUnlocked();
        }}
      />

      {/* After every 10th scroll — offer the complete PDF */}
      <Modal open={askPdf} onClose={() => setAskPdf(false)} title={t.asks.pdfTitle}>
        <p className="text-sm leading-relaxed text-slate-300">{tpl(t.asks.pdfSub, { p: PREMIUM_PRICE })}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button
            className="w-full sm:flex-1"
            icon={<FileText className="h-4 w-4" />}
            onClick={() => {
              setAskPdf(false);
              setPayPlan("pro");
            }}
          >
            {t.asks.pdfYes}
          </Button>
          <Button variant="ghost" className="w-full sm:flex-1" onClick={() => setAskPdf(false)}>
            {t.asks.pdfNo}
          </Button>
        </div>
      </Modal>
    </>
  );
}
