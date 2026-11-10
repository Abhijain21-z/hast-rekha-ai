/** 
 * Sample Pro Kundali page. 
 * Shows the full Pro report for the deterministic sample person: Amuk, 
 * DOB 06/08/2012, 2:00 PM, Delhi. 
 * 
 * This page is linked from the free reading page's "Anya Kshetra" box 
 * and from the Pro paywall/sample CTA. 
 */ 

"use client";

import Head from "next/head";
import { Home } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";

// Google Drive inline preview (read-only) — the PDF shows up right on the page.
const SAMPLE_PDF_PREVIEW =
  "https://drive.google.com/file/d/1csyK1Y7NeHO2mlUgGmQVz2bCuj5Yjkdg/preview";

export default function SampleKundaliPage() {
  const { L } = useLang();

  return (
    <div className="min-h-screen bg-cosmic-950 text-white">
      <Head>
        <title>सैंपल Pro कुंडली | Hast Rekha AI</title>
        <meta
          name="description"
          content="अमुक के लिए नमूना Pro वैदिक रिपोर्ट, 6 अगस्त 2012 को दोपहर 2:00 बजे दिल्ली में जन्मे"
        />
      </Head>

      <nav className="border-b border-white/10 py-4">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => (window.location.href = "/")}
              className="flex items-center gap-2 text-white transition hover:text-gold-400"
            >
              <Home className="h-4 w-4" /> {L({ en: "Back to Free Reading", hi: "मुफ्त पढ़ना शुरू करें" })}
            </button>
            <span className="text-lg font-semibold sm:text-xl">सैंपल Pro कुंडली</span>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <div className="mb-6 text-center">
          <h1 className="font-display text-3xl text-white sm:text-4xl">
            {L({ en: "Sample Pro Kundali: Amuk", hi: "नमूना Pro कुंडली: अमुक" })}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {L({
              en: "This is exactly what your Pro PDF report will look like — fully readable, page by page.",
              hi: "यह बिल्कुल वैसा ही है जैसी आपकी Pro PDF रिपोर्ट दिखेगी — पूरी तरह पढ़ने योग्य, पेज दर पेज।",
            })}
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
          <iframe
            src={SAMPLE_PDF_PREVIEW}
            title="Sample Pro Kundali PDF"
            className="h-[82vh] w-full"
            style={{ border: 0 }}
            allow="autoplay"
          />
        </div>
      </main>
    </div>
  );
}