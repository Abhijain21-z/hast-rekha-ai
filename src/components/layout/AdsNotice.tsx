"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

/**
 * Small, dismissible cookie & advertising notice.
 *
 * The site itself only uses functional cookies (language, theme, session). Ads
 * are served by Google AdSense, whose third-party cookies are described in the
 * Privacy Policy. This notice makes that visible before a visitor interacts
 * with an ad, which is what AdSense reviewers and India's DPDP rules expect.
 *
 * It is deliberately non-blocking: content and ads stay usable, and the choice
 * is remembered in localStorage so it never nags.
 */
const STORAGE_KEY = "hr-ads-notice-v1";

export default function AdsNotice() {
  const { L } = useLang();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // Private mode: still show once per page view.
    }
    const timer = window.setTimeout(() => setVisible(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  // Owner tools and checkout flows should stay clean.
  if (
    !visible ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/payment")
  ) {
    return null;
  }

  function accept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures.
    }
    setVisible(false);
  }

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[60] flex justify-center sm:inset-x-6 sm:bottom-5">
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-gold-400/25 bg-[#0b0618]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300">
            <Cookie className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-relaxed text-slate-200">
              {L({
                en: "We use essential cookies to run the site and Google AdSense cookies to show ads. By continuing, you agree to our Privacy Policy.",
                hi: "हम साइट चलाने के लिए आवश्यक कुकीज़ और विज्ञापन दिखाने के लिए Google AdSense कुकीज़ का उपयोग करते हैं। आगे बढ़ने पर आप हमारी गोपनीयता नीति से सहमत होते हैं।",
              })}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={accept}
                className="btn-gold rounded-full px-5 py-2 text-xs font-semibold"
              >
                {L({ en: "Got it", hi: "समझ गया" })}
              </button>
              <Link
                href="/privacy-policy"
                className="text-xs font-medium text-gold-300 underline-offset-4 hover:text-gold-200 hover:underline"
              >
                {L({ en: "Privacy Policy", hi: "गोपनीयता नीति" })}
              </Link>
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
              >
                {L({ en: "Ad settings", hi: "विज्ञापन सेटिंग्स" })}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
