"use client";

import { useState } from "react";

import { Crown, GraduationCap, Lock, MessageCircle, Moon, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { ReadingDTO } from "@/lib/dto";
import { PDF_PRICE } from "@/lib/flags";
import { SITE_URL } from "@/lib/site";
import { supportWhatsAppNumber } from "@/lib/support";
import { parseFocus, parseCustomQ } from "@/lib/focus";
import { buildProQA, matchProQA } from "@/lib/pro-qa";
import { Input } from "@/components/ui";
import { trackEvent } from "@/lib/track-client";
import { buildFree3, type Free3Point } from "@/lib/free3";
import type { PalmReport } from "@/lib/palm";

const LINE_LABELS: Record<string, string> = {
  life: "जीवन रेखा",
  head: "मस्तिष्क रेखा",
  heart: "हृदय रेखा",
  fate: "भाग्य रेखा",
  sun: "सूर्य रेखा",
  money: "धन रेखा",
  mercury: "बुध रेखा",
  marriage: "विवाह रेखा",
  travel: "यात्रा रेखा",
  health: "स्वास्थ्य रेखा",
};
const CLARITY_LABELS: Record<string, string> = {
  clear: "साफ़",
  moderate: "मध्यम",
  faint: "हल्की",
};

const TOP50: { title: string; start: number; qs: string[] }[] = [
  {
    title: "1. Wealth, Money & Financial Success (1–10)",
    start: 1,
    qs: [
      "क्या मैं अपने जीवन में करोड़पति या बहुत अमीर बन सकता हूँ?",
      "मेरे हाथ में धन और समृद्धि के कौन से पारंपरिक संकेत हैं?",
      "क्या मेरे जीवन में अचानक धन लाभ होने के संकेत हैं?",
      "क्या मैं अपना घर, जमीन और संपत्ति बना पाऊंगा?",
      "क्या नौकरी से ज्यादा बिजनेस में सफलता मिलने की संभावना है?",
      "मेरे जीवन में आर्थिक उन्नति के महत्वपूर्ण पड़ाव कौन से हो सकते हैं?",
      "क्या मेरे हाथ में विदेश से धन कमाने के पारंपरिक संकेत हैं?",
      "क्या मैं आर्थिक रूप से आत्मनिर्भर और सफल बन पाऊंगा?",
      "क्या मेरे हाथ में धन संचय और संपत्ति बनाने के संकेत हैं?",
      "मेरी आर्थिक सफलता की सबसे बड़ी ताकत और कमजोरी क्या हो सकती है?",
    ],
  },
  {
    title: "2. Love, Marriage & Relationship (11–20)",
    start: 11,
    qs: [
      "मेरी शादी कब होने के पारंपरिक संकेत हैं?",
      "मेरी शादी Love Marriage होगी या Arranged Marriage?",
      "मेरा जीवनसाथी कैसा होगा और उसका स्वभाव कैसा हो सकता है?",
      "क्या मेरा वैवाहिक जीवन सुखी और सफल रहेगा?",
      "क्या मेरे जीवन में सच्चा प्यार मिलने के संकेत हैं?",
      "क्या शादी के बाद मेरी आर्थिक और सामाजिक स्थिति बेहतर हो सकती है?",
      "क्या मेरा जीवनसाथी आर्थिक रूप से मजबूत और सफल हो सकता है?",
      "मेरे प्रेम और वैवाहिक जीवन की सबसे बड़ी चुनौती क्या हो सकती है?",
      "मेरे लिए किस प्रकार का जीवनसाथी अनुकूल रहेगा?",
      "मेरी हथेली की हृदय रेखा मेरे प्रेम और भावनात्मक स्वभाव के बारे में क्या बताती है?",
    ],
  },
  {
    title: "3. Career, Job & Business (21–30)",
    start: 21,
    qs: [
      "क्या मुझे सरकारी नौकरी मिलने के पारंपरिक संकेत हैं?",
      "मेरे लिए नौकरी या बिजनेस में से कौन सा रास्ता ज्यादा अनुकूल हो सकता है?",
      "क्या मैं अपने जीवन में उच्च पद और प्रतिष्ठा प्राप्त कर सकता हूँ?",
      "क्या मैं एक सफल बिजनेसमैन या उद्यमी बन सकता हूँ?",
      "क्या मेरे हाथ में विदेश में नौकरी या करियर के संकेत हैं?",
      "क्या मेरे जीवन में करियर से जुड़े बड़े बदलाव हो सकते हैं?",
      "क्या मेरे अंदर नेतृत्व और लोगों को प्रभावित करने की क्षमता है?",
      "क्या मुझे नौकरी में प्रमोशन और बड़ी सफलता के अवसर मिल सकते हैं?",
      "मेरे लिए कौन सा करियर क्षेत्र सबसे अनुकूल हो सकता है?",
      "मेरी भाग्य रेखा मेरे करियर और सफलता के बारे में क्या बताती है?",
    ],
  },
  {
    title: "4. Future, Destiny & Life Predictions (31–40)",
    start: 31,
    qs: [
      "मेरे जीवन का सबसे अच्छा और सफल समय कौन सा हो सकता है?",
      "अगले 5 वर्षों में मेरे जीवन के प्रमुख विषय क्या हो सकते हैं?",
      "क्या मेरे जीवन में कोई बड़ा सकारात्मक बदलाव आने के पारंपरिक संकेत हैं?",
      "क्या मुझे विदेश यात्रा या विदेश में बसने के अवसर मिल सकते हैं?",
      "मेरे जीवन में सफलता और संघर्ष के कौन से महत्वपूर्ण पड़ाव हो सकते हैं?",
      "क्या मेरे हाथ में प्रसिद्धि, सम्मान और सामाजिक प्रतिष्ठा के संकेत हैं?",
      "मेरी जिंदगी की सबसे बड़ी उपलब्धि किस क्षेत्र में हो सकती है?",
      "मेरे जीवन में भाग्य और मेहनत की क्या भूमिका हो सकती है?",
      "मेरी हथेली की रेखाएं मेरे व्यक्तित्व की कौन सी छिपी खूबियां बताती हैं?",
      "मेरे जीवन में कौन से क्षेत्र सबसे ज्यादा विकास की संभावना रखते हैं?",
    ],
  },
  {
    title: "5. Family, Children & Personal Life (41–50)",
    start: 41,
    qs: [
      "क्या मेरे जीवन में सुखी और समृद्ध पारिवारिक जीवन के संकेत हैं?",
      "क्या मैं अपने माता-पिता के सपने पूरे कर पाऊंगा?",
      "मेरे हाथ में संतान सुख के कौन से पारंपरिक संकेत हैं?",
      "क्या मैं भविष्य में अपने परिवार के लिए अच्छी संपत्ति बना पाऊंगा?",
      "क्या मुझे परिवार और जीवनसाथी का सहयोग मिलेगा?",
      "क्या मैं अपने बच्चों को अच्छी शिक्षा और बेहतर भविष्य दे पाऊंगा?",
      "क्या मेरे जीवन में अच्छे मित्र और सहयोगी मिलेंगे?",
      "मेरा बुढ़ापा और आगे का पारिवारिक जीवन कैसा हो सकता है?",
      "मेरे व्यक्तित्व की सबसे बड़ी ताकत और सबसे बड़ी कमजोरी क्या है?",
      "एक सुखी, सफल और संतुलित जीवन के लिए मुझे किन बातों पर ध्यान देना चाहिए?",
    ],
  },
];

/** Renders one numbered list of "sign / yoga" points with a Pro line each. */
function PointBlock({
  heading,
  points,
  footer,
  icon,
  onUnlock,
  lockedCount,
}: {
  heading: string;
  points: Free3Point[];
  footer: string;
  icon: React.ReactNode;
  onUnlock: () => void;
  lockedCount?: number;
}) {
  if (points.length === 0) return null;

  return (
    <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
          {icon}
        </span>
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">{heading}</h3>
      </div>

      <ol className="mt-4 space-y-4">
        {points.map((point, i) => (
          <li key={`${point.title}-${i}`} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-[11px] font-bold text-gold-200">
              {i + 1}
            </span>
            <div className="text-sm leading-relaxed sm:text-[15px]">
              <p className="font-semibold text-gold-200">{point.title}</p>
              <p className="mt-1 text-slate-300">{point.body}</p>
              <p className="mt-1 text-[13px] font-medium text-slate-400">{point.pro}</p>
            </div>
          </li>
        ))}
      </ol>

      {lockedCount && lockedCount > 0 && (
        <div className="mt-4 space-y-2">
          {Array.from({ length: lockedCount }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-gold-300/70" />
              <div className="h-2.5 flex-1 rounded bg-white/10 blur-[2px]" />
              <span className="text-[11px] font-semibold text-slate-400">Pro में</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-sm leading-relaxed text-slate-300">{footer}</p>
        <button
          type="button"
          onClick={onUnlock}
          className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-200"
        >
          <Crown className="h-4 w-4" />
          Pro रिपोर्ट खोलें — ₹{PDF_PRICE}
        </button>
      </div>
    </div>
  );
}

/**
 * free3 free report: one continuous, personalised Hindi preview, then the
 * locked-secrets block. No section bars or cards around the reading itself —
 * it reads like a short letter from a palmist.
 */
export default function Free3Preview({
  reading,
  report,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  onUnlock: (plan?: "pro" | "bundle", coupon?: string) => void;
}) {
  const { L } = useLang();
  const text = buildFree3(reading.fullName, report, reading.result?.advanced ?? null, reading.placeName, reading.result?.moonRashi ?? null, parseFocus(reading.notes), parseCustomQ(reading.notes));
  const [pollDone, setPollDone] = useState<string | null>(null);
  const [top50Open, setTop50Open] = useState<Record<string, boolean>>({});
  const palmFeatures = report.palmFeatures;
  const detectedLines = palmFeatures
    ? Object.entries(palmFeatures.lines)
        .filter(([, line]) => line && line.clarity !== "unknown")
        .map(([key, line]) => `${LINE_LABELS[key] ?? key}: ${CLARITY_LABELS[line!.clarity] ?? line!.clarity}`)
    : [];
  const isChild = report.age < 18;
  const pollOptions = [
    { key: "got_it", label: "जो चाहिए था मिल गया ✓" },
    { key: "price", label: "कीमत ज़्यादा लगी" },
    { key: "later", label: "बाद में सोचूँगा" },
    { key: "not_found", label: "मुझे वो मिला ही नहीं जो चाहिए था" },
  ];
  const [faqQuery, setFaqQuery] = useState("");
  const [faqAnswer, setFaqAnswer] = useState<{ q: string; a: string } | null>(null);
  const pollReplies: Record<string, { title: string; text: string; ctaLabel: string; coupon?: string; href?: string }> = {
    got_it: {
      title: "बहुत बढ़िया!",
      text: "खुशी हुई कि free report से काम बन गया। अगर और गहराई चाहिए — 115 सवालों के विस्तृत उत्तर Pro में हैं, सिर्फ़ ₹101 में।",
      ctaLabel: "Pro report देखें — ₹101",
    },
    price: {
      title: "कीमत पर एक सच",
      text: "बाकी apps और ज्योतिषियों की आम दक्षिणा ₹501 से शुरू होती है — आपकी पूरी कुंडली report यहाँ सिर्फ़ ₹101 में।",
      ctaLabel: "₹101 में Unlock करें",
    },
    later: {
      title: "कोई बात नहीं",
      text: "आपकी free report save है — कभी भी वापस आकर पढ़ सकते हैं। जब मन करे, सिर्फ़ ₹101 में पूरी Pro report unlock कर लीजिएगा।",
      ctaLabel: "₹101 में Unlock करें",
    },
    not_found: {
      title: "समझ गए",
      text: "आपको जो चाहिए था वो शायद नीचे के 50 सवालों की list में होगा — हर सवाल का विस्तृत उत्तर Pro report में आपकी ही हथेली-कुंडली से बनता है।",
      ctaLabel: "50 सवाल देखें",
      href: "#top50",
    },
  };
  const pollReply = pollDone ? pollReplies[pollDone] : null;
  const faqs = [
    {
      q: "Payment के बाद Pro report नहीं मिली तो?",
      a: "बिल्कुल निश्चिंत रहें। जैसे ही payment complete होगी, तुरंत PDF download हो जाएगी और साथ ही Pro report खुल जाएगी। अगर फिर भी कोई दिक्कत आए, तो हमारी team तुरंत आपकी मदद करेगी।",
    },
    {
      q: "क्या ₹101 कीमत ज़्यादा तो नहीं है?",
      a: "बिल्कुल नहीं। बाकी apps और ज्योतिषियों की आम दक्षिणा ₹501 से शुरू होती है। आप ख़ुद सोचिए — आपकी कुंडली report की कीमत क्या ₹101 भी नहीं हो सकती?",
    },
    {
      q: "क्या ये report random या fake तो नहीं है?",
      a: "बिल्कुल नहीं। ये report proper कुंडली और हस्तरेखा software से calculate की जाती है — हर व्यक्ति के लिए अलग, उसकी जन्म-कुंडली और हथेली के हिसाब से बनती है।",
    },
    {
      q: "और कोई प्रश्न हो तो?",
      a: "कोई भी सवाल हो, हमारी team से सीधे WhatsApp पर बात करें — हम आपकी मदद के लिए यहीं हैं।",
    },
  ];

  return (
    <section className="mt-10">
      {text.focusAnswer && (
        <div className="mx-auto mb-6 max-w-3xl rounded-3xl border border-gold-400/40 bg-gold-400/[0.08] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">आपके सवाल का सीधा जवाब</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-[15px]">{text.focusAnswer}</p>
        </div>
      )}
      <div className="mx-auto max-w-3xl">
        {text.paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
                : "mt-5 text-[15.5px] leading-[1.95] text-slate-200 sm:text-[16.5px]"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      {palmFeatures && (palmFeatures.summary || detectedLines.length > 0) && (
        <div className="mx-auto mt-6 max-w-3xl rounded-3xl border border-emerald-400/25 bg-emerald-400/[0.06] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">आपकी फोटो से पढ़ी गई हथेली</p>
          {palmFeatures.summary ? (
            <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-[15px]">{palmFeatures.summary}</p>
          ) : null}
          {detectedLines.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {detectedLines.map((chip) => (
                <span key={chip} className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-100">
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            यह पाठ आपकी अपलोड की गई हथेली की फोटो में दिखने वाली रेखाओं पर आधारित है। हस्तरेखा एक पारंपरिक विद्या है — भविष्य की कोई गारंटी नहीं दी जाती।
          </p>
        </div>
      )}

      {isChild && text.childPoints.length > 0 && (
        <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-sky-400/25 bg-sky-400/[0.06] p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-400/10">
              <GraduationCap className="h-4 w-4 text-sky-200" />
            </span>
            <div>
              <h3 className="font-display text-base leading-snug text-white sm:text-lg">बच्चों के लिए ख़ास: पढ़ाई, दोस्ती और दिशा</h3>
              <p className="text-[11px] text-slate-400">स्कूल एग्ज़ाम · याददाश्त और उसका कारण · किस field में पढ़ाई · खेल-कूद</p>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {text.childPoints.map((point) => (
              <div key={point.title}>
                <p className="text-sm font-semibold text-sky-200">{point.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{point.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-slate-400">
            ये संकेत पारंपरिक हस्तरेखा विद्या के रुझान हैं — असली सफलता मेहनत, सही आदतों और शिक्षकों-माता-पिता की सलाह से मिलती है।
          </p>
        </div>
      )}

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">Your Palmistry Score</h3>
        <p className="mt-3 text-sm font-bold text-gold-200">
          {text.scores.map((s) => `${s.label} ${s.value}/100`).join(" · ")}
        </p>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">बाकी scores — स्वास्थ्य, परिवार, यात्रा, आध्यात्म, यश — Pro report में unlock होंगे।</p>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">आज के लिए</h3>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-gold-200">Lucky Number: {text.lucky.number}</span>
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-slate-200">रंग: {text.lucky.color}</span>
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-slate-200">शुभ दिन: {text.lucky.day}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{text.rashifalToday}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-200"><span className="font-bold text-gold-200">शुभ समय:</span> {text.dateTeaser}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">{text.partnerLine}</p>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">आपके 3 सवालों के उत्तर में 2 सवालों का उत्तर दें</h3>
        <div className="mt-3 space-y-3">
          {text.focusQuestions.map((item) => (
            <div key={item.q}>
              <p className="text-sm font-bold text-gold-200">{item.q}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{item.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-500">विस्तार और बाकी सभी प्रश्नों के उत्तर के लिए Pro plan लें — सिर्फ़ ₹101।</p>
      </div>

      <div id="top50" className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <p className="text-sm leading-relaxed text-slate-200">
          आप जिन प्रश्नों के उत्तर जानने के लिए यहाँ आए हैं, वो नीचे दिए गए 50 प्रश्नों में से हैं। इन सभी के उत्तर विस्तार से Pro report में मात्र ₹101 दक्षिणा राशि में आपको मिल जाएँगे।
        </p>
        <h3 className="mt-4 font-display text-2xl leading-snug text-white sm:text-3xl">HastrekhaAI – Top 50 Palmistry Questions</h3>
        {TOP50.map((cat) => (
          <div key={cat.title} className="mt-4">
            <p className="text-sm font-bold text-gold-200">{cat.title}</p>
            <div className="mt-1 space-y-1">
              {cat.qs.map((q, qi) => (
                <div key={q}>
                  <p className="text-sm text-slate-300">{cat.start + qi}. {q}</p>
                  <p className="text-[11px] text-slate-500">
                    {top50Open[q] ? "अनलॉक हुआ ✓ — इस सवाल का विस्तार Pro report में है।" : "अनलॉक करें से विस्तार — Pro report में है।"}
                  </p>
                  {qi < cat.qs.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setTop50Open((s) => ({ ...s, [q]: !s[q] }))}
                      className="mt-1 text-[11px] font-semibold text-gold-300 underline decoration-gold-400/40 underline-offset-4 transition hover:text-gold-100"
                    >
                      अनलॉक करें
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {text.customQA && (
        <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/25 bg-cosmic-900/60 p-5 sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">आपका अपना सवाल</p>
          <p className="mt-1 text-sm font-bold text-white">{text.customQA.q}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{text.customQA.a}</p>
          <p className="mt-2 text-[11px] text-slate-500">पूरे विस्तार के लिए Pro plan — सिर्फ़ ₹101।</p>
        </div>
      )}

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
            <Sparkles className="h-4 w-4 text-gold-200" />
          </span>
          <div>
            <h3 className="font-display text-base leading-snug text-white sm:text-lg">आपकी हथेली के विशेष चिन्ह</h3>
          </div>
        </div>
        <div className="mt-4 space-y-4">
          {text.signs.map((point) => (
            <div key={point.title}>
              <p className="text-sm font-semibold text-gold-200">{point.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{point.body}</p>
              <p className="mt-1 text-[13px] font-medium text-slate-400">{point.pro}</p>
            </div>
          ))}
          {text.signsLocked > 0 && (
            <div className="space-y-2">
              {Array.from({ length: text.signsLocked }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-gold-300/70" />
                  <div className="h-2.5 flex-1 rounded bg-white/10 blur-[2px]" />
                  <span className="text-[11px] font-semibold text-slate-400">Pro में</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-sm leading-relaxed text-slate-300">{text.signsFooter}</p>
          <button
            type="button"
            onClick={() => onUnlock()}
            className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-200"
          >
            <Crown className="h-4 w-4" />
            Pro रिपोर्ट खोलें — ₹{PDF_PRICE}
          </button>
        </div>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">एक मिनट — आपकी राय?</h3>
        {pollDone && pollReply ? (
          <div className="mt-2">
            <p className="text-sm font-bold text-gold-200">{pollReply.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{pollReply.text}</p>
            {pollReply.href ? (
              <a
                href={pollReply.href}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-400/[0.08] px-5 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-gold-400/[0.16]"
              >
                {pollReply.ctaLabel}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onUnlock("pro", pollReply.coupon)}
                className="btn-gold mt-3 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                {pollReply.ctaLabel}
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">आप free report में क्या ढूँढ रहे थे?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {pollOptions.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => {
                    setPollDone(o.key);
                    trackEvent("exit_poll", reading.id, { reason: o.key });
                  }}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mx-auto mt-8 max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-sm font-bold text-gold-200">
          <Sparkles className="h-4 w-4" /> आपका सबसे मज़बूत दौर: {text.goldenPhase}
        </span>
      </div>

      <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-rose-400/25 bg-rose-500/[0.06] p-5">
        {text.rukawatBadge && (
          <p className="text-sm font-bold text-rose-200">सबसे बड़ी रुकावट: {text.rukawatBadge}</p>
        )}
        <p className="text-sm leading-relaxed text-slate-300">एक छोटा उपाय (free): {text.miniUpay}</p>
      </div>

      <PointBlock
        heading={text.kundliHeading}
        points={text.kundli}
        footer={text.kundliFooter}
        lockedCount={text.kundliLocked}
        icon={<Moon className="h-4 w-4 text-gold-200" />}
        onUnlock={onUnlock}
      />

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/[0.08] via-cosmic-900/75 to-mystic-900/30 p-5 sm:p-7">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10">
              <Lock className="h-4 w-4 text-gold-200" />
            </span>
            <h2 className="font-display text-lg leading-snug text-white sm:text-xl">
              {text.lockedHeading}
            </h2>
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-cosmic-950/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">आपकी Pro report</p>
            <p className="mt-1 font-display text-lg text-white">{reading.fullName.trim().split(/\s+/)[0]} जी की संपूर्ण वैदिक रिपोर्ट</p>
            <p className="mt-0.5 text-[11px] text-slate-400">जन्म {reading.birthDate.split("-").reverse().join("/")} · {reading.placeName}</p>
            <div className="mt-3 space-y-2" aria-hidden="true">
              <div className="h-2.5 w-full rounded bg-white/15 blur-[3px]" />
              <div className="h-2.5 w-11/12 rounded bg-white/10 blur-[3px]" />
              <div className="h-2.5 w-4/5 rounded bg-white/15 blur-[3px]" />
              <div className="h-2.5 w-3/5 rounded bg-white/10 blur-[3px]" />
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Unlock करने पर यही पृष्ठ साफ़ दिखेगा — करीब 28 पृष्ठ, 12 जीवन-क्षेत्र, 5 साल का रोडमैप।</p>
          </div>

          <ul className="mt-5 space-y-4">
            {text.bullets.map((bullet) => (
              <li key={bullet.title} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                <div className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                  <p className="font-semibold text-gold-200">{bullet.title}</p>
                  <p className="mt-1 text-slate-300">{bullet.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 rounded-2xl border border-gold-400/25 bg-cosmic-950/55 px-4 py-3 text-sm font-medium leading-relaxed text-gold-100">
            {text.twentyPercent}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-slate-300">{text.cta}</p>

          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onUnlock()}
              className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold sm:w-auto sm:text-base"
            >
              <Crown className="h-4 w-4" />
              {L({
                en: `Unlock the complete Pro report — ₹${PDF_PRICE}`,
                hi: `प्रो रिपोर्ट अनलॉक करें – ₹${PDF_PRICE}`,
              })}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${text.shareHook} ${SITE_URL}/reading/${reading.id}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp पर दोस्तों को भेजें
            </a>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">अक्सर पूछे जाने वाले सवाल (FAQ)</h3>
        <div className="mt-4 space-y-4">
          {faqs.map((f) => (
            <div key={f.q}>
              <p className="text-sm font-bold text-gold-200">{f.q}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const q = faqQuery.trim();
            if (!q) return;
            const items = buildProQA(report, reading.result?.advanced ?? null).flatMap((c) => c.items);
            const matched = matchProQA(q, items);
            setFaqAnswer(
              matched
                ? { q, a: matched.a }
                : { q, a: "आपके इस सवाल का पूरा जवाब आपकी कुंडली व हथेली के संकेतों को जोड़कर Pro report में मिलेगा। यहाँ संक्षेप में इतना ही संकेत मिलता है — बाकी विस्तार Pro में है।" },
            );
            trackEvent("faq_query", reading.id, { matched: matched ? String(matched.n) : "none", source: "faq" });
          }}
        >
          <Input
            value={faqQuery}
            onChange={(e) => setFaqQuery(e.target.value)}
            placeholder="अपना सवाल यहाँ लिखें — जैसे, मेरी शादी कब होगी?"
            className="flex-1"
            maxLength={200}
          />
          <button type="submit" className="btn-gold shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold">जवाब पाएँ</button>
        </form>
        {faqAnswer && (
          <div className="mt-3 rounded-2xl border border-gold-400/25 bg-gold-400/[0.06] p-4">
            <p className="text-sm font-bold text-gold-200">{faqAnswer.q}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{faqAnswer.a}</p>
            <p className="mt-2 text-[11px] text-slate-500">और विस्तार के लिए Pro plan लें — सिर्फ़ ₹101।</p>
          </div>
        )}

        <div className="mt-5 border-t border-white/10 pt-4">
          <a
            href={`https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent("Namaste, mujhe meri hastrekha report ke baare me ek sawal poochna hai.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp पर सवाल पूछें
          </a>
        </div>
      </div>


    </section>
  );
}
