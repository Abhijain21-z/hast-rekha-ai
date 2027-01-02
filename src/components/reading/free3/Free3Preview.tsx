"use client";

import { useState } from "react";

import { ChevronDown, Crown, GraduationCap, Lock, MessageCircle, Moon, Sparkles } from "lucide-react";
import { PDF_PRICE } from "@/lib/flags";
import { useLang } from "@/components/providers/LanguageProvider";
import type { ReadingDTO } from "@/lib/dto";
import { SITE_URL } from "@/lib/site";
import { supportWhatsAppNumber } from "@/lib/support";
import { parseFocus, parseCustomQ } from "@/lib/focus";
import { buildProQA, matchProQA } from "@/lib/pro-qa";
import { Input } from "@/components/ui";
import { trackEvent } from "@/lib/track-client";
import { buildFree3, type Free3Point } from "@/lib/free3";
import type { PalmReport } from "@/lib/palm";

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

/** Pro में क्या-क्या मिलेगा — dropdown की 20 पॉइंट सूची, reader के नाम के साथ।
 *  हर पॉइंट वही है जो Pro report/PDF सच में देता है (115 प्रश्न उत्तर,
 *  मूलांक-भाग्यांक-नामांक, वैदिक रिपोर्ट, वर्ष-विश्लेषण, रेखा/पर्वत/चिन्ह
 *  विश्लेषण, योग-दशा, किताबें, AI टोकन)। विवाह/संतान "संकेत" भाषा में —
 *  कोई निश्चित तारीख़ या संख्या का वादा नहीं। */
