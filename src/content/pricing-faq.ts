import type { Bi } from "@/lib/i18n";

/**
 * FAQ content for the /pricing page.
 *
 * Kept next to the other pricing UI so the visible FAQ block, the FAQPage
 * structured data and any future edit all read from one list. Answers state the
 * current reality plainly: the core reading is free, paid plans run through
 * Cashfree (with a manual UPI fallback), the membership is a 30-day pass, and
 * nothing is a guarantee.
 */

export interface PricingFaqItem {
  q: Bi;
  a: Bi;
}

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    q: {
      en: "Is the reading on Hast Rekha AI really free?",
      hi: "क्या हस्तरेखा AI की रीडिंग सच में फ्री है?",
    },
    a: {
      en: "Your first reading is free: exact Rashi, Nakshatra, Lagna and Panchang, a past-accuracy check, two full life-area readings (nature + basic health), your Life and Head lines, and previews of your main problem, partner report and 5-year roadmap — no login, no card, no trial timer. The complete report — all 12 life areas, the exact turning point of your main problem, the full partner report, the 5-year roadmap, personal upay and a printable PDF — is ₹101 one time, with 200 AI chat tokens included.",
      hi: "आपकी पहली रीडिंग फ्री है: सटीक राशि, नक्षत्र, लग्न और पंचांग, अतीत की सटीकता जाँच, दो पूरे जीवन-क्षेत्र (स्वभाव + बेसिक स्वास्थ्य), जीवन और मस्तिष्क रेखा, और मुख्य समस्या, जीवनसाथी रिपोर्ट व 5-वर्षीय रोडमैप की झलक — बिना लॉगिन, बिना कार्ड, बिना ट्रायल टाइमर। पूरी रिपोर्ट — सभी 12 जीवन-क्षेत्र, आपकी मुख्य समस्या का सटीक मोड़, पूरी जीवनसाथी रिपोर्ट, 5-वर्षीय रोडमैप, व्यक्तिगत उपाय और प्रिंट करने योग्य PDF — एक बार ₹101 में, साथ में 200 AI चैट टोकन।",
    },
  },
  {
    q: {
      en: "What does the ₹101 premium report include?",
      hi: "₹101 की प्रीमियम रिपोर्ट में क्या मिलता है?",
    },
    a: {
      en: "The ₹101 Pro report adds the next five years year by year, the full future-life-partner prediction if you are unmarried (name syllable, nature, looks, money, business or job, direction and how you meet), the mistakes to avoid each year, the right business or field of work, year-wise upay and stotra, ratna vidhi, and a PDF download of the full report.",
      hi: "₹101 की प्रो रिपोर्ट में अगले पाँच वर्षों की साल-दर-साल भविष्यवाणी, अविवाहित हों तो होने वाले जीवनसाथी की पूरी भविष्यवाणी (नाम-अक्षर, स्वभाव, रूप, धन, बिज़नेस या जॉब, दिशा और मुलाक़ात कैसे होगी), हर वर्ष किन गलतियों से बचना है, सही व्यवसाय या कार्य-क्षेत्र, वर्ष-वार उपाय व स्तोत्र, रत्न विधि और पूरी रिपोर्ट का PDF डाउनलोड मिलता है।",
    },
  },
  {
    q: {
      en: "Can I buy the paid report right now?",
      hi: "क्या पेड रिपोर्ट अभी ख़रीदी जा सकती है?",
    },
    a: {
      en: "Yes — secure checkout is live through Cashfree. Open any report and tap the Pro button: you can pay by UPI, card or net banking. Pro is ₹101 (with the complete Pro PDF), Pro + 900+ books is ₹111, and the 30-day membership is ₹1,000. A manual UPI QR stays available as a fallback. The report unlocks as soon as the payment is confirmed.",
      hi: "हाँ — Cashfree से सुरक्षित चेकआउट चालू है। कोई भी रिपोर्ट खोलकर प्रो बटन दबाएँ: UPI, कार्ड या नेट बैंकिंग से भुगतान कर सकते हैं। प्रो ₹101 (पूरी प्रो PDF सहित), प्रो + 900+ पुस्तकें ₹111, और 30-दिन मेंबरशिप ₹1,000 है। मैन्युअल UPI QR आपातकालीन विकल्प के रूप में उपलब्ध रहता है। भुगतान की पुष्टि होते ही रिपोर्ट अनलॉक हो जाती है।",
    },
  },
  {
    q: {
      en: "What is different in the ₹351 Ultra Pro plan?",
      hi: "₹351 वाले अल्ट्रा प्रो प्लान में अलग क्या है?",
    },
    a: {
      en: "Ultra Pro (₹351) includes everything in the Pro report plus access to the Dhandayak (also called Gupt Khazana) book. It is the original book plan, kept for existing buyers; new visitors usually see the ₹111 Pro + 900+ books bundle, which delivers the same report, the complete Pro PDF and the full library. The book link appears only on a paid, unlocked report page. All report plans are one-time, per report — no subscription.",
      hi: "अल्ट्रा प्रो (₹351) में पूरी प्रो रिपोर्ट के साथ धनदायक (गुप्त खज़ाना) पुस्तक की एक्सेस मिलती है। यह मूल पुस्तक प्लान है, मौजूदा खरीदारों के लिए रखा गया; नए विज़िटर को आमतौर पर ₹111 का प्रो + 900+ पुस्तकें बंडल दिखता है, जिसमें वही रिपोर्ट, पूरी प्रो PDF और पूरी लाइब्रेरी मिलती है। पुस्तक का लिंक सिर्फ़ भुगतान वाली अनलॉक रिपोर्ट पर दिखता है। सभी रिपोर्ट प्लान एक बार के हैं, प्रति रिपोर्ट — कोई सब्सक्रिप्शन नहीं।",
    },
  },
  {
    q: {
      en: "How does the report unlock after payment?",
      hi: "भुगतान के बाद रिपोर्ट unlock कैसे होती है?",
    },
    a: {
      en: "Cashfree confirms the payment and the report unlocks on the same page — usually within seconds. If the gateway window closes before confirmation, the return page re-checks the order and shows the result; you can also reopen the report from your account. No separate app or email is needed, and the report keeps its own private page so you can return to it with the link.",
      hi: "Cashfree भुगतान की पुष्टि करता है और रिपोर्ट उसी पेज पर अनलॉक हो जाती है — आमतौर पर कुछ सेकंड में। अगर पुष्टि से पहले गेटवे विंडो बंद हो जाए, तो रिटर्न पेज ऑर्डर दोबारा जाँचकर परिणाम दिखाता है; आप अकाउंट से भी रिपोर्ट दोबारा खोल सकते हैं। कोई अलग ऐप या ईमेल ज़रूरी नहीं, और रिपोर्ट का अपना निजी पेज रहता है जिसे आप लिंक से फिर खोल सकते हैं।",
    },
  },
  {
    q: {
      en: "Where does the 20% seva contribution go?",
      hi: "20% की सेवा राशि कहाँ जाती है?",
    },
    a: {
      en: "20% of what you pay for a paid plan — Pro (₹101, complete Pro PDF included), Pro + 900+ books (₹111) or the ₹1,000 membership — is set aside for animal welfare and greenery: feed for cows, monkeys and stray animals, and tree planting. It comes out of the plan price, so you pay nothing extra, and the free reading is unaffected. This is a voluntary commitment by the site owner, not a separate charity collection.",
      hi: "पेड प्लान — प्रो (₹101, पूरी प्रो PDF सहित), प्रो + 900+ पुस्तकें (₹111) या ₹1,000 की मेंबरशिप — में दी गई राशि का 20% बेज़ुबान जानवरों की सेवा और हरियाली के लिए अलग रखा जाता है: गाय, बंदर और आवारा जानवरों का भोजन, और पेड़-पौधे लगाना। यह प्लान की कीमत में से जाता है, आपको अलग से कुछ नहीं देना है, और फ्री रीडिंग पर इसका कोई असर नहीं। यह साइट मालिक की स्वैच्छिक प्रतिबद्धता है, अलग से कोई चैरिटी वसूली नहीं।",
    },
  },
  {
    q: {
      en: "Are the report's predictions guarantees?",
      hi: "क्या रिपोर्ट की भविष्यवाणियाँ गारंटी हैं?",
    },
    a: {
      en: "No. This is rule-based guidance from traditional astrology and palmistry, meant for reflection and entertainment. No astrological calculation can guarantee the future, and the report is not medical, legal or financial advice. Treat the predictions as a well-organised second opinion; for big decisions, consult a qualified professional.",
      hi: "नहीं। यह पारंपरिक ज्योतिष और हस्तरेखा पर आधारित, नियम-आधारित मार्गदर्शन है — मनोरंजन और आत्म-चिंतन के लिए। कोई भी ज्योतिषीय गणना भविष्य की 100% गारंटी नहीं दे सकती, और यह रिपोर्ट चिकित्सा, कानूनी या वित्तीय सलाह नहीं है। भविष्यवाणियों को एक सुव्यवस्थित दूसरी राय मानें; बड़े फ़ैसलों के लिए योग्य पेशेवर से सलाह लें।",
    },
  },
];

