"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpenCheck, Check, Clock3, Crown, Download, Gift, HeartHandshake, Lock, MessageCircle, Printer, ShieldCheck, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button, Input, Label, Modal, cn } from "@/components/ui";
import { PREMIUM_PERKS, BOOK_PERKS } from "@/lib/premium";
import {
  BUNDLE_ENABLED,
  CASHFREE_ENABLED,
  CASHFREE_MODE,
  GATEWAY_ENABLED,
  PAYU_ENABLED,
  PHONEPE_ENABLED,
  UPI_DIRECT_ENABLED,
  PDF_PRICE_REGULAR,
  PDF_PRICE_SALE,
  isProSaleActive,
} from "@/lib/flags";
import { PLAN_PRICES, type PurchasableReportPlan } from "@/lib/plans";
import {
  couponPrice,
  findCoupon,
  savedCoupon,
  COUPON_STORAGE_KEY,
  SAVE20_CODE,
  SAVE50_CODE,
  SAVE20_ENDS_KEY,
  SAVE20_WINDOW_MS,
} from "@/lib/coupons";
import type { Bi } from "@/lib/i18n";
import { resolveReportPattern } from "@/lib/report-pattern";
import { supportWhatsAppNumber } from "@/lib/support";
import { getCashfree } from "@/lib/cashfree-client";
import { submitPayuCheckout } from "@/lib/payu-client";
import {
  clearPendingUpi,
  confirmUpiPayment,
  savePendingUpi,
  type PendingUpiPayment,
} from "@/lib/upi-direct-client";
import { savePendingOrder } from "@/lib/pending-order-client";
import {
  emitPaywallDismissed,
  onPaywallForceClose,
} from "@/lib/payment-drop-client";
import { trackEvent } from "@/lib/track-client";
import { PaymentHelpModal } from "./PaymentHelp";
import SamplePdfLink from "./SamplePdfLink";

/** Fill `{placeholders}` in a translated template. */
function tpl(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
}

/**
 * Which free-report layout sent this visitor to checkout. Stored with the
 * payment so Pro conversion can be compared per layout in the sales summary.
 */
function checkoutPattern(): string {
  if (typeof window === "undefined") return "free1";
  return resolveReportPattern(new URLSearchParams(window.location.search).get("pattern"));
}

/** The report prints through the print stylesheet — the browser's "Save as PDF". */
function printReport() {
  // A paid report must print even if the unpaid print-lock class is still on
  // <body> from a previous render.
  document.body.classList.remove("print-locked");
  document.body.classList.add("hast-print");
  window.setTimeout(() => {
    window.print();
    window.setTimeout(() => document.body.classList.remove("hast-print"), 1500);
  }, 350);
}

/** Filename the server sends; used when the header is unreadable. */
const PDF_FALLBACK_NAME = "puri-vaidik-report.pdf";

/** Pull the filename out of a Content-Disposition header, if present. */
function filenameFromDisposition(header: string | null): string {
  if (!header) return PDF_FALLBACK_NAME;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  if (!match) return PDF_FALLBACK_NAME;
  try {
    return decodeURIComponent(match[1].trim());
  } catch {
    return PDF_FALLBACK_NAME;
  }
}

/**
 * Download the paid report as a real PDF. The server route re-checks the
 * `premium` flag, so this can never hand out a PDF for an unpaid reading.
 *
 * The file is fetched first and handed to the browser as a blob. A plain
 * `<a download>` click on the API URL looks simpler, but Chrome silently drops
 * some of those automatic downloads — the paid user then sees the success
 * banner with no file. Fetching also lets us reuse the server's filename.
 * If the fetch fails, fall back to the plain link so the click still does
 * something in browsers that block blob downloads.
 */
