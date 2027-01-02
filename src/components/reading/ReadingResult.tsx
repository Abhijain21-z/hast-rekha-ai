"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Copy, Crown, Sparkles, Moon, Sun, Star, ArrowRight, Info, Check, CheckCircle2, History, BarChart3, TrendingUp, Orbit, ScrollText, Hand, ListChecks, CalendarDays, MessageCircle, Target } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Badge, Card, cn } from "@/components/ui";
import { nakshatraAt, rashiAt, PANCHANG, tithiName } from "@/lib/content";
import { byLang } from "@/lib/i18n";
import { formatDegree } from "@/lib/format-degree";
import { formatDate, formatTime12, tzLabel, type ReadingDTO } from "@/lib/dto";
import { buildPalmReport, AREAS } from "@/lib/palm";
import { focusArea, parseFocus } from "@/lib/focus";
import { resolveReportPattern } from "@/lib/report-pattern";
import AdvancedChartPanel from "./AdvancedChart";
import { Gauge, LifeGraph, RadarChart, Tilt } from "./ReportCharts";
import PastSection from "./PastSection";
import DetailedSections from "./DetailedSections";
import FocusSection from "./FocusSection";
import PalmAnalysis from "./PalmAnalysis";
import MantraSection from "./MantraSection";
import PremiumSection from "./PremiumSection";
import RashifalPanel from "@/components/rashifal/RashifalPanel";
import RashifalTrinity from "@/components/rashifal/RashifalTrinity";
import { PdfDividerButton, ProGateButton, ProPaywallModal, downloadReport, type ProPlan } from "./ProPaywall";
import PaymentDropFlow from "./PaymentDropFlow";
import ExitIntentModal from "./ExitIntent";
import SocialProofToast from "./SocialProofToast";
import { readSave50Offer } from "@/lib/payment-drop-client";
import { YantraStrip } from "@/components/layout/YantraDecor";
import { ProReadMore, ProText } from "./ProTeaser";
import { PDF_PRICE } from "@/lib/flags";
import { trackEvent } from "@/lib/track-client";
import { copyToClipboard } from "@/lib/clipboard";
import {
  clearPendingUpi,
  confirmUpiPayment,
  readPendingUpi,
  upiRemainingMs,
} from "@/lib/upi-direct-client";
import FreeReading from "./FreeReading";
import PostPurchaseReview, { proReviewAsked } from "./free2/PostPurchaseReview";

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.55 } };
const AREA_COLORS = ["#fbbf24", "#fb7185", "#34d399", "#f5c242", "#60a5fa", "#c084fc", "#22d3ee", "#f97316"];