/** Interface copy for the pricing FAQ block and its internal links. */
export const PRICING_FAQ_UI = {
  breadcrumbHome: { en: "Home", hi: "होम" } as Bi,
  breadcrumbPricing: { en: "Pricing", hi: "मूल्य" } as Bi,
  faqTitle: { en: "Pricing questions, answered straight", hi: "मूल्य से जुड़े सवाल — सीधे जवाब" } as Bi,
  faqSub: {
    en: "What is free, what the paid plans add, and how payment works — without the fine-print games.",
    hi: "क्या फ्री है, पेड प्लान क्या जोड़ते हैं और भुगतान कैसे करें — बिना छोटे अक्षरों वाले खेल के।",
  } as Bi,
  guidesTitle: { en: "Read your own lines — free guides", hi: "अपनी रेखाएँ ख़ुद पढ़ें — फ्री गाइड" } as Bi,
  guidesSub: {
    en: "Learn the classical rules behind your reading. Every guide on this site is free.",
    hi: "आपकी रीडिंग के पीछे के शास्त्रीय नियम समझें। इस साइट की हर गाइड फ्री है।",
  } as Bi,
};

export interface PricingGuideLink {
  href: string;
  label: Bi;
}

export const PRICING_GUIDE_LINKS: PricingGuideLink[] = [
  {
    href: "/hast-rekha-palmistry",
    label: { en: "Hast Rekha Palmistry — the complete guide", hi: "हस्तरेखा पामिस्ट्री — पूरी गाइड" },
  },
  {
    href: "/learn-palmistry",
    label: { en: "Learn palmistry — 7-step beginner course", hi: "हस्तरेखा पढ़ना सीखें — 7 कदम का कोर्स" },
  },
  {
    href: "/books",
    label: { en: "Palmistry books — the honest reading list", hi: "हस्तरेखा किताबें — ईमानदार सूची" },
  },
];
