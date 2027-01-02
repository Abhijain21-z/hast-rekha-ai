"use client";

import { ChevronDown, MessageCircle, ShieldCheck } from "lucide-react";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";
import { useLang } from "@/components/providers/LanguageProvider";
import type { Bi } from "@/lib/i18n";
import { supportWhatsAppNumber } from "@/lib/support";

const FAQS: { q: Bi; a: Bi }[] = [
  {
    q: {
      en: "Why should I take the Pro plan?",
      hi: "Pro प्लान लेना क्यों ज़रूरी है?",
    },
    a: {
      en: "The free report gives you a glimpse: your Moon sign, Nakshatra, a past trust-check and a few headline points. Pro gives you the complete 17-page Vedic report PDF — all 12 life areas, a year-by-year 5-year roadmap, the life-partner report, personal upay, 200 AI Panditji chat tokens and 2 books free.",
      hi: "फ्री रिपोर्ट में सिर्फ एक झलक मिलती है — राशि, नक्षत्र, अतीत का ट्रस्ट-चेक और कुछ मुख्य पॉइंट। Pro में आपको पूरी 17-पेज वैदिक रिपोर्ट PDF मिलती है — सभी 12 जीवन-क्षेत्र, 5 साल का वर्ष-दर-वर्ष रोडमैप, जीवनसाथी रिपोर्ट, व्यक्तिगत उपाय, 200 AI पंडितजी चैट टोकन और 2 पुस्तकें मुफ़्त।",
    },
  },
  {
    q: {
      en: "What is not included in the free plan?",
      hi: "फ्री प्लान में क्या नहीं मिलेगा?",
    },
    a: {
      en: `The free plan does not include the complete report PDF, the full analysis of all 12 life areas, the 5-year roadmap, the future life-partner report, personal upay or the download/print option. Those open only after the one-time ₹${PDF_PRICE} payment.`,
      hi: `फ्री प्लान में पूरी रिपोर्ट PDF, सभी 12 जीवन-क्षेत्रों का विस्तृत विश्लेषण, 5-वर्षीय रोडमैप, होने वाले जीवनसाथी की रिपोर्ट, व्यक्तिगत उपाय और डाउनलोड/प्रिंट की सुविधा नहीं मिलती। ये सब एक बार के ₹${PDF_PRICE} भुगतान के बाद ही खुलते हैं।`,
    },
  },
  {
    q: {
      en: "What exactly do I get in the Pro plan?",
      hi: "Pro प्लान में क्या-क्या मिलेगा?",
    },
    a: {
      en: "The complete 17-page Vedic report PDF, all 12 life areas, a 5-year year-by-year roadmap, the life-partner report, personal upay and mantra, 200 AI Panditji chat tokens, the Hast Rekha Complete Guide (worth ₹500), the Dhandayak book and the OmniRush Granth library special offer.",
      hi: "पूरी 17-पेज वैदिक रिपोर्ट PDF, सभी 12 जीवन-क्षेत्र, 5 साल का वर्ष-दर-वर्ष रोडमैप, जीवनसाथी रिपोर्ट, व्यक्तिगत उपाय व मंत्र, 200 AI पंडितजी चैट टोकन, हस्तरेखा पूर्ण गाइड (₹500 मूल्य), धनदायक पुस्तक और ओमनीरश ग्रंथालय का विशेष ऑफ़र।",
    },
  },
  {
    q: {
      en: "What is not included in Pro?",
      hi: "Pro प्लान में क्या नहीं मिलेगा?",
    },
    a: {
      en: "Pro is a detailed traditional Vedic and palmistry report, not a live call, a guaranteed outcome, a medical/legal/financial service or a printed book delivered by post. It is a PDF you can read, save and print. Predictions are traditional guidance, not scientific guarantees.",
      hi: "Pro एक विस्तृत पारंपरिक वैदिक और हस्तरेखा रिपोर्ट है — लाइव कॉल, किसी परिणाम की गारंटी, मेडिकल/कानूनी/वित्तीय सलाह या डाक से आने वाली छपी किताब नहीं। यह एक PDF है जिसे आप पढ़, सेव और प्रिंट कर सकते हैं। भविष्यवाणियाँ पारंपरिक मार्गदर्शन हैं, वैज्ञानिक गारंटी नहीं।",
    },
  },
  {
    q: {
      en: "Will I get the PDF immediately after payment?",
      hi: "पेमेंट के बाद क्या PDF तुरंत मिलेगी?",
    },
    a: {
      en: "Yes. As soon as the payment is verified, the report page unlocks and the PDF download starts automatically. If your browser blocks the automatic download, a download button appears on the same page — tap it once.",
      hi: "हाँ। पेमेंट verify होते ही रिपोर्ट पेज अनलॉक हो जाता है और PDF अपने आप डाउनलोड होने लगती है। अगर ब्राउज़र ऑटो-डाउनलोड रोक दे, तो उसी पेज पर डाउनलोड बटन दिखता है — एक बार दबा दें।",
    },
  },
  {
    q: {
      en: "Payment was successful but the PDF did not arrive. What now?",
      hi: "पेमेंट हो गई लेकिन PDF नहीं मिली, तो क्या करें?",
    },
    a: {
      en: "Do not worry. Send us your payment screenshot, name and this report link on WhatsApp. Our team will check the order and unlock or resend the report. You can also reopen the same report link — the page re-checks your payment automatically.",
      hi: "घबराएँ नहीं। WhatsApp पर अपना पेमेंट स्क्रीनशॉट, नाम और इस रिपोर्ट का लिंक भेजें। हमारी टीम ऑर्डर जाँचकर रिपोर्ट अनलॉक या दोबारा भेज देगी। आप वही रिपोर्ट लिंक फिर खोल सकते हैं — पेज आपका पेमेंट अपने आप जाँच लेता है।",
    },
  },
  {
    q: {
      en: "The payment failed or was cancelled. Can I try again?",
      hi: "पेमेंट बीच में कट गई या फेल हो गई, तो?",
    },
    a: {
      en: "Yes. Tap “पुनः आगे बढ़ें” on the payment message and try once more. If it still does not go through, message us on WhatsApp and we will help you complete it.",
      hi: "हाँ। पेमेंट संदेश में “पुनः आगे बढ़ें” दबाकर दोबारा कोशिश करें। फिर भी समस्या आए तो WhatsApp पर संपर्क करें — हम पेमेंट पूरा करने में मदद करेंगे।",
    },
  },
  {
    q: {
      en: "Is the payment safe?",
      hi: "क्या पेमेंट सुरक्षित है?",
    },
    a: {
      en: `Yes. The payment opens on PhonePe's secure checkout (UPI, card or net-banking). Your card or UPI credentials are never stored on our site. It is a one-time ₹${PDF_PRICE} payment — there is no auto-pay or recurring charge.`,
      hi: `हाँ। पेमेंट PhonePe के सुरक्षित चेकआउट (UPI, कार्ड या नेट-बैंकिंग) पर खुलता है। आपके कार्ड या UPI की जानकारी हमारी साइट पर कभी सेव नहीं होती। यह एक बार का ₹${PDF_PRICE} भुगतान है — कोई ऑटो-पे या बार-बार कटने वाला चार्ज नहीं।`,
    },
  },
];