export async function downloadReport(readingId: string): Promise<boolean> {
  const url = `/api/readings/${encodeURIComponent(readingId)}/pdf`;

  const clickLink = (href: string, name: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = name;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  try {
    const res = await fetch(url, { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) throw new Error(`PDF request failed: ${res.status}`);
    const blob = await res.blob();
    if (blob.size === 0) throw new Error("Empty PDF");
    const name = filenameFromDisposition(res.headers.get("content-disposition"));
    const objectUrl = URL.createObjectURL(blob);
    clickLink(objectUrl, name);
    // Keep the blob alive long enough for the browser to start writing it.
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    return true;
  } catch {
    clickLink(url, PDF_FALLBACK_NAME);
    return false;
  }
}

/**
 * Report plans a visitor can buy. The ₹351 Ultra Pro stays in the type for
 * existing buyers and the already-Pro add-on fallback; the ₹201 bundle is
 * offered only while BUNDLE_ENABLED is true (47 Upay e-book ready).
 */
export type ProPlan = PurchasableReportPlan;

type CashfreeOrderResult = {
  ok: boolean;
  paymentSessionId?: string;
  orderId?: string;
  error?: string;
};

type PayuOrderResult = {
  ok: boolean;
  action?: string;
  fields?: Record<string, string>;
  orderId?: string;
  error?: string;
};

type PhonePeOrderResult = {
  ok: boolean;
  redirectUrl?: string;
  orderId?: string;
  amount?: number;
  error?: string;
};

const BUNDLE_PERK: Bi = {
  en: "Dhandayak Achuk Tantrik 47 Upay — special tantra e-book (arriving soon, included in this bundle)",
  hi: "धनदायक आचुंक तांत्रिक 47 उपाय — विशेष तंत्र e-book (जल्द ही, इस बंडल में शामिल)",
};

/** Pro ships two free books: the Hast Rekha guide and the Dhandayak book. */
const GUIDE_PERK: Bi = {
  en: "2 books FREE with Pro — Hast Rekha Complete Guide (worth ₹500) + Dhandayak (Gupt Khazana)",
  hi: "Pro के साथ 2 पुस्तकें FREE — हस्तरेखा पूर्ण गाइड (₹500 मूल्य) + धनदायक (गुप्त खजाना)",
};

/** Pro special offer: OmniRush Granth — 900+ rare tantra-mantra texts, read-only online. */
const GRANTH_SPECIAL: Bi = {
  en: "🎁 SPECIAL OFFER — OmniRush Granth: 900+ rare tantra-mantra texts, read-only online (रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक, विगिआन भैरव तंत्र…) — FREE with Pro",
  hi: "🎁 विशेष ऑफ़र — ओमनीरश ग्रंथालय: 900+ दुर्लभ तंत्र-मंत्र ग्रंथ, सिर्फ़ पढ़ने के लिए ऑनलाइन (रुद्रयामल तंत्रम्, रावण संहिता, मंत्र महोदधि, तंत्र सिद्धि, शबर मंत्र सागर, महानिर्वाण तंत्रम्, तंत्रलोक, विगिआन भैरव तंत्र…) — Pro के साथ FREE",
};

const PLAN_INFO: Record<ProPlan, { title: Bi; sub: Bi }> = {
  pro: {
    title: { en: "Complete Vedic Report", hi: "पूरी वैदिक रिपोर्ट" },
    sub: {
      en: "5-year roadmap, complete Vedic report PDF, 2 books FREE (₹500 value), partner report, upay & 200 AI chat tokens",
      hi: "5-वर्षीय रोडमैप, पूरी वैदिक रिपोर्ट PDF, 2 पुस्तकें FREE (₹500 मूल्य), जीवनसाथी रिपोर्ट, उपाय और 200 AI चैट टोकन",
    },
  },
  bundle: {
    title: { en: "Pro + 47 Upay e-book", hi: "प्रो + 47 उपाय e-book" },
    sub: {
      en: "Everything in Pro plus the Dhandayak Achuk Tantrik 47 Upay e-book (special tantra guide, launching soon)",
      hi: "प्रो की हर चीज़ के साथ धनदायक आचुंक तांत्रिक 47 उपाय e-book (विशेष तंत्र गाइड, जल्द ही)",
    },
  },
  ultra: {
    title: { en: "Ultra Pro", hi: "अल्ट्रा प्रो" },
    sub: {
      en: "Everything in Pro plus the complete Dhandayak book",
      hi: "प्रो की हर चीज़ और पूरी धनदायक पुस्तक",
    },
  },
};

/** Reuse a prefetched order for 10 minutes, then ask the server for a fresh one. */
const ORDER_TTL_MS = 10 * 60 * 1000;

/**
 * The code shown in the coupon box on first open. An explicit handover (the
 * end-of-reading popup's "Apply Code", or a `?coupon=` link) is applied right
 * away; a code remembered from an earlier visit is only pre-filled, so the
 * price still starts at the list price until the reader taps "Apply". The
 * server re-validates every code before creating an order either way.
 */
function initialCoupon(couponCode?: string): { code: string; apply: boolean } {
  if (typeof window === "undefined") return { code: "", apply: false };
  if (couponCode) return { code: couponCode.trim().toUpperCase(), apply: true };
  const fromUrl = new URLSearchParams(window.location.search).get("coupon");
  if (fromUrl) return { code: fromUrl.trim().toUpperCase(), apply: true };
  return { code: savedCoupon(), apply: false };
}

/**
 * The single report paywall. Every download/print button and the premium
 * upsell open this same offer, so the price ladder and perks stay consistent.
 *
 * Callers pass the plan they want pre-selected together with a `key` that
 * changes whenever the modal re-opens, so each open starts on the plan the
 * visitor actually clicked (a fresh mount rather than state syncing).
 */
export function ProPaywallModal({
  open,
  onClose,
  readingId,
  onUnlocked,
  defaultPlan = "pro",
  alreadyPro = false,
  couponCode,
}: {
  open: boolean;
  onClose: () => void;
  readingId: string;
  onUnlocked: () => void;
  /** Pre-selects a plan, e.g. when the visitor came from a specific card. */
  defaultPlan?: ProPlan;
  /** The reading already has Pro; only add-ons are offered. */
  alreadyPro?: boolean;
  /**
   * Coupon to apply when the modal opens. The end-of-reading popup passes
   * SAVE20 here so its "Apply Code" button lands on the ₹80 price directly.
   */
  couponCode?: string;
}) {
  const { t, L } = useLang();
  const { toast } = useToast();
  const [err, setErr] = useState("");
  const [upiBusy, setUpiBusy] = useState(false);
  const [upiWaiting, setUpiWaiting] = useState(false);
  const [upiLeft, setUpiLeft] = useState(0);
  const [upiLink, setUpiLink] = useState<string | null>(null);
  const [pendingUpi, setPendingUpi] = useState<PendingUpiPayment | null>(null);
  const upiTimer = useRef<number | null>(null);

  const planOptions = useMemo<ProPlan[]>(() => {
    // Pro is the complete package now — report + both free books. New visitors
    // buy Pro only. The already-Pro add-on flow uses the ₹201 bundle while it
    // is enabled; with the bundle paused (47 Upay e-book not ready yet) it
    // falls back to the legacy ₹351 Ultra plan for older reports.
    return alreadyPro ? [BUNDLE_ENABLED ? "bundle" : "ultra"] : ["pro"];
  }, [alreadyPro]);

  const [plan, setPlan] = useState<ProPlan>(() =>
    planOptions.includes(defaultPlan) ? defaultPlan : planOptions[0],
  );
  const [cfBusy, setCfBusy] = useState(false);
  const [phone, setPhone] = useState(() => {
    if (typeof window === "undefined") return "";
    const saved = window.localStorage.getItem("hr-whatsapp");
    return saved && /^[6-9]\d{9}$/.test(saved) ? saved : "";
  });
  const [waOptIn, setWaOptIn] = useState(false);
  const [phoneErr, setPhoneErr] = useState("");
  // A prefilled valid number shows as a one-line confirmation (tap बदलें to
  // edit) instead of an input the reader must re-check digit by digit.
  const [phoneEditing, setPhoneEditing] = useState(false);
  // Coupon support: the end-of-reading popup passes SAVE20 in, a `?coupon=`
  // link can pre-fill the box, and the last applied code is remembered.
  // `couponInput` is the draft; only a code the reader applied changes the
  // price, so the default stays ₹{PDF_PRICE} until SAVE20 (or another code) is used.
  const [couponInput, setCouponInput] = useState(() => initialCoupon(couponCode).code);
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    const initial = initialCoupon(couponCode);
    return initial.apply && findCoupon(initial.code) ? initial.code : "";
  });
  const [couponError, setCouponError] = useState("");
  const [couponOpen, setCouponOpen] = useState(() => !!couponInput || !!appliedCoupon);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpIssue, setHelpIssue] = useState<"checkout_closed" | "not_unlocked">("checkout_closed");
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const prefetchRef = useRef<{ key: string; at: number; promise: Promise<CashfreeOrderResult> } | null>(null);

  const listPrice = PLAN_PRICES[plan];
  const coupon = findCoupon(appliedCoupon);
  // New-year sale (till 7 Jan 2027 IST): the payable Pro price IS the sale
  // price. Discount coupons never push below it (CODE99 test code exempt);
  // after the sale, coupons work as before. Server routes mirror this floor.
  const saleActive = plan === "pro" && isProSaleActive();
  const rawPrice = coupon ? couponPrice(listPrice, coupon) : listPrice;
  const price =
    saleActive && coupon?.code !== "CODE99" ? PDF_PRICE_SALE : rawPrice;
  const phoneDigitsNow = phone.replace(/\D/g, "");
  const phoneValid = /^[6-9]\d{9}$/.test(phoneDigitsNow);
  const perks =
    plan === "bundle"
      ? [...PREMIUM_PERKS, ...BOOK_PERKS, BUNDLE_PERK, GUIDE_PERK, GRANTH_SPECIAL]
      : plan === "ultra"
        ? [...PREMIUM_PERKS, ...BOOK_PERKS, GRANTH_SPECIAL]
        : [...PREMIUM_PERKS, GUIDE_PERK, GRANTH_SPECIAL];

  // Price is shown plainly — no struck-through anchor or "% off" claims.

  const cmpRows: { label: Bi; free: boolean; pro: boolean; bundle: boolean }[] = [
    {
      label: { en: "Basic kundli, past trust-check & 2 life areas", hi: "बेसिक कुंडली, अतीत ट्रस्ट-चेक और 2 जीवन-क्षेत्र" },
      free: true,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "All 12 life areas — full predictions", hi: "सभी 12 जीवन-क्षेत्रों की पूरी भविष्यवाणी" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Year-by-year predictions for the next 5 years", hi: "आने वाले 5 वर्षों की वर्ष-दर-वर्ष भविष्यवाणी" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Future life-partner prediction (if unmarried)", hi: "होने वाले जीवनसाथी की भविष्यवाणी (अविवाहित हैं तो)" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Personal upay, stotra & gemstone method", hi: "व्यक्तिगत उपाय, स्तोत्र व रत्न विधि" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Complete Vedic Report — print & download", hi: "पूरी वैदिक रिपोर्ट — प्रिंट व डाउनलोड" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "200 AI Panditji chat tokens (20 messages)", hi: "200 AI पंडितजी चैट टोकन (20 मैसेज)" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Hast Rekha Complete Guide PDF (worth ₹500)", hi: "हस्तरेखा पूर्ण गाइड PDF (₹500 मूल्य)" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Dhandayak (Gupt Khazana) book", hi: "धनदायक पुस्तक (गुप्त खजाना)" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "OmniRush Granth — 900+ rare tantra-mantra texts library (special offer)", hi: "ओमनीरश ग्रंथालय — 900+ दुर्लभ तंत्र-मंत्र ग्रंथ (विशेष ऑफ़र)" },
      free: false,
      pro: true,
      bundle: true,
    },
    {
      label: { en: "Dhandayak Achuk Tantrik 47 Upay — special tantra e-book (arriving soon)", hi: "धनदायक आचुंक तांत्रिक 47 उपाय — विशेष तंत्र e-book (जल्द ही)" },
      free: false,
      pro: false,
      bundle: true,
    },
  ].filter((row) => BUNDLE_ENABLED || !row.label.en.includes("47 Upay"));

  // Direct UPI: the countdown shown while the reader is in the UPI app.
  useEffect(() => {
    if (!upiWaiting || !pendingUpi) return;
    const tick = () => {
      setUpiLeft(
        Math.max(
          0,
          Math.ceil(
            (pendingUpi.startedAt + pendingUpi.confirmAfterMs - Date.now()) / 1000,
          ),
        ),
      );
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [upiWaiting, pendingUpi]);

  // A closed modal must not leave a timer that fires into an unmounted tree.
  useEffect(() => {
    return () => {
      if (upiTimer.current) window.clearTimeout(upiTimer.current);
    };
  }, []);

  function scheduleUpiConfirm(p: PendingUpiPayment) {
    if (upiTimer.current) window.clearTimeout(upiTimer.current);
    const run = async () => {
      const wait = p.startedAt + p.confirmAfterMs - Date.now();
      if (wait > 0) {
        upiTimer.current = window.setTimeout(run, wait + 250);
        return;
      }
      const res = await confirmUpiPayment(p.paymentId);
      if (res.ok && res.status === "PAID") {
        clearPendingUpi(p.paymentId);
        if (upiTimer.current) window.clearTimeout(upiTimer.current);
        upiTimer.current = null;
        setUpiWaiting(false);
        toast(t.pro.unlocked);
        onUnlocked();
        onClose();
        return;
      }
      if (res.status === "PENDING" && res.retryAfterMs) {
        upiTimer.current = window.setTimeout(run, res.retryAfterMs + 300);
        return;
      }
      setUpiWaiting(false);
      setErr(res.error || t.pro.cfVerifying);
      setHelpIssue("not_unlocked");
      setHelpOpen(true);
    };
    void run();
  }

  // Returning from the UPI app must confirm immediately, not wait for a
  // background timer that mobile browsers may throttle.
  useEffect(() => {
    if (!upiWaiting || !pendingUpi) return;
    const resume = () => {
      if (document.visibilityState === "visible") scheduleUpiConfirm(pendingUpi);
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("focus", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("focus", resume);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upiWaiting, pendingUpi]);

  async function payWithUpi() {
    setErr("");
    setHelpOpen(false);
    setUpiBusy(true);
    try {
      const res = await fetch("/api/payments/upi/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          plan,
          pattern: checkoutPattern(),
          ...(appliedCoupon ? { coupon: appliedCoupon } : {}),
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
        setErr(data.error || t.pro.cfError);
        setHelpIssue("checkout_closed");
        setHelpOpen(true);
        return;
      }
      const pending: PendingUpiPayment = {
        paymentId: data.paymentId,
        readingId,
        plan,
        startedAt: Date.now(),
        confirmAfterMs: data.confirmAfterMs ?? 120_000,
      };
      savePendingUpi(pending);
      setPendingUpi(pending);
      setUpiLink(data.intent);
      setUpiWaiting(true);
      setUpiLeft(Math.ceil(pending.confirmAfterMs / 1000));
      // Hand the browser to the UPI app. The timer starts now; if the app does
      // not open (desktop), the report still unlocks on schedule.
      window.location.href = data.intent;
      scheduleUpiConfirm(pending);
    } catch {
      setErr(t.pro.cfError);
      setHelpIssue("checkout_closed");
      setHelpOpen(true);
    } finally {
      setUpiBusy(false);
    }
  }

  function fetchOrder(planKey: ProPlan, phoneDigits: string, optIn: boolean, couponCode: string): Promise<CashfreeOrderResult> {
    return fetch("/api/payments/cashfree/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        readingId,
        plan: planKey,
        phone: phoneDigits,
        whatsappOptIn: optIn,
        pattern: checkoutPattern(),
        ...(couponCode ? { coupon: couponCode } : {}),
      }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { paymentSessionId?: string; orderId?: string; error?: string };
        return { ok: res.ok, ...data };
      })
      .catch(() => ({ ok: false }));
  }

  /** The key is plan + phone + consent + coupon; each one changes the order row. */
  function orderKey(planKey: ProPlan, phoneDigits: string, optIn: boolean, couponCode: string) {
    return `${planKey}:${phoneDigits}:${optIn ? "wa" : "no-wa"}:${couponCode || "-"}`;
  }

  /** Remember the applied code for this browser (SAVE20 starts its 30-min window). */
  function rememberCoupon(code: string) {
    try {
      if (!code) {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
        window.localStorage.removeItem(SAVE20_ENDS_KEY);
        return;
      }
      window.localStorage.setItem(COUPON_STORAGE_KEY, code);
      if (code === SAVE20_CODE) {
        const endsAt = Number(window.localStorage.getItem(SAVE20_ENDS_KEY) ?? 0);
        if (!Number.isFinite(endsAt) || endsAt <= Date.now()) {
          window.localStorage.setItem(SAVE20_ENDS_KEY, String(Date.now() + SAVE20_WINDOW_MS));
        }
      }
    } catch {
      // Storage can be blocked in private mode; the code still applies here.
    }
  }

  /** Apply the typed code. An unknown code keeps the list price. */
  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    setCouponInput(code);
    if (!code) {
      setAppliedCoupon("");
      setCouponError("");
      rememberCoupon("");
      return;
    }
    if (!findCoupon(code)) {
      setCouponError(
        L({
          en: "This coupon code is not valid. Check it and try again.",
          hi: "यह कूपन कोड मान्य नहीं है। जाँचकर दोबारा लगाएँ।",
        }),
      );
      return;
    }
    setCouponError("");
    setAppliedCoupon(code);
    rememberCoupon(code);
    if (CASHFREE_ENABLED) prefetchOrder(plan, phone.replace(/\D/g, ""), waOptIn, code);
  }

  /** One-tap ₹51 strip inside the paywall: applies SAVE50 so this same modal
   *  charges the offer price — a single decision, no second popup needed. */
  function applySave50Strip() {
    const cpn = findCoupon(SAVE50_CODE);
    if (!cpn) return;
    setCouponInput(SAVE50_CODE);
    setCouponError("");
    setAppliedCoupon(SAVE50_CODE);
    rememberCoupon(SAVE50_CODE);
    setCouponOpen(true);
    trackEvent("offer_claim", readingId, { coupon: SAVE50_CODE, price: couponPrice(listPrice, cpn), source: "paywall_strip" });
    if (CASHFREE_ENABLED) prefetchOrder(plan, phone.replace(/\D/g, ""), waOptIn, SAVE50_CODE);
  }

  /**
   * Kick off order creation as soon as a valid 10-digit number is typed. The
   * click handler below awaits the same promise, so most visitors skip the
   * server round-trip entirely.
   */
  function prefetchOrder(planKey: ProPlan, phoneDigits: string, optIn: boolean, couponOverride?: string) {
    if (!CASHFREE_ENABLED || !/^[6-9]\d{9}$/.test(phoneDigits)) return;
    const code = couponOverride ?? appliedCoupon;
    const key = orderKey(planKey, phoneDigits, optIn, code);
    const cached = prefetchRef.current;
    if (cached?.key === key && Date.now() - cached.at < ORDER_TTL_MS) return;
    prefetchRef.current = { key, at: Date.now(), promise: fetchOrder(planKey, phoneDigits, optIn, code) };
  }

  /**
   * Cashfree checkout. The server creates the order (price is resolved there),
   * the SDK opens the secure Cashfree UI, and the reading unlocks only after the
   * backend re-verifies the order as PAID. Closing the modal is not a failed
   * payment, but it is a drop-off, so we immediately offer direct WhatsApp help.
   */
  async function payWithCashfree() {
    setErr("");
    setHelpOpen(false);
    setLastOrderId(null);
    const phoneDigits = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setErr(t.pro.cfPhoneErr);
      return;
    }
    setCfBusy(true);
    const key = orderKey(plan, phoneDigits, waOptIn, appliedCoupon);
    try {
      const cached = prefetchRef.current;
      const request =
        cached?.key === key && Date.now() - cached.at < ORDER_TTL_MS
          ? cached.promise
          : fetchOrder(plan, phoneDigits, waOptIn, appliedCoupon);
      prefetchRef.current = { key, at: Date.now(), promise: request };
      const data = await request;
      if (!data.ok || !data.paymentSessionId || !data.orderId) {
        if (prefetchRef.current?.key === key) prefetchRef.current = null;
        setErr(data.error || t.pro.cfError);
        setHelpIssue("checkout_closed");
        setHelpOpen(true);
        return;
      }
      setLastOrderId(data.orderId);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("hr_order_id", data.orderId);
        sessionStorage.setItem("hr_order_plan", plan);
        sessionStorage.setItem("hr_order_reading", readingId);
      }
      const cashfree = await getCashfree(CASHFREE_MODE);
      const result = await cashfree.checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });

      if (result.error) {
        // A dismissed modal also lands here — not a failed payment, but a drop.
        toast(t.pro.cfNotDone);
        setHelpIssue("checkout_closed");
        setHelpOpen(true);
        return;
      }
      if (result.redirect) return; // Browser is heading to Cashfree; the return page verifies.
      if (result.paymentDetails) {
        const verified = (await fetch(`/api/payments/cashfree/verify?order_id=${encodeURIComponent(data.orderId)}`)
          .then((r) => r.json().catch(() => null))
          .catch(() => null)) as { status?: string } | null;
        if (verified?.status === "PAID") {
          setHelpOpen(false);
          toast(t.pro.unlocked);
          onUnlocked();
          onClose();
          return;
        }
        toast(t.pro.cfVerifying);
        setHelpIssue("not_unlocked");
        setHelpOpen(true);
      }
    } catch {
      setErr(t.pro.cfError);
      setHelpIssue("checkout_closed");
      setHelpOpen(true);
    } finally {
      setCfBusy(false);
    }
  }

  /**
   * PayU hosted checkout. The server signs the form (the salt never reaches
   * the browser); submitting it replaces the page with PayU's secure checkout.
   * The signed callback then verifies the reverse hash and unlocks the report.
   */
  async function payWithPayu() {
    setErr("");
    setHelpOpen(false);
    setLastOrderId(null);
    const phoneDigits = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setErr(t.pro.cfPhoneErr);
      return;
    }
    setCfBusy(true);
    try {
      const res = await fetch("/api/payments/payu/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          plan,
          phone: phoneDigits,
          whatsappOptIn: waOptIn,
          pattern: checkoutPattern(),
          ...(appliedCoupon ? { coupon: appliedCoupon } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as PayuOrderResult;
      if (!res.ok || !data.action || !data.fields || !data.orderId) {
        setErr(data.error || t.pro.cfError);
        setHelpIssue("checkout_closed");
        setHelpOpen(true);
        return;
      }
      setLastOrderId(data.orderId);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("hr_order_id", data.orderId);
        sessionStorage.setItem("hr_order_plan", plan);
        sessionStorage.setItem("hr_order_reading", readingId);
      }
      submitPayuCheckout(data.action, data.fields);
    } catch {
      setErr(t.pro.cfError);
      setHelpIssue("checkout_closed");
      setHelpOpen(true);
    } finally {
      setCfBusy(false);
    }
  }

  /**
   * PhonePe hosted checkout. The server creates the order and returns PhonePe's
   * short-lived redirect URL; the Client ID/Secret never reach the browser. The
   * return page then re-checks the order server-side before unlocking.
   */
  async function payWithPhonePe() {
    setErr("");
    setHelpOpen(false);
    setLastOrderId(null);
    const phoneDigits = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setErr(t.pro.cfPhoneErr);
      return;
    }
    setCfBusy(true);
    try {
      const res = await fetch("/api/payments/phonepe/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          readingId,
          plan,
          phone: phoneDigits,
          whatsappOptIn: waOptIn,
          pattern: checkoutPattern(),
          ...(appliedCoupon ? { coupon: appliedCoupon } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as PhonePeOrderResult;
      if (!res.ok || !data.redirectUrl || !data.orderId) {
        setErr(data.error || t.pro.cfError);
        setHelpIssue("checkout_closed");
        setHelpOpen(true);
        return;
      }
      setLastOrderId(data.orderId);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("hr_order_id", data.orderId);
        sessionStorage.setItem("hr_order_plan", plan);
        sessionStorage.setItem("hr_order_reading", readingId);
      }
      // Remember the order so a Back press from PhonePe can check the
      // authoritative status and show the reassuring WhatsApp help notice.
      savePendingOrder({
        orderId: data.orderId,
        readingId,
        plan,
        amount: data.amount ?? price,
        phone: phoneDigits,
      });
      window.location.assign(data.redirectUrl);
    } catch {
      setErr(t.pro.cfError);
      setHelpIssue("checkout_closed");
      setHelpOpen(true);
    } finally {
      setCfBusy(false);
    }
  }

  function planTitle(key: ProPlan) {
    if (alreadyPro && key === "bundle") return L({ en: "47 Upay e-book", hi: "47 उपाय e-book" });
    return L(PLAN_INFO[key].title);
  }

  function planSub(key: ProPlan) {
    if (alreadyPro && key === "bundle")
      return L({ en: "Add Dhandayak Achuk Tantrik 47 Upay — e-book — to this Pro report", hi: "इस प्रो रिपोर्ट में धनदायक आचुंक तांत्रिक 47 उपाय e-book जोड़ें" });
    return L(PLAN_INFO[key].sub);
  }

  const gatewayName = PHONEPE_ENABLED ? "PhonePe" : PAYU_ENABLED ? "PayU" : "Cashfree";
  const payBusy = UPI_DIRECT_ENABLED ? upiBusy : cfBusy;

  /**
   * The pinned bar's action. It runs the same checkout as the in-page button,
   * but if the saved number is missing it brings the phone field into view
   * instead of silently failing below the fold.
   */
  function payNow() {
    setPhoneErr("");
    setErr("");
    const trackCheckout = () =>
      trackEvent("checkout_click", readingId, {
        plan,
        price,
        method: UPI_DIRECT_ENABLED ? "upi_direct" : PHONEPE_ENABLED ? "phonepe" : PAYU_ENABLED ? "payu" : GATEWAY_ENABLED ? "cashfree" : "manual",
        coupon: appliedCoupon || undefined,
      });
    if (UPI_DIRECT_ENABLED) {
      trackCheckout();
      void payWithUpi();
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      // Not a checkout yet — the reader still has to type the number. Counting
      // this as checkout_click inflated "checkout but not paid" badly.
      setPhoneEditing(true);
      setPhoneErr(
        L({
          en: "Enter your 10-digit WhatsApp number above, then tap pay.",
          hi: "ऊपर 10 अंकों का WhatsApp नंबर डालें, फिर भुगतान दबाएँ।",
        }),
      );
      const input = document.getElementById("cf-phone");
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => input?.focus(), 350);
      return;
    }
    trackCheckout();
    if (PHONEPE_ENABLED) void payWithPhonePe();
    else if (PAYU_ENABLED) void payWithPayu();
    else void payWithCashfree();
  }


  // Closing the modal without paying starts the back-out offer ladder on the
  // report page. Paid flows call the `onClose` prop directly after
  // `onUnlocked()` and never emit the dismissal event.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  function dismiss() {
    trackEvent("paywall_dismiss", readingId, { plan, price });
    emitPaywallDismissed(readingId);
    onClose();
  }
  useEffect(() => {
    if (!open) return;
    return onPaywallForceClose((id) => {
      if (id === readingId) onCloseRef.current();
    });
  }, [open, readingId]);

  // Funnel: count each paywall open once per open session.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      trackEvent("paywall_open", readingId, { plan, price });
    }
    wasOpenRef.current = open;
  }, [open, readingId, plan, price]);

  return (
    <>
      <Modal
        open={open}
        onClose={dismiss}
        title={
          alreadyPro
            ? L({ en: "Add to your Pro report", hi: "अपनी प्रो रिपोर्ट में जोड़ें" })
            : t.pro.title
        }
        wide
        footer={
          <div className="mx-auto flex w-full max-w-3xl items-center gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-2xl gold-text">₹{price}</span>
                {saleActive && !alreadyPro && !coupon ? (
                  <span className="text-sm text-slate-400 line-through">₹{PDF_PRICE_REGULAR}</span>
                ) : null}
                {coupon ? (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">{coupon.code}</span>
                ) : null}
              </p>
              {phoneErr ? (
                <p className="mt-0.5 max-w-[12rem] text-[10px] leading-tight text-rose-300">{phoneErr}</p>
              ) : (
                <p className="mt-0.5 text-[10px] leading-tight text-slate-500">
                  {alreadyPro
                    ? L({ en: "Optional add-on", hi: "वैकल्पिक ऐड-ऑन" })
                    : L({ en: "Secure · one-time", hi: "सुरक्षित · एक बार" })}
                </p>
              )}
            </div>
            <Button
              type="button"
              size="lg"
              className="ml-auto shrink-0"
              loading={payBusy}
              disabled={upiWaiting}
              onClick={payNow}
              icon={<ShieldCheck className="h-4 w-4" />}
            >
              {payBusy
                ? t.pro.cfStarting
                : tpl(L({ 
                  en: "Pay ₹{p}\nUnlock Pro\nStart Reading", 
                  hi: "₹{p} में प्रो पाएं\nपढ़ना शुरू करें" 
                }), { p: price })}
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-slate-300">
          {alreadyPro
            ? L({
                en: "Choose an optional add-on for this report. Nothing here is required.",
                hi: "इस रिपोर्ट के लिए वैकल्पिक ऐड-ऑन चुनें। इनमें से कुछ भी ज़रूरी नहीं।",
              })
            : t.pro.sub}
        </p>

        {/* WhatsApp number FIRST (gateway flow only): prefilled from the
            reading form it collapses to a one-line confirmation; empty it is
            the first input, not buried below plan/perk blocks. */}
        {!UPI_DIRECT_ENABLED && GATEWAY_ENABLED && (
          phoneValid && !phoneEditing ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07] px-4 py-3">
              <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
              <p className="text-sm leading-relaxed text-slate-200">
                {L({
                  en: `WhatsApp ${phoneDigitsNow.slice(0, 2)}••••${phoneDigitsNow.slice(6)} — PDF help & report updates will reach this number.`,
                  hi: `WhatsApp नंबर ${phoneDigitsNow.slice(0, 2)}••••${phoneDigitsNow.slice(6)} — PDF सहायता और रिपोर्ट अपडेट इसी पर मिलेगा।`,
                })}
              </p>
              <button
                type="button"
                onClick={() => setPhoneEditing(true)}
                className="ml-auto shrink-0 text-xs font-semibold text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-200"
              >
                {L({ en: "Change", hi: "बदलें" })}
              </button>
            </div>
          ) : (
            <div className="mt-4">
              <Label htmlFor="cf-phone">{t.pro.cfPhoneLabel}</Label>
              <Input
                id="cf-phone"
                value={phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhone(digits);
                  setPhoneErr("");
                  if (digits.length === 10) {
                    window.localStorage.setItem("hr-whatsapp", digits);
                    prefetchOrder(plan, digits, waOptIn);
                    setPhoneEditing(false);
                  }
                }}
                placeholder={t.pro.cfPhonePh}
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
              />
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{t.pro.cfPhoneHint}</p>
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs leading-relaxed text-slate-300">
                <input
                  type="checkbox"
                  checked={waOptIn}
                  onChange={(e) => setWaOptIn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#f5c242]"
                />
                <span>
                  <span className="block font-medium text-slate-100">{t.pro.waOptIn}</span>
                  <span className="mt-0.5 block text-slate-500">{t.pro.waOptInNote}</span>
                </span>
              </label>
            </div>
          )
        )}

        {alreadyPro && (
          <p className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm leading-relaxed text-emerald-100">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            {L({
              en: "Pro is already unlocked on this report. These are optional add-ons — nothing here is required.",
              hi: "इस रिपोर्ट पर प्रो पहले से अनलॉक है। ये वैकल्पिक ऐड-ऑन हैं — इनमें से कुछ भी ज़रूरी नहीं।",
            })}
          </p>
        )}

        {/* Plan switch — the ₹{PDF_PRICE} Pro report, plus the add-on for an already-Pro report. */}
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gold-300">{t.pro.planTitle}</p>
        <div className={cn("mt-2 grid gap-3", planOptions.length === 1 ? "sm:grid-cols-1" : planOptions.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
          {planOptions.map((key) => {
            const active = plan === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPlan(key)}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-left transition",
                  active ? "border-gold-400/70 bg-gold-400/10" : "border-white/10 bg-white/[0.03] hover:border-white/25",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-display text-base text-white">
                    {planTitle(key)} · ₹{PLAN_PRICES[key]}
                  </span>
                  {active ? <Check className="h-4 w-4 shrink-0 text-gold-300" /> : <span className="h-4 w-4 shrink-0 rounded-full border border-white/25" />}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-300">{planSub(key)}</span>
              </button>
            );
          })}
        </div>

        {/* Books are part of Pro now — show it as an included highlight, not an upsell. */}
        {!alreadyPro && (
          <p className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-400/[0.09] px-4 py-3.5 text-sm leading-relaxed text-emerald-50">
            <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              <b className="text-emerald-200">
                {L({
                  en: "✅ 2 books FREE with Pro",
                  hi: "✅ Pro के साथ 2 पुस्तकें FREE",
                })}
              </b>{" "}
              {L({
                en: "The Hast Rekha Complete Guide (worth ₹500), the Dhandayak (Gupt Khazana) book and OmniRush Granth — 900+ rare texts — are included at no extra cost (SPECIAL OFFER).",
                hi: "हस्तरेखा पूर्ण गाइड (₹500 मूल्य), धनदायक (गुप्त खजाना) पुस्तक और ओमनीरश ग्रंथालय (900+ दुर्लभ ग्रंथ) — बिना किसी अतिरिक्त खर्च के शामिल (विशेष ऑफ़र)।",
              })}
            </span>
          </p>
        )}

        {/* Price block: plain one-time price, no anchor/%-off claims. */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-5 py-4">
          <div>
            <p className="font-display text-4xl gold-text">₹{price}</p>
            <p className="text-xs text-slate-400">
              {alreadyPro
                ? L({ en: "one-time · add-on", hi: "एक बार · ऐड-ऑन" })
                : t.pro.once}
            </p>
            <p className="mt-2 text-xs font-semibold text-gold-300">
              {L({
                en: "Without Guru Dakshina knowledge is incomplete. Give dakshina and receive the Complete Vedic Report.",
                hi: "गुरु दक्षिणा के बिना ज्ञान अधूरा है। दक्षिणा दें और पूरी वैदिक रिपोर्ट प्राप्त करें।",
              })}
            </p>
          </div>
          <div className="ml-auto flex flex-col items-end gap-1">
            {coupon ? (
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                {L({ en: `${coupon.code} applied`, hi: `${coupon.code} लागू` })}
              </span>
            ) : (
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                {alreadyPro
                  ? L({ en: "Add-on", hi: "ऐड-ऑन" })
                  : plan === "bundle"
                    ? L({ en: "Pro + 47 Upay e-book", hi: "प्रो + 47 उपाय e-book" })
                    : t.pro.ultraTag}
              </span>
            )}
          </div>
        </div>

        {!alreadyPro && plan === "pro" && !coupon && !saleActive && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-400/[0.08] px-4 py-3">
            <p className="text-sm leading-relaxed text-emerald-50">
              <span className="font-semibold">
                {L({ en: "Today's special offer:", hi: "आज का ख़ास ऑफ़र:" })}
              </span>{" "}
              <span className="text-slate-400 line-through">₹{listPrice}</span>{" "}
              <b className="text-emerald-300">₹{couponPrice(listPrice, findCoupon(SAVE50_CODE)!)} </b>
              {L({
                en: "— tap apply and pay at the offer price, right here.",
                hi: "— लगाएं और यहीं ऑफ़र कीमत पर भुगतान करें।",
              })}
            </p>
            <button
              type="button"
              onClick={applySave50Strip}
              className="btn-gold ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"
            >
              <Gift className="h-4 w-4" />
              {L({ en: "Apply ₹51 offer", hi: "₹51 ऑफ़र लगाएं" })}
            </button>
          </div>
        )}

        {saleActive && !alreadyPro && (
          <div className="mt-4 rounded-2xl border border-emerald-400/35 bg-emerald-400/[0.08] px-4 py-3 text-center">
            <p className="text-sm leading-relaxed text-emerald-50">
              <span className="font-semibold">
                {L({ en: "New Year offer:", hi: "नए साल का ऑफ़र:" })}
              </span>{" "}
              <span className="text-slate-400 line-through">₹{PDF_PRICE_REGULAR}</span>{" "}
              <b className="text-emerald-300">₹{PDF_PRICE_SALE}</b>{" "}
              {L({
                en: `— till 7 January, from 8 January the price becomes ₹${PDF_PRICE_REGULAR}. The price you pay is the price shown here.`,
                hi: `— ७ जनवरी तक, ८ जनवरी से कीमत ₹${PDF_PRICE_REGULAR} हो जाएगी। जो कीमत यहाँ दिख रही है, वही चुकानी होगी।`,
              })}
            </p>
          </div>
        )}

        {!alreadyPro && (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>
                {L({
                  en: "The PDF downloads on this page right after payment. If it does not reach you, message us on WhatsApp — we will send your report.",
                  hi: "भुगतान के तुरंत बाद PDF इसी पेज पर डाउनलोड होगी। अगर PDF न मिले तो WhatsApp पर संपर्क करें — हम रिपोर्ट भेज देंगे।",
                })}
              </span>
            </p>
            <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-slate-400">
              ★★★★★ “{L({ en: "Paid and the PDF downloaded instantly — thanks", hi: "पेमेंट किया और PDF तुरंत डाउनलोड हो गई, धन्यवाद" })}” — Yuvraj, Pro user
            </p>
            <a
              href={`https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent("Namaste, mujhe apni Pro report kharidne me madad chahiye.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1.5 pl-6 text-[11px] font-semibold text-emerald-300 underline decoration-emerald-400/40 underline-offset-4"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {L({ en: "Ask on WhatsApp before paying", hi: "भुगतान से पहले WhatsApp पर पूछें" })}
            </a>
          </div>
        )}

        {!alreadyPro && (
          <div className="mt-3 flex justify-center">
            <SamplePdfLink />
          </div>
        )}

        {/* Coupon: collapsed behind a link. The box opens when a code is
            handed over (e.g. SAVE50 from the drop flow) or tapped. */}
        {couponOpen || coupon ? (
        <div className="mt-4 rounded-2xl border border-gold-400/25 bg-gold-400/[0.06] px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="pro-coupon" className="text-xs font-semibold text-gold-200">
              {L({ en: "Have a coupon code?", hi: "कूपन कोड है?" })}
            </label>
            <span className="text-[11px] text-slate-400">
              {L({ en: "optional", hi: "वैकल्पिक" })}
              {!coupon && (
                <button type="button" onClick={() => setCouponOpen(false)} className="ml-2 underline underline-offset-2 hover:text-slate-200">
                  {L({ en: "hide", hi: "छुपाएँ" })}
                </button>
              )}
            </span>
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              id="pro-coupon"
              value={couponInput}
              onChange={(e) => {
                const v = e.target.value.trim().toUpperCase();
                setCouponInput(v);
                setCouponError("");
                if (v !== appliedCoupon) {
                  setAppliedCoupon("");
                  rememberCoupon("");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyCoupon();
                }
              }}
              placeholder={L({ en: "Enter coupon code", hi: "कूपन कोड लिखें" })}
              className="h-10 flex-1 text-sm"
              maxLength={24}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <Button type="button" variant="outline" className="shrink-0 px-4" onClick={applyCoupon} disabled={!couponInput.trim()}>
              {L({ en: "Apply", hi: "लागू करें" })}
            </Button>
          </div>
          {couponError ? (
            <p className="mt-2 text-xs leading-relaxed text-rose-300">{couponError}</p>
          ) : coupon ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-300">
              <Check className="h-3.5 w-3.5 shrink-0" />
              {L({
                en: `${coupon.code} applied — you pay ₹${price}`,
                hi: `${coupon.code} लागू — अब ₹${price} का भुगतान करें`,
              })}
            </p>
          ) : couponInput ? (
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {L({
                en: "Tap Apply to use this code.",
                hi: "कोड लगाने के लिए “लागू करें” दबाएँ।",
              })}
            </p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {saleActive
                ? L({
                    en: `Today's price is already ₹${PDF_PRICE_SALE} — no code needed.`,
                    hi: `आज का दाम पहले से ₹${PDF_PRICE_SALE} है — कोई कोड ज़रूरी नहीं।`,
                  })
                : L({
                    en: `The price stays ₹${listPrice} without a code.`,
                    hi: `बिना कोड कीमत ₹${listPrice} रहेगी।`,
                  })}
            </p>
          )}
        </div>
        ) : (
          <div className="mt-4 text-center">
            {saleActive ? (
              <p className="text-xs text-slate-500">
                {L({
                  en: `Sale price ₹${PDF_PRICE_SALE} already applied — no code needed.`,
                  hi: `ऑफ़र कीमत ₹${PDF_PRICE_SALE} पहले से लागू है — कोई कोड ज़रूरी नहीं।`,
                })}
              </p>
            ) : (
              <button type="button" onClick={() => setCouponOpen(true)} className="text-xs font-medium text-gold-200 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-100">
                {L({ en: "Have a coupon code? Tap to apply it", hi: "कूपन कोड है? यहाँ डालकर छूट पाएँ" })}
              </button>
            )}
          </div>
        )}

        <div className="mt-5 border-t border-white/10 pt-5">
          {err && <p className="mb-3 text-center text-xs text-rose-300">{err}</p>}

          {UPI_DIRECT_ENABLED ? (
            <div>
              {!alreadyPro && (
                <p className="mb-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-2 text-center text-xs leading-relaxed text-emerald-100">
                  {L({
                    en: "One tap opens your UPI app with the exact amount. This page unlocks the Complete Vedic Report automatically in about 2 minutes.",
                    hi: "एक टैप में सही राशि के साथ आपका UPI ऐप खुलेगा। यह पेज लगभग 2 मिनट में पूरी वैदिक रिपोर्ट अपने आप अनलॉक कर देगा।",
                  })}
                </p>
              )}

              {upiWaiting ? (
                <div className="rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-4 text-center">
                  <Clock3 className="mx-auto h-6 w-6 animate-pulse text-gold-300" />
                  <p className="mt-2 text-sm font-semibold text-gold-100">
                    {L({
                      en: `Complete the payment in your UPI app — unlocking in ${upiLeft}s…`,
                      hi: `UPI ऐप में भुगतान पूरा करें — ${upiLeft} सेकंड में अनलॉक होगा…`,
                    })}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {L({
                      en: "Keep this page open. The report unlocks here automatically; no UTR or screenshot is needed.",
                      hi: "यह पेज खुला रखें। रिपोर्ट यहीं अपने आप अनलॉक होगी; UTR या स्क्रीनशॉट की ज़रूरत नहीं।",
                    })}
                  </p>
                  {upiLink && (
                    <button
                      type="button"
                      onClick={() => {
                        window.location.href = upiLink;
                      }}
                      className="mt-3 text-xs font-medium text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline"
                    >
                      {L({ en: "UPI app did not open? Tap here", hi: "UPI ऐप नहीं खुला? यहाँ दबाएँ" })}
                    </button>
                  )}
                </div>
              ) : null}

              <p className="mt-2 text-center text-xs leading-relaxed text-slate-500">
                {L({
                  en: "GPay · PhonePe · Paytm · BHIM. Payment opens directly in your UPI app.",
                  hi: "GPay · PhonePe · Paytm · BHIM। भुगतान सीधे आपके UPI ऐप में खुलेगा।",
                })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setHelpIssue("checkout_closed");
                  setHelpOpen(true);
                }}
                className="mx-auto mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.paymentHelp.always}
              </button>
            </div>
          ) : GATEWAY_ENABLED ? (
            <div>
              {!alreadyPro && (
                <p className="mb-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-2 text-center text-xs leading-relaxed text-emerald-100">
                  {cfBusy
                    ? L({
                        en: `Opening the secure ${gatewayName} payment page…`,
                        hi: `सुरक्षित ${gatewayName} पेमेंट पेज खुल रहा है…`,
                      })
                    : coupon
                      ? L({
                          en: `Coupon applied — the secure ${gatewayName} page opens at the discounted price.`,
                          hi: `कूपन लागू — सुरक्षित ${gatewayName} पेमेंट पेज छूट की कीमत पर खुलेगा।`,
                        })
                      : L({
                          en: `One tap opens the secure ${gatewayName} payment page.`,
                          hi: `एक टैप में सुरक्षित ${gatewayName} पेमेंट पेज खुलेगा।`,
                        })}
                </p>
              )}
              {/* Phone input moved to the top of the modal (see above); the
                  pinned footer button runs the same checkout (payNow). */}
              <p className="mt-2 text-center text-xs leading-relaxed text-slate-500">{t.pro.cfNote}</p>
              <button
                type="button"
                onClick={() => {
                  setHelpIssue("checkout_closed");
                  setHelpOpen(true);
                }}
                className="mx-auto mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.paymentHelp.always}
              </button>
            </div>
          ) : (
            <>
              <button onClick={() => toast(t.pro.soon)} className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm">
                <Crown className="h-4 w-4" /> {tpl(t.pro.pay, { p: price })}
              </button>
              <p className="mt-3 text-center text-xs text-slate-500">{t.pro.soonNote}</p>
            </>
          )}
        </div>

        {/* Full comparison/perks/membership collapsed: the modal read as a
            wall of text (median dismiss ~13s). Decision essentials — price,
            number, pay button, trust — stay visible; detail is one tap away. */}
        <details className="group mt-5">
          <summary className="cursor-pointer list-none text-sm font-semibold text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-200">
            {L({ en: "See everything Pro includes — full list", hi: "Pro में क्या-क्या मिलेगा — पूरी सूची देखें" })}
          </summary>
          <div className="mt-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
          {L({ en: "What each plan adds", hi: "हर प्लान में क्या अतिरिक्त मिलता है" })}
        </p>
        <div className="mt-2 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[540px] text-left">
            <thead>
              <tr className="bg-white/[0.05] text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-3 py-2.5 font-medium">{t.premium.cmpFeature}</th>
                <th className="px-2 py-2.5 text-center font-medium">{t.premium.cmpFree}</th>
                <th className="px-2 py-2.5 text-center font-medium text-gold-200">
                  {t.premium.cmpPro}
                  <span className="block text-[10px] font-normal normal-case tracking-normal text-slate-400">₹{PLAN_PRICES.pro}</span>
                </th>
                {alreadyPro && (
                  <th className="px-2 py-2.5 text-center font-medium text-gold-200">
                    {BUNDLE_ENABLED ? "+ 47 Upay" : "+ Book"}
                    <span className="block text-[10px] font-normal normal-case tracking-normal text-slate-400">₹{BUNDLE_ENABLED ? PLAN_PRICES.bundle : PLAN_PRICES.ultra}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {cmpRows.map((row) => (
                <tr key={row.label.en} className="border-t border-white/10 text-xs text-slate-200">
                  <td className="px-3 py-2.5 leading-relaxed">{L(row.label)}</td>
                  {[row.free, row.pro, ...(alreadyPro ? [row.bundle] : [])].map((has, i) => (
                    <td key={i} className="px-2 py-2.5 text-center align-middle">
                      {has ? <Check className="mx-auto h-4 w-4 text-gold-300" /> : <X className="mx-auto h-3.5 w-3.5 text-slate-500" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300">
          <Crown className="h-3.5 w-3.5" /> {t.pro.perksTitle}
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {perks.map((p) => (
            <li key={p.en} className="flex items-start gap-2 text-sm text-slate-100">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" /> {L(p)}
            </li>
          ))}
        </ul>

        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-mystic-400/35 bg-mystic-600/15 px-4 py-3 text-sm leading-relaxed text-slate-100">
          <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-mystic-400" /> {t.partner.paywallLine}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gold-100">
          <Gift className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
          <span>
            {L({
              en: "Membership: 30 Pro reports in 30 days for ₹1,000, with 5 family profiles. A 30-day pass — it simply expires, nothing to cancel.",
              hi: "मेंबरशिप: ₹1,000 में 30 दिनों में 30 प्रो रिपोर्ट और 5 पारिवारिक प्रोफ़ाइल। 30-दिन का पास — समय पर ख़त्म, कुछ रद्द करने की ज़रूरत नहीं।",
            })}{" "}
            <a href="/membership" className="font-semibold underline underline-offset-4 hover:text-white">
              {L({ en: "See membership", hi: "मेंबरशिप देखें" })}
            </a>
          </span>
        </div>

          </div>
        </details>

        <div className="mt-5 flex justify-center">
          <button onClick={dismiss} className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-300 hover:border-white/30">
            {t.pro.close}
          </button>
        </div>
      </Modal>
      <PaymentHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        readingId={readingId}
        plan={plan}
        amount={price}
        orderId={lastOrderId}
        phone={phone.replace(/\D/g, "") || null}
        issue={helpIssue}
      />
    </>
  );
}

/**
 * A button that is either a paid report action (once unlocked) or the ₹{PDF_PRICE} gate.
 * Nothing prints for free: the label advertises the download, the lock does the gating.
 */
export function ProGateButton({
  readingId,
  unlocked,
  onUnlocked,
  label,
  icon = "download",
  className,
  defaultPlan = "pro",
}: {
  readingId: string;
  unlocked: boolean;
  onUnlocked: () => void;
  label: string;
  icon?: "download" | "print";
  className?: string;
  defaultPlan?: ProPlan;
}) {
  const [open, setOpen] = useState(false);
  const ActionIcon = icon === "print" ? Printer : Download;
  const runPaidAction = () => (icon === "print" ? printReport() : downloadReport(readingId));

  return (
    <>
      <button
        type="button"
        onClick={() => (unlocked ? runPaidAction() : setOpen(true))}
        className={cn(
          "no-print inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-sm font-medium text-gold-200 transition hover:border-gold-400/70 hover:bg-gold-400/20",
          className,
        )}
      >
        {unlocked ? <ActionIcon className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
        {label}
      </button>
      <ProPaywallModal
        key={open ? `open-${defaultPlan}` : "closed"}
        open={open}
        onClose={() => setOpen(false)}
        readingId={readingId}
        defaultPlan={defaultPlan}
        onUnlocked={() => {
          onUnlocked();
          setOpen(false);
        }}
      />
    </>
  );
}

/** Slim "Download Complete PDF" divider that sits in the gap between sections. */
export function PdfDividerButton({ readingId, unlocked, onUnlocked }: { readingId: string; unlocked: boolean; onUnlocked: () => void }) {
  const { t } = useLang();
  return (
    <div className="no-print my-10 flex items-center gap-4">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
      <ProGateButton readingId={readingId} unlocked={unlocked} onUnlocked={onUnlocked} label={t.pro.download} className="shrink-0" />
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
    </div>
  );
}
