"use client";

import { useCallback, useEffect, useState } from "react";
import { PDF_PRICE } from "@/lib/flags";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, cn } from "@/components/ui";
import { GIFT20_CODE, savedCoupon, SAVE20_WINDOW_MS } from "@/lib/coupons";

const GIFT20_DELAY_MS = 20 * 1000; // 20 seconds

export default function GiftOffer({
  readingId,
  onClaimOffer,
  onClose,
}: {
  readingId: string;
  onClaimOffer: (couponCode: string) => void;
  onClose: () => void;
}) {
  const { L } = useLang();
  const pathname = usePathname();
  const router = useRouter();

  const [show, setShow] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [expired, setExpired] = useState(false);

  // Start the 20-second timer when component mounts
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    let isMounted = true;

    if (!timerRunning) {
      setTimerRunning(true);
      timer = setTimeout(() => {
        if (isMounted) {
          setShow(true);
          setTimerRunning(false);
        }
      }, GIFT20_DELAY_MS);
    }

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
      setTimerRunning(false);
    };
  }, [readingId, timerRunning]);

  // Track when the window offering expires (20 seconds from trigger)
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    let isMounted = true;

    if (show && !expired && !claimed) {
      timer = setTimeout(() => {
        if (isMounted) {
          setExpired(true);
          setTimerRunning(false);
        }
      }, SAVE20_WINDOW_MS - GIFT20_DELAY_MS); // remaining time until window ends
    }

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [show, expired, claimed]);

  const handleClaim = useCallback(() => {
    setClaimed(true);
    // Close the gift offer
    setShow(false);
    // Apply the GIFT20 coupon and proceed to pay ₹80
    onClaimOffer(GIFT20_CODE);
  }, [onClaimOffer]);

  if (claimed) {
    // After claiming, close this and let the parent handle the flow
    // The onClaimOffer callback will handle showing the paywall with coupon applied
    setTimeout(() => {
      onClose();
    }, 500);
    return null;
  }

  if (expired && !claimed) {
    // Offer expired, close without action
    setTimeout(() => {
      onClose();
    }, 500);
    return null;
  }

  return (
    <AnimatePresence>
      {show && !claimed && !expired && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[99] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="glass-strong rounded-2xl border border-gold-400/40 bg-cosmic-950/80 p-8 sm:p-10 max-w-md w-full transform overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label={L({ en: "Gift offer", hi: "गिफ्ट ऑफर" })}
          >
            <div className="text-center mb-8">
              <Gift className="h-16 w-16 mx-auto text-gold-400" />
              <h2 className="mt-4 text-2xl font-display font-semibold text-white sm:text-3xl">
                {L({ en: "Special Gift for You", hi: "आपके लिए विशेष उपहार" })}
              </h2>
              <p className="mt-2 text-slate-400 sm:text-base">
                {L({ en: "Claim your 20% off Pro report offer before it expires!", hi: "इस ऑफर का लाभ उठाने के लिए इससे पहले कि यह समाप्त हो जाए!" })}
              </p>
            </div>

            {expired ? (
              <p className="mt-6 text-slate-500 text-center">
                {L({ en: `This offer has expired. The Pro report is available at ₹${PDF_PRICE}.`, hi: `यह ऑफ़र समाप्त हो गया है। प्रो रिपोर्ट ₹${PDF_PRICE} में उपलब्ध है।` })}
              </p>
            ) : (
              <p className="mt-6 text-slate-400 text-center">
                {L({ en: "Limited time — only 20 seconds from when you started reading!", hi: "समय सीमित — जब से आपने रीडिंग शुरू की है, सिर्फ 20 सेकंड!" })}
              </p>
            )}

            <div className="mt-8 flex gap-3 justify-center">
              <Button
                type="button"
                disabled={expired}
                className="flex-1 btn-gold py-3 rounded-full px-6 text-base font-semibold"
                onClick={handleClaim}
              >
                {L({ en: "Claim Offer", hi: "ऑफ़र क्लेम करें" })}
              </Button>
              {claimed ? null : (
                <Button
                  type="button"
                  disabled={expired}
                  className="flex-1 btn-outline py-3 rounded-full px-6 text-sm text-slate-300"
                  onClick={onClose}
                >
                  {L({ en: "Close", hi: "बंद करें" })}
                </Button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}