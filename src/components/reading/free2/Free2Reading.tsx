"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Crown, FileText, Flame, HeartHandshake, Lock, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE, PDF_PRICE_ANCHOR, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import type { PalmReport } from "@/lib/palm";
import type { ReadingDTO } from "@/lib/dto";
import FocusSection from "../FocusSection";
import FreeReportPoints from "../FreeReportPoints";
import LockedReportPoints from "../LockedReportPoints";
import ProPersuasion from "../ProPersuasion";
import ProIncludes from "../ProIncludes";
import PastSection from "../PastSection";
import ExitIntentModal from "../ExitIntent";
import ReportDownloadCta from "../ReportDownloadCta";
import ShreevaPromo from "@/components/promo/ShreevaPromo";
import MicroCommitment from "./MicroCommitment";
import SuspenseCards from "./SuspenseCards";
import PersonalizedPreview from "./PersonalizedPreview";
import ProSample from "./ProSample";
import ProFaq from "./ProFaq";
import ProReviews from "./ProReviews";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.55 },
};

/**
 * free2 free-report layout.
 *
 * Same download/paywall flow as free1, but the page itself builds trust and
 * curiosity in this order:
 *   1. Past trust-check + a micro-commitment "yes"
 *   2. The reader's own main problem
 *   3. Six headline points
 *   4. A real sample of the Pro PDF (sample pages in one scroll box; full report ~28 pages)
 *   5. Three personalized locked answers
 *   6. Remaining report titles — first four readable, the rest blurred
 *   7. The reader's own report — page 1 readable, the rest blurred
 *   8. Value argument + Pro inclusion list
 *   9. The "one step" mystery line with its own full-report CTA
 *  10. Final CTA with two buttons and the ₹901 urgency line
 *  11. FAQ accordion, then Pro reviews
 */
