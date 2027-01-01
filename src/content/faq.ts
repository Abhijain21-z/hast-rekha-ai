import type { Bi } from "@/lib/i18n";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

/**
 * Home-page FAQ.
 *
 * Kept as plain data (no JSX) so the same list feeds both the on-page cards and
 * the FAQPage structured data — one source, no drift. Every question carries its
 * own answer inline; nothing is hidden behind a tap.
 */
export interface FaqItem {
  q: Bi;
  a: Bi;
}

export const FAQS: FaqItem[] = [
  {
    q: { en: "What does this website do?", hi: "यह वेबसाइट क्या करती है?" },
    a: {
      en: "You enter your name, birth date, time and place. We instantly make a full reading of your hand lines and your kundli — Rashi, Nakshatra, Lagna, life predictions and lucky years — in Hindi and English.",
      hi: "आप अपना नाम, जन्म तारीख, समय और जगह डालते हैं। हम तुरंत आपके हाथ की रेखाओं और कुंडली की पूरी रीडिंग बनाते हैं — राशि, नक्षत्र, लग्न, जीवन की भविष्यवाणियाँ और शुभ वर्ष — हिंदी और अंग्रेज़ी में।",
    },
  },
  {
    q: { en: "Is it free?", hi: "क्या यह निःशुल्क है?" },
    a: {
      en: "Yes — your first reading is free. You will see your exact Rashi, Nakshatra, Lagna and Panchang, a past-accuracy check, two full life-area readings (nature + basic health), your Life and Head lines, and previews of your main problem, partner report and 5-year roadmap. The complete report — all 12 life areas, the exact turning point of your main problem, the full partner report, the 5-year roadmap, personal upay and a printable PDF — is ₹{PDF_PRICE} one time, with 200 AI chat tokens included.",
      hi: "हाँ — आपकी पहली रीडिंग फ्री है। आप देखेंगे अपनी सटीक राशि, नक्षत्र, लग्न और पंचांग, अतीत की सटीकता जाँच, दो पूरे जीवन-क्षेत्र (स्वभाव + बेसिक स्वास्थ्य), जीवन और मस्तिष्क रेखा, और मुख्य समस्या, जीवनसाथी रिपोर्ट व 5-वर्षीय रोडमैप की झलक। पूरी रिपोर्ट — सभी 12 जीवन-क्षेत्र, आपकी मुख्य समस्या का सटीक मोड़, पूरी जीवनसाथी रिपोर्ट, 5-वर्षीय रोडमैप, व्यक्तिगत उपाय और प्रिंट करने योग्य PDF — एक बार ₹{PDF_PRICE} में, साथ में 200 AI चैट टोकन।",
    },
  },
  {
    q: { en: "Do I need to register or log in?", hi: "क्या रजिस्टर या लॉगिन करना ज़रूरी है?" },
    a: {
      en: "An account is not needed to start, but the form does ask for your WhatsApp number and a palm photo. The free reading covers 2 life areas; all 12 life areas are in the ₹{PDF_PRICE} Pro report. An account is useful if you want to save your reports and open them again later.",
      hi: "शुरू करने के लिए अकाउंट ज़रूरी नहीं है, लेकिन फॉर्म में WhatsApp नंबर और हथेली की फ़ोटो माँगी जाती है। फ्री रीडिंग में 2 जीवन-क्षेत्र मिलते हैं; सभी 12 जीवन-क्षेत्र ₹{PDF_PRICE} प्रो रिपोर्ट में हैं। अकाउंट रिपोर्ट सहेजकर बाद में दोबारा खोलने के लिए उपयोगी है।",
    },
  },
  {
    q: { en: "How long does a reading take?", hi: "रीडिंग बनने में कितना समय लगता है?" },
    a: {
      en: "A few seconds — usually under a minute. The astronomy and the palm rules are calculated right in your browser, so there is no waiting for a server queue.",
      hi: "कुछ ही सेकंड — आमतौर पर 1 मिनट से भी कम। ज्योतिष गणना और हस्तरेखा नियम आपके ही ब्राउज़र में होते हैं, इसलिए किसी लाइन में इंतज़ार नहीं करना पड़ता।",
    },
  },
  {
    q: { en: "Do I have to upload a photo of my hand?", hi: "क्या हाथ की फ़ोटो डालना ज़रूरी है?" },
    a: {
      en: "Yes — the form asks for a palm photo, because the hand-line part is read from your own hand: Life, Head, Heart and Fate lines, the money triangle, marriage lines and the raj-yoga signs. A clear photo of your main hand gives the best result.",
      hi: "हाँ — फॉर्म में हथेली की फ़ोटो माँगी जाती है, क्योंकि रेखा-पाठ आपके अपने हाथ से पढ़ा जाता है: जीवन, मस्तिष्क, हृदय और भाग्य रेखा, धन त्रिकोण, विवाह रेखाएँ और राज योग चिह्न। प्रमुख हाथ की साफ़ फ़ोटो से सबसे अच्छा परिणाम मिलता है।",
    },
  },
  {
    q: { en: "What if I don't know my exact birth time?", hi: "अगर मुझे सही जन्म समय नहीं पता तो?" },
    a: {
      en: "No problem. Tick 'time unknown' and we use 12:00 noon. Your Rashi, Nakshatra and most predictions still work fine — only the Lagna and a few dasha timings get softer.",
      hi: "कोई बात नहीं। 'समय ज्ञात नहीं' चुनें, हम दोपहर 12:00 बजे का उपयोग करते हैं। आपकी राशि, नक्षत्र और ज़्यादातर भविष्यवाणियाँ फिर भी सही रहती हैं — बस लग्न और कुछ दशा-समय थोड़े ढीले रहते हैं।",
    },
  },
  {
    q: { en: "Can I use it on a mobile phone?", hi: "क्या मैं मोबाइल पर इस्तेमाल कर सकता हूँ?" },
    a: {
      en: "Yes, the whole site is built for phones first. Tap 'Install app' in the top bar and it opens like a normal app from your home screen — no Play Store needed.",
      hi: "हाँ, पूरी वेबसाइट पहले मोबाइल के लिए बनी है। ऊपर 'ऐप इंस्टॉल करें' दबाएँ और यह आपके होम स्क्रीन से असली ऐप की तरह खुलने लगेगी — Play Store की ज़रूरत नहीं।",
    },
  },
  {
    q: { en: "Can I make kundlis for my family too?", hi: "क्या मैं परिवार के लोगों की कुंडली भी बना सकता हूँ?" },
    a: {
      en: "Yes. You can create as many readings as you like — parents, spouse, children, friends — and save each one as a separate profile with its own name and birth details.",
      hi: "हाँ। जितनी चाहें रीडिंग बना सकते हैं — माता-पिता, जीवनसाथी, बच्चे, दोस्त — और हर एक को अलग प्रोफ़ाइल के रूप में सहेज सकते हैं।",
    },
  },
  {
    q: { en: "Is my palm photo or birth data safe?", hi: "क्या मेरी हथेली की फ़ोटो या जन्म विवरण सुरक्षित है?" },
    a: {
      en: "Your photo is first shrunk on your own phone, then used only to build your reading — never sold or shown to anyone else. Your birth details are used only for your kundli.",
      hi: "आपकी फ़ोटो पहले आपके ही फ़ोन में छोटी की जाती है, फिर सिर्फ़ आपकी रीडिंग बनाने के लिए उपयोग होती है — किसी को बेची या दिखाई नहीं जाती। जन्म विवरण सिर्फ़ आपकी कुंडली के लिए लगता है।",
    },
  },
  {
    q: { en: "Which languages are supported?", hi: "किस भाषा में रिपोर्ट मिलती है?" },
    a: {
      en: "Hindi and English everywhere — switch any time from the top bar. Marathi, Telugu and Gujarati are being added right now.",
      hi: "हर जगह हिंदी और अंग्रेज़ी — ऊपर से कभी भी भाषा बदल सकते हैं। मराठी, तेलुगु और गुजराती अभी जोड़ी जा रही हैं।",
    },
  },
  {
    q: { en: "What is in the ₹{PDF_PRICE} premium report?", hi: "₹{PDF_PRICE} प्रीमियम रिपोर्ट में क्या मिलता है?" },
    a: {
      en: "A year-by-year 5-year roadmap: what is likely to happen, the mistakes to avoid, a simple remedy and a mantra for each year, the right field of work, gemstone method — plus the full PDF. If you are unmarried, it also predicts your future life partner: name syllable, nature, looks, money, business or job, direction and how the meeting happens.",
      hi: "साल-दर-साल 5-वर्षीय रोडमैप: क्या होने की संभावना है, किन गलतियों से बचें, हर साल के लिए सरल उपाय और मंत्र, सही कार्य-क्षेत्र, रत्न विधि — और पूरी PDF। अगर आप अविवाहित हैं तो इसमें होने वाले जीवनसाथी की भविष्यवाणी भी मिलती है: नाम-अक्षर, स्वभाव, रूप, धन, बिज़नेस या जॉब, दिशा और मुलाक़ात कैसे होगी।",
    },
  },
  {
    q: { en: "Why should I take the ₹{PDF_PRICE} Pro report?", hi: "₹{PDF_PRICE} की प्रो रिपोर्ट क्यों लें?" },
    a: {
      en: "Because the free reading is the proof, not the full answer. Pro opens all 12 life areas, the exact timing and reason behind your main problem, the full partner report, the five-year roadmap with the mistakes to avoid and upay for every year, the complete palm reading (fate line, money triangle, marriage lines, raj-yoga signs) and a printable PDF — plus 200 AI chat tokens. It is a one-time ₹{PDF_PRICE}, not a subscription.",
      hi: "क्योंकि फ्री रीडिंग सबूत है, पूरा जवाब नहीं। प्रो में खुलते हैं सभी 12 जीवन-क्षेत्र, आपकी मुख्य समस्या का सटीक समय और कारण, पूरी जीवनसाथी रिपोर्ट, हर साल की गलतियों और उपायों के साथ पाँच वर्ष का रोडमैप, संपूर्ण हस्तरेखा पाठ (भाग्य रेखा, धन त्रिकोण, विवाह रेखाएँ, राज योग चिह्न) और प्रिंट करने योग्य PDF — साथ में 200 AI चैट टोकन। यह एक बार का ₹{PDF_PRICE} है, कोई सब्सक्रिप्शन नहीं।",
    },
  },
  {
    q: { en: "How do I pay for the premium report?", hi: "प्रीमियम रिपोर्ट का भुगतान कैसे करें?" },
    a: {
      en: "Open any report and tap the Pro button: a secure PhonePe payment gateway checkout opens with the exact amount filled in, and you can pay by UPI (GPay, PhonePe, Paytm or BHIM). Once the payment is verified, the report unlocks on the same page. Pro is ₹{PDF_PRICE} (complete Pro PDF and Dhandayak book included). The ₹201 47 Upay e-book bundle is paused until that e-book is ready. The ₹1,000 membership can also be bought through the same PhonePe gateway after signing in.",
      hi: "कोई भी रिपोर्ट खोलकर प्रो बटन दबाएँ: सही राशि के साथ PhonePe पेमेंट गेटवे का सुरक्षित checkout खुलेगा, जहाँ आप UPI (GPay, PhonePe, Paytm या BHIM) से भुगतान कर सकते हैं। भुगतान verify होते ही रिपोर्ट उसी पेज पर अनलॉक हो जाती है। प्रो ₹{PDF_PRICE} है (पूरी प्रो PDF और धनदायक पुस्तक सहित)। ₹201 का 47 उपाय e-book बंडल तब तक बंद है जब तक वह e-book तैयार न हो जाए। ₹1,000 की मेंबरशिप भी साइन इन करके उसी PhonePe गेटवे से ली जा सकती है।",
    },
  },
  {
    q: { en: "What is the ₹351 Ultra Pro plan?", hi: "₹351 का अल्ट्रा प्रो प्लान क्या है?" },
    a: {
      en: "Ultra Pro is the original ₹351 book plan, kept only for existing buyers — it is not offered to new visitors. The ₹{PDF_PRICE} Pro report already includes the 'धनदायक तांत्रिक प्रयोग — गुप्त खजाना' book, the complete Pro PDF and the 900+ text OmniRush Granth library special offer. The ₹201 47 Upay e-book bundle is paused until that e-book is ready.",
      hi: "अल्ट्रा प्रो मूल ₹351 वाला पुस्तक प्लान है, जो सिर्फ़ मौजूदा खरीदारों के लिए रखा गया है — नए विज़िटर को यह नहीं दिखाया जाता। ₹{PDF_PRICE} की प्रो रिपोर्ट में 'धनदायक तांत्रिक प्रयोग — गुप्त खजाना' पुस्तक, पूरी प्रो PDF और 900+ ग्रंथों वाली ओमनीरश ग्रंथालय का विशेष ऑफ़र पहले से शामिल है। ₹201 का 47 उपाय e-book बंडल तब तक बंद है जब तक वह e-book तैयार न हो जाए।",
    },
  },
  {
    q: { en: "How do I download the PDF?", hi: "PDF कैसे डाउनलोड करूँ?" },
    a: {
      en: "On your reading page tap 'Download Complete PDF' (or the small download lines between sections) and choose 'Save as PDF' in the print window. After unlocking, the premium report has its own 'Print Full Report' button too.",
      hi: "अपनी रीडिंग पेज पर 'पूरी PDF डाउनलोड करें' दबाएँ (या सेक्शन के बीच दिखने वाली छोटी डाउनलोड पट्टी) और प्रिंट विंडो में 'Save as PDF' चुनें। अनलॉक करने के बाद प्रीमियम रिपोर्ट का अपना 'पूरी रिपोर्ट प्रिंट करें' बटन भी होता है।",
    },
  },
  {
    q: { en: "Can I save or share my report?", hi: "क्या रिपोर्ट सेव या शेयर कर सकते हैं?" },
    a: {
      en: "Yes. Use the share button to send the report link on WhatsApp (it copies the link too), save it as a PDF for yourself, or keep the reading in your account and open it any time.",
      hi: "हाँ। शेयर बटन से रिपोर्ट का लिंक WhatsApp पर भेजें (लिंक कॉपी भी हो जाता है), PDF के रूप में अपने पास रखें, या अकाउंट में सेव करके कभी भी दोबारा खोलें।",
    },
  },
  {
    q: { en: "Is this real astrology or just an AI guess?", hi: "क्या यह असली ज्योतिष है या सिर्फ़ AI का अंदाज़ा?" },
    a: {
      en: "The predictions are built on classical palmistry and Vedic rules plus real astronomical calculations (Lahiri ayanamsa). Your reading is generated from your own birth details and palm photo — not a generic template. AI is used only as a tool for building the website and for the optional AI Panditji chat.",
      hi: "भविष्यवाणियाँ शास्त्रीय हस्तरेखा और वैदिक नियमों तथा वास्तविक खगोलीय गणना (लाहिड़ी अयनांश) पर बनी हैं। आपकी रीडिंग आपके ही जन्म विवरण और हथेली की फोटो से बनती है — किसी सामान्य टेम्पलेट से नहीं। AI का उपयोग केवल वेबसाइट बनाने और वैकल्पिक AI पंडितजी चैट में होता है।",
    },
  },
  {
    q: { en: "Is the prediction 100% accurate?", hi: "क्या भविष्यवाणी 100% सही होती है?" },
    a: {
      en: "Palmistry and astrology show possibilities and timings, not guarantees. Our method follows the classical rules faithfully, but please take it as guidance for your decisions — it is not a substitute for a doctor, lawyer or financial adviser.",
      hi: "हस्तरेखा और ज्योतिष संभावनाएँ और समय बताते हैं, गारंटी नहीं। हमारी विधि शास्त्रीय नियमों का ईमानदारी से पालन करती है, पर इसे अपने निर्णयों के लिए मार्गदर्शन मानें — यह डॉक्टर, वकील या वित्तीय सलाहकार का विकल्प नहीं है।",
    },
  },
  {
    q: { en: "Do I still need to visit an astrologer?", hi: "क्या मुझे इसके लिए ज्योतिषी के पास जाना पड़ेगा?" },
    a: {
      en: "Most everyday questions — nature, career direction, marriage timing, money years, remedies — are answered here for free. For deep personal consultation (muhurat, detailed kundli matching, muhurta for a wedding) an experienced astrologer is still the better choice.",
      hi: "रोज़ के ज़्यादातर सवाल — स्वभाव, करियर की दिशा, विवाह का समय, धन के वर्ष, उपाय — यहीं मुफ़्त में हल हो जाते हैं। गहरी व्यक्तिगत परामर्श (मुहूर्त, विस्तृत कुंडली मिलान, शादी का मुहूर्त) के लिए अनुभवी ज्योतिषी से मिलना अच्छा ही रहता है।",
    },
  },
  {
    q: { en: "Can I get a refund?", hi: "पैसे वापस मिल सकते हैं?" },
    a: {
      en: "If money was deducted but the report did not unlock, or you were charged twice, write to us within 24 hours with the order ID and we will refund it after checking with the payment provider. Once a report has unlocked, the digital product is delivered and is generally non-refundable.",
      hi: "अगर पैसे कट गए पर रिपोर्ट अनलॉक नहीं हुई, या दो बार भुगतान हो गया, तो 24 घंटे के भीतर ऑर्डर ID के साथ हमें लिखें; पेमेंट प्रोवाइडर से पुष्टि के बाद हम रिफंड कर देंगे। रिपोर्ट अनलॉक होने के बाद डिजिटल उत्पाद मिल चुका होता है और सामान्यतः गैर-वापसी योग्य है।",
    },
  },
  {
    q: { en: "Who made this website?", hi: "यह वेबसाइट किसने बनाई है?" },
    a: {
      en: "Hast Rekha AI is made by our Founder Sachin Jain and our CEO Abhishek Jain, with AI tools used as a helping hand for building and design.",
      hi: "हस्तरेखा AI को हमारे संस्थापक (Founder) सचिन जैन और हमारे सीईओ (CEO) अभिषेक जैन ने बनाया है, जिसमें बनाने और डिज़ाइन में AI टूल्स की मदद ली गई है।",
    },
  },
];