function buildProList(name: string, mulank: number): string[] {
  const n = `${name} जी`;
  return [
    `${n}, आपके सभी 115 संभावित प्रश्नों के विस्तृत उत्तर — शादी के संकेत और संभावित समय, व्यापार, धन, नौकरी, पद-प्रतिष्ठा, घर-संपत्ति, विदेश अवसर और विदेश यात्रा समेत हर विषय, आपकी ही कुंडली-हथेली से।`,
    `${n}, आपके मूलांक ${mulank} और भाग्यांक का पूरा विश्लेषण — आपका स्वभाव, ताकत-कमज़ोरी, शुभ अंक, शुभ रंग और शुभ दिन।`,
    `${n}, आपकी वैदिक कुंडली की विस्तृत रिपोर्ट — लग्न, राशि, ग्रह-स्थिति, सभी 12 भाव और आपकी वर्तमान व आने वाली महादशा।`,
    `${n}, आने वाले 3 साल कैसे रहेंगे — विस्तार में वर्ष-दर-वर्ष विश्लेषण, साथ में 5 साल का पूरा रोडमैप और धन के सुनहरे साल।`,
    `${n}, आपके हाथ की हर रेखा का बारीक़ विश्लेषण — जीवन रेखा, हृदय रेखा, मस्तिष्क रेखा, भाग्य रेखा, सूर्य रेखा और धन रेखा विस्तार से।`,
    `${n}, आपके हाथ के चिन्हों का अर्थ व प्रभाव — क्रॉस, रक्षक वर्ग (स्क्वायर), त्रिशूल, मत्स्य (मछली) चिह्न, तारा, कमल चिह्न आदि; आपके हाथ में जो चिन्ह हैं, उन्हीं का।`,
    `${n}, आपके कठिन समय कब-कब आएंगे — पहले से सावधानी, बचाव के आसान उपाय और बड़े बदलाव के सही संकेत।`,
    `${n}, आपकी संतान योग के पारंपरिक संकेत — क्या संकेत मिलते हैं और अनुकूल समय कब दिखता है।`,
    `${n}, आपके विवाह के संकेत व संभावित समय-सीमा — जीवनसाथी का स्वभाव-रुझान और रिश्ते में ध्यान देने वाली बातें।`,
    `${n}, आपके लिए विशेष मंत्र, शुभ अंक, शुभ रंग, आसान उपाय, शुभ दिन और शुभ वर्ष — सब आपके मूलांक-कुंडली के अनुसार।`,
    `${n}, आपका 2027 कैसा रहेगा — पूरे साल का वार्षिक विश्लेषण: कौन-सा समय शुभ रहेगा, कब सावधानी रखनी है और धन-करियर के अवसर कब बनेंगे।`,
    `${n}, आपके हाथ के पर्वतों का विश्लेषण — गुरु, सूर्य, शुक्र, शनि और चंद्र पर्वत से क्या बल मिलता है और कहाँ ध्यान देना है।`,
    `${n}, आपके हाथ की आकृति, अंगूठा और उंगलियों का विश्लेषण — स्वभाव पर इनका असर और आपकी छिपी ताकत।`,
    `${n}, आपके सभी 12 जीवन-क्षेत्रों का अलग-अलग विस्तार — धन, करियर, प्रेम, परिवार, स्वास्थ्य-संकेत, यात्रा, यश और आध्यात्मिक रुझान।`,
    `${n}, आपके नामांक और लो शू ग्रिड का विश्लेषण — कौन-सी आदतें विकसित करने से भाग्य साथ देगा।`,
    `${n}, आपके विशेष योगों का फल — राजयोग जैसी कुंडली-स्थितियों का असली प्रभाव, ये कब सक्रिय होंगे और इन्हें बढ़ाने के उपाय।`,
    `${n}, आपके विदेश यात्रा व दूर के अवसरों के संकेत — यात्रा के संभावित समय और विदेश से लाभ के योग।`,
    `${n}, आपके जीवनसाथी की अलग रिपोर्ट (यदि अविवाहित हैं) — स्वभाव-मेल और रिश्ते का रुझान आपकी कुंडली से।`,
    `${n}, आपके साथ 2 पुस्तकें FREE — हस्तरेखा पूर्ण गाइड (₹500 मूल्य) + धनदायक पुस्तक, और ओमनीरश ग्रंथालय के 900+ दुर्लभ ग्रंथ।`,
    `${n}, आपके लिए 200 AI पंडितजी चैट टोकन — रिपोर्ट पढ़कर मन में जो आए, सीधे पूछिए; और पूरी PDF तुरंत download/print, इसी पेज से।`,
  ];
}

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
          Pro रिपोर्ट खोलें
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
  const text = buildFree3(reading.fullName, report, reading.result?.advanced ?? null, reading.placeName, reading.result?.moonRashi ?? null, parseFocus(reading.notes), parseCustomQ(reading.notes), reading.birthDate);
  const [pollDone, setPollDone] = useState<string | null>(null);
  const [proListOpen, setProListOpen] = useState(false);
  const firstName = reading.fullName.trim().split(/\s+/)[0] || "मित्र";
  const proList = buildProList(firstName, text.mulank);
  const [top50Open, setTop50Open] = useState<Record<string, boolean>>({});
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
      text: "खुशी हुई कि free report से काम बन गया। अगर और गहराई चाहिए — 115 सवालों के विस्तृत उत्तर Pro में हैं।",
      ctaLabel: "Pro report देखें",
    },
    price: {
      title: "कीमत पर एक सच",
      text: "बाकी apps और ज्योतिषियों की आम दक्षिणा ₹501 से शुरू होती है — आपकी पूरी कुंडली report यहाँ बहुत कम में मिल जाती है।",
      ctaLabel: "Unlock करें",
    },
    later: {
      title: "कोई बात नहीं",
      text: "आपकी free report save है — कभी भी वापस आकर पढ़ सकते हैं। जब मन करे, पूरी Pro report unlock कर लीजिएगा।",
      ctaLabel: "Unlock करें",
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
      q: "क्या Pro plan की कीमत ज़्यादा तो नहीं है?",
      a: "बिल्कुल नहीं। बाकी apps और ज्योतिषियों की आम दक्षिणा ₹501 से शुरू होती है। पूरी कुंडली report की कीमत उसके मुकाबले बहुत कम रखी गई है।",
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

      {/* कुंडली-हथेली से मेल खाते सिर्फ़ 10 संकेत (हर user के लिए अलग चुनकर) + 11वां विशेष-चिन्ह पॉइंट सबको */}
      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-gold-400/30 bg-gold-400/[0.06] p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">आपकी कुंडली व हथेली से मेल खाते संकेत</h3>
        <ol className="mt-4 space-y-3">
          {text.matchedPoints.map((point, i) => (
            <li key={point} className="flex gap-3">
              <span className="mt-0.5 shrink-0 rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[11px] font-bold text-gold-200">{i + 1}</span>
              <p className="text-sm leading-relaxed text-slate-200">{point}</p>
            </li>
          ))}
          <li className="flex gap-3">
            <span className="mt-0.5 shrink-0 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-bold text-emerald-200">11</span>
            <div>
              <p className="text-sm leading-relaxed text-slate-200">
                {(reading.fullName.trim().split(/\s+/)[0] || "मित्र")} जी, आपके हाथों में कुछ विशेष रेखाएँ एवं चिन्ह हैं —{" "}
                {[...report.signs.map((s) => s.name.hi), ...report.cautions.map((c) => c.name.hi)].join(", ")} — जो सामान्य लोगों से अधिक अलग हैं, जिसका संक्षिप्त में बताना संभव नहीं है। इसे जानने के लिए आपकी Pro report लेना आवश्यक है।
              </p>
              <button
                type="button"
                onClick={() => onUnlock("pro")}
                className="btn-gold mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <Crown className="h-3 w-3" />
                अधिक विस्तार से जानने के लिए Pro plan लें
              </button>
            </div>
          </li>
          {/* मूलांक पॉइंट (Free में 1 पंक्ति, विस्तार Pro में) — badge में मूलांक अंक */}
          <li className="flex gap-3">
            <span className="mt-0.5 shrink-0 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-bold text-emerald-200">{text.mulank}</span>
            <div>
              <p className="text-sm leading-relaxed text-slate-200">
                {(reading.fullName.trim().split(/\s+/)[0] || "मित्र")} जी, अंक-ज्योतिष के अनुसार {text.mulankLine} मूलांक व भाग्यांक का पूरा विश्लेषण — आपकी ताकत, कमज़ोरी, शुभ अंक, रंग और दिन — जानने के लिए Pro plan लें।
              </p>
              <button
                type="button"
                onClick={() => onUnlock("pro")}
                className="btn-gold mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <Crown className="h-3 w-3" />
                मूलांक का विस्तार जानने के लिए Pro plan लें
              </button>
            </div>
          </li>
          {/* बाकी मेल-खाते संकेत, व्यक्तिगत 4 और 2027 विश्लेषण अब Free में नहीं —
              ये सब Pro report में हैं। यहाँ सिर्फ़ लॉक लाइन दिखती है ताकि
              user को पता चले कि और क्या बाकी है, बिना पेट भरे। */}
          <li className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]">
              <Lock className="h-3 w-3 text-slate-300" />
            </span>
            <div>
              <p className="text-sm leading-relaxed text-slate-300">
                आपके बाकी मेल खाते संकेत, आपका व्यक्तिगत स्वभाव-विश्लेषण और 2027 का पूरा साल-विश्लेषण आपकी Pro report में है।
              </p>
              <button
                type="button"
                onClick={() => onUnlock("pro")}
                className="btn-gold mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <Crown className="h-3 w-3" />
                अधिक विस्तार से जानने के लिए Pro plan लें
              </button>
            </div>
          </li>
        </ol>
      </div>

      {/* Pro में खुलने वाले 10 संकेत (locked teaser) */}
      <div className="relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
            <Lock className="h-4 w-4 text-gold-200" />
          </span>
          <div>
            <h3 className="font-display text-base leading-snug text-white sm:text-lg">Pro रिपोर्ट में खुलने वाले 10 बड़े संकेत</h3>
            <p className="mt-0.5 text-[11px] text-slate-400">इनका पूरा विवरण, सटीक समय और उपाय Pro में लॉक है।</p>
          </div>
        </div>
        <div className="mt-4 space-y-4">
          {text.teaserPoints.map((point) => (
            <div key={point.title} className="flex gap-3">
              <Lock className="mt-1 h-3.5 w-3.5 shrink-0 text-gold-300/70" />
              <div>
                <p className="text-sm font-bold text-gold-100">{point.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{point.body}</p>
                <button
                  type="button"
                  onClick={() => onUnlock("pro")}
                  className="btn-gold mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
                >
                  <Crown className="h-3 w-3" />
                  अधिक विस्तार से जानने के लिए Pro plan लें
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 rounded-2xl border border-gold-400/25 bg-gold-400/[0.08] px-4 py-3 text-sm font-semibold leading-relaxed text-gold-100">
          यह सिर्फ़ झलक है — अपनी पूरी पर्सनल रिपोर्ट, सटीक महीने और असरदार उपाय अभी प्रो में अनलॉक करें।
        </p>
        <button
          type="button"
          onClick={() => onUnlock("pro")}
          className="btn-gold mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-bold sm:text-lg"
        >
          <Crown className="h-5 w-5" />
          Pro plan खरीदें
        </button>
        <p className="mt-3 text-center text-sm leading-relaxed text-gold-100/90">
          ✓ बेफ़िक्र होकर लें — आपकी रिपोर्ट आपकी कुंडली और हथेली से ही बनेगी, भुगतान के तुरंत बाद PDF सामने होगी; और एक सही फ़ैसला एक गलत फ़ैसले से बचाकर बहुत कुछ बचा सकता है।
        </p>
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-3 text-center">
          <p className="text-sm leading-relaxed text-slate-200">
            Pro plan के लिए पेमेंट करते ही तुरंत आपकी PDF डाउनलोड हो जाएगी, साथ ही Pro report खुल जाएगी। यदि किसी भी प्रकार की समस्या आती है तो आप हमारे WhatsApp पर संपर्क कर सकते हैं — हमारी टीम तुरंत आपकी समस्या हल करेगी।
          </p>
          <a
            href={`https://wa.me/${supportWhatsAppNumber()}?text=${encodeURIComponent("Namaste, mujhe meri Pro report kharidne me madad chahiye.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/[0.08] px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.16]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp पर संपर्क करें
          </a>
        </div>
      </div>

      {/* Pro सूची dropdown: बंद होने पर सिर्फ़ एक button-line (जगह नहीं खाता),
          क्लिक पर list खुलती है, दोबारा क्लिक पर बंद — city चुनने वाली list जैसा। */}
      <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-gold-400/30 bg-gold-400/[0.06] p-5 sm:p-7">
        <button
          type="button"
          onClick={() => setProListOpen((v) => !v)}
          aria-expanded={proListOpen}
          className="flex w-full items-center gap-3 text-left"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
            <Crown className="h-4 w-4 text-gold-200" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-base leading-snug text-white sm:text-lg">Pro रिपोर्ट में क्या-क्या मिलेगा? (20 पॉइंट)</span>
            <span className="mt-0.5 block text-[11px] text-slate-400">
              {proListOpen ? "सूची खुली है — बंद करने के लिए फिर दबाएँ" : "दबाएँ और पूरी 20 पॉइंट की सूची देखें"}
            </span>
          </span>
          <ChevronDown className={`h-5 w-5 shrink-0 text-gold-300 transition-transform duration-300 ${proListOpen ? "rotate-180" : ""}`} />
        </button>
        {proListOpen && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <ol className="space-y-3">
              {proList.map((item, i) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 shrink-0 rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[11px] font-bold text-gold-200">{i + 1}</span>
                  <p className="text-sm leading-relaxed text-slate-200">{item}</p>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => onUnlock("pro")}
              className="btn-gold mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-bold"
            >
              <Crown className="h-5 w-5" />
              ₹{PDF_PRICE} में Pro Unlock करें
            </button>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-400">
              भुगतान के तुरंत बाद PDF इसी पेज पर मिलेगी; समस्या हो तो WhatsApp सहायता उपलब्ध है।
            </p>
          </div>
        )}
      </div>

      <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 text-center sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">Sample Pro Report देखें</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">
          पूरी Pro report कैसी होती है — पहले इसका sample देखिए, फिर अपनी रिपोर्ट unlock कीजिए।
        </p>
        <a
          href="/sample-pro-pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold mt-4 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
        >
          Sample Pro Report खोलें
        </a>
      </div>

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
    </section>
  );
}
