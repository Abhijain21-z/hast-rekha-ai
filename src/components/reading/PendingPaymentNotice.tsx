"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MessageCircle, ShieldCheck, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import { paymentHelpUrl, type SupportPlan } from "@/lib/support";
import {
  clearPendingOrder,
  markPendingOrderNoticeShown,
  readPendingOrder,
  type PendingGatewayOrder,
} from "@/lib/pending-order-client";

const whatsappButton =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#062d1a] shadow-lg shadow-[#25D366]/20 transition hover:bg-[#20bd5a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140b26]";

function planForHelp(plan: string): SupportPlan {
  switch (plan) {
    case "pro":
    case "diwali":
    case "bundle":
    case "ultra":
    case "membership":
      return plan;
    default:
      return "pro";
  }
}

/**
 * Shown when a reader opens PhonePe checkout and presses Back without paying.
 *
 * The paywall saves the order before redirecting. On return, this component
 * asks the authoritative status endpoint once: if the payment actually went
 * through, the report unlocks immediately; if the gateway says the order
 * definitively failed, the saved entry is cleared so the reader can retry;
 * otherwise the reader gets a calm "don't worry" notice with a prefilled
 * WhatsApp help button, once per order. Nothing here unlocks anything on its own.
 */
export default function PendingPaymentNotice({
  readingId,
  active,
  onUnlocked,
  onNoticeShown,
}: {
  readingId: string;
  /** False once the report is unlocked; also clears the saved pending order. */
  active: boolean;
  onUnlocked: () => void;
  onNoticeShown?: () => void;
}) {
  const { L } = useLang();
  const [notice, setNotice] = useState<PendingGatewayOrder | null>(null);
  const busyRef = useRef(false);
  const aliveRef = useRef(true);
  const unlockedRef = useRef(false);
  const onUnlockedRef = useRef(onUnlocked);
  const onNoticeShownRef = useRef(onNoticeShown);

  useEffect(() => {
    onUnlockedRef.current = onUnlocked;
    onNoticeShownRef.current = onNoticeShown;
  });

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  // Once the report is unlocked, no pending order from this reading needs
  // recovery any more.
  useEffect(() => {
    if (active) return;
    clearPendingOrder(undefined, readingId);
  }, [active, readingId]);

  const check = useCallback(async () => {
    if (!active || busyRef.current) return;
    const saved = readPendingOrder(readingId);
    if (!saved) return;
    busyRef.current = true;
    try {
      let status = "UNKNOWN";
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 6000);
      try {
        const res = await fetch(
          `/api/payments/phonepe/status?order_id=${encodeURIComponent(saved.orderId)}`,
          { cache: "no-store", signal: controller.signal },
        );
        const data = (await res.json().catch(() => ({}))) as { status?: unknown };
        if (typeof data.status === "string") status = data.status;
      } catch {
        // Network failure or timeout: treat it as still pending so the reader
        // still gets the WhatsApp help option instead of a silent dead end.
      } finally {
        window.clearTimeout(timeout);
      }
      if (!aliveRef.current) return;
      if (status === "PAID") {
        clearPendingOrder(saved.orderId);
        if (!unlockedRef.current) {
          unlockedRef.current = true;
          setNotice(null);
          onUnlockedRef.current();
        }
        return;
      }
      if (status === "failed" || status === "FAILED") {
        // The gateway has definitively failed this order — clear it so the
        // reader can retry instead of waiting on a payment that will not land.
        clearPendingOrder(saved.orderId);
        return;
      }
      if (!saved.noticeShownAt) {
        markPendingOrderNoticeShown(saved.orderId);
        setNotice({ ...saved, noticeShownAt: Date.now() });
        onNoticeShownRef.current?.();
      }
    } finally {
      busyRef.current = false;
    }
  }, [active, readingId]);

  // Mount check covers a normal Back navigation (fresh page load); pageshow
  // covers a bfcache restore, and visibility/focus cover returning from the
  // UPI or WhatsApp app.
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => void check(), 0);
    const onPageShow = () => void check();
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, check]);

  useEffect(() => {
    if (!notice) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNotice(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [notice]);

  if (!notice || typeof document === "undefined") return null;

  const helpUrl = paymentHelpUrl({
    readingId: notice.readingId,
    plan: planForHelp(notice.plan),
    amount: notice.amount,
    orderId: notice.orderId,
    phone: notice.phone || null,
    issue: "pending_back",
  });

  return createPortal(
    <div
      className="fixed inset-0 z-[125] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={() => setNotice(null)}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pending-payment-title"
        onClick={(event) => event.stopPropagation()}
        className="glass-strong max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-emerald-300/25 p-6 text-center shadow-2xl sm:max-w-md sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label={L({ en: "Close", hi: "बंद करें" })}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 id="pending-payment-title" className="font-display text-xl leading-snug text-white sm:text-2xl">
          {L({
            en: "Don't worry, stay assured — your report is safe",
            hi: "डरिए नहीं, निश्चिंत रहिए — आपकी रिपोर्ट सुरक्षित है",
          })}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">
          {L({
            en: "As soon as your payment is complete, your report will be delivered to you instantly. If any problem arises, our team will help you right away on WhatsApp.",
            hi: "जैसे ही आपका पेमेंट पूरा होगा, आपकी रिपोर्ट आपको तुरंत मिल जाएगी। अगर कोई समस्या आती भी है, तो हमारी टीम WhatsApp पर तुरंत आपकी मदद करेगी।",
          })}
        </p>
        <p className="mt-3 rounded-2xl border border-gold-400/25 bg-gold-400/[0.07] px-4 py-3 text-xs leading-relaxed text-gold-100">
          {L({
            en: "If money was deducted, message us on WhatsApp — we will check and unlock your report right away.",
            hi: "पैसे कट गए हों तो WhatsApp पर बताइए — हम तुरंत जाँच कर आपकी रिपोर्ट अनलॉक कर देंगे।",
          })}
        </p>

        <a
          href={helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(whatsappButton, "mt-5")}
        >
          <MessageCircle className="h-4 w-4" />
          {L({ en: "Get help on WhatsApp", hi: "WhatsApp पर मदद लें" })}
        </a>

        {notice.orderId && (
          <p className="mt-3 text-xs text-slate-500">
            {L({ en: "Order ID", hi: "ऑर्डर ID" })}:{" "}
            <span className="font-mono text-slate-400">{notice.orderId}</span>
          </p>
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5" />
          {L({ en: "Direct help from the Hast Rekha AI team", hi: "Hast Rekha AI team से सीधी मदद" })}
        </p>

        <button
          type="button"
          onClick={() => setNotice(null)}
          className="mt-4 w-full rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 transition hover:border-white/30 hover:text-white"
        >
          {L({ en: "Close", hi: "बंद करें" })}
        </button>
      </div>
    </div>,
    document.body,
  );
}
