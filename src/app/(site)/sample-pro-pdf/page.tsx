import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, Download, ExternalLink, FileText } from "lucide-react";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const metadata: Metadata = {
  title: "सैंपल वैदिक रिपोर्ट | Hast Rekha AI",
  description:
    "पूरी वैदिक रिपोर्ट की सैंपल PDF देखें — खरीदने से पहले जानें कि भविष्यवाणियाँ, उपाय और 5-वर्षीय रोडमैप कितने विस्तृत हैं।",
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
        <h1 className="mt-4 font-display text-3xl text-white sm:text-4xl">सैंपल वैदिक रिपोर्ट</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          यह पूरी वैदिक रिपोर्ट की सैंपल PDF है — जन्म कुंडली, 12 जीवन-क्षेत्र, 5-वर्षीय रोडमैप,
          जीवनसाथी रिपोर्ट, उपाय और रत्न। आपकी असली रिपोर्ट आपके नाम, कुंडली और हस्तरेखा से बनेगी।
        </p>
        <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
          This is the complete sample Vedic report. Your own report is generated from your birth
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

      {/* Mobile-first preview: the first sample pages as images, so the proof
          is readable on phones that refuse to render a PDF in an iframe. */}
      <section aria-label="सैंपल रिपोर्ट के पहले पेज" className="mt-8">
        <h2 className="text-center font-display text-xl text-white">पहले 3 पेज — यहीं पढ़ें</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-xs leading-relaxed text-slate-400">
          फ्री रीडिंग में 2 जीवन-क्षेत्र मिलते हैं। नीचे के पेज प्रो रिपोर्ट के हैं, जिसमें सभी 12 जीवन-क्षेत्र होते हैं।
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <figure key={n} className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
              <Image
                src={`/images/sample-report/page-0${n}.webp`}
                alt={`सैंपल वैदिक रिपोर्ट — पेज ${n}`}
                width={794}
                height={1123}
                sizes="(max-width:640px) 100vw, 33vw"
                className="h-auto w-full"
              />
              <figcaption className="bg-cosmic-900 px-3 py-2 text-center text-[11px] text-slate-300">पेज {n}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-cosmic-900 shadow-2xl">
        <iframe
          src={`${PDF}#view=FitH`}
          title="Sample Vedic report PDF"
          className="h-[78vh] min-h-[420px] w-full"
        />
      </div>

      <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
        PDF अंदर न दिखे तो ऊपर <b className="text-slate-200">“नई टैब में खोलें”</b> दबाएँ या{" "}
        <a href={PDF} download="hast-rekha-sample-vaidik-report.pdf" className="text-gold-300 underline underline-offset-4">
          सीधे डाउनलोड करें
        </a>
        . मोबाइल ब्राउज़र कभी-कभी PDF को पेज के अंदर नहीं दिखाते।
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl text-white">इस सैंपल में क्या देखें</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
            {[
              "जन्म कुंडली: राशि, नक्षत्र, लग्न और पंचांग — ग्रहों की स्थिति सहित।",
              "12 जीवन-क्षेत्र: करियर, धन, विवाह, स्वास्थ्य, परिवार और शिक्षा।",
              "मुख्य समस्या का मोड़: कब और किस दिशा में बदलाव आ सकता है।",
              "जीवनसाथी रिपोर्ट: स्वभाव, मिलने का समय और संबंध की सलाह।",
              "5-वर्षीय रोडमैप: वर्ष-दर-वर्ष संकेत, और रोज़मर्रा के सरल उपाय।",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
                  <Check className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </section>

        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl text-white">असली रिपोर्ट में क्या अलग होगा</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            यह सैंपल एक डेमो कुंडली पर बना है। आपकी असली रिपोर्ट आपके जन्म विवरण और हथेली की फ़ोटो से बनेगी —
            इसलिए वर्ष, समय, जीवनसाथी का विवरण और उपाय आपके अपने होंगे। ढाँचा वही रहेगा: वही 12 जीवन-क्षेत्र,
            वही स्पष्ट भाषा, वही PDF डाउनलोड।
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {isProSaleActive() ? (
              <>पूरी रिपोर्ट नए साल ऑफ़र में सिर्फ़ <span className="text-slate-400 line-through">₹{PDF_PRICE_REGULAR}</span> <b className="text-emerald-300">₹{PDF_PRICE_SALE}</b> में मिलती है (७ जनवरी तक — ८ जनवरी से ₹{PDF_PRICE_REGULAR}) — PhonePe पेमेंट गेटवे के सुरक्षित checkout से</>
            ) : (
              <>पूरी रिपोर्ट एक बार के ₹{PDF_PRICE} में मिलती है — PhonePe पेमेंट गेटवे के सुरक्षित checkout से</>
            )}
            UPI (GPay, PhonePe, Paytm या BHIM) भुगतान की पुष्टि होते ही रिपोर्ट अनलॉक हो जाती है।
          </p>
          <Link
            href="/reading"
            className="btn-gold mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            अपनी रिपोर्ट बनाएँ
          </Link>
        </section>
      </div>
    </div>
  );
}