export default function Free2Reading({
  reading,
  report,
  focus,
  onUnlock: onUnlockRequest,
  top,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  focus: string | null;
  onUnlock: (plan?: "pro" | "bundle", coupon?: string) => void;
  /** free3 swaps the free-report block above the shared promo/sample stack. */
  top?: ReactNode;
}) {
  const { L } = useLang();
  const unlock = (plan: "pro" | "bundle" = "pro", coupon?: string) => {
    onUnlockRequest(plan, coupon);
  };

  return (
    <>
      {top ?? (
        <>
          {/* 1. Past events + the reader's own small "yes". */}
          <div className="mt-10">
            <PastSection
              items={report.past}
              readingId={reading.id}
              unlocked={reading.premium}
              onUnlocked={() => unlock("pro")}
              showUnlockLinks={!reading.premium}
            />
          </div>
          <MicroCommitment onUnlock={() => unlock("pro")} />

          {/* 2. The problem the reader came for. */}
          <FocusSection
            focus={focus}
            report={report}
            readingId={reading.id}
            unlocked={false}
            onUnlocked={() => unlock("pro")}
          />

          {/* 3. Six headline points, each with a clickable Pro line. */}
          <FreeReportPoints reading={reading} report={report} onUnlock={() => unlock("pro")} />
        </>
      )}

      {top ? (
        <>
          <ProSample onUnlock={() => unlock("pro")} />
          <PersonalizedPreview reading={reading} report={report} onUnlock={() => unlock("pro")} />
        </>
      ) : (
        <>
      {/* 4. Sample Pro PDF in one box, then the reader's own report page 1
          readable with the remaining pages blurred underneath. */}
      <ProSample onUnlock={() => unlock("pro")} />
      <PersonalizedPreview reading={reading} report={report} onUnlock={() => unlock("pro")} />

      {/* 5. Three personalized locked answers. */}
      <SuspenseCards report={report} onUnlock={() => unlock("pro")} />
      <ReportDownloadCta onUnlock={() => unlock("pro")} className="mt-4" />

      {/* 6. Remaining report titles: first four sentences readable, rest blurred. */}
      <LockedReportPoints report={report} onUnlock={() => unlock("pro")} />

      {/* 7. The closing argument and the inclusion list. */}
      <ProPersuasion onUnlock={() => unlock("pro")} />
      <ProIncludes />

      {/* 9. The "one step" mystery line with its own full-report CTA. */}
      <motion.section
        {...reveal}
        className="relative mt-8 overflow-hidden rounded-3xl border border-mystic-400/30 bg-gradient-to-br from-mystic-900/60 via-cosmic-900/80 to-cosmic-950/90 p-5 text-center sm:p-6"
      >
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="mx-auto max-w-2xl font-display text-xl leading-snug text-gold-100 sm:text-2xl">
            {L({
              en: "One step of yours may open the secret of your life — the question you have always asked yourself.",
              hi: "आपका एक कदम शायद आपके जीवन के वो रहस्य खोल दे जिसके प्रश्न आप हमेशा खुद से पूछते हैं।",
            })}
          </p>
          <button
            type="button"
            onClick={() => unlock("pro")}
            className="btn-gold mt-4 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            <Crown className="h-4 w-4" />
            {L({ en: "Full Vedic report", hi: "पूरी वैदिक रिपोर्ट" })}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.section>

      {/* 10. Final CTA: two buttons only, with the Pro button highlighted. */}
      <motion.section
        {...reveal}
        className="relative mt-10 overflow-hidden rounded-3xl border-2 border-gold-400/50 bg-gradient-to-br from-gold-400/20 via-cosmic-800/75 to-mystic-700/25 p-6 text-center sm:p-8 gold-glow"
      >
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">
            <Crown className="h-4 w-4" /> {L({ en: "Your complete report", hi: "आपकी पूरी रिपोर्ट" })}
          </p>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-2xl leading-snug text-white sm:text-3xl">
            {L({
              en: `${reading.fullName}'s complete Vedic report is ready — locked`,
              hi: `${reading.fullName} की संपूर्ण वैदिक रिपोर्ट तैयार है — लॉक्ड`,
            })}
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-sm font-bold leading-relaxed text-gold-100 sm:text-base">
            {L({
              en: "Your complete Vedic kundli report includes a detailed analysis of marriage, your partner's nature, children, foreign travel, property, job, business and other areas of life.",
              hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट में विवाह, जीवनसाथी का स्वभाव, संतान, विदेश यात्रा, संपत्ति, नौकरी, व्यवसाय और जीवन के अन्य विषयों का विस्तृत विश्लेषण मिलेगा।",
            })}
          </p>
          <p className="mx-auto mt-3 flex max-w-2xl items-center justify-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/[0.08] px-4 py-2 text-xs font-bold leading-relaxed text-amber-200">
            <Flame className="h-4 w-4 shrink-0" />
            {L({
              en: `The ₹${PDF_PRICE} offer is only for today — after this the price goes back to ₹${PDF_PRICE_ANCHOR}.`,
              hi: `₹${PDF_PRICE} वाला offer सिर्फ आज के लिए है, इसके बाद कीमत वापस ₹${PDF_PRICE_ANCHOR} हो जाएगी।`,
            })}
          </p>
          <div className="mx-auto mt-4 flex max-w-2xl flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/sample-pro-pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/50 bg-cosmic-950/50 px-6 py-3 text-sm font-semibold text-gold-100 transition hover:border-gold-400/80 hover:bg-gold-400/10"
            >
              <FileText className="h-4 w-4" />
              {L({ en: "See Sample PRO PDF", hi: "Sample PRO PDF देखें" })}
            </Link>
            <button
              type="button"
              onClick={() => unlock("pro")}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-bold ring-2 ring-gold-200/70 shadow-[0_0_32px_rgba(245,194,66,0.35)] transition hover:brightness-110"
            >
              <Lock className="h-4 w-4" />
              {L({ en: `₹${PDF_PRICE} · Unlock with PhonePe secure payment`, hi: `₹${PDF_PRICE} · PhonePe सुरक्षित भुगतान से अनलॉक करें` })}
            </button>
          </div>

          {/* The price itself is only revealed inside the paywall. */}
          <p className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-3 text-xs font-medium leading-relaxed text-emerald-100">
            <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            {L({
              en: "One-time payment (no auto-pay) • part of it goes to gau-seva and tree planting • PDF downloads instantly",
              hi: "एक बार का भुगतान (कोई ऑटो-पे नहीं) • इसका एक हिस्सा गौसेवा व पौधारोपण में जाता है • तुरंत PDF डाउनलोड",
            })}
          </p>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            {L({ en: "Traditional guidance, not a scientific guarantee", hi: "पारंपरिक मार्गदर्शन, वैज्ञानिक गारंटी नहीं" })}
          </p>
        </div>
      </motion.section>

      {/* 11. FAQ below the Pro buttons, then real Pro reviews. */}
      <ProFaq />
      <ProReviews />

      {/* Sister site: the AI soulmate sketch. */}
      <ShreevaPromo variant="card" className="mt-10" />

        </>
      )}

      {/* Back-button exit popup: Pro paywall or a saved review. */}
      <ExitIntentModal
        readingId={reading.id}
        fullName={reading.fullName}
        onUnlock={() => unlock("pro")}
      />
    </>
  );
}