export default function ProFaq() {
  const { L } = useLang();
  const wa = `https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent(
    "Namaste Hast Rekha AI team 🙏\nMujhe Pro plan ke baare mein ek sawal poochna hai.",
  )}`;

  return (
    <section id="sec-pro-faq" className="mt-12 scroll-mt-28">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          ✦ {L({ en: "Before you decide", hi: "फैसले से पहले" })}
        </p>
        <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
          {L({ en: "Frequently asked questions", hi: "अक्सर पूछे जाने वाले सवाल" })}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          {L({
            en: "Honest answers about the free plan, the Pro report and payment.",
            hi: "फ्री प्लान, Pro रिपोर्ट और पेमेंट से जुड़े साफ़ जवाब।",
          })}
        </p>
      </div>

      <div className="mx-auto mt-5 max-w-3xl space-y-2.5">
        {FAQS.map((faq, i) => (
          <details
            key={faq.q.en}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 open:border-gold-400/30 open:bg-gold-400/[0.05] sm:px-5"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-left text-sm font-semibold text-slate-100 [&::-webkit-details-marker]:hidden">
              <span className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400/15 font-display text-xs text-gold-300">
                  {i + 1}
                </span>
                {L(faq.q)}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-gold-300 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 border-t border-white/8 pt-3 text-sm leading-relaxed text-slate-300">
              {L(faq.a)}
            </p>
          </details>
        ))}
      </div>

      <div className="mx-auto mt-5 flex max-w-3xl flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-4 text-center sm:flex-row sm:text-left">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed text-emerald-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          {L({
            en: "Still unsure? Ask us on WhatsApp before paying — a real person will reply.",
            hi: "अभी भी उलझन है? पेमेंट से पहले WhatsApp पर पूछें — हमारी टीम जवाब देगी।",
          })}
        </p>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
        >
          <MessageCircle className="h-4 w-4" />
          {L({ en: "WhatsApp support", hi: "WhatsApp सपोर्ट" })}
        </a>
      </div>
    </section>
  );
}
