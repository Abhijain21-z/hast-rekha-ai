"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Clock3, Gift, Loader2, MessageCircle, ShieldCheck, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import { paymentHelpUrl, type SupportPlan } from "@/lib/support";
import { PHONEPE_ENABLED } from "@/lib/flags";
import { SAVE50_CODE, SAVE50_WINDOW_MS } from "@/lib/coupons";
import { resolveReportPattern } from "@/lib/report-pattern";
import {
  clearPendingOrder,
  markPendingOrderNoticeShown,
  readPendingOrder,
  savePendingOrder,
  type PendingGatewayOrder,
} from "@/lib/pending-order-client";

interface OfferNotice extends PendingGatewayOrder {
  /** Unix ms when the 5-minute SAVE50 offer expires. */
  endsAt: number;
}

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
 * asks the authoritative status endpoint once:
 *   - PAID   -> the report unlocks immediately.
 *   - failed -> the saved entry is cleared and the reader gets one retry offer.
 *   - pending/unknown -> one 5-minute SAVE50 offer popup (Pro at ₹51).
 *
 * The popup shows a live countdown and a "Claim Offer" button that creates a
 * fresh PhonePe order at the discounted price and redirects to it. When that
 * checkout cannot be started directly (or the offer has expired), it falls back
 * to the paywall. Nothing here unlocks anything on its own.
 */
