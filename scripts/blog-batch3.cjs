// Batch 3 of 22 SEO blogs. Merged into src/content/blogs.json by
// scripts/add-22-blogs.cjs.
const p = (en, hi) => ({ en, hi });
const s = (hEn, hHi, ...paras) => ({ h: p(hEn, hHi), p: paras });

module.exports = [
  {
    slug: "grahan-dosh-kundli",
    cat: "graha",
    title: p(
      "Grahan Dosh: When Sun or Moon Meets Rahu-Ketu",
      "ग्रहण दोष: जब सूर्य या चंद्र राहु-केतु से मिले",
    ),
    excerpt: p(
      "Grahan Dosh forms when the Sun or Moon is conjunct Rahu or Ketu. Learn the real conditions, the effect on mind and father, and simple remedies without fear.",
      "ग्रहण दोष तब बनता है जब सूर्य या चंद्र राहु-केतु के साथ हो। असली शर्तें, मन और पिता पर असर, और बिना डर के सरल उपाय।",
    ),
    tags: {
      en: ["grahan dosh", "sun rahu", "moon ketu", "kundli dosh"],
      hi: ["ग्रहण दोष", "सूर्य राहु", "चंद्र केतु", "कुंडली दोष"],
    },
    date: "2026-11-13",
    mins: 7,
    intro: [
      p(
        "Grahan Dosh is the kundli condition created when the Sun or Moon sits with Rahu or Ketu. The name comes from the eclipse: the luminary that gives light is covered by the shadow planet. In real life, the reading is about clarity — how easily you see yourself, your father and your own mind.",
        "ग्रहण दोष वह कुंडली-स्थिति है जब सूर्य या चंद्र राहु या केतु के साथ बैठे। नाम ग्रहण से आया है: जो प्रकाश देता है, उसे छाया ग्रह ढक लेता है। असली जीवन में पाठ स्पष्टता का है — आप खुद को, अपने पिता को और अपने मन को कितनी आसानी से देख पाते हैं।",
      ),
      p(
        "This guide explains the exact degrees that matter, the difference between Surya Grahan and Chandra Grahan dosh, why the Moon condition affects sleep and anxiety, and which remedies are traditional, cheap and safe.",
        "यह गाइड बताएगी कि कौन सी डिग्री मायने रखती है, सूर्य ग्रहण और चंद्र ग्रहण दोष में अंतर, चंद्र की स्थिति नींद और बेचैनी को क्यों प्रभावित करती है, और कौन से उपाय पारंपरिक, सस्ते और सुरक्षित हैं।",
      ),
    ],
    sections: [
      s(
        "The Exact Condition",
        "सटीक स्थिति",
      p(
        "Grahan Dosh is considered when the Sun or Moon is within a few degrees of Rahu or Ketu in the same sign. The tighter the orb, the stronger the effect. A conjunction in the same nakshatra is read more seriously than a wide same-sign placement.",
        "ग्रहण दोष तब माना जाता है जब सूर्य या चंद्र उसी राशि में राहु या केतु के कुछ डिग्री के भीतर हो। जितना कम अंतर, उतना गहरा असर। एक ही नक्षत्र में युति को व्यापक सम-राशि स्थिति से ज्यादा गंभीरता से पढ़ा जाता है।",
      ),
      p(
        "Many online calculators declare Grahan Dosh for any Sun-Rahu placement in the same sign, even at 25 degrees apart. That is technically loose. Ask for the degree difference and the nakshatra before accepting the dosh — and check whether the luminary is also combust or exalted, because dignity changes the result.",
        "कई ऑनलाइन कैलकुलेटर एक ही राशि में सूर्य-राहु की किसी भी स्थिति को ग्रहण दोष कह देते हैं, चाहे 25 डिग्री का अंतर हो। तकनीकी रूप से यह ढीला है। दोष मानने से पहले डिग्री का अंतर और नक्षत्र पूछें — और देखें कि ग्रह अस्त या उच्च भी है या नहीं, क्योंकि गरिमा नतीजा बदल देती है।",
      ),
      ),
      s(
        "Surya Grahan Dosh",
        "सूर्य ग्रहण दोष",
      p(
        "The Sun rules the father, authority, confidence and the sense of self. A Sun-Rahu or Sun-Ketu conjunction can show a complicated relationship with the father, difficulty trusting authority, or a self-image that swings between overconfidence and self-doubt.",
        "सूर्य पिता, अधिकार, आत्मविश्वास और स्वयं की भावना का ग्रह है। सूर्य-राहु या सूर्य-केतु युति पिता से जटिल रिश्ता, अधिकार पर भरोसा करने में कठिनाई, या आत्म-छवि का अति-आत्मविश्वास और संदेह के बीच झूलना दिखा सकती है।",
      ),
      p(
        "It does not mean a bad father or a doomed career. Many people with Surya Grahan Dosh build strong authority later in life precisely because they had to define it for themselves. The practical work is to separate your father's voice from your own and to seek mentors who are transparent.",
        "इसका मतलब बुरा पिता या बर्बाद करियर नहीं। सूर्य ग्रहण दोष वाले बहुत से लोग जीवन में बाद में मजबूत अधिकार बनाते हैं, क्योंकि उन्हें उसे खुद परिभाषित करना पड़ा। व्यावहारिक काम है पिता की आवाज को अपनी आवाज से अलग करना और ऐसे मार्गदर्शक खोजना जो पारदर्शी हों।",
      ),
      ),
      s(
        "Chandra Grahan Dosh",
        "चंद्र ग्रहण दोष",
      p(
        "The Moon rules the mind, mother, sleep and emotional security. A Moon-Rahu conjunction often shows a busy, imaginative mind that struggles to switch off; a Moon-Ketu conjunction can show detachment, strange dreams or a feeling of not belonging.",
        "चंद्र मन, माँ, नींद और भावनात्मक सुरक्षा का ग्रह है। चंद्र-राहु युति अक्सर व्यस्त, कल्पनाशील मन बताती है जिसे बंद होना मुश्किल लगता है; चंद्र-केतु युति विरक्ति, अजीब सपने या कहीं न कहीं का न लगना दिखा सकती है।",
      ),
      p(
        "This is the dosh most often linked with anxiety and sleep issues, and that is where the honest advice matters: mantra and routine can support, but persistent anxiety needs a doctor or therapist. Do not let a kundli reading delay real care.",
        "यही दोष सबसे अक्सर बेचैनी और नींद की समस्या से जोड़ा जाता है, और यहीं ईमानदार सलाह मायने रखती है: मंत्र और दिनचर्या सहारा दे सकते हैं, पर लगातार बेचैनी में डॉक्टर या थेरेपिस्ट चाहिए। कुंडली के पाठ के कारण असली इलाज में देरी न करें।",
      ),
      ),
      s(
        "Why the Eclipse Symbol Matters",
        "ग्रहण प्रतीक का अर्थ",
      p(
        "An eclipse is temporary: the light returns. Classical texts use the same logic. Grahan Dosh is read as a phase of obscured clarity, not permanent darkness. Its effect often peaks during the dasha of the involved planet and fades when a strong Jupiter or Venus period begins.",
        "ग्रहण अस्थायी होता है: प्रकाश लौट आता है। शास्त्रीय ग्रंथ यही तर्क देते हैं। ग्रहण दोष को स्पष्टता के अस्थायी ढके जाने के रूप में पढ़ा जाता है, स्थायी अंधकार के रूप में नहीं। इसका असर अक्सर संबंधित ग्रह की दशा में चरम पर होता है और मजबूत गुरु या शुक्र काल शुरू होते ही कम हो जाता है।",
      ),
      p(
        "That is why timing matters more than the label. A person may carry the dosh for life but feel it only in specific years. A good reading tells you when to be careful and when to act, instead of asking you to live in permanent fear.",
        "इसीलिए लेबल से ज्यादा समय मायने रखता है। इंसान जीवनभर दोष ढो सकता है पर उसे सिर्फ कुछ सालों में महसूस कर सकता है। अच्छा पाठ बताता है कि कब सतर्क रहना है और कब कदम बढ़ाना है, न कि स्थायी डर में जीने को कहता है।",
      ),
      ),
      s(
        "Simple, Safe Remedies",
        "सरल और सुरक्षित उपाय",
      p(
        "For Surya Grahan, traditional upay include offering water to the Sun at sunrise, Aditya Hridaya Stotra, and donating wheat or jaggery on Sundays. For Chandra Grahan, Monday Shiva worship, white sweets, and a calm night routine are prescribed. None of these are expensive.",
        "सूर्य ग्रहण के पारंपरिक उपायों में सूर्योदय पर सूर्य को जल अर्पित करना, आदित्य हृदय स्तोत्र, और रविवार को गेहूँ या गुड़ का दान शामिल है। चंद्र ग्रहण के लिए सोमवार शिव पूजा, सफेद मिठाई और शांत रात्रि दिनचर्या बताई जाती है। इनमें कुछ भी महँगा नहीं।",
      ),
      p(
        "The practical remedies matter just as much: fixed sleep, less late-night scrolling, writing decisions down instead of overthinking, and one trusted person to reality-check big fears. For Sun-related issues, a mentor or father conversation often does more than any gemstone.",
        "व्यावहारिक उपाय भी उतने ही जरूरी हैं: तय नींद, देर रात कम स्क्रॉलिंग, ज्यादा सोचने की जगह फैसले लिखना, और बड़े डर की सच्चाई जाँचने के लिए एक भरोसेमंद इंसान। सूर्य से जुड़े मामलों में मार्गदर्शक या पिता से बातचीत अक्सर किसी रत्न से ज्यादा करती है।",
      ),
      ),
    ],
    tip: p(
      "Check the degree orb and nakshatra before accepting Grahan Dosh. An eclipse always ends — read the dosh as timing, and treat anxiety with routine and professional help, not fear.",
      "ग्रहण दोष मानने से पहले डिग्री का अंतर और नक्षत्र देखें। ग्रहण हमेशा खत्म होता है — दोष को समय मानें, और बेचैनी को दिनचर्या व पेशेवर मदद से संभालें, डर से नहीं।",
    ),
  },
  {
    slug: "health-line-palm",
    cat: "palm",
    title: p(
      "Health Line in Palm: What It Shows and What It Does Not",
      "हथेली में स्वास्थ्य रेखा: क्या बताती है और क्या नहीं",
    ),
    excerpt: p(
      "The health line is not a medical test. Learn where it sits, how to read its breaks and branches, and why a doctor — not a palm — diagnoses illness.",
      "स्वास्थ्य रेखा मेडिकल जाँच नहीं है। यह कहाँ होती है, टूटन और शाखाओं को कैसे पढ़ें, और बीमारी का निदान हथेली नहीं डॉक्टर क्यों करता है।",
    ),
    tags: {
      en: ["health line palm", "mercury line", "palmistry health", "ayurveda"],
      hi: ["स्वास्थ्य रेखा", "बुध रेखा", "हस्तरेखा सेहत", "आयुर्वेद"],
    },
    date: "2026-11-12",
    mins: 7,
    intro: [
      p(
        "The health line — also called the Mercury line or liver line — is one of the most misunderstood marks in palmistry. It is read as a map of energy, digestion and stress tolerance, not as a diagnosis of disease.",
        "स्वास्थ्य रेखा — जिसे बुध रेखा या यकृत रेखा भी कहते हैं — हस्तरेखा के सबसे गलत समझे जाने वाले निशानों में से एक है। इसे ऊर्जा, पाचन और तनाव सहने की क्षमता का नक्शा माना जाता है, बीमारी का निदान नहीं।",
      ),
      p(
        "This guide explains the line's location, the difference between a strong, chained and broken health line, what a fork at the end means, and the boundary every honest palmist should state clearly: the palm supports awareness, the doctor provides diagnosis.",
        "यह गाइड रेखा की जगह, मजबूत, जंजीर जैसी और टूटी स्वास्थ्य रेखा का अंतर, अंत में काँटे का मतलब, और वह सीमा बताएगी जो हर ईमानदार हस्तरेखाविद् को साफ कहनी चाहिए: हथेली जागरूकता देती है, निदान डॉक्टर करता है।",
      ),
    ],
    sections: [
      s(
        "Where the Health Line Runs",
        "स्वास्थ्य रेखा कहाँ चलती है",
      p(
        "The health line starts near the wrist or the base of the life line and rises diagonally toward the Mercury mount under the little finger. It often crosses the head line and the heart line. In many hands it is faint or absent, which is normal and not a bad sign.",
        "स्वास्थ्य रेखा कलाई या जीवन रेखा की जड़ के पास से शुरू होकर कनिष्ठा के नीचे बुध पर्वत की ओर तिरछी उठती है। यह अक्सर मस्तिष्क रेखा और हृदय रेखा को काटती है। बहुत से हाथों में यह हल्की या अनुपस्थित होती है, जो सामान्य है और बुरा संकेत नहीं।",
      ),
      p(
        "A visible health line is not automatically better. Classical texts read a clear line as strong recuperative power and a busy nervous system — the person may be energetic but prone to overdoing things. A faint line often means the body prefers quiet, steady routines.",
        "साफ दिखने वाली स्वास्थ्य रेखा अपने आप बेहतर नहीं। शास्त्रीय ग्रंथ साफ रेखा को मजबूत रिकवरी और व्यस्त तंत्रिका तंत्र मानते हैं — इंसान ऊर्जावान हो सकता है पर ज्यादा करने की आदत वाला। हल्की रेखा अक्सर कहती है कि शरीर शांत, स्थिर दिनचर्या पसंद करता है।",
      ),
      ),
      s(
        "Strong, Chained and Broken",
        "मजबूत, जंजीर जैसी और टूटी",
      p(
        "A deep, unbroken health line suggests good stamina and the ability to recover from stress. A chained line — small loops linked together — is read as sensitivity: digestion, sleep and immunity react strongly to worry. A broken line with overlaps often marks a period of illness or a major routine change.",
        "गहरी, अटूट स्वास्थ्य रेखा अच्छी सहनशक्ति और तनाव से उबरने की क्षमता बताती है। जंजीर जैसी रेखा — छोटे छल्लों की श्रृंखला — संवेदनशीलता बताती है: पाचन, नींद और प्रतिरक्षा चिंता पर तेज प्रतिक्रिया देते हैं। ओवरलैप वाली टूटी रेखा अक्सर बीमारी या दिनचर्या में बड़े बदलाव का दौर बताती है।",
      ),
      p(
        "Islands on the health line are traditionally read as a phase of low energy, not a specific disease. The responsible interpretation is to ask: what was happening in that period? Was sleep poor, was work stressful, was food irregular? The line is a prompt for a health review, not a verdict.",
        "स्वास्थ्य रेखा पर द्वीप पारंपरिक रूप से कम ऊर्जा का दौर माने जाते हैं, कोई खास बीमारी नहीं। जिम्मेदार पाठ यह पूछना है: उस दौर में क्या हो रहा था? नींद खराब थी, काम का तनाव था, खाना अनियमित था? रेखा सेहत की समीक्षा का संकेत है, फैसला नहीं।",
      ),
      ),
      s(
        "The Fork at the End",
        "अंत में काँटा",
      p(
        "When the health line forks near the Mercury mount, classical palmistry reads it as a split between mental and physical energy. The person may think faster than the body can recover, or may push through fatigue using willpower until the body forces a break.",
        "जब स्वास्थ्य रेखा बुध पर्वत के पास काँटे में बँटे, तो शास्त्रीय हस्तरेखा इसे मानसिक और शारीरिक ऊर्जा के बँटवारे के रूप में पढ़ती है। इंसान शरीर की रिकवरी से तेज सोच सकता है, या इच्छाशक्ति से थकान को दबाकर चलता रह सकता है जब तक शरीर विवश होकर न रुके।",
      ),
      p(
        "The practical advice is simple and unglamorous: fixed sleep, meals at the same time, and one rest day that is actually restful. If the fork is accompanied by a deep stress line from the head line, add breathing practice or a short walk — not another supplement.",
        "व्यावहारिक सलाह सरल और बिना चमक वाली है: तय नींद, एक ही समय पर भोजन, और एक आराम का दिन जो सच में आरामदायक हो। अगर काँटे के साथ मस्तिष्क रेखा से गहरी तनाव रेखा भी हो, तो सांस का अभ्यास या छोटी सैर जोड़ें — नई दवा नहीं।",
      ),
      ),
      s(
        "What the Palm Cannot Do",
        "हथेली क्या नहीं कर सकती",
      p(
        "The palm cannot detect cancer, diabetes, thyroid disease or any specific diagnosis. It cannot tell you to stop medication. Anyone who claims to diagnose illness from a photo and sells a cure is dangerous, not gifted.",
        "हथेली कैंसर, डायबिटीज, थायराइड या किसी खास बीमारी का पता नहीं लगा सकती। यह नहीं बता सकती कि दवा बंद कर दें। जो फोटो से बीमारी बता कर इलाज बेचने का दावा करे, वह खतरनाक है, गुणी नहीं।",
      ),
      p(
        "What the palm can do is make you notice patterns: recurring low energy in a certain season, stress showing up in digestion, or a tendency to ignore rest. Use that awareness to book a real check-up and to change one habit. That is the useful boundary.",
        "हथेली जो कर सकती है वह है पैटर्न दिखाना: किसी मौसम में बार-बार कम ऊर्जा, पाचन में दिखता तनाव, या आराम को नजरअंदाज करने की प्रवृत्ति। उस जागरूकता से असली जाँच बुक करें और एक आदत बदलें। यही काम की सीमा है।",
      ),
      ),
      s(
        "Simple Daily Support",
        "रोज का सरल सहयोग",
      p(
        "Traditional support for a sensitive health line includes warm water in the morning, early dinner, less late-night screen time, and Monday Shiva worship or a simple breathing practice. Ayurveda would add regular meal timing and seasonal food, not expensive powders.",
        "संवेदनशील स्वास्थ्य रेखा के पारंपरिक सहयोग में सुबह गर्म पानी, जल्दी रात का खाना, देर रात कम स्क्रीन, और सोमवार शिव पूजा या सरल सांस अभ्यास शामिल हैं। आयुर्वेद भोजन के तय समय और मौसमी खाने को जोड़ेगा, महँगे पाउडर नहीं।",
      ),
      p(
        "Track energy for two weeks in a notebook: sleep, meals, mood, and one line about the day. Patterns become obvious faster than any reading. The health line is most useful when it pushes you toward that notebook — and toward a doctor when something persists.",
        "दो हफ्ते डायरी में ऊर्जा लिखें: नींद, भोजन, मन, और दिन के बारे में एक पंक्ति। पैटर्न किसी पाठ से जल्दी साफ हो जाते हैं। स्वास्थ्य रेखा तब सबसे उपयोगी है जब वह आपको उस डायरी की ओर धकेले — और कुछ लगातार रहे तो डॉक्टर की ओर।",
      ),
      ),
    ],
    tip: p(
      "Read the health line for energy patterns, never for diagnosis. If a symptom persists, see a doctor. Palmistry's job is to make you consistent, not to replace medicine.",
      "स्वास्थ्य रेखा को ऊर्जा के पैटर्न के लिए पढ़ें, निदान के लिए कभी नहीं। लक्षण बने रहें तो डॉक्टर को दिखाएँ। हस्तरेखा का काम आपको नियमित बनाना है, दवा की जगह लेना नहीं।",
    ),
  },
  {
    slug: "27-nakshatra-guide",
    cat: "rashi",
    title: p(
      "27 Nakshatras: The Complete Guide to Your Birth Star",
      "27 नक्षत्र: आपके जन्म नक्षत्र की पूरी गाइड",
    ),
    excerpt: p(
      "A complete, practical guide to the 27 nakshatras — ruling planets, temperament, strengths, shadow sides and the one-line life theme for each.",
      "27 नक्षत्रों की पूरी व्यावहारिक गाइड — स्वामी ग्रह, स्वभाव, ताकत, छाया पक्ष और हर एक की एक पंक्ति की जीवन थीम।",
    ),
    tags: {
      en: ["27 nakshatras", "birth star", "nakshatra meanings", "vedic astrology"],
      hi: ["27 नक्षत्र", "जन्म नक्षत्र", "नक्षत्र अर्थ", "वैदिक ज्योतिष"],
    },
    date: "2026-11-11",
    mins: 10,
    intro: [
      p(
        "The 27 nakshatras are the lunar mansions of Vedic astrology — 13°20' segments of the zodiac that add a layer of temperament to the rashi. Two people with the same moon sign can behave very differently because their nakshatras differ.",
        "27 नक्षत्र वैदिक ज्योतिष के चंद्र-निवास हैं — राशिचक्र के 13°20' खंड, जो राशि में स्वभाव की एक और परत जोड़ते हैं। एक ही चंद्र राशि वाले दो लोग बहुत अलग व्यवहार कर सकते हैं क्योंकि उनके नक्षत्र अलग हैं।",
      ),
      p(
        "This guide lists all 27 with their ruling planet, core gift and shadow, plus how to find your own nakshatra and what to do with the information. Read it as a temperament map, not a fortune cookie.",
        "यह गाइड सभी 27 को उनके स्वामी ग्रह, मुख्य गुण और छाया के साथ बताएगी, और यह भी कि अपना नक्षत्र कैसे खोजें और जानकारी का क्या करें। इसे स्वभाव का नक्शा मानें, भाग्य की कुकी नहीं।",
      ),
    ],
    sections: [
      s(
        "Ashwini to Punarpusya",
        "अश्विनी से पुनर्वसु",
      p(
        "Ashwini (Ketu): speed, healing, impatience. Bharani (Venus): bearing, desire, discipline. Krittika (Sun): sharpness, ambition, criticism. Rohini (Moon): beauty, growth, possessiveness. Mrigashira (Mars): curiosity, search, restlessness.",
        "अश्विनी (केतु): गति, उपचार, अधीरता। भरणी (शुक्र): धारण, इच्छा, अनुशासन। कृत्तिका (सूर्य): तीक्ष्णता, महत्वाकांक्षा, आलोचना। रोहिणी (चंद्र): सौंदर्य, वृद्धि, अधिकार भाव। मृगशिरा (मंगल): जिज्ञासा, खोज, बेचैनी।",
      ),
      p(
        "Ardra (Rahu): storm, insight, turbulence. Punarpusya (Jupiter): renewal, hope, repetition. Pushya (Saturn): nurture, duty, conservatism. Ashlesha (Mercury): strategy, grip, secrecy. Magha (Ketu): ancestry, authority, pride.",
        "आर्द्रा (राहु): तूफान, अंतर्दृष्टि, उथल-पुथल। पुनर्वसु (गुरु): नवीनीकरण, आशा, पुनरावृत्ति। पुष्य (शनि): पालन, कर्तव्य, रूढ़िवाद। आश्लेषा (बुध): रणनीति, पकड़, गोपनीयता। मघा (केतु): पूर्वज, अधिकार, गर्व।",
      ),
      ),
      s(
        "Purva Phalguni to Jyeshtha",
        "पूर्वा फाल्गुनी से ज्येष्ठा",
      p(
        "Purva Phalguni (Venus): pleasure, creativity, laziness. Uttara Phalguni (Sun): partnership, generosity, duty. Hasta (Moon): skill, humour, cleverness. Chitra (Mars): design, brilliance, perfectionism. Swati (Rahu): independence, trade, adaptability.",
        "पूर्वा फाल्गुनी (शुक्र): आनंद, रचनात्मकता, आलस। उत्तरा फाल्गुनी (सूर्य): साझेदारी, उदारता, कर्तव्य। हस्त (चंद्र): कौशल, हास्य, चतुराई। चित्रा (मंगल): डिजाइन, प्रतिभा, पूर्णतावाद। स्वाति (राहु): स्वतंत्रता, व्यापार, अनुकूलन।",
      ),
      p(
        "Vishakha (Jupiter): ambition, focus, jealousy. Anuradha (Saturn): friendship, devotion, resilience. Jyeshtha (Mercury): seniority, protection, arrogance. Moola (Ketu): roots, research, destruction of illusion. Purva Ashadha (Venus): invincibility, persuasion, pride.",
        "विशाखा (गुरु): महत्वाकांक्षा, फोकस, ईर्ष्या। अनुराधा (शनि): मित्रता, भक्ति, लचीलापन। ज्येष्ठा (बुध): वरिष्ठता, रक्षा, अहंकार। मूल (केतु): जड़ें, शोध, भ्रम का विनाश। पूर्वाषाढ़ा (शुक्र): अजेयता, प्रभाव, गर्व।",
      ),
      ),
      s(
        "Uttara Ashadha to Revati",
        "उत्तराषाढ़ा से रेवती",
      p(
        "Uttara Ashadha (Sun): endurance, victory, responsibility. Shravana (Moon): listening, learning, gossip. Dhanishta (Mars): rhythm, wealth, music. Shatabhisha (Rahu): healing, secrecy, loneliness. Purva Bhadrapada (Jupiter): intensity, idealism, anxiety.",
        "उत्तराषाढ़ा (सूर्य): सहनशीलता, विजय, जिम्मेदारी। श्रवण (चंद्र): सुनना, सीखना, गपशप। धनिष्ठा (मंगल): लय, धन, संगीत। शतभिषा (राहु): उपचार, गोपनीयता, अकेलापन। पूर्वा भाद्रपद (गुरु): तीव्रता, आदर्शवाद, चिंता।",
      ),
      p(
        "Uttara Bhadrapada (Saturn): depth, patience, withdrawal. Revati (Mercury): compassion, travel, boundary issues. Each nakshatra also has four padas, so the same star can express differently depending on the degree.",
        "उत्तरा भाद्रपद (शनि): गहराई, धैर्य, वैराग्य। रेवती (बुध): करुणा, यात्रा, सीमा की समस्या। हर नक्षत्र के चार पाद होते हैं, इसलिए एक ही नक्षत्र डिग्री के अनुसार अलग व्यवहार दे सकता है।",
      ),
      ),
      s(
        "How to Find Your Nakshatra",
        "अपना नक्षत्र कैसे खोजें",
      p(
        "Your nakshatra is based on the Moon's sidereal position at birth, so you need the birth date, exact time and place. A free kundli computes it in seconds. Do not use the date-only sun-sign calculators for this — they cannot place the Moon accurately.",
        "आपका नक्षत्र जन्म के समय चंद्र की निरयण स्थिति पर आधारित है, इसलिए जन्म तिथि, सटीक समय और स्थान चाहिए। मुफ्त कुंडली इसे सेकंडों में निकाल देती है। इसके लिए सिर्फ तारीख वाले सूर्य-राशि कैलकुलेटर न इस्तेमाल करें — वे चंद्र की सही स्थिति नहीं बता सकते।",
      ),
      p(
        "Once you know the nakshatra, read the ruling planet, the deity and the symbol together. The deity shows the emotional need, the planet shows the method, and the symbol shows the image. That three-layer reading is far more useful than a one-word description.",
        "नक्षत्र पता चलने पर स्वामी ग्रह, देवता और प्रतीक को साथ पढ़ें। देवता भावनात्मक जरूरत बताता है, ग्रह तरीका, और प्रतीक तस्वीर। यह तीन-परत पाठ एक शब्द के विवरण से कहीं ज्यादा काम का है।",
      ),
      ),
      s(
        "Using Nakshatra Knowledge Well",
        "नक्षत्र ज्ञान का सही उपयोग",
      p(
        "Nakshatra is best used for compatibility, naming, and understanding your own reactions under stress. It is not a caste system of personalities. Every nakshatra has produced saints, criminals, artists and bureaucrats.",
        "नक्षत्र का सबसे अच्छा उपयोग अनुकूलता, नामकरण और तनाव में अपनी प्रतिक्रिया समझने के लिए है। यह व्यक्तित्व की जाति-प्रथा नहीं। हर नक्षत्र ने संत, अपराधी, कलाकार और अफसर दिए हैं।",
      ),
      p(
        "If a reading tells you your nakshatra is 'ashubh' and you must pay for a shanti, ask which planet is afflicted, how strongly, and in which dasha. A nakshatra by itself is never a punishment. It is a flavour of consciousness.",
        "अगर पाठ कहे कि आपका नक्षत्र 'अशुभ' है और शांति के पैसे देने हों, तो पूछें कि कौन सा ग्रह पीड़ित है, कितना, और किस दशा में। अकेला नक्षत्र कभी दंड नहीं होता। वह चेतना का एक स्वाद है।",
      ),
      ),
      s(
        "How the Ruling Planets Shape the 27",
        "स्वामी ग्रह 27 नक्षत्रों को कैसे ढालते हैं",
      p(
        "The nine planetary rulers repeat across the 27 stars, and that repetition is useful. Ketu-ruled stars (Ashwini, Magha, Moola) begin something and then loosen their grip. Venus-ruled stars (Bharani, Purva Phalguni, Purva Ashadha) seek beauty, relationship and enjoyment. Mars-ruled stars (Mrigashira, Chitra, Dhanishta) act fast and build with energy.",
        "नौ ग्रह स्वामी 27 नक्षत्रों में बार-बार आते हैं, और यह दोहराव काम का है। केतु के नक्षत्र (अश्विनी, मघा, मूल) कुछ शुरू करते हैं और फिर अपनी पकड़ ढीली देते। शुक्र के नक्षत्र (भरणी, पूर्वा फाल्गुनी, पूर्वाषाढ़ा) सौंदर्य, रिश्ते और आनंद खोजते हैं। मंगल के नक्षत्र (मृगशिरा, चित्रा, धनिष्ठा) जल्दी काम करते और ऊर्जा से बनाते हैं।",
      ),
      p(
        "Mercury rules the thinking stars, Jupiter the teaching stars, Saturn the patient stars, the Sun the visible leadership stars, and Rahu the restless, boundary-breaking stars. When you know your nakshatra's ruler, you also know which planet's dasha will feel most like 'your' period — a practical clue for timing decisions.",
        "बुध सोचने वाले, गुरु सिखाने वाले, शनि धैर्य वाले, सूर्य दिखने वाले नेतृत्व वाले, और राहु बेचैन, सीमाएँ तोड़ने वाले नक्षत्रों का स्वामी है। जब आप अपने नक्षत्र के स्वामी को जानते हैं, तो यह भी पता चलता है कि किस ग्रह की दशा सबसे ज्यादा 'आपकी' लगेगी — फैसलों के समय का व्यावहारिक संकेत।",
      ),
      ),
      s(
        "Nakshatra in Daily Practice",
        "रोज के जीवन में नक्षत्र",
      p(
        "Use your nakshatra as a mirror for habits. If yours is a Ketu-ruled star, practise finishing what you start. If it is a Rahu-ruled star, practise slowing down before a big decision. If it is a Saturn-ruled star, protect your sleep and do not confuse patience with postponement.",
        "अपने नक्षत्र को आदतों के दर्पण की तरह इस्तेमाल करें। अगर आपका नक्षत्र केतु का है, तो जो शुरू करें उसे पूरा करने का अभ्यास करें। राहु का है तो बड़े फैसले से पहले रुकने का। शनि का है तो नींद बचाएँ और धैर्य को टालमटोल से न भ्रमित करें।",
      ),
      p(
        "For parents, the nakshatra can guide naming and the style of support a child needs. For professionals, it can explain why a certain dasha felt easier. For everyone, it is a reminder that the Moon's position adds texture to the rashi — and that texture is yours to refine.",
        "माता-पिता के लिए नक्षत्र नामकरण और बच्चे को चाहिए सहयोग के ढंग में मदद कर सकता है। पेशेवरों के लिए बता सकता है कि कौन सी दशा आसान क्यों लगी। सबके लिए यह याद दिलाता है कि चंद्र की स्थिति राशि में बनावट जोड़ती है — और उस बनावट को निखारना आपके हाथ में है।",
      ),
      ),
    ],
    tip: p(
      "Find your nakshatra from your exact birth time, then read its planet, deity and symbol together. Use it to understand temperament — never to rank people.",
      "सटीक जन्म समय से अपना नक्षत्र निकालें, फिर उसका ग्रह, देवता और प्रतीक साथ पढ़ें। इसका इस्तेमाल स्वभाव समझने के लिए करें — लोगों को श्रेणी में बाँटने के लिए कभी नहीं।",
    ),
  },
  {
    slug: "broken-lines-palm-meaning",
    cat: "palm",
    title: p(
      "Broken Lines in Palm: What Breaks, Islands and Forks Really Mean",
      "हथेली की टूटी रेखाएँ: टूटन, द्वीप और काँटे का असली मतलब",
    ),
    excerpt: p(
      "A broken line is not a broken life. Learn how palmists read breaks, overlaps, islands and forks on the major lines — and when a break is actually a good sign.",
      "टूटी रेखा टूटा जीवन नहीं है। जानें कि बड़ी रेखाओं की टूटन, ओवरलैप, द्वीप और काँटे को हस्तरेखाविद् कैसे पढ़ते हैं — और कब टूटन अच्छा संकेत होती है।",
    ),
    tags: {
      en: ["broken lines palm", "islands palmistry", "forked lines", "palm reading"],
      hi: ["टूटी रेखा हथेली", "द्वीप हस्तरेखा", "काँटा रेखा", "हस्तरेखा पाठ"],
    },
    date: "2026-11-10",
    mins: 7,
    intro: [
      p(
        "Few things frighten readers more than a broken line. The internet says a broken life line means illness, a broken heart line means heartbreak, and a broken fate line means career failure. Classical palmistry is far less dramatic.",
        "टूटी रेखा से बढ़कर डराने वाली चीज पाठकों के लिए कम है। इंटरनेट कहता है टूटी जीवन रेखा बीमारी, टूटी हृदय रेखा दिल टूटना, और टूटी भाग्य रेखा करियर की असफलता है। शास्त्रीय हस्तरेखा इससे कहीं कम नाटकीय है।",
      ),
      p(
        "This guide explains the four kinds of interruption — break, overlap, island and fork — and how to read each on the life, head, heart, fate and marriage lines. You will also learn the one rule that prevents most fear.",
        "यह गाइड चार तरह की रुकावट बताएगी — टूटन, ओवरलैप, द्वीप और काँटा — और जीवन, मस्तिष्क, हृदय, भाग्य व विवाह रेखा पर हर एक को कैसे पढ़ें। साथ ही वह एक नियम भी, जो ज्यादातर डर रोकता है।",
      ),
    ],
    sections: [
      s(
        "Break vs Overlap",
        "टूटन और ओवरलैप",
      p(
        "A true break is a gap with no line continuing. An overlap is a break where the new segment starts slightly before or after the old one, creating a parallel step. Classical texts treat an overlap as continuity with change — a shift in direction, not a stop.",
        "सच्ची टूटन वह अंतराल है जहाँ आगे कोई रेखा नहीं चलती। ओवरलैप में नया हिस्सा पुराने से थोड़ा पहले या बाद शुरू होकर समानांतर सीढ़ी बनाता है। शास्त्रीय ग्रंथ ओवरलैप को बदलाव के साथ निरंतरता मानते हैं — दिशा का मोड़, रुकावट नहीं।",
      ),
      p(
        "Most 'broken' lines people panic about are actually overlaps. Look closely in good light: if the two ends cross or run side by side for a few millimetres, it is a change of phase. A true gap is rarer and still describes a pause, not a permanent condition.",
        "जिन 'टूटी' रेखाओं से लोग डरते हैं, वे ज्यादातर ओवरलैप होती हैं। अच्छी रोशनी में ध्यान से देखें: अगर दोनों सिरे क्रॉस करें या कुछ मिलीमीटर साथ चलें, तो यह दौर का बदलाव है। सच्चा अंतराल दुर्लभ है और फिर भी विराम बताता है, स्थायी स्थिति नहीं।",
      ),
      ),
      s(
        "Islands and What They Mark",
        "द्वीप और उनका संकेत",
      p(
        "An island is a small oval formed when a line splits and rejoins. It marks a contained period of strain, confusion or reduced energy — a chapter with a beginning and an end. On the life line it often matches a phase of illness or burnout; on the head line, a period of mental fog.",
        "द्वीप वह छोटा अंडाकार है जो रेखा के बँटकर फिर मिलने से बनता है। यह तनाव, उलझन या कम ऊर्जा का सीमित दौर बताता है — ऐसा अध्याय जिसका आरंभ और अंत है। जीवन रेखा पर यह अक्सर बीमारी या थकान के दौर से मिलता है; मस्तिष्क रेखा पर मानसिक धुंध के दौर से।",
      ),
      p(
        "The useful question is not 'what disease?' but 'when was this, and what changed?' Islands are historical markers more than predictions. A long island suggests a long phase; a small one suggests a short one. Their position on the line gives a rough age band.",
        "काम का सवाल 'कौन सी बीमारी?' नहीं, बल्कि 'यह कब था, और क्या बदला?' है। द्वीप भविष्यवाणी से ज्यादा इतिहास के निशान हैं। लंबा द्वीप लंबा दौर, छोटा द्वीप छोटा दौर बताता है। रेखा पर उनकी जगह मोटे तौर पर उम्र का दायरा देती है।",
      ),
      ),
      s(
        "Forks and Branches",
        "काँटे और शाखाएँ",
      p(
        "A fork at the end of a line is usually positive: it shows expansion. A forked fate line can mean two careers or a business plus a job; a forked heart line can mean a love life with two clear phases; a forked life line can mean a move or a second wind.",
        "रेखा के अंत में काँटा आमतौर पर सकारात्मक है: यह विस्तार बताता है। काँटे वाली भाग्य रेखा दो करियर या व्यापार के साथ नौकरी बता सकती है; काँटे वाली हृदय रेखा दो साफ दौर वाला प्रेम जीवन; काँटे वाली जीवन रेखा स्थानांतरण या दूसरी हवा।",
      ),
      p(
        "Branches that rise upward are read as growth and effort paying off. Branches that fall downward are read as energy drains, worry or responsibility. The direction matters more than the number. Ten upward branches are not ten achievements; they are a tendency to keep growing.",
        "ऊपर उठती शाखाएँ वृद्धि और मेहनत का फल बताती हैं। नीचे गिरती शाखाएँ ऊर्जा का रिसाव, चिंता या जिम्मेदारी बताती हैं। गिनती से ज्यादा दिशा मायने रखती है। दस ऊपर की शाखाएँ दस उपलब्धियाँ नहीं; वे लगातार बढ़ने की प्रवृत्ति हैं।",
      ),
      ),
      s(
        "Line by Line",
        "रेखा-दर-रेखा",
      p(
        "Life line break: a change in health routine, city or energy, not lifespan. Head line break: a shift in thinking, education or belief. Heart line break: a relationship chapter closing and another opening. Fate line break: a career change or a period of searching.",
        "जीवन रेखा की टूटन: सेहत की दिनचर्या, शहर या ऊर्जा में बदलाव, उम्र नहीं। मस्तिष्क रेखा की टूटन: सोच, शिक्षा या विश्वास का बदलाव। हृदय रेखा की टूटन: एक रिश्ते का अध्याय बंद और दूसरे की शुरुआत। भाग्य रेखा की टूटन: करियर परिवर्तन या खोज का दौर।",
      ),
      p(
        "Marriage line breaks are the most over-read. A small break often means a long engagement, a relocation or a rough patch — not divorce. Read the line's depth and the heart line together before making any serious claim about a marriage.",
        "विवाह रेखा की टूटन सबसे ज्यादा गलत पढ़ी जाती है। छोटी टूटन अक्सर लंबी सगाई, स्थानांतरण या कठिन दौर बताती है — तलाक नहीं। शादी के बारे में कोई गंभीर दावा करने से पहले रेखा की गहराई और हृदय रेखा साथ पढ़ें।",
      ),
      ),
      s(
        "The One Rule That Prevents Fear",
        "डर रोकने वाला एक नियम",
      p(
        "Never read a break alone. A break is meaningful only in relation to the line's depth, the supporting lines around it, and the dasha timing. A shallow break on a deep line is minor; a deep break on a faint line is also minor. Context decides.",
        "टूटन को कभी अकेले न पढ़ें। टूटन तभी मायने रखती है जब रेखा की गहराई, आसपास की सहायक रेखाएँ और दशा का समय साथ देखें। गहरी रेखा पर हल्की टूटन मामूली है; हल्की रेखा पर गहरी टूटन भी मामूली। संदर्भ तय करता है।",
      ),
      p(
        "A palm changes over time, and so do its breaks. The line you fear today may soften in a year. Use the reading to ask better questions about the phase you are in — and remember that a break in a line is often just the place where the story turned.",
        "हथेली समय के साथ बदलती है, और उसकी टूटन भी। आज जिस रेखा से डर लग रहा है, वह साल भर में हल्की हो सकती है। पाठ का इस्तेमाल उस दौर के बारे में बेहतर सवाल पूछने के लिए करें — और याद रखें, रेखा की टूटन अक्सर वही जगह होती है जहाँ कहानी मुड़ी थी।",
      ),
      ),
    ],
    tip: p(
      "First decide whether it is a break, an overlap, an island or a fork. Then read it with depth, neighbours and dasha. Context turns fear into information.",
      "पहले तय करें कि यह टूटन, ओवरलैप, द्वीप या काँटा है। फिर गहराई, आसपास की रेखाओं और दशा के साथ पढ़ें। संदर्भ डर को जानकारी में बदल देता है।",
    ),
  },
];