export default function ReadingResult({
  reading,
  backHref,
}: {
  reading: ReadingDTO;
  backHref?: string;
}) {
  const { t, L, lang, cl } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const freePattern = resolveReportPattern(searchParams.get("pattern"));
  // free3 reuses the free2 layout and the same "no duplicate bottom CTAs" rule.
  const isFree2 = freePattern === "free2" || freePattern === "free3";
  const r = reading.result;
  const rashi = rashiAt(r.moonRashi);
  const nak = nakshatraAt(r.nakshatra);
  const lagna = rashiAt(r.lagna);
  const sunV = rashiAt(r.sunSignVedic);
  const sunW = rashiAt(r.sunSignWestern);
  // Force text presentation for zodiac glyphs. Windows otherwise renders ♓ as
  // a purple emoji tile with a black border, which looked wrong in the PDF.
  const glyphText = (s: string) => `${s.replace(/\uFE0F/g, "")}\uFE0E`;
  const report = useMemo(
    () => buildPalmReport({ fullName: reading.fullName, birthDate: reading.birthDate, birthTime: reading.birthTime, palmSeed: reading.palmSeed, palmFeatures: reading.palmFeatures, result: r }),
    [reading.fullName, reading.birthDate, reading.birthTime, reading.palmSeed, reading.palmFeatures, r],
  );
  const [copied, setCopied] = useState(false);
  const [tech, setTech] = useState(false);
  const focus = parseFocus(reading.notes);
  const focusKey = focusArea(focus);

  // A print-open link forces every reveal section visible before the browser
  // opens the print dialog. Without this, sections below the fold stay at
  // opacity 0 and the saved PDF comes out half-empty. It is gated on the
  // server-side entitlement: an unpaid reading never auto-prints.
  useEffect(() => {
    if (!reading.premium) return;
    if (new URLSearchParams(window.location.search).get("print") !== "1") return;
    document.body.classList.add("hast-print");
    const timer = window.setTimeout(() => window.print(), 1200);
    return () => {
      window.clearTimeout(timer);
      document.body.classList.remove("hast-print");
    };
  }, [reading.premium]);
  // ₹{PDF_PRICE} "Pro" unlock: gates the PDF download/print buttons and the 5-year roadmap.
  // The server prop is the source of truth; the local flag only bridges the gap
  // between a verified payment and the refreshed server render.
  const [unlockedLocally, setUnlockedLocally] = useState(false);
  const pro = reading.premium || unlockedLocally;

  // 10-minute WhatsApp nudge. The server re-checks entitlement, consent, the
  // 10-minute age and duplicate sends, so a stale tab can never message a paid
  // reader or send the same reminder twice.
  useEffect(() => {
    if (pro) return;
    const created = Date.parse(reading.createdAt);
    const remaining = Number.isFinite(created) ? created + 10 * 60_000 - Date.now() : 10 * 60_000;
    const id = window.setTimeout(() => {
      void fetch(`/api/readings/${reading.id}/remind`, { method: "POST" }).catch(() => {});
    }, Math.max(3_000, remaining));
    return () => window.clearTimeout(id);
  }, [pro, reading.id, reading.createdAt]);

  // Funnel: one reading_view per report page load.
  useEffect(() => {
    trackEvent("reading_view", reading.id, { premium: reading.premium, pattern: freePattern });
  }, [reading.id, reading.premium, freePattern]);

  // Cashfree sends the buyer back to /reading/<id>?paid=1&download=1. Show a
  // success banner, start the PDF download as soon as the paid page renders,
  // then drop the params so a refresh does not download it again.
  const [pdfState, setPdfState] = useState<"idle" | "preparing" | "done">("idle");
  const downloadPdf = useCallback(async () => {
    setPdfState("preparing");
    const ok = await downloadReport(reading.id);
    setPdfState(ok ? "done" : "idle");
    if (ok) window.setTimeout(() => setPdfState("idle"), 8000);
  }, [reading.id]);

  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => {
    if (!reading.premium) return;
    const url = new URL(window.location.href);
    const paidParam = url.searchParams.get("paid") === "1";
    const downloadParam = url.searchParams.get("download") === "1";
    if (!paidParam && !downloadParam) return;
    if (paidParam) setJustPaid(true);
    if (downloadParam) {
      url.searchParams.delete("download");
      url.searchParams.delete("paid");
      window.history.replaceState({}, "", url.toString());
      const timer = window.setTimeout(() => void downloadPdf(), 900);
      return () => window.clearTimeout(timer);
    }
    url.searchParams.delete("paid");
    window.history.replaceState({}, "", url.toString());
  }, [reading.premium, reading.id, downloadPdf]);

  // Every "choose Pro" button on the free page opens this paywall. It must never
  // set `pro` directly — only a server-verified payment may do that.
  const [paywallPlan, setPaywallPlan] = useState<ProPlan | null>(null);
  // SAVE20 / SAVE50 are handed over by the payment-drop offers so the
  // paywall opens already priced at the discounted amount (the server still
  // re-validates the code).
  const [paywallCoupon, setPaywallCoupon] = useState<string | null>(null);
  // free2: ask for a review once, right after a successful Pro purchase.
  const [reviewOpen, setReviewOpen] = useState(false);
  const openPaywall = (plan: ProPlan = "pro", coupon?: string) => {
    setPaywallCoupon(coupon ?? null);
    setPaywallPlan(plan);
  };
  const closePaywall = () => {
    setPaywallPlan(null);
    setPaywallCoupon(null);
  };

  // Persistent SAVE50 sticky offer: while the back-out window is alive, the
  // bottom bar keeps the ₹51 price with a live countdown (even after the
  // popup is dismissed), so the discount never has to be re-earned.
  const [offerEndsAt, setOfferEndsAt] = useState<number | null>(null);
  const [offerNow, setOfferNow] = useState(() => Date.now());
  useEffect(() => {
    if (pro) return;
    const sync = () => {
      const exp = readSave50Offer(reading.id);
      setOfferEndsAt((prev) => (prev === exp ? prev : exp));
      if (exp) setOfferNow(Date.now());
    };
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [pro, reading.id]);
  const offerRemainMs = offerEndsAt ? Math.max(0, offerEndsAt - offerNow) : 0;
  const offerMm = String(Math.floor(offerRemainMs / 60000)).padStart(2, "0");
  const offerSs = String(Math.floor((offerRemainMs % 60000) / 1000)).padStart(2, "0");

  // The browser's own Ctrl+P must not print an unpaid report either. The
  // beforeprint hook swaps the report for a paywall notice in the print output.
  useEffect(() => {
    if (pro) return;
    const lock = () => document.body.classList.add("print-locked");
    const release = () => document.body.classList.remove("print-locked");
    window.addEventListener("beforeprint", lock);
    window.addEventListener("afterprint", release);
    return () => {
      window.removeEventListener("beforeprint", lock);
      window.removeEventListener("afterprint", release);
      document.body.classList.remove("print-locked");
    };
  }, [pro]);

  // A payment can land from another tab (or from a repaired webhook) while this
  // page is already open. The derived `pro` value keeps the client gate in sync
  // with the server prop, so a paid report can never fall back to the paywall.

  // While the report is locked, a sticky buy bar owns the bottom edge. Flag it so
  // the ambient-music button can move up instead of covering the bar.
  useEffect(() => {
    if (pro) return;
    document.body.dataset.stickyCta = "1";
    return () => {
      delete document.body.dataset.stickyCta;
    };
  }, [pro]);

  // Restoring the page from the browser's back/forward cache must re-fetch the
  // entitlement too; otherwise the old pre-payment HTML is replayed.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) router.refresh();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [router]);

  // Refresh the server props after an unlock, so an Ultra purchase reveals the
  // book card and the scroll asks stop for good. The paid PDF starts
  // downloading immediately — the server route re-checks `premium` first.
  const unlockPro = useCallback(() => {
    setUnlockedLocally(true);
    setJustPaid(true);
    router.refresh();
    void downloadPdf();
  }, [downloadPdf, router]);

  // free2: after a successful purchase, ask for a review once — after the PDF
  // download has started, so the reader first sees the payoff.
  useEffect(() => {
    if (!isFree2 || !pro || !justPaid) return;
    if (proReviewAsked(reading.id)) return;
    const timer = window.setTimeout(() => setReviewOpen(true), 3200);
    return () => window.clearTimeout(timer);
  }, [isFree2, pro, justPaid, reading.id]);

  // A direct-UPI payment confirms on a timer in the paywall. If the reader
  // reloads, closes the modal, or returns from the UPI app after that timer was
  // lost, finish the same confirmation here. The server enforces the 10-second
  // wait, so this can never unlock early.
  useEffect(() => {
    if (reading.premium) {
      clearPendingUpi(undefined, reading.id);
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    const check = async () => {
      const pending = readPendingUpi(reading.id);
      if (!pending || cancelled) return;
      const wait = upiRemainingMs(pending);
      if (wait > 0) {
        timer = window.setTimeout(() => void check(), wait + 250);
        return;
      }
      const res = await confirmUpiPayment(pending.paymentId);
      if (cancelled) return;
      if (res.ok && res.status === "PAID") {
        clearPendingUpi(pending.paymentId);
        unlockPro();
      } else if (res.status === "PENDING" && res.retryAfterMs) {
        timer = window.setTimeout(() => void check(), res.retryAfterMs + 300);
      }
    };
    void check();
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reading.id, reading.premium, unlockPro]);
  const GENDER_LABEL: Record<string, string> = { male: t.form.male, female: t.form.female, trans: t.form.trans };

  async function copyLink() {
    const ok = await copyToClipboard(window.location.href);
    if (!ok) {
      // Clipboard blocked (in-app browser, denied permission). Let the reader
      // copy the link by hand instead of leaving the button dead.
      window.prompt(L({ en: "Copy this link", hi: "यह लिंक कॉपी करें" }), window.location.href);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const nav = [
    ...(focus
      ? [{ id: "sec-focus", label: L({ en: "Your main problem", hi: "आपकी मुख्य समस्या" }), icon: Target }]
      : []),
    { id: "sec-past", label: t.report.past.split(" — ")[0], icon: History },
    { id: "sec-scores", label: t.report.scores, icon: BarChart3 },
    { id: "sec-graph", label: t.report.graph, icon: TrendingUp },
    { id: "sec-rashi", label: t.result.moonSign, icon: Orbit },
    ...(r.advanced ? [{ id: "sec-kundli", label: L({ en: "Kundli", hi: "कुंडली" }), icon: Orbit }] : []),
    { id: "sec-rashifal", label: L({ en: "Rashifal", hi: "राशिफल" }), icon: CalendarDays },
    { id: "sec-detailed", label: t.report.detailed, icon: ScrollText },
    { id: "sec-palm", label: t.report.palmFull, icon: Hand },
    { id: "sec-suggest", label: t.report.suggestions, icon: ListChecks },
    { id: "sec-mantra", label: t.mantra.nav, icon: Sparkles },
  ];

  // The printed report opens with a proper cover. Only the details the reader
  // actually supplied (plus the derived birth chart) belong on it.
  const coverFacts: { label: string; value: string }[] = [
    { label: L({ en: "Date of birth", hi: "जन्म तिथि" }), value: formatDate(reading.birthDate, cl) },
    { label: L({ en: "Time of birth", hi: "जन्म समय" }), value: reading.timeUnknown ? "12:00 PM (~)" : formatTime12(reading.birthTime) },
    { label: L({ en: "Place of birth", hi: "जन्म स्थान" }), value: reading.placeName },
    { label: L({ en: "Coordinates", hi: "निर्देशांक" }), value: `${reading.latitude.toFixed(2)}, ${reading.longitude.toFixed(2)}` },
    { label: L({ en: "Time zone", hi: "समय क्षेत्र" }), value: tzLabel(reading.tzOffset) },
    { label: L({ en: "Moon sign", hi: "चंद्र राशि" }), value: `${L(rashi.name)} (${glyphText(rashi.symbol)})` },
    { label: L({ en: "Nakshatra", hi: "नक्षत्र" }), value: `${L(nak.name)} · ${t.result.pada} ${r.pada}` },
    { label: L({ en: "Ascendant", hi: "लग्न" }), value: L(lagna.name) },
  ];
  if (reading.gender) {
    coverFacts.push({ label: L({ en: "Gender", hi: "लिंग" }), value: GENDER_LABEL[reading.gender] ?? reading.gender });
  }
  if (reading.married !== null) {
    coverFacts.push({ label: L({ en: "Marital status", hi: "वैवाहिक स्थिति" }), value: reading.married ? t.form.marriedYes : t.form.marriedNo });
  }
  const coverSections = [
    ...nav.filter((n) => n.id !== "sec-rashifal").map((n) => n.label),
    t.premium.title || L({ en: "Five-year roadmap", hi: "पाँच वर्षीय रोडमैप" }),
  ];

  return (
    <>
      {/* Print-only paywall. A browser Ctrl+P on an unpaid reading prints this
          notice instead of the report (see the beforeprint hook above). */}
      <div className="print-locked-notice">
        <p className="print-locked-kicker">HAST REKHA AI · VEDIC ASTROLOGY</p>
        <h1 className="print-locked-title">
          {L({ en: "This report is locked", hi: "यह रिपोर्ट अभी लॉक है" })}
        </h1>
        <p className="print-locked-text">
          {L({
            en: "Your Complete Vedic Report has not been unlocked yet, so it cannot be printed or saved as a PDF. Complete the Guru Dakshina payment to unlock the full report and download it instantly.",
            hi: "आपकी पूरी वैदिक रिपोर्ट अभी अनलॉक नहीं हुई है, इसलिए इसे प्रिंट या PDF में सेव नहीं किया जा सकता। पूरी रिपोर्ट अनलॉक करने और तुरंत डाउनलोड करने के लिए गुरु दक्षिणा का भुगतान पूरा करें।",
          })}
        </p>
        <p className="print-locked-text">
          {L({
            en: "Your complete Vedic kundli report is ready. Open your reading on hastrekhaai.online and tap “Get your complete Vedic kundli report”.",
            hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट तैयार है। hastrekhaai.online पर अपनी रीडिंग खोलें और “अपनी पूरी वैदिक कुंडली रिपोर्ट लें” पर टैप करें।",
          })}
        </p>
        <p className="print-locked-url">www.hastrekhaai.online</p>
      </div>
      <div className={cn("report-shell mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8", !pro && "pb-32")}>
      {/* Post-payment confirmation: the report below is already unlocked and the
          Pro PDF download starts on its own. A manual button covers browsers
          that block programmatic downloads. */}
      {justPaid && pro && (
        <div className="no-print mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-5 py-4 text-sm leading-relaxed text-emerald-50">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <div>
            <p className="font-semibold">
              {L({ en: "Payment successful — Pro unlocked!", hi: "भुगतान सफल — Pro अनलॉक हो गया!" })}
            </p>
            <p className="mt-1 text-emerald-100/90">
              {pdfState === "preparing"
                ? L({ en: "Preparing your Complete Vedic Report — it will download automatically in a few seconds.", hi: "आपकी पूरी वैदिक रिपोर्ट तैयार हो रही है — कुछ सेकंड में ऑटोमैटिक डाउनलोड शुरू हो जाएगा।" })
                : pdfState === "done"
                  ? L({ en: "Complete Vedic Report downloaded — enjoy your report.", hi: "पूरी वैदिक रिपोर्ट डाउनलोड हो गई — अपनी रिपोर्ट का आनंद लें।" })
                  : L({
                      en: "Your complete Vedic report is open below and the PDF download has started. If it did not start, tap the button.",
                      hi: "आपकी पूरी वैदिक रिपोर्ट नीचे खुल गई है और PDF डाउनलोड शुरू हो गया है। अगर डाउनलोड शुरू न हुआ हो तो नीचे बटन दबाएँ।",
                    })}
            </p>
            <button
              type="button"
              onClick={() => void downloadPdf()}
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-400/15 px-4 py-2 text-xs font-semibold text-emerald-50 transition hover:bg-emerald-400/25"
            >
              <Check className="h-3.5 w-3.5" />
              {L({ en: "Download Complete Vedic Report", hi: "पूरी वैदिक रिपोर्ट डाउनलोड करें" })}
            </button>
          </div>
        </div>
      )}
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="print-cover glass-strong relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="screen-cover relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.result.title}</p>
            <p className="mt-3 text-sm text-slate-400">{t.result.preparedFor}</p>
            <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl md:text-5xl">{reading.fullName}</h1>
            <p className="mt-3 text-sm text-slate-300">
              {t.result.born} <span className="text-white">{formatDate(reading.birthDate, cl)}</span> · {t.result.at}{" "}
              <span className="text-white">{reading.timeUnknown ? "12:00 PM (~)" : formatTime12(reading.birthTime)}</span> · {t.result.in}{" "}
              <span className="text-white">{reading.placeName}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge>Lahiri · {r.ayanamsa.toFixed(2)}°</Badge>
              <Badge>{tzLabel(reading.tzOffset)}</Badge>
              <Badge>{reading.latitude.toFixed(2)}, {reading.longitude.toFixed(2)}</Badge>
              <Badge>{L(report.shape.name)}</Badge>
              {reading.gender && <Badge>{GENDER_LABEL[reading.gender]}</Badge>}
              {reading.married !== null && <Badge>{reading.married ? t.form.marriedYes : t.form.marriedNo}</Badge>}
            </div>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 hover:border-gold-400/50">
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />} {copied ? t.result.copied : t.result.share}
            </button>
            {pro && (
              <ProGateButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} label={t.result.print} icon="print" />
            )}
            <Link href={backHref ?? "/reading"} className="btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm">
              {backHref ? t.result.backDash : t.result.newReading} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Print-only cover: clean A4 first page, with the details the reader
            supplied and a short contents list. Hidden on the website. */}
        {pro && (
        <div className="print-only print-cover-sheet">
          <p className="print-cover-kicker">HAST REKHA AI · VEDIC ASTROLOGY</p>
          <p className="print-cover-label">{t.result.preparedFor}</p>
          <h1 className="print-cover-name">{reading.fullName}</h1>
          <p className="print-cover-title">✦ {t.result.title}</p>
          <div className="print-cover-rule" />
          <dl className="print-cover-details">
            {coverFacts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="print-cover-contents">
            <p className="print-cover-contents-title">{L({ en: "Inside this report", hi: "इस रिपोर्ट में" })}</p>
            <ol>
              {coverSections.map((label, i) => (
                <li key={`${label}-${i}`}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
          <p className="print-cover-note">
            {L({
              en: "Private & confidential · Prepared from the birth details and palm inputs supplied by the reader.",
              hi: "निजी और गोपनीय · पाठक द्वारा दी गई जन्म जानकारी और हस्तरेखा के आधार पर तैयार।",
            })}
          </p>
          <p className="print-cover-id">Report ID · {reading.id} &nbsp;|&nbsp; Generated · {formatDate(reading.createdAt.slice(0, 10), cl)}</p>
        </div>
        )}
      </motion.div>

      <div className="mb-2 mt-6 text-center">
        <p className="font-display text-sm tracking-wide text-gold-300 sm:text-base">ॐ नमो भगवते वासुदेवाय</p>
      </div>

      {!pro && (
        <div className="mx-auto mb-8 max-w-3xl rounded-3xl border border-gold-400/25 bg-gold-400/[0.06] p-5 text-center sm:p-6">
          <p className="font-display text-lg text-white sm:text-xl">Namaste {reading.fullName.trim().split(/\s+/)[0]} ji — आपका स्वागत है 🙏</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            हृदय से धन्यवाद कि आप यहाँ आए और हमें सेवा का अवसर दिया। Thank you so much! आप बहुत सुंदर और नेक-दिल व्यक्ति हैं। हो सकता है आप इस वक्त कुछ परेशानियों में हों — पर दोस्त, चिंता मत कीजिए, सब ठीक हो जाएगा। चलिए, जानते हैं आपकी हस्तरेखा और कुंडली आपके बारे में क्या कहती है…
          </p>
        </div>
      )}

      {!pro ? (
        <>
          <FreeReading
            reading={reading}
            report={report}
            focus={focus}
            onUnlock={(plan = "pro", coupon) => openPaywall(plan, coupon)}
          />
          {/* Bottom-of-free-reading CTAs: push the Pro plan again as free
              readers reach the end of the preview. */}
          {/* Free readers on free2 get one final nudge inside the layout itself. */}
          {!isFree2 &&
            [1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-8 flex flex-col items-center gap-2 rounded-2xl border-2 border-gold-400/30 bg-gold-400/5 p-5 sm:p-7 text-center sm:text-left"
            >
              <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300 sm:justify-start">
                <Crown className="h-4 w-4" />
                {L({
                  en: "Your complete Vedic kundli report is ready for you",
                  hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट आपके लिए तैयार है",
                })}
              </p>
              <h3 className="font-display text-xl text-white sm:text-2xl">
                {L({ en: "Click to know more", hi: "जानने के लिए क्लिक करें" })}
              </h3>
              <button
                type="button"
                onClick={() => openPaywall("pro")}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                {L({ en: `Get your complete Vedic kundli report – ₹${PDF_PRICE}`, hi: `अपनी पूरी वैदिक कुंडली रिपोर्ट लें – ₹${PDF_PRICE}` })}
              </button>
            </motion.div>
          ))}
        </>
      ) : (
        <>
      {/* The problem the reader came for is always the first prediction. */}
      <FocusSection focus={focus} report={report} readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* Big three */}
      <div className="print-only print-overview-heading">
        <p className="print-section-kicker">{L({ en: "Your birth chart", hi: "आपकी जन्म कुंडली" })}</p>
        <h2>{L({ en: "At a glance", hi: "एक नज़र में" })}</h2>
        <p className="print-section-intro">
          {L({
            en: "The three anchors of your reading: your Moon sign, birth Nakshatra, and Ascendant.",
            hi: "आपकी रीडिंग के तीन आधार: चंद्र राशि, जन्म नक्षत्र और लग्न।",
          })}
        </p>
      </div>
      <div className="print-overview mt-8 grid gap-4 md:grid-cols-3">
        {[
          { label: t.result.moonSign, glyph: glyphText(rashi.symbol), name: L(rashi.name), sub: `${formatDegree(r.moonDegree)} · ${t.result.lord}: ${L(rashi.lord)}`, extra: `${t.result.element}: ${L(rashi.element)}`, icon: Moon, delay: 0 },
          { label: t.result.nakshatra, glyph: "✦", name: L(nak.name), sub: `${t.result.pada} ${r.pada} · ${t.result.lord}: ${L(nak.lord)}`, extra: `${t.result.deity}: ${L(nak.deity)} · ${t.result.symbol}: ${L(nak.symbol)}`, icon: Star, delay: 0.1 },
          { label: t.result.lagna, glyph: glyphText(lagna.symbol), name: L(lagna.name), sub: `${formatDegree(r.lagnaDegree)} · ${t.result.lord}: ${L(lagna.lord)}`, extra: `${t.result.element}: ${L(lagna.element)}`, icon: Sun, delay: 0.2 },
        ].map((c) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 30, rotateX: 12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.15 + c.delay, duration: 0.6 }} style={{ transformPerspective: 900 }}>
            <Tilt>
              <div className="glass relative h-full overflow-hidden rounded-3xl p-6">
                <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-mystic-600/20 blur-2xl" />
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><c.icon className="h-3.5 w-3.5 text-gold-300" /> {c.label}</p>
                <div className="mt-4 flex items-center gap-4">
                  <span className="zodiac-glyph font-display text-6xl leading-none text-gold-300 drop-shadow-[0_0_16px_rgba(245,194,66,0.55)]">{c.glyph}</span>
                  <div>
                    <p className="font-display text-2xl text-white">{c.name}</p>
                    <p className="mt-1 text-xs text-slate-300">{c.sub}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-slate-400">{c.extra}</p>
              </div>
            </Tilt>
          </motion.div>
        ))}
      </div>

      {/* Panchang */}
      <motion.div {...reveal} className="print-overview-meta mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {[
          [t.result.sunVedic, `${glyphText(sunV.symbol)} ${L(sunV.short)}`],
          [t.result.sunWestern, `${glyphText(sunW.symbol)} ${L(sunW.short)}`],
          [t.result.tithi, tithiName(r.tithi, cl), L(PANCHANG.paksha[r.paksha])],
          [t.result.yoga, byLang<string[]>(PANCHANG.yogas, cl)[r.yoga]],
          [t.result.weekday, byLang<string[]>(PANCHANG.weekdays, cl)[r.weekday]],
          [t.result.moonPhase, `${Math.round(r.moonPhase * 100)}%`],
        ].map(([k, v, s]) => (
          <div key={k} className="glass rounded-2xl px-4 py-3">
            <p className="text-xs uppercase tracking-wider text-slate-500">{k}</p>
            <p className="mt-1 text-sm font-medium text-white">{v}</p>
            {s && <p className="text-xs text-slate-400">{s}</p>}
          </div>
        ))}
      </motion.div>

      {/* Section navigator */}
      <div className="no-print sticky top-[140px] z-30 mt-8 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="glass-strong flex w-max min-w-full items-center gap-1 rounded-full p-1.5 sm:w-full">
          <span className="hidden shrink-0 px-3 text-xs uppercase tracking-wider text-slate-400 lg:inline">{t.report.nav}</span>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs text-slate-200 transition hover:bg-gold-400/15 hover:text-gold-200">
              <n.icon className="h-3.5 w-3.5 text-gold-300" /> {n.label}
            </a>
          ))}
        </div>
      </div>

      {/* 1. Past */}
      <div className="print-section-start mt-10"><PastSection items={report.past} readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} /></div>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* 2. Scores */}
      <section id="sec-scores" className="mt-14 scroll-mt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.report.section} 2</p>
        <h2 className="mt-2 font-display text-3xl text-white">{t.report.scores}</h2>
        <p className="mt-1 text-sm text-slate-400">{t.report.scoresSub}</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div {...reveal} className="glass-strong rounded-3xl p-4">
            <RadarChart data={AREAS.map((a) => ({ label: t.report.areas[a], value: report.scores[a] }))} />
          </motion.div>
          <motion.div {...reveal} className="glass grid grid-cols-2 gap-4 rounded-3xl p-6 sm:grid-cols-4">
            {AREAS.map((a, i) => (
              <Gauge key={a} value={report.scores[a]} label={t.report.areas[a]} color={AREA_COLORS[i]} size={96} />
            ))}
          </motion.div>
        </div>
      </section>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* 3. Life graph */}
      <section id="sec-graph" className="mt-14 scroll-mt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.report.section} 3</p>
        <h2 className="mt-2 font-display text-3xl text-white">{t.report.graph}</h2>
        <p className="mt-1 text-sm text-slate-400">{t.report.graphSub}</p>
        <motion.div {...reveal} className="glass-strong mt-6 rounded-3xl p-4 sm:p-6">
          <LifeGraph points={report.graph} luckyAges={report.timing.luckyAges} turning={report.timing.turning.map((tp) => ({ age: tp.age, label: L(tp.label) }))} currentAge={report.age} birthYear={report.birthYear} nowLabel={t.report.now} ageLabel={t.report.age} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">{t.report.luckyYears}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {report.timing.luckyAges.map((a) => (
                  <span key={a} className="rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-sm text-gold-100">★ {report.birthYear + a} <span className="text-xs text-slate-400">({a})</span></span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">{t.report.turning}</p>
              <div className="mt-2 space-y-1.5">
                {report.timing.turning.map((tp) => (
                  <p key={tp.age} className="text-sm text-slate-200"><span className="text-mystic-400">◆</span> {report.birthYear + tp.age}–{report.birthYear + tp.age + 1} · {L(tp.label)} <span className="text-xs text-slate-500">({tp.age}–{tp.age + 1})</span></p>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* Rashi insights */}
      <section id="sec-rashi" className="mt-14 scroll-mt-28">
        <div className="print-only print-section-heading">
          <p className="print-section-kicker">{L({ en: "Moon sign & nakshatra", hi: "चंद्र राशि और नक्षत्र" })}</p>
          <h2>{L(rashi.name)} · {L(nak.name)}</h2>
          <p className="print-section-intro">
            {L({
              en: "Your emotional signature, birth Nakshatra, and the traditional lucky factors for this Moon sign.",
              hi: "आपका भावनात्मक स्वभाव, जन्म नक्षत्र और इस चंद्र राशि के पारंपरिक शुभ कारक।",
            })}
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...reveal}>
            <Card className="h-full p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">{t.result.traits}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {byLang<string[]>(rashi.traits, cl).map((tr) => (
                  <span key={tr} className="rounded-full border border-gold-400/25 bg-gold-400/10 px-3.5 py-1.5 text-sm text-gold-100">{tr}</span>
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-400">{t.result.quality}: {L(rashi.quality)} · {t.result.element}: {L(rashi.element)} · {t.result.lord}: {L(rashi.lord)}</p>
            </Card>
          </motion.div>
          <motion.div {...reveal}>
            <Card className="h-full p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">{t.result.nakInsight}</p>
              <p className="mt-3 font-display text-xl text-white">{L(nak.name)} · {t.result.pada} {r.pada}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{L(nak.trait)}</p>
              <p className="mt-3 text-xs text-slate-400">{t.result.degree}: {formatDegree(r.nakshatraDegree)} / 13°20′</p>
            </Card>
          </motion.div>
          <motion.div {...reveal}>
            <Card strong className="h-full p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">{t.result.lucky}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  [t.result.color, L(rashi.lucky.color)],
                  [t.result.number, String(rashi.lucky.number)],
                  [t.result.day, L(rashi.lucky.day)],
                  [t.result.gem, L(rashi.lucky.gem)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-wider text-slate-500">{k}</p>
                    <p className="mt-0.5 text-sm text-white">{v}</p>
                  </div>
                ))}
                <div className="col-span-2 rounded-xl bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-wider text-slate-500">{t.result.mantra}</p>
                  <p className="mt-0.5 text-sm text-gold-200">{rashi.lucky.mantra}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {r.advanced && <AdvancedChartPanel chart={r.advanced} timeUnknown={reading.timeUnknown} />}

      <section id="sec-rashifal" className="mt-14 scroll-mt-28">
        <RashifalTrinity rashiIndex={r.moonRashi} fullName={reading.fullName} />
        <RashifalPanel
          rashiIndex={r.moonRashi}
          fullName={reading.fullName}
          showHeading={false}
          showFullLink
        />
      </section>

      <div className="no-print mt-6 flex flex-col gap-3 rounded-2xl border border-emerald-300/25 bg-gradient-to-r from-emerald-400/10 via-cosmic-800/50 to-mystic-600/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-400/10">
            <MessageCircle className="h-5 w-5 text-emerald-200" />
          </span>
          <div>
            <p className="font-medium text-white">
              {L({ en: "Ask the AI Jyotishi about this report", hi: "इस रिपोर्ट के बारे में AI ज्योतिषी से पूछें" })}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {L({
                en: "Your Moon sign, Nakshatra and Lagna are already attached — ask about career, love or a simple remedy.",
                hi: "आपकी चंद्र राशि, नक्षत्र और लग्न पहले से जुड़े हैं — करियर, प्रेम या आसान उपाय के बारे में पूछें।",
              })}
            </p>
          </div>
        </div>
        <Link
          href={`/chat?reading=${reading.id}`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-5 py-2.5 text-sm font-medium text-emerald-100 transition hover:border-emerald-300/70 hover:bg-emerald-400/15"
        >
          {L({ en: "Open AI chat", hi: "AI चैट खोलें" })} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* 4. Detailed sections */}
      <div className="print-section-start mt-14"><DetailedSections report={report} rashi={rashi} readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} focusArea={focusKey} /></div>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* 5. Palm analysis */}
      <div className="print-section-start mt-14"><PalmAnalysis report={report} palmSrc={reading.hasPalm ? `/api/readings/${reading.id}/palm?v=${encodeURIComponent(reading.updatedAt)}` : null} palmHand={reading.palmHand} readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} /></div>

      <PdfDividerButton readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} />

      {/* 6. Suggestions */}
      <section id="sec-suggest" className="mt-14 scroll-mt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.report.section} 6</p>
        <h2 className="mt-2 font-display text-3xl text-white">{t.report.suggestions}</h2>
        <motion.div {...reveal} className="glass-strong mt-6 rounded-3xl p-6 sm:p-8">
          <ol className="grid gap-3 md:grid-cols-2">
            {report.suggestions.slice(0, -1).map((s, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="flex gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400/15 font-display text-sm text-gold-300">{i + 1}</span>
                <p className="text-sm leading-relaxed text-slate-100"><ProText text={L(s)} unlocked={pro} /></p>
              </motion.li>
            ))}
          </ol>
          {report.suggestions.length > 0 && (
            <div className="mt-3 flex gap-3 rounded-2xl border border-gold-400/20 bg-gold-400/5 p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400/15 font-display text-sm text-gold-300">{report.suggestions.length}</span>
              <ProReadMore readingId={reading.id} unlocked={pro} onUnlocked={unlockPro} text={L(report.suggestions[report.suggestions.length - 1])} className="mt-0 flex-1" />
            </div>
          )}
        </motion.div>
      </section>

      {/* 7. Pro-only secret mantra + gupt prayog (hidden until unlocked) */}
      <MantraSection reading={reading} unlocked={pro} onUnlocked={unlockPro} />

      {/* 8. Premium 5-year report */}
      <div className="print-section-start mt-14"><PremiumSection reading={reading} unlocked={pro} onUnlocked={unlockPro} /></div>

      {/* Technical */}
      <div className="mt-10">
        <button onClick={() => setTech((v) => !v)} className="flex items-center gap-2 text-xs text-slate-400 hover:text-gold-300">
          <Info className="h-3.5 w-3.5" /> {t.result.technical} <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", tech && "rotate-180")} />
        </button>
        <AnimatePresence>
          {tech && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-white/8 bg-black/30 p-4 font-mono text-xs text-slate-300 sm:grid-cols-4">
                <span>JD: {r.julianDay}</span>
                <span>Ayanamsa: {r.ayanamsa}°</span>
                <span>GAST: {r.siderealTime}°</span>
                <span>Obliquity: {r.obliquity}°</span>
                <span>☉ trop: {r.tropical.sun}°</span>
                <span>☽ trop: {r.tropical.moon}°</span>
                <span>Asc trop: {r.tropical.ascendant}°</span>
                <span>Engine: {r.engine}</span>
                <span>☉ sid: {r.sidereal.sun}°</span>
                <span>☽ sid: {r.sidereal.moon}°</span>
                <span>Asc sid: {r.sidereal.ascendant}°</span>
                <span>Palm seed: {report.seed.toString(16)}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-8 text-center text-xs italic text-slate-500">{t.result.disclaimer}</p>
        </>
      )}
      </div>

      <YantraStrip />

      {!pro && <SocialProofToast />}

      {/* Sticky conversion bar: only while the report is locked. Hidden on the
          free3 layout, whose page ends at its own purchase/sample blocks. */}
      {!pro && freePattern !== "free3" && (
        <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-gold-400/30 bg-cosmic-950/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gold-200">
                {L({ en: "Your full report is locked", hi: "आपकी पूरी रिपोर्ट लॉक है" })}
              </p>
              <p className="font-display text-lg leading-tight text-white">
                {offerEndsAt ? (
                  <>
                    ₹51 <span className="text-xs font-normal text-emerald-300">{offerMm}:{offerSs} बचा</span>
                  </>
                ) : (
                  <>
                    ₹{PDF_PRICE} <span className="text-xs font-normal text-slate-400">{L({ en: "one-time", hi: "एक बार" })}</span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => (offerEndsAt ? openPaywall("pro", "SAVE50") : openPaywall("pro"))}
              className="btn-gold inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
            >
              <Crown className="h-4 w-4" />
              <span className="hidden sm:inline">{offerEndsAt ? L({ en: `Unlock at ₹51 — ${offerMm}:${offerSs} left`, hi: `₹51 में अनलॉक करें — ${offerMm}:${offerSs} बचा` }) : L({ en: `Unlock full report — ₹${PDF_PRICE}`, hi: `पूरी रिपोर्ट अनलॉक करें — ₹${PDF_PRICE}` })}</span>
              <span className="sm:hidden">{offerEndsAt ? L({ en: `Unlock ₹51 — ${offerMm}:${offerSs}`, hi: `₹51 अनलॉक — ${offerMm}:${offerSs}` }) : L({ en: `Unlock — ₹${PDF_PRICE}`, hi: `अनलॉक — ₹${PDF_PRICE}` })}</span>
            </button>
          </div>
        </div>
      )}

      {/* The single paywall opened by every "choose Pro" button on the free page. */}
      <ProPaywallModal
        key={`${paywallPlan ?? "closed"}:${paywallCoupon ?? ""}`}
        open={paywallPlan !== null}
        onClose={closePaywall}
        readingId={reading.id}
        defaultPlan={paywallPlan ?? "pro"}
        couponCode={paywallCoupon ?? undefined}
        onUnlocked={() => {
          closePaywall();
          unlockPro();
        }}
      />

      {/* Free readers who try to leave without buying get one last chance to
          convert or tell us why not (feedback saved privately). */}
      {!reading.premium && (
        <ExitIntentModal
          readingId={reading.id}
          fullName={reading.fullName}
          onUnlock={() => openPaywall("pro")}
        />
      )}

      {/* Back-from-payment / paywall-dismissed offer while the report is
          locked: SAVE50 ₹51 (5 min, sticky bar keeps it alive) → review ask. */}
      <PaymentDropFlow
        readingId={reading.id}
        fullName={reading.fullName}
        active={!pro}
        onUnlocked={unlockPro}
        onOpenPaywall={(coupon) => openPaywall("pro", coupon)}
      />

      {/* free2: one-time review ask after a verified Pro purchase. */}
      {isFree2 && pro && (
        <PostPurchaseReview
          open={reviewOpen}
          readingId={reading.id}
          fullName={reading.fullName}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </>
  );
}
