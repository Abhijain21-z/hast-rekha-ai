"use client";

import Link from "next/link";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import { motion } from "framer-motion";
import { ArrowRight, Check, Download, FileText, MessageCircle } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { supportWhatsAppNumber } from "@/lib/support";

/**
 * free2 sample section, placed directly under the free prediction.
 * Shows the real sample report as page images inside one fixed-height
 * scrollable box (the complete Pro report now runs to about 28 pages). Images are used instead of a PDF iframe because Chrome on
 * Android and Safari on iOS do not render PDFs inline — they only offer a
 * download — and the built-in viewer can paint blank inside a dark theme.
 */
const SAMPLE_PAGES = Array.from(
  { length: 17 },
  (_, i) => `/images/sample-report/page-${String(i + 1).padStart(2, "0")}.webp`,
);

export default function ProSample({ onUnlock }: { onUnlock: () => void }) {
  const { L } = useLang();
  const wa = `https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent(
    "Namaste Hast Rekha AI team 🙏\nMujhe Pro kundli ke baare mein sawal poochna hai.",
  )}`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
      className="mt-12"
    >
      <div className="relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-b from-cosmic-900/90 via-cosmic-950/95 to-mystic-950/80 p-5 sm:p-7">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
              ✦ {L({ en: "Sample report", hi: "सैंपल रिपोर्ट" })}
            </p>
            <h2 className="mx-auto mt-2 max-w-2xl font-display text-2xl leading-snug text-white sm:text-3xl">
              {L({
                en: `This is how your complete Vedic kundli will look — for just ₹${PDF_PRICE}`,
                hi: `ऐसी दिखेगी आपकी पूरी वैदिक कुंडली – सिर्फ ₹${PDF_PRICE} में`,
              })}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
              {L({
                en: `Want to see what your complete Vedic kundli will look like? Below is a real sample of our Pro Vedic report. If you like it, you can order the same for yourself. Your Pro kundli is also ready — you are just one step away. Pay ₹${PDF_PRICE} and get the PDF instantly.`,
                hi: `आप देखना चाहते हैं कि आपकी पूरी वैदिक कुंडली कैसी दिखेगी? नीचे हमारी Pro वैदिक कुंडली की एक सैंपल PDF दिखाई गई है। पसंद आए तो आप अपने लिए भी ऐसी ही कुंडली ऑर्डर कर सकते हैं। आपकी Pro वैदिक कुंडली भी तैयार है, बस आप एक स्टेप दूर हैं। मात्र ₹${PDF_PRICE} का भुगतान करें और PDF तुरंत पाएँ।`,
              })}
            </p>
          </div>

          {/* Sample pages scroll inside one fixed-height box, rendered as images
              so they display inline on every phone and desktop browser. */}
          <div className="mx-auto mt-5 max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-cosmic-950 p-2 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
            <div
              role="region"
              aria-label={L({ en: "Sample Pro report — scroll the sample pages", hi: "सैंपल Pro रिपोर्ट — सैंपल पेज स्क्रॉल करें" })}
              className="max-h-[440px] space-y-2 overflow-y-auto overscroll-contain rounded-xl sm:max-h-[560px]"
            >
              {SAMPLE_PAGES.map((src, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={L({
                    en: `Sample Pro report page ${index + 1}`,
                    hi: `सैंपल Pro रिपोर्ट पेज ${index + 1}`,
                  })}
                  width={827}
                  height={1170}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="block w-full rounded-lg bg-[#f6efe2]"
                />
              ))}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            {L({
              en: "Scroll inside the box to see the sample pages. Your complete report runs to about 28 pages — including answers to 115 questions. Want the file itself?",
              hi: "बॉक्स के अंदर स्क्रॉल करके सैंपल पेज देखें। आपकी पूरी report करीब 28 पेज की होगी — 115 प्रश्नों के उत्तर सहित। पूरी PDF फ़ाइल चाहिए?",
            })}{" "}
            <Link
              href="/sample-amuk-report.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-300 underline underline-offset-4"
            >
              {L({ en: "open the PDF in a new tab", hi: "PDF नई टैब में खोलें" })}
            </Link>
            .
          </p>

          <ul className="mx-auto mt-5 max-w-xl space-y-2">
            {[
              {
                icon: FileText,
                text: L({
                  en: "Your Pro Vedic kundli opens the moment the payment succeeds",
                  hi: "पेमेंट होते ही आपकी Pro वैदिक कुंडली तुरंत खुल जाएगी",
                }),
              },
              {
                icon: Download,
                text: L({
                  en: "The PDF also downloads automatically — save it forever",
                  hi: "साथ ही PDF अपने आप डाउनलोड भी हो जाएगी — हमेशा के लिए सेव करें",
                }),
              },
              {
                icon: MessageCircle,
                text: L({
                  en: "Any problem? Message our WhatsApp support — the team helps immediately",
                  hi: "कोई समस्या आए तो हमारे WhatsApp नंबर पर संपर्क करें — हमारी टीम तुरंत मदद करेगी",
                }),
              },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10">
                  <Check className="h-3 w-3 text-emerald-300" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onUnlock}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              {L({ en: `Get my Pro kundli — ₹${PDF_PRICE}`, hi: `₹${PDF_PRICE} में Pro कुंडली पाएँ` })}
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-6 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
            >
              <MessageCircle className="h-4 w-4" />
              {L({ en: "WhatsApp support", hi: "WhatsApp सपोर्ट" })}
            </a>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
