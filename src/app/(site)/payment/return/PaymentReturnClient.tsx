"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock3, Download, ExternalLink, Loader2, XCircle } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui";
import { BOOK_DOWNLOAD_URL, BOOK_DRIVE_URL } from "@/lib/flags";
import type { PaidPlan } from "@/lib/plans";
import { PaymentHelpButton } from "@/components/reading/PaymentHelp";

interface VerifyResponse {
  status?: string;
  plan?: PaidPlan;
  readingId?: string | null;
  error?: string;
}

/** Webhooks can arrive a moment after the redirect — poll a few times. */
const MAX_POLLS = 6;
const POLL_MS = 3000;

export default function PaymentReturnClient({ orderId }: { orderId: string }) {
  const { t, L } = useLang();
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const polls = useRef(0);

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
    if (!resolvedOrderId) return;
    try {
      // PayU and Cashfree orders have different id prefixes; each provider has
      // its own authoritative status endpoint.
      const endpoint = resolvedOrderId.startsWith("hrp_")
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

  useEffect(() => {
    if (!resolvedOrderId || checking) return;
    if (result?.status === "PAID" || result?.status === "MISMATCH") return;
    if (polls.current >= MAX_POLLS) return;
    const timer = window.setTimeout(() => {
      polls.current += 1;
      void check();
    }, POLL_MS);
    return () => window.clearTimeout(timer);
  }, [resolvedOrderId, checking, result, check]);

  const paid = result?.status === "PAID";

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
  const failed = result?.status === "MISMATCH" || result?.status === "EXPIRED" || result?.status === "TERMINATED" || result?.status === "failed";
  const isMembership = result?.plan === "membership";
  const isBook = result?.plan === "book";

  const successMessage = isBook
    ? L({
        en: "Payment received — your Dhandayak Tantrik Prayog book is ready. Download it below or open it in Google Drive.",
        hi: "भुगतान मिल गया — आपकी धनदायक तांत्रिक प्रयोग पुस्तक तैयार है। नीचे से डाउनलोड करें या Google Drive में खोलें।",
      })
    : isMembership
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

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="glass-strong rounded-3xl border border-gold-400/25 p-7 text-center sm:p-10">
        {!resolvedOrderId ? (
          <>
            <XCircle className="mx-auto h-12 w-12 text-rose-300" />
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{t.payReturn.missing}</p>
            <Link href="/reading" className="btn-gold mt-6 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm">
              {t.payReturn.open}
            </Link>
          </>
        ) : paid ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-300" />
            <h1 className="mt-4 font-display text-2xl text-white sm:text-3xl">{t.payReturn.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">{successMessage}</p>
            {isBook && (
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={BOOK_DOWNLOAD_URL}
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm"
                >
                  <Download className="h-4 w-4" />
                  {L({ en: "Download the book (PDF)", hi: "पुस्तक डाउनलोड करें (PDF)" })}
                </a>
                <a
                  href={BOOK_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
                >
                  <ExternalLink className="h-4 w-4" />
                  {L({ en: "Open in Google Drive", hi: "Google Drive में खोलें" })}
                </a>
              </div>
            )}
            <div className="mt-7 flex flex-col gap-3">
              {!isBook && (
                <a href={ctaHref} className="btn-gold inline-flex items-center justify-center rounded-full px-6 py-3 text-sm">
                  {ctaLabel}
                </a>
              )}
              <Link href="/" className="text-sm text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline">
                {t.payReturn.home}
              </Link>
            </div>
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
                      readingId: result?.readingId,
                      plan: result?.plan,
                      orderId: resolvedOrderId,
                      issue: "return_page",
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      polls.current = 0;
                      setChecking(true);
                      void check();
                    }}
                  >
                    {t.payReturn.again}
                  </Button>
                </>
              )}
              <Link href="/" className="text-sm text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline">
                {t.payReturn.home}
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