export default function PendingPaymentNotice({
  readingId,
  active,
  onUnlocked,
  onNoticeShown,
  onClaimOffer,
  onPayRegular,
}: {
  readingId: string;
  /** False once the report is unlocked; also clears the saved pending order. */
  active: boolean;
  onUnlocked: () => void;
  onNoticeShown?: () => void;
  /** Fallback: open the paywall with SAVE50 already applied (₹51). */
  onClaimOffer: () => void;
  /** Shown after the 5-minute offer expires: open the regular ₹101 paywall. */
  onPayRegular?: () => void;
}) {
  const { L } = useLang();
  const [notice, setNotice] = useState<OfferNotice | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const busyRef = useRef(false);
  const aliveRef = useRef(true);
  const unlockedRef = useRef(false);
  const onUnlockedRef = useRef(onUnlocked);
  const onNoticeShownRef = useRef(onNoticeShown);
  const onClaimOfferRef = useRef(onClaimOffer);

  useEffect(() => {
    onUnlockedRef.current = onUnlocked;
    onNoticeShownRef.current = onNoticeShown;
    onClaimOfferRef.current = onClaimOffer;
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

  const showOffer = useCallback((saved: PendingGatewayOrder) => {
    const now = Date.now();
    setNowTick(now);
    setClaimError(null);
    setClaiming(false);
    setNotice({
      ...saved,
      noticeShownAt: now,
      endsAt: now + SAVE50_WINDOW_MS,
    });
    onNoticeShownRef.current?.();
  }, []);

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
        // still gets the offer instead of a silent dead end.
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
        // reader can retry, and still show the one-time retry offer.
        clearPendingOrder(saved.orderId);
        showOffer(saved);
        return;
      }
      if (!saved.noticeShownAt) {
        markPendingOrderNoticeShown(saved.orderId);
        showOffer(saved);
      }
    } finally {
      busyRef.current = false;
    }
  }, [active, readingId, showOffer]);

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

  // Countdown ticks against the wall clock so it stays accurate after the tab
  // is backgrounded or restored from bfcache.
  useEffect(() => {
    if (!notice) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [notice]);

  const claimOffer = useCallback(async () => {
    if (!notice || claiming) return;
    if (notice.endsAt - Date.now() <= 0) return;
    setClaimError(null);
    const phoneDigits = notice.phone.replace(/\D/g, "");

    // Non-PhonePe checkout (or an incomplete phone): hand over to the paywall
    // with SAVE50 pre-applied so the ₹51 price is still honoured.
    if (!PHONEPE_ENABLED || !/^[6-9]\d{9}$/.test(phoneDigits)) {
      setNotice(null);
      onClaimOfferRef.current();
      return;
    }

    setClaiming(true);
    try {
      const res = await fetch("/api/payments/phonepe/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId: notice.readingId,
          plan: "pro",
          phone: phoneDigits,
          whatsappOptIn: false,
          pattern: resolveReportPattern(new URLSearchParams(window.location.search).get("pattern")),
          coupon: SAVE50_CODE,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        redirectUrl?: string;
        orderId?: string;
        amount?: number;
        error?: string;
      };
      if (!res.ok || !data.redirectUrl || !data.orderId) {
        setClaimError(
          data.error ||
            L({
              en: "Could not start the offer payment just now. Please try again.",
              hi: "अभी ऑफर का पेमेंट शुरू नहीं हो सका। कृपया दोबारा कोशिश करें।",
            }),
        );
        setClaiming(false);
        return;
      }
      // Remember the discounted order so another Back press continues the
      // same status-check / offer flow instead of losing the reader.
      savePendingOrder({
        orderId: data.orderId,
        readingId: notice.readingId,
        plan: "pro",
        amount: data.amount ?? 51,
        phone: phoneDigits,
      });
      window.location.assign(data.redirectUrl);
    } catch {
      setClaimError(
        L({
          en: "Could not start the offer payment just now. Please check your connection and try again.",
          hi: "अभी ऑफर का पेमेंट शुरू नहीं हो सका। इंटरनेट जाँचकर दोबारा कोशिश करें।",
        }),
      );
      setClaiming(false);
    }
  }, [claiming, L, notice]);

  if (!notice || typeof document === "undefined") return null;

  const remainingMs = Math.max(0, notice.endsAt - nowTick);
  const expired = remainingMs <= 0;
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");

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
        className="glass-strong max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-gold-400/35 p-6 text-center shadow-2xl sm:max-w-md sm:rounded-3xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
            <Gift className="h-5 w-5" />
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

        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
          ✦ {L({ en: "Special offer for you", hi: "आपके लिए विशेष ऑफर" })}
        </p>
        <h3 id="pending-payment-title" className="mt-2 font-display text-xl leading-snug text-white sm:text-2xl">
          {L({
            en: "Wait! Don't go — we have a special offer for you",
            hi: "रुकिए! जाइए नहीं — हमारे पास आपके लिए विशेष ऑफर है",
          })}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">
          {L({
            en: "Use coupon code SAVE50 and get the Pro plan for just ₹51. This offer is valid for only 5 minutes — don't miss it!",
            hi: "कूपन कोड SAVE50 डालकर Pro प्लान मात्र ₹51 में प्राप्त कर सकते हैं। यह ऑफर सिर्फ 5 मिनट के लिए वैध रहेगा — मिस मत कीजिए!",
          })}
        </p>

        <div className="mt-4 rounded-2xl border border-gold-400/35 bg-gold-400/[0.08] px-4 py-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            {L({ en: "Coupon code", hi: "कूपन कोड" })}
          </p>
          <p className="mt-1.5 inline-flex items-center justify-center rounded-xl border border-dashed border-gold-300/70 bg-cosmic-950/60 px-4 py-1.5 font-mono text-lg font-bold tracking-[0.18em] text-gold-200">
            {SAVE50_CODE}
          </p>
          <p className="mt-3 flex items-baseline justify-center gap-2.5">
            <span className="font-display text-xl text-slate-400 line-through decoration-rose-400/80 decoration-2">₹101</span>
            <span className="font-display text-4xl gold-text">₹51</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
              {L({ en: "50% OFF", hi: "50% छूट" })}
            </span>
          </p>
        </div>

        <div
          className={cn(
            "mt-3 flex items-center justify-center gap-2 rounded-2xl border px-4 py-3",
            expired
              ? "border-rose-400/30 bg-rose-500/10 text-rose-200"
              : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
          )}
        >
          <Clock3 className={cn("h-4 w-4 shrink-0", !expired && "animate-pulse")} />
          {expired ? (
            <span className="text-sm font-semibold">
              {L({ en: "This offer has expired", hi: "यह ऑफर समाप्त हो गया है" })}
            </span>
          ) : (
            <span className="text-sm font-medium">
              {L({ en: "Offer ends in", hi: "ऑफर समाप्त होने में" })}{" "}
              <span className="font-mono text-base font-bold tabular-nums" aria-live="polite">
                {mm}:{ss}
              </span>
            </span>
          )}
        </div>

        {claimError && (
          <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs leading-relaxed text-rose-200">
            {claimError}
          </p>
        )}

        <button
          type="button"
          onClick={() => void claimOffer()}
          disabled={expired || claiming}
          className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {claiming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
          {claiming
            ? L({ en: "Opening secure payment…", hi: "सुरक्षित पेमेंट खुल रहा है…" })
            : L({ en: "Claim Offer — Pay ₹51", hi: "ऑफर Claim करें — ₹51 दें" })}
        </button>

        {expired && onPayRegular && (
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              onPayRegular();
            }}
            className="mt-3 w-full rounded-full border border-gold-400/40 bg-gold-400/[0.06] px-5 py-2.5 text-sm font-medium text-gold-100 transition hover:border-gold-400/70 hover:bg-gold-400/10"
          >
            {L({ en: "Pay regular price — ₹101", hi: "सामान्य कीमत पर भुगतान करें — ₹101" })}
          </button>
        )}

        <a
          href={helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {L({
            en: "Paid but report not unlocked? Get help on WhatsApp",
            hi: "पेमेंट हो गया पर रिपोर्ट नहीं खुली? WhatsApp पर मदद लें",
          })}
        </a>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5" />
          {L({ en: "Direct help from the Hast Rekha AI team", hi: "Hast Rekha AI team से सीधी मदद" })}
        </p>

        <button
          type="button"
          onClick={() => setNotice(null)}
          className="mt-3 w-full rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 transition hover:border-white/30 hover:text-white"
        >
          {L({ en: "Close", hi: "बंद करें" })}
        </button>
      </div>
    </div>,
    document.body,
  );
}
