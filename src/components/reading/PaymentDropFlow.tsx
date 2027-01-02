"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Clock3, Gift, Loader2, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import { SAVE50_CODE, couponPrice, findCoupon } from "@/lib/coupons";
import { savePendingUpi } from "@/lib/upi-direct-client";
import { resolveReportPattern } from "@/lib/report-pattern";
import {
  clearPendingOrder,
  markPendingOrderNoticeShown,
  readPendingOrder,
  savePendingOrder,
} from "@/lib/pending-order-client";
import {
  clearPaymentDropStage,
  clearSave50Offer,
  emitPaywallForceClose,
  markPaymentDropStage,
  markSave50Offer,
  nextPaymentDropStage,
  onPaywallDismissed,
  paymentDropStageShown,
  PAYMENT_DROP_WINDOW_MS,
  type PaymentDropStage,
} from "@/lib/payment-drop-client";
import { trackEvent } from "@/lib/track-client";
import PaymentRecovery from "./free2/PaymentRecovery";

type OfferStage = "save50" | "sale";
type Stage = OfferStage | "review" | null;

/** Session flag so the sale back-out popup shows at most once per tab visit. */
const SALE_BACKOUT_KEY = (readingId: string) => `hr-sale-backout:${readingId}`;

const OFFERS: Record<Extract<OfferStage, "save50">, { coupon: string; percent: number; stage: PaymentDropStage }> = {
  save50: { coupon: SAVE50_CODE, percent: 50, stage: 2 },
};

function offerPrice(couponCode: string): number {
  const coupon = findCoupon(couponCode);
  return coupon ? couponPrice(PDF_PRICE, coupon) : PDF_PRICE;
}

/**
 * During the new-year sale (till 7 Jan 2027 IST) the Pro price itself is
 * already ₹51, so the SAVE50 discount ladder stays off — but closing the
 * paywall still gets ONE short recovery popup ("sale" stage): no fake extra
 * discount, just the ready report at the sale price with a one-tap checkout
 * (saved WhatsApp number → PhonePe page). Without it, ~half of paywall
 * openers who dismiss (median ~13s) were lost with no second chance at all.
 * After the sale ends this component is "loaded" while SALE_ACTIVE is false
 * and the classic SAVE50 ladder above runs unchanged.
 */
const SALE_ACTIVE = isProSaleActive();

/**
 * Back-from-payment drop flow for an unpaid report.
 *
 * Triggered when the reader closes the paywall without paying, presses Back
 * from PhonePe, or returns from a PhonePe checkout without a completed
 * payment. It shows a single one-time offer:
 *   - SAVE50 — Pro at ₹51, 5-minute timer ("Pay Now")
 *   - then a private review/feedback ask
 *
 * The ₹51 popup cannot be dismissed for the first 8 seconds (✕, backdrop,
 * Escape and hardware Back are all held; the claim button stays live), so a
 * reflex tap cannot wave it away unread.
 *
 * The pending-order status check is authoritative: a PAID order unlocks the
 * report immediately, while failed/pending/unknown orders advance the ladder
 * once per saved order. Claim creates a fresh direct-UPI order at the
 * discounted price (server re-validated) and hands the browser straight to
 * the reader's UPI app (upi:// intent) so they can enter their PIN there.
 */
