"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui";
import type { PaidPlan } from "@/lib/plans";
import { PaymentHelpButton } from "@/components/reading/PaymentHelp";
import { readPendingOrder } from "@/lib/pending-order-client";

interface VerifyResponse {
  status?: string;
  plan?: PaidPlan;
  readingId?: string | null;
  error?: string;
}

/** Webhooks can arrive a moment after the redirect — poll a few times. */
const MAX_POLLS = 6;
const POLL_MS = 3000;

/**
 * The report the reader came from, when the status response has no readingId
 * yet. The checkout saves the pending order in localStorage and the reading id
 * in sessionStorage before leaving for the gateway.
 */
function fallbackReadingId(): string | null {
  if (typeof window === "undefined") return null;
  const pending = readPendingOrder();
  if (pending?.readingId) return pending.readingId;
  try {
    return window.sessionStorage.getItem("hr_order_reading");
  } catch {
    return null;
  }
}

export default function PaymentReturnClient({ orderId }: { orderId: string }) {
  const { t, L } = useLang();
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const [pollCount, setPollCount] = useState(0);
  const [savedReadingId, setSavedReadingId] = useState<string | null>(null);

  // Read browser storage after mount only, so the server-rendered HTML and the
  // first client render match.
  useEffect(() => {
    setSavedReadingId(fallbackReadingId());
  }, []);

  // If the URL has no order_id (Cashfree sometimes redirects without it), fall
  // back to the order id saved in sessionStorage when checkout was opened.
  const resolvedOrderId = useMemo(() => {
    if (orderId) return orderId;
    if (typeof sessionStorage !== "undefined") {
      return sessionStorage.getItem("hr_order_id") || undefined;
    }
    return undefined;
  }, [orderId]);

  const check = useCallback(async () => {
    if (!resolvedOrderId) {
      setChecking(false);
      return;
    }
    try {
      // PhonePe, PayU and Cashfree orders have different id prefixes; each
      // provider has its own authoritative status endpoint.
      const endpoint = resolvedOrderId.startsWith("hpp_")
        ? `/api/payments/phonepe/status?order_id=${encodeURIComponent(resolvedOrderId)}`
        : resolvedOrderId.startsWith("hrp_")
          ? `/api/payments/payu/status?order_id=${encodeURIComponent(resolvedOrderId)}`
          : `/api/payments/cashfree/verify?order_id=${encodeURIComponent(resolvedOrderId)}`;
      const res = await fetch(endpoint, { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as VerifyResponse;
      setResult(data);
    } catch {
      setResult({ status: "UNKNOWN" });
    } finally {
      setChecking(false);
    }
  }, [resolvedOrderId]);

  useEffect(() => {
    // Deferred by a tick: the effect only starts the request, state lands async.
    const timer = window.setTimeout(() => void check(), 0);
    return () => window.clearTimeout(timer);
  }, [check]);

  const paid = result?.status === "PAID";
  const mismatch = result?.status === "MISMATCH";
  const failed =
    mismatch ||
    result?.status === "EXPIRED" ||
    result?.status === "TERMINATED" ||
    result?.status === "failed" ||
    result?.status === "FAILED";

  useEffect(() => {
    if (!resolvedOrderId || checking) return;
    if (paid || failed) return;
    if (pollCount >= MAX_POLLS) return;
    const timer = window.setTimeout(() => {
      setPollCount((count) => count + 1);
      setChecking(true);
      void check();
    }, POLL_MS);
    return () => window.clearTimeout(timer);
  }, [resolvedOrderId, checking, paid, failed, pollCount, check]);

  // A paid report must open immediately. Use a full navigation (not a Next
  // <Link>) so the client router can never replay the pre-payment cached
  // reading, and pass `download=1` so the reading page starts the PDF download.
  useEffect(() => {
    if (!paid || !result?.readingId) return;
    const timer = window.setTimeout(() => {
      window.location.replace(`/reading/${result.readingId}?paid=1&download=1`);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [paid, result?.readingId]);

  // No completed payment (cancelled at the gateway, failed, or still pending):
  // send the reader back to their own report page with `payment_drop=1` so the
  // SAVE20 → SAVE50 → review ladder starts there instead of the home page.
  const reportId = result?.readingId ?? savedReadingId;
  const pollsExhausted = pollCount >= MAX_POLLS;
  const returnToReport =
    !paid &&
    !mismatch &&
    Boolean(reportId) &&
    (!resolvedOrderId || (!checking && (failed || pollsExhausted)));

  useEffect(() => {
    if (!returnToReport || !reportId) return;
    const timer = window.setTimeout(() => {
      window.location.replace(`/reading/${reportId}?payment_drop=1`);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [returnToReport, reportId]);

  const isMembership = result?.plan === "membership";

  const successMessage = isMembership
    ? L({
        en: "Payment received — your 30-day membership is active. New readings unlock automatically.",
        hi: "भुगतान मिल गया — आपकी 30-दिन की मेंबरशिप सक्रिय है। नई रीडिंग अपने आप अनलॉक होंगी।",
      })
    : result?.plan === "bundle" || result?.plan === "ultra"
      ? L({
          en: "Payment received — Pro, the complete Pro PDF and the OmniRush Granth library are unlocked.",
          hi: "भुगतान मिल गया — प्रो, पूरी प्रो PDF और ओमनीरश ग्रंथालय अनलॉक हैं।",
        })
      : t.payReturn.success;

  const ctaHref = isMembership
    ? "/membership"
    : result?.readingId
      ? `/reading/${result.readingId}?paid=1&download=1`
      : "/dashboard";
  const ctaLabel = isMembership
    ? L({ en: "View my membership", hi: "मेरी मेंबरशिप देखें" })
    : result?.readingId
      ? t.payReturn.open
      : t.dash.overview;

  const returningLabel = L({
    en: "Taking you back to your report…",
    hi: "आपकी रिपोर्ट पर वापस ले जा रहे हैं…",
  });

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="glass-strong rounded-3xl border border-gold-400/25 p-7 text-center sm:p-10">
        {!resolvedOrderId ? (
          <>
            {reportId ? (
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-gold-300" />
            ) : (
              <XCircle className="mx-auto h-12 w-12 text-rose-300" />
            )}
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {reportId ? returningLabel : t.payReturn.missing}
            </p>
            {!reportId && (
              <Link href="/reading" className="btn-gold mt-6 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm">
                {t.payReturn.open}
              </Link>
            )}
          </>
        ) : paid ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">{successMessage}</p>
            <div className="mt-7 flex flex-col gap-3">
              <a href={ctaHref} className="btn-gold inline-flex items-center justify-center rounded-full px-6 py-3 text-sm">
                {ctaLabel}
              </a>
            </div>
          </>
        ) : returnToReport ? (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-gold-300" />
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{returningLabel}</p>
          </>
        ) : (
          <>
            {checking ? (
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-gold-300" />
            ) : failed ? (
              <XCircle className="mx-auto h-12 w-12 text-rose-300" />
            ) : (
              <Clock3 className="mx-auto h-12 w-12 text-gold-300" />
            )}
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {checking ? t.payReturn.checking : failed ? t.payReturn.failed : t.payReturn.pending}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              {t.payReturn.help} <span className="font-mono text-slate-400">{resolvedOrderId}</span>
            </p>
            <div className="mt-7 flex flex-col items-center gap-3">
              {!checking && (
                <>
                  <PaymentHelpButton
                    className="max-w-sm"
                    details={{
                      readingId: result?.readingId ?? savedReadingId,
                      plan: result?.plan,
                      orderId: resolvedOrderId,
                      issue: "return_page",
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      setPollCount(0);
                      setChecking(true);
                      void check();
                    }}
                  >
                    {t.payReturn.again}
                  </Button>
                  {reportId && (
                    <Link
                      href={`/reading/${reportId}`}
                      className="text-sm text-gold-200 underline-offset-4 hover:text-gold-100 hover:underline"
                    >
                      {L({ en: "Back to my report", hi: "मेरी रिपोर्ट पर वापस जाएँ" })}
                    </Link>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
