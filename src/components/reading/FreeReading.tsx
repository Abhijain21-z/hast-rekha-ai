"use client";

import dynamic from "next/dynamic";
import { PDF_PRICE } from "@/lib/flags";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { resolveReportPattern } from "@/lib/report-pattern";
import type { PalmReport } from "@/lib/palm";
import type { ReadingDTO } from "@/lib/dto";
import FocusSection from "./FocusSection";
import FreeReportPoints from "./FreeReportPoints";
import LockedReportPoints from "./LockedReportPoints";
import ProPersuasion from "./ProPersuasion";
import ProIncludes from "./ProIncludes";
import PastSection from "./PastSection";
import ExitIntentModal from "./ExitIntent";
import ShreevaPromo from "@/components/promo/ShreevaPromo";
import ProSample from "./free2/ProSample";
import PersonalizedPreview from "./free2/PersonalizedPreview";
import GiftOffer from "./GiftOffer";

// The free2/free3 layouts are opt-in previews. Loading each as its own chunk
// keeps the default free1 page (and production, which defaults to free1)
// untouched.
const Free2Reading = dynamic(() => import("./free2/Free2Reading"));
const Free3Reading = dynamic(() => import("./free3/Free3Reading"));

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.55 },
};

/**
 * The free reading is a trust-building preview, not the whole report:
 *   1. Fourteen past-event statements written in palm-line language
 *   2. The reader's own main problem (two visible lines + blurred rest)
 *   3. Six headline points, each closed by a bold Pro line
 *   4. The remaining report titles, with the real text blurred out
 *   5. A closing value argument (₹901 → ₹{PDF_PRICE}) before the offer
 *   6. A point-wise list of everything the Pro report includes
 *   7. One final CTA with the two buttons: sample Pro PDF + ₹{PDF_PRICE} Pro plan
 *   8. A direct link to the sister site's soulmate sketch
 */
export default function FreeReading({
  reading,
  report,
  focus,
  onUnlock: onUnlockRequest,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  focus: string | null;
  onUnlock: (plan?: "pro" | "bundle", coupon?: string) => void;
}) {
  const { L } = useLang();
  const params = useSearchParams();
  const pattern = resolveReportPattern(params.get("pattern"));

  // free2 and free3 are opt-in preview layouts. free1 (the default) is untouched.
  if (pattern === "free3") {
    return (
      <Free3Reading
        reading={reading}
        report={report}
        focus={focus}
        onUnlock={onUnlockRequest}
      />
    );
  }

  if (pattern === "free2") {
    return (
      <Free2Reading
        reading={reading}
        report={report}
        focus={focus}
        onUnlock={onUnlockRequest}
      />
    );
  }

  const unlock = (plan: "pro" | "bundle" = "pro", coupon?: string) => {
    onUnlockRequest(plan, coupon);
  };

  return (
    <>
      {/* 1. Past events — fourteen palm-line statements so the reader can check
          the reading against their own life before seeing anything else. */}
      <div className="mt-10">
        <PastSection items={report.past} readingId={reading.id} unlocked onUnlocked={() => {}} />
      </div>

      {/* 2. The problem the reader came for — two visible lines + blurred rest. */}
      <FocusSection
        focus={focus}
        report={report}
        readingId={reading.id}
        unlocked={false}
        onUnlocked={() => unlock("pro")}
      />

      {/* 3. Six headline points, each with a bold Pro line. */}
      <FreeReportPoints reading={reading} report={report} onUnlock={() => unlock("pro")} />

      {/* 4. The remaining report titles with their real text blurred out. */}
      <LockedReportPoints report={report} onUnlock={() => unlock("pro")} />

      {/* 5. The full sample PDF in one scrollable box, then the reader's own
          report with page 1 readable and the rest blurred. */}
      <ProSample onUnlock={() => unlock("pro")} />
      <PersonalizedPreview reading={reading} report={report} onUnlock={() => unlock("pro")} />

      {/* 6. The closing argument: one right decision, ₹901 → ₹{PDF_PRICE} anchor. */}
      <ProPersuasion onUnlock={() => unlock("pro")} />

      {/* 7. Point-wise list of everything included in the complete report. */}
      <ProIncludes />

      {/* 8. The final CTA: ₹{PDF_PRICE} complete-report button highlighted. */}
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
            {L({ en: "See your complete Vedic kundli report", hi: "अपनी पूरी वैदिक कुंडली रिपोर्ट जानें" })}
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-sm font-bold leading-relaxed text-gold-100 sm:text-base">
            {L({
              en: "Your complete Vedic kundli report includes a detailed analysis of marriage, your partner's nature, children, foreign travel, property, job, business and other areas of life.",
              hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट में विवाह, जीवनसाथी का स्वभाव, संतान, विदेश यात्रा, संपत्ति, नौकरी, व्यवसाय और जीवन के अन्य विषयों का विस्तृत विश्लेषण मिलेगा।",
            })}
          </p>
          <p className="mx-auto mt-4 max-w-3xl rounded-2xl border border-gold-400/40 bg-cosmic-950/50 px-4 py-3 text-sm font-semibold leading-relaxed text-gold-100 sm:text-base">
            {L({
              en: `Wait! You have read only half the information in the free plan — and half information can be dangerous, you know that. Right now your mind is stopping you from spending this ₹${PDF_PRICE} and saying don't do it — but this is your challenge, so accept it. One who keeps postponing never moves ahead in life.`,
              hi: `रुकिए! आपने सिर्फ फ्री प्लान में आधी जानकारी पढ़ी है — और आधी जानकारी खतरनाक होती है, आप भी जानते हैं। अभी आपका दिमाग ये ₹${PDF_PRICE} खर्च करने से रोक रहा है और कह रहा है कि मत कर — पर यही आपका चैलेंज है, तो चैलेंज एक्सेप्ट करें। जो टालता है वह जिंदगी में कभी आगे नहीं बढ़ता।`,
            })}
          </p>
          <div className="mx-auto mt-6 flex max-w-2xl justify-center">
            <button
              type="button"
              onClick={() => unlock("pro")}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-bold"
            >
              <Crown className="h-4 w-4" />
              {L({ en: `Get your complete Vedic kundli report – ₹${PDF_PRICE}`, hi: `अपनी पूरी वैदिक कुंडली रिपोर्ट लें – ₹${PDF_PRICE}` })}
            </button>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-slate-400">
            {L({
              en: "These are traditional beliefs, not scientific facts. One-time payment · Complete Vedic Report PDF downloads instantly.",
              hi: "ये पारंपरिक मान्यताएँ हैं, वैज्ञानिक तथ्य नहीं। एक बार का भुगतान · पूरी वैदिक रिपोर्ट PDF तुरंत डाउनलोड।",
            })}
          </p>
        </div>
      </motion.section>

      {/* 8. Sister site: the AI soulmate sketch, linked directly. */}
      <ShreevaPromo variant="card" className="mt-10" />

      {/* 9. Gift offer — 20% off Pro report after 20 seconds of reading */}
      <GiftOffer
        readingId={reading.id}
        onClaimOffer={(couponCode) => {
          // Apply the GIFT20/SAVE20 coupon and unlock Pro at ₹80
          unlock("pro", couponCode);
        }}
        onClose={() => {}}
      />

      {/* Back-button exit popup: Pro paywall or a saved review. */}
      <ExitIntentModal
        readingId={reading.id}
        fullName={reading.fullName}
        onUnlock={() => unlock("pro")}
      />
    </>
  );
}