export default function PaymentDropFlow({
  readingId,
  fullName,
  active,
  onUnlocked,
  onOpenPaywall,
}: {
  readingId: string;
  fullName?: string | null;
  /** False once the report is unlocked; also clears the saved pending order. */
  active: boolean;
  onUnlocked: () => void;
  /** Fallback: open the paywall with the stage coupon already applied. */
  onOpenPaywall: (coupon?: string) => void;
}) {
  const { L } = useLang();
  const [stage, setStage] = useState<Stage>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [reviewSeq, setReviewSeq] = useState(0);

  const aliveRef = useRef(true);
  const busyRef = useRef(false);
  const unlockedRef = useRef(false);
  const activeRef = useRef(active);
  const onUnlockedRef = useRef(onUnlocked);
  const onOpenPaywallRef = useRef(onOpenPaywall);
  const offerTimerRef = useRef<number | null>(null);
  const upiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
    onUnlockedRef.current = onUnlocked;
    onOpenPaywallRef.current = onOpenPaywall;
  });

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (offerTimerRef.current) window.clearTimeout(offerTimerRef.current);
      if (upiTimerRef.current) window.clearTimeout(upiTimerRef.current);
    };
  }, []);

  // Once unlocked, clear all recovery state for this reading. The render
  // below is hidden by `active`, so no state update is needed here.
  useEffect(() => {
    if (active) return;
    clearPendingOrder(undefined, readingId);
    clearPaymentDropStage(readingId); clearSave50Offer(readingId);
  }, [active, readingId]);

  const showStage = useCallback(
    (next: Stage) => {
      // A Back press from PhonePe (or a restored page) can leave a paywall
      // open; close every paywall quietly so the offer popup is unobstructed.
      emitPaywallForceClose(readingId);
      setClaimError(null);
      setClaiming(false);
      if (next === "review") setReviewSeq((seq) => seq + 1);
      if (next === "save50") {
        const now = Date.now();
        setNowTick(now);
        setEndsAt(now + PAYMENT_DROP_WINDOW_MS);
        markSave50Offer(readingId, now + PAYMENT_DROP_WINDOW_MS);
        trackEvent("offer_shown", readingId, { price: offerPrice(SAVE50_CODE), coupon: SAVE50_CODE });
      }
      if (next === "sale") {
        trackEvent("offer_shown", readingId, { price: PDF_PRICE_SALE, source: "sale_backout" });
      }
      setStage(next);
    },
    [readingId],
  );

  const saleShownRef = useRef(false);

  const advanceFlow = useCallback(
    (delaySave50Ms = 0) => {
      if (!activeRef.current || unlockedRef.current) return;
      if (SALE_ACTIVE) {
        // Sale back-out: one short recovery popup per tab session per reading.
        // Uses its own session flag so the post-sale SAVE50 ladder storage is
        // never consumed by sale-period dismissals.
        const key = SALE_BACKOUT_KEY(readingId);
        try {
          if (saleShownRef.current || sessionStorage.getItem(key)) {
            setStage(null);
            return;
          }
          sessionStorage.setItem(key, "1");
        } catch {
          if (saleShownRef.current) {
            setStage(null);
            return;
          }
        }
        saleShownRef.current = true;
        showStage("sale");
        return;
      }
      const next = nextPaymentDropStage(paymentDropStageShown(readingId));
      if (!next) {
        setStage(null);
        return;
      }
      markPaymentDropStage(readingId, next);
      const target = next === 3 ? "review" : "save50";
      // A paywall closed in haste gets a beat before the offer popup appears:
      // shown instantly, most readers tap it away unread within a second.
      // If the paywall was reopened during the pause, wait one more beat
      // instead of force-closing the modal they just opened.
      // (Back-out path passes delaySave50Ms=0 now: popup shows immediately
      // and its own 8s close-hold provides the reading time.)
      if (target === "save50" && delaySave50Ms > 0) {
        if (offerTimerRef.current) window.clearTimeout(offerTimerRef.current);
        const tryShow = () => {
          offerTimerRef.current = null;
          if (!aliveRef.current || !activeRef.current || unlockedRef.current) return;
          if (document.querySelector('[aria-modal="true"]')) {
            offerTimerRef.current = window.setTimeout(tryShow, delaySave50Ms);
            return;
          }
          showStage("save50");
        };
        offerTimerRef.current = window.setTimeout(tryShow, delaySave50Ms);
        return;
      }
      showStage(target);
    },
    [readingId, showStage],
  );

  const check = useCallback(
    async (fromReturnRedirect = false) => {
      if (!activeRef.current || busyRef.current) return;
      const saved = readPendingOrder(readingId);
      if (!saved) {
        if (fromReturnRedirect) advanceFlow();
        return;
      }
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
          // Network failure or timeout: treat it as still pending so the
          // reader still gets the offer instead of a silent dead end.
        } finally {
          window.clearTimeout(timeout);
        }
        if (!aliveRef.current) return;
        if (status === "PAID") {
          clearPendingOrder(saved.orderId);
          clearPaymentDropStage(readingId); clearSave50Offer(readingId);
          if (!unlockedRef.current) {
            unlockedRef.current = true;
            setStage(null);
            onUnlockedRef.current();
          }
          return;
        }
        // Paid amount mismatch: leave the report locked and let the payment
        // help link handle it rather than asking the reader to pay again.
        if (status === "MISMATCH") return;
        if (status === "failed" || status === "FAILED") {
          // The gateway definitively failed this order — clear it so the
          // reader can retry, then continue the ladder.
          clearPendingOrder(saved.orderId);
          advanceFlow();
          return;
        }
        // Pending/unknown: the return-page redirect (`?payment_drop=1`) always
        // advances one step. A bfcache / focus restore of the same pending
        // order advances only once so one return cannot skip a stage.
        if (fromReturnRedirect || !saved.noticeShownAt) {
          markPendingOrderNoticeShown(saved.orderId);
          advanceFlow();
        }
      } finally {
        busyRef.current = false;
      }
    },
    [readingId, advanceFlow],
  );

  // Mount check covers a normal Back navigation (fresh page load); pageshow
  // covers a bfcache restore, and visibility/focus cover returning from the
  // PhonePe app. `?payment_drop=1` is set by the return page redirect when the
  // saved pending order is unavailable.
  useEffect(() => {
    if (!active) return;
    let dropFlag = false;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("payment_drop") === "1") {
        dropFlag = true;
        url.searchParams.delete("payment_drop");
        window.history.replaceState({}, "", url.toString());
      }
    } catch {
      // Ignore URL parsing errors.
    }
    const timer = window.setTimeout(() => void check(dropFlag), 0);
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

  // Any paywall modal dismissed without paying continues the ladder. Paid
  // paths call the caller's onClose directly and never emit this event.
  // The ₹51 popup appears immediately on the back-out (no delay); the
  // 8-second close-hold inside the popup does the reading time instead.
  useEffect(
    () =>
      onPaywallDismissed((id) => {
        if (id !== readingId || !activeRef.current || unlockedRef.current) return;
        advanceFlow();
      }),
    [readingId, advanceFlow],
  );

  // Countdown ticks against the wall clock so it stays accurate after the tab
  // is backgrounded or restored from bfcache.
  useEffect(() => {
    if (stage !== "save50") return;
    const id = window.setInterval(() => setNowTick(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [stage]);

  // The ₹51 popup cannot be waved away in the first 8 seconds: the ✕ and
  // "नहीं, धन्यवाद" buttons unlock only once the hold ends, and a hardware
  // Back press is swallowed (history pushed over the popup) instead of
  // leaving the page unread. The claim button stays available throughout.
  const offerShownAtRef = useRef(0);
  const [closeUnlocked, setCloseUnlocked] = useState(false);
  const [closeLeft, setCloseLeft] = useState(8);
  useEffect(() => {
    if (stage !== "save50" && stage !== "sale") return;
    offerShownAtRef.current = Date.now();
    setCloseUnlocked(false);
    setCloseLeft(8);
    const id = window.setInterval(() => {
      const left = Math.ceil((offerShownAtRef.current + 8_000 - Date.now()) / 1000);
      setCloseLeft(Math.max(0, left));
      if (left <= 0) {
        setCloseUnlocked(true);
        window.clearInterval(id);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage !== "save50" && stage !== "sale") return;
    window.history.pushState(null, "", window.location.href);
    const onPop = () => {
      if (Date.now() - offerShownAtRef.current < 8_000) {
        // Swallow the Back press: stay on the offer and keep the guard up.
        window.history.pushState(null, "", window.location.href);
      } else {
        trackEvent("offer_dismiss", readingId, stage === "sale" ? { source: "sale_backout" } : { coupon: SAVE50_CODE });
        setStage(null);
        advanceFlow();
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [stage, advanceFlow, readingId]);

  const dismissOffer = useCallback(() => {
    trackEvent("offer_dismiss", readingId, stage === "sale" ? { source: "sale_backout" } : { coupon: SAVE50_CODE });
    setStage(null);
    advanceFlow();
  }, [advanceFlow, readingId, stage]);

  useEffect(() => {
    if (stage !== "save50" && stage !== "sale") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && closeUnlocked) dismissOffer();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [stage, dismissOffer, closeUnlocked]);

  /**
   * Sale back-out claim: one tap from the popup to the PhonePe payment page,
   * using the WhatsApp number saved at reading creation — no re-opening the
   * long paywall and no retyping. Without a saved number, fall back to the
   * paywall (which asks for the number at the top). Server floors the price
   * at the sale price, so no coupon is sent.
   */
  const claimSaleBackout = useCallback(async () => {
    if (claiming) return;
    trackEvent("offer_claim", readingId, { price: PDF_PRICE_SALE, source: "sale_backout" });
    setClaimError(null);
    setClaiming(true);
    try {
      const phone = (window.localStorage.getItem("hr-whatsapp") || "").replace(/\D/g, "").slice(0, 10);
      if (!/^[6-9]\d{9}$/.test(phone)) {
        setClaiming(false);
        setStage(null);
        onOpenPaywallRef.current();
        return;
      }
      const res = await fetch("/api/payments/phonepe/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          plan: "pro",
          phone,
          whatsappOptIn: false,
          pattern: resolveReportPattern(new URLSearchParams(window.location.search).get("pattern")),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        orderId?: string;
        redirectUrl?: string;
        amount?: number;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.orderId || !data.redirectUrl) {
        setClaimError(
          data.error ||
            L({
              en: "Could not start the payment just now. Please try again.",
              hi: "अभी पेमेंट शुरू नहीं हो सका। कृपया दोबारा कोशिश करें।",
            }),
        );
        setClaiming(false);
        return;
      }
      // So the return-page check can verify this order and unlock on return.
      savePendingOrder({
        orderId: data.orderId,
        readingId,
        plan: "pro",
        amount: data.amount ?? PDF_PRICE_SALE,
        phone,
      });
      window.location.assign(data.redirectUrl);
    } catch {
      setClaimError(
        L({
          en: "Could not start the payment just now. Please check your connection and try again.",
          hi: "अभी पेमेंट शुरू नहीं हो सका। इंटरनेट जाँचकर दोबारा कोशिश करें।",
        }),
      );
      setClaiming(false);
    }
  }, [claiming, readingId, L]);

  const claimOffer = useCallback(async () => {
    if (!stage || stage === "review" || claiming) return;
    if (stage === "sale") {
      void claimSaleBackout();
      return;
    }
    if (endsAt - Date.now() <= 0) return;
    const offer = OFFERS[stage];
    trackEvent("offer_claim", readingId, { coupon: offer.coupon, price: offerPrice(offer.coupon) });
    setClaimError(null);

    // Claim = open the reader's own UPI app straight at the ₹51 intent.
    // The server creates the direct-UPI order and returns a finished
    // upi://pay link; the browser hands off immediately so the reader can
    // enter their PIN in GPay/PhonePe/Paytm without any extra screen.
    setClaiming(true);
    try {
      const res = await fetch("/api/payments/upi/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          plan: "pro",
          pattern: resolveReportPattern(new URLSearchParams(window.location.search).get("pattern")),
          coupon: offer.coupon,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        paymentId?: string;
        intent?: string;
        confirmAfterMs?: number;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.paymentId || !data.intent) {
        setClaimError(
          data.error ||
            L({
              en: "Could not start the offer payment just now. Please try again.",
              hi: "अभी ऑफ़र का पेमेंट शुरू नहीं हो सका। कृपया दोबारा कोशिश करें।",
            }),
        );
        setClaiming(false);
        return;
      }
      const pending = {
        paymentId: data.paymentId,
        readingId,
        plan: "pro",
        startedAt: Date.now(),
        confirmAfterMs: data.confirmAfterMs ?? 120_000,
      };
      savePendingUpi(pending);
      // The reading page's recovery hook finishes the confirmation when the
      // reader returns (and on reloads), so no local timer is needed here.
      void pending;
      window.location.href = data.intent;
    } catch {
      setClaimError(
        L({
          en: "Could not start the offer payment just now. Please check your connection and try again.",
          hi: "अभी ऑफ़र का पेमेंट शुरू नहीं हो सका। इंटरनेट जाँचकर दोबारा कोशिश करें।",
        }),
      );
      setClaiming(false);
    }
  }, [claiming, L, stage, endsAt, readingId, claimSaleBackout]);

  if (!active) return null;

  const offerStage: OfferStage | null = stage === "save50" ? stage : null;

  // Sale back-out popup: same ready report at the same ₹51 sale price — the
  // point is a second, one-tap chance, not a further discount. Close is held
  // 8s like the SAVE50 popup so it cannot be waved away unread; the claim
  // button stays live throughout.
  if (typeof document !== "undefined" && stage === "sale") {
    return createPortal(
      <div
        className="fixed inset-0 z-[125] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        onClick={() => {
          if (closeUnlocked) dismissOffer();
        }}
        role="presentation"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-drop-sale-title"
          onClick={(event) => event.stopPropagation()}
          className="glass-strong relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-gold-400/35 p-6 text-center shadow-2xl sm:max-w-md sm:rounded-3xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
              <Gift className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={dismissOffer}
              disabled={!closeUnlocked}
              className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              aria-label={
                closeUnlocked
                  ? L({ en: "Close", hi: "बंद करें" })
                  : L({ en: "Close unlocks in a few seconds", hi: "बंद करना कुछ सेकंड में खुलेगा" })
              }
              title={closeUnlocked ? undefined : L({ en: "Close unlocks shortly", hi: "बंद करना कुछ देर में खुलेगा" })}
            >
              {closeUnlocked ? (
                <X className="h-5 w-5" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center font-mono text-[11px] font-bold tabular-nums">
                  {closeLeft}
                </span>
              )}
            </button>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
            ✦ {L({ en: "Your report is ready", hi: "आपकी रिपोर्ट तैयार है" })}
          </p>
          <h3 id="payment-drop-sale-title" className="mt-2 font-display text-xl leading-snug text-white sm:text-2xl">
            {L({
              en: "Wait — unlock the full report for just ₹51",
              hi: "रुकिए — पूरी रिपोर्ट मात्र ₹51 में unlock करें",
            })}
          </h3>

          <div className="mt-4 rounded-2xl border border-gold-400/35 bg-gold-400/[0.08] px-4 py-4">
            <p className="flex items-baseline justify-center gap-2.5">
              <span className="font-display text-xl text-slate-400 line-through decoration-rose-400/80 decoration-2">
                ₹{PDF_PRICE_REGULAR}
              </span>
              <span className="font-display text-4xl gold-text">₹{PDF_PRICE_SALE}</span>
            </p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-gold-50">
              {L({
                en: `New Year price till 7 January — from 8 January it becomes ₹${PDF_PRICE_REGULAR}. The PDF appears on this page right after payment.`,
                hi: `नए साल का दाम 7 जनवरी तक — 8 जनवरी से ₹${PDF_PRICE_REGULAR} हो जाएगा। भुगतान के तुरंत बाद PDF इसी पेज पर मिलेगी।`,
              })}
            </p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {L({
              en: "Secure payment · GPay / PhonePe / Paytm · instant PDF, WhatsApp help if needed.",
              hi: "सुरक्षित भुगतान · GPay / PhonePe / Paytm · PDF तुरंत, ज़रूरत पड़े तो WhatsApp सहायता।",
            })}
          </p>

          {claimError && (
            <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs leading-relaxed text-rose-200">
              {claimError}
            </p>
          )}

          <button
            type="button"
            onClick={() => void claimOffer()}
            disabled={claiming}
            className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {claiming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
            {claiming
              ? L({ en: "Opening secure payment…", hi: "सुरक्षित पेमेंट खुल रहा है…" })
              : L({
                  en: `Unlock now — ₹${PDF_PRICE_SALE}`,
                  hi: `अभी Unlock करें — ₹${PDF_PRICE_SALE}`,
                })}
          </button>

          <button
            type="button"
            onClick={dismissOffer}
            disabled={!closeUnlocked}
            className="mt-3 w-full rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {closeUnlocked
              ? L({ en: "Not now", hi: "अभी नहीं" })
              : L({ en: `Please wait ${closeLeft}s…`, hi: `कृपया ${closeLeft} सेकंड रुकें…` })}
          </button>
        </div>
      </div>,
      document.body,
    );
  }

  if (typeof document !== "undefined" && offerStage) {
    const offer = OFFERS[offerStage];
    const price = offerPrice(offer.coupon);
    const remainingMs = Math.max(0, endsAt - nowTick);
    const expired = remainingMs <= 0;
    const totalSeconds = Math.ceil(remainingMs / 1000);
    const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const ss = String(totalSeconds % 60).padStart(2, "0");

    return createPortal(
      <div
        className="fixed inset-0 z-[125] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        onClick={() => {
          if (closeUnlocked) dismissOffer();
        }}
        role="presentation"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-drop-title"
          onClick={(event) => event.stopPropagation()}
          className="glass-strong relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-gold-400/35 p-6 text-center shadow-2xl sm:max-w-md sm:rounded-3xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
              <Gift className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={dismissOffer}
              disabled={!closeUnlocked}
              className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              aria-label={
                closeUnlocked
                  ? L({ en: "Close", hi: "बंद करें" })
                  : L({ en: "Close unlocks in a few seconds", hi: "बंद करना कुछ सेकंड में खुलेगा" })
              }
              title={closeUnlocked ? undefined : L({ en: "Close unlocks shortly", hi: "बंद करना कुछ देर में खुलेगा" })}
            >
              {closeUnlocked ? (
                <X className="h-5 w-5" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center font-mono text-[11px] font-bold tabular-nums">
                  {closeLeft}
                </span>
              )}
            </button>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
            ✦{" "}
            {L({ en: "Final offer for you", hi: "आपके लिए आखिरी ऑफ़र" })}
          </p>
          <h3 id="payment-drop-title" className="mt-2 font-display text-xl leading-snug text-white sm:text-2xl">
            {L({
              en: "Wait! 50% off — Pro report for just ₹51",
              hi: "रुकिए! 50% छूट — Pro रिपोर्ट मात्र ₹51 में",
            })}
          </h3>

          <div className="mt-4 rounded-2xl border border-gold-400/35 bg-gold-400/[0.08] px-4 py-4">
            <p className="flex items-baseline justify-center gap-2.5">
              <span className="font-display text-xl text-slate-400 line-through decoration-rose-400/80 decoration-2">
                ₹{PDF_PRICE_REGULAR}
              </span>
              <span className="font-display text-4xl gold-text">₹{price}</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                {L({ en: "50% OFF", hi: "50% छूट" })}
              </span>
            </p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-gold-50">
              {L({
                en: `50% off — now not ₹${PDF_PRICE_REGULAR}, just ₹${PDF_PRICE_SALE} for the Pro report`,
                hi: `50% छूट — अब ₹${PDF_PRICE_REGULAR} नहीं, मात्र ₹${PDF_PRICE_SALE} में Pro रिपोर्ट`,
              })}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-400">
              {L({
                en: `${offer.coupon} applied automatically`,
                hi: `${offer.coupon} अपने आप लागू`,
              })}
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
                {L({ en: "This offer has expired", hi: "यह ऑफ़र समाप्त हो गया है" })}
              </span>
            ) : (
              <span className="text-sm font-medium">
                {L({ en: "Offer ends in", hi: "ऑफ़र समाप्त होने में" })}{" "}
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
              : L({
                  en: `Pay Now — ₹${price}`,
                  hi: `अभी भुगतान करें — ₹${price}`,
                })}
          </button>

          {expired && (
            <button
              type="button"
              onClick={() => {
                setStage(null);
                onOpenPaywallRef.current();
              }}
              className="mt-3 w-full rounded-full border border-gold-400/40 bg-gold-400/[0.06] px-5 py-2.5 text-sm font-medium text-gold-100 transition hover:border-gold-400/70 hover:bg-gold-400/10"
            >
              {L({ en: `Pay regular price — ₹${PDF_PRICE_REGULAR}`, hi: `सामान्य कीमत पर भुगतान करें — ₹${PDF_PRICE_REGULAR}` })}
            </button>
          )}

          <button
            type="button"
            onClick={dismissOffer}
            disabled={!closeUnlocked}
            className="mt-3 w-full rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {closeUnlocked
              ? L({ en: "No thanks", hi: "नहीं, धन्यवाद" })
              : L({ en: `Please wait ${closeLeft}s…`, hi: `कृपया ${closeLeft} सेकंड रुकें…` })}
          </button>
        </div>
      </div>,
      document.body,
    );
  }

  // Final stage of the drop ladder: a private review/feedback ask.
  return (
    <PaymentRecovery
      key={`drop-review-${reviewSeq}`}
      open={stage === "review"}
      initialStage="form"
      hideBack
      readingId={readingId}
      fullName={fullName}
      onClose={() => setStage(null)}
      onRetry={() => {}}
    />
  );
}
