import type { Metadata } from "next";
import Link from "next/link";
import { Download, ExternalLink, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "सैंपल Pro PDF | Hast Rekha AI",
  description:
    "Pro रिपोर्ट की पूरी सैंपल PDF देखें — खरीदने से पहले जानें कि भविष्यवाणियाँ, उपाय और 5-वर्षीय रोडमैप कितने विस्तृत हैं।",
  alternates: { canonical: "/sample-pro-pdf" },
  robots: { index: true, follow: true },
};

const PDF = "/sample-amuk-report.pdf";

/**
 * Full sample Pro report as a PDF. Linked from every locked ₹101 block on the
 * free reading, from the mobile menu, the footer and the feedback popup.
 * The iframe keeps the PDF on-site; the two buttons cover mobile browsers that
 * refuse to render PDFs inside an iframe.
 */
export default function SampleProPdfPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-200">
          <FileText className="h-3.5 w-3.5" /> सैंपल · Sample
        </span>
        <h1 className="mt-4 font-display text-3xl text-white sm:text-4xl">सैंपल Pro PDF</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          यह पूरी Pro रिपोर्ट की सैंपल PDF है — जन्म कुंडली, 12 जीवन-क्षेत्र, 5-वर्षीय रोडमैप,
          जीवनसाथी रिपोर्ट, उपाय और रत्न। आपकी असली रिपोर्ट आपके नाम, कुंडली और हस्तरेखा से बनेगी।
        </p>
        <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
          This is the complete sample Pro report. Your own report is generated from your birth
          chart, name and palm — years, timings and remedies will be personal to you.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={PDF}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <ExternalLink className="h-4 w-4" /> नई टैब में खोलें
          </a>
          <a
            href={PDF}
            download="hast-rekha-sample-pro-report.pdf"
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-5 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/20"
          >
            <Download className="h-4 w-4" /> डाउनलोड करें
          </a>
          <Link
            href="/reading"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
          >
            अपनी कुंडली बनाएँ
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-cosmic-900 shadow-2xl">
        <iframe
          src={`${PDF}#view=FitH`}
          title="Sample Pro report PDF"
          className="h-[78vh] min-h-[420px] w-full"
        />
      </div>

      <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
        PDF अंदर न दिखे तो ऊपर <b className="text-slate-200">“नई टैब में खोलें”</b> दबाएँ या{" "}
        <a href={PDF} download="hast-rekha-sample-pro-report.pdf" className="text-gold-300 underline underline-offset-4">
          सीधे डाउनलोड करें
        </a>
        . मोबाइल ब्राउज़र कभी-कभी PDF को पेज के अंदर नहीं दिखाते।
      </p>
    </div>
  );
}
