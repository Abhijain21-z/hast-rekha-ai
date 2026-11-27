// Batch 4 of 22 SEO blogs. Merged into src/content/blogs.json by
// scripts/add-22-blogs.cjs.
const p = (en, hi) => ({ en, hi });
const s = (hEn, hHi, ...paras) => ({ h: p(hEn, hHi), p: paras });

module.exports = [
  {
    slug: "lagna-kundli-guide",
    cat: "rashi",
    title: p(
      "Lagna in Kundli: Why Your Ascendant Changes Everything",
      "कुंडली में लग्न: आपका आरोहण सब कुछ क्यों बदल देता है",
    ),
    excerpt: p(
      "Your moon sign tells how you feel; your lagna tells how you meet the world. Learn how to find the ascendant, read the lagna lord and use it in daily decisions.",
      "चंद्र राशि बताती है आप कैसा महसूस करते हैं; लग्न बताता है आप दुनिया से कैसे मिलते हैं। लग्न कैसे निकालें, लग्नेश कैसे पढ़ें और रोज के फैसलों में कैसे इस्तेमाल करें।",
    ),
    tags: {
      en: ["lagna", "ascendant", "kundli basics", "rising sign"],
      hi: ["लग्न", "आरोहण राशि", "कुंडली", "लग्नेश"],
    },
    date: "2026-11-09",
    mins: 8,
    intro: [
      p(
        "Most people know their rashi but not their lagna. That is like knowing the weather but not the house you live in. The lagna — the ascendant — is the exact degree rising on the eastern horizon at birth, and it sets the entire framework of the kundli.",
        "ज्यादातर लोग अपनी राशि जानते हैं, लग्न नहीं। यह मौसम जानकर घर न जानने जैसा है। लग्न — आरोहण — जन्म के समय पूर्वी क्षितिज पर उठती सटीक डिग्री है, और यह पूरी कुंडली का ढाँचा तय करता है।",
      ),
      p(
        "This guide explains how the lagna is calculated, why a two-minute birth-time error can change it, how to read the lagna lord, and the practical difference between lagna, moon sign and sun sign.",
        "यह गाइड बताएगी कि लग्न कैसे निकलता है, दो मिनट की जन्म-समय गलती उसे क्यों बदल सकती है, लग्नेश को कैसे पढ़ें, और लग्न, चंद्र राशि व सूर्य राशि में व्यावहारिक अंतर क्या है।",
      ),
    ],
    sections: [
      s(
        "What the Lagna Actually Is",
        "लग्न असल में क्या है",
      p(
        "The zodiac rises in the east like a wheel. At the moment of birth, one sign and one exact degree is crossing the eastern horizon. That point becomes the first house of the kundli. Everything else — planets, houses, dashas — is arranged around it.",
        "राशिचक्र पूर्व में पहिये की तरह उठता है। जन्म के क्षण पूर्वी क्षितिज को एक राशि और एक सटीक डिग्री पार कर रही होती है। वही बिंदु कुंडली का पहला भाव बनता है। बाकी सब — ग्रह, भाव, दशाएँ — उसी के आसपास बनते हैं।",
      ),
      p(
        "Because the horizon moves roughly one degree every four minutes, a small birth-time error can shift the lagna. If your lagna is at 2° Leo and your recorded time is fifteen minutes late, the ascendant may already be in Virgo. This is why exact time and place matter.",
        "क्षितिज लगभग हर चार मिनट में एक डिग्री आगे बढ़ता है, इसलिए जन्म-समय की छोटी गलती लग्न बदल सकती है। अगर लग्न 2° सिंह पर है और दर्ज समय पंद्रह मिनट देर का है, तो आरोहण कन्या में पहुँच सकता है। इसीलिए सटीक समय और स्थान जरूरी है।",
      ),
      ),
      s(
        "Lagna vs Moon Sign vs Sun Sign",
        "लग्न, चंद्र राशि और सूर्य राशि",
      p(
        "The sun sign is the zodiac position of the Sun — your core identity and will. The moon sign is the Moon's position — your emotional body and instinctive reactions. The lagna is the rising sign — your body, temperament and the way you approach new situations.",
        "सूर्य राशि सूर्य की स्थिति है — मूल पहचान और संकल्प। चंद्र राशि चंद्र की स्थिति है — भावनात्मक शरीर और सहज प्रतिक्रिया। लग्न आरोहण राशि है — शरीर, स्वभाव और नई परिस्थितियों से मिलने का तरीका।",
      ),
      p(
        "A Leo sun with a Cancer lagna and a Scorpio moon will behave very differently from a Leo sun with an Aries lagna. That is why newspaper rashifal based only on the moon sign feels half-true. For personality, read lagna first; for emotions, read the moon; for purpose, read the sun.",
        "सिंह सूर्य, कर्क लग्न और वृश्चिक चंद्र वाला व्यक्ति सिंह सूर्य, मेष लग्न वाले से बहुत अलग व्यवहार करेगा। इसीलिए सिर्फ चंद्र राशि पर आधारित अखबारी राशिफल आधा सच लगता है। व्यक्तित्व के लिए लग्न, भावनाओं के लिए चंद्र, उद्देश्य के लिए सूर्य पढ़ें।",
      ),
      ),
      s(
        "The Lagna Lord",
        "लग्नेश",
      p(
        "The planet that rules your rising sign is the lagna lord — the CEO of the chart. Its house, dignity and aspects show where your life energy goes and what protects you. A strong lagna lord gives resilience; a weak one asks for support and routine.",
        "जो ग्रह आपकी आरोहण राशि का स्वामी है, वह लग्नेश है — कुंडली का CEO। उसका भाव, गरिमा और दृष्टि बताती है कि जीवन की ऊर्जा कहाँ जाती है और क्या आपकी रक्षा करता है। मजबूत लग्नेश लचीलापन देता है; कमजोर सहयोग और दिनचर्या माँगता है।",
      ),
      p(
        "For example, a Taurus lagna has Venus as lagna lord. If Venus sits in the 10th house, career and public reputation become the main stage of life. If Venus sits in the 6th, service, health and daily discipline become central. Same lagna, very different life.",
        "उदाहरण: वृषभ लग्न का लग्नेश शुक्र है। अगर शुक्र 10वें भाव में हो, तो करियर और सार्वजनिक साख जीवन का मुख्य मंच बनती है। अगर शुक्र 6ठे भाव में हो, तो सेवा, सेहत और रोज का अनुशासन केंद्र में आता है। एक ही लग्न, बहुत अलग जीवन।",
      ),
      ),
      s(
        "Reading the First House",
        "पहला भाव पढ़ना",
      p(
        "The first house describes the body, face, vitality and first impression. Planets sitting there colour the entire personality: Jupiter adds warmth and optimism, Saturn adds seriousness and delay, Mars adds force and urgency, Rahu adds ambition and restlessness.",
        "पहला भाव शरीर, चेहरा, जीवनशक्ति और पहली छाप बताता है। वहाँ बैठे ग्रह पूरे व्यक्तित्व को रंगते हैं: गुरु गर्मजोशी और आशावाद जोड़ता है, शनि गंभीरता और विलंब, मंगल बल और तत्कालता, राहु महत्वाकांक्षा और बेचैनी।",
      ),
      p(
        "The first house also shows how you start things. A cardinal lagna (Aries, Cancer, Libra, Capricorn) starts fast; a fixed lagna (Taurus, Leo, Scorpio, Aquarius) sustains; a mutable lagna (Gemini, Virgo, Sagittarius, Pisces) adapts. None is better — each is a different strategy.",
        "पहला भाव यह भी बताता है कि आप चीजें कैसे शुरू करते हैं। चर लग्न (मेष, कर्क, तुला, मकर) जल्दी शुरू करता है; स्थिर लग्न (वृषभ, सिंह, वृश्चिक, कुंभ) टिकाऊ होता है; द्विस्वभाव लग्न (मिथुन, कन्या, धनु, मीन) ढल जाता है। कोई बेहतर नहीं — हर एक अलग रणनीति है।",
      ),
      ),
      s(
        "Practical Uses of the Lagna",
        "लग्न के व्यावहारिक उपयोग",
      p(
        "Use the lagna for timing daily activities. A lagna lord dasha is often a period of identity change — new city, new role, new name. Transits over the first house can feel like a spotlight; transits over the 12th can feel like withdrawal.",
        "रोज की गतिविधियों के समय के लिए लग्न का उपयोग करें। लग्नेश की दशा अक्सर पहचान बदलने का दौर होती है — नया शहर, नई भूमिका, नया नाम। पहले भाव पर गोचर स्पॉटलाइट जैसा लगता है; 12वें पर गोचर वापसी जैसा।",
      ),
      p(
        "For compatibility, compare both lagnas and both moons. For career, read the 10th house from the lagna. For health, read the first house and the lagna lord's strength. The lagna is not one prediction — it is the coordinate system that makes every other prediction possible.",
        "अनुकूलता के लिए दोनों लग्न और दोनों चंद्र मिलाएँ। करियर के लिए लग्न से 10वाँ भाव पढ़ें। सेहत के लिए पहला भाव और लग्नेश की ताकत। लग्न एक भविष्यवाणी नहीं — वह निर्देशांक तंत्र है जिससे बाकी हर भविष्यवाणी संभव होती है।",
      ),
      ),
    ],
    tip: p(
      "Get your lagna from exact birth time, place and date — not from a date-only calculator. Then read the lagna lord's house before believing any general prediction.",
      "अपना लग्न सटीक जन्म समय, स्थान और तारीख से निकालें — सिर्फ तारीख वाले कैलकुलेटर से नहीं। फिर कोई सामान्य भविष्यवाणी मानने से पहले लग्नेश का भाव पढ़ें।",
    ),
  },
  {
    slug: "palm-mounts-guide",
    cat: "palm",
    title: p(
      "Palm Mounts: The 8 Zones That Shape Your Personality",
      "हथेली के पर्वत: व्यक्तित्व बनाने वाले 8 क्षेत्र",
    ),
    excerpt: p(
      "Jupiter, Saturn, Apollo, Mercury, Venus, Moon, Mars and Neptune — what each mount means, how to test it with a finger press, and what a flat or overdeveloped mount says.",
      "गुरु, शनि, सूर्य, बुध, शुक्र, चंद्र, मंगल और नेपच्यून — हर पर्वत का अर्थ, उँगली से दबाकर जाँच, और सपाट या ज्यादा उभरे पर्वत का संकेत।",
    ),
    tags: {
      en: ["palm mounts", "mount of venus", "jupiter mount", "palmistry basics"],
      hi: ["हथेली पर्वत", "शुक्र पर्वत", "गुरु पर्वत", "हस्तरेखा"],
    },
    date: "2026-11-08",
    mins: 8,
    intro: [
      p(
        "Lines get all the attention, but mounts decide the volume. A mount is the fleshy pad under each finger and along the edge of the palm. Its height, firmness and markings show how strongly that planet's qualities express in your life.",
        "रेखाएँ सारा ध्यान ले लेती हैं, पर आवाज पर्वत तय करते हैं। पर्वत हर उँगली के नीचे और हथेली के किनारे पर मांसल गद्दी होते हैं। उनकी ऊँचाई, कड़ापन और निशान बताते हैं कि उस ग्रह के गुण आपके जीवन में कितनी ताकत से प्रकट होते हैं।",
      ),
      p(
        "This guide covers all eight mounts, the finger-press test, what a flat mount means, and why an overdeveloped mount can be as challenging as a weak one.",
        "यह गाइड सभी आठ पर्वत, उँगली से दबाने की जाँच, सपाट पर्वत का अर्थ, और यह भी बताएगी कि ज्यादा उभरा पर्वत कमजोर पर्वत जितनी चुनौती क्यों हो सकता है।",
      ),
    ],
    sections: [
      s(
        "How to Assess a Mount",
        "पर्वत की जाँच कैसे करें",
      p(
        "Look at the palm from the side in good light. A normal mount rises gently and feels springy when pressed. A flat mount barely rises; an overdeveloped mount is hard and prominent. Also note colour: pink is healthy, pale suggests low energy, red suggests heat or irritation.",
        "अच्छी रोशनी में हथेली को किनारे से देखें। सामान्य पर्वत हल्का उठता है और दबाने पर लचीला लगता है। सपाट पर्वत मुश्किल से उठता है; ज्यादा उभरा पर्वत कड़ा और स्पष्ट होता है। रंग भी देखें: गुलाबी स्वस्थ, पीला कम ऊर्जा, लाल गर्मी या चिड़चिड़ापन बताता है।",
      ),
      p(
        "Compare both hands. The passive hand shows inherited tendency; the active hand shows what you have developed. A mount that grew firmer over the years is evidence of effort, not destiny.",
        "दोनों हाथ मिलाएँ। निष्क्रिय हाथ विरासत की प्रवृत्ति बताता है; सक्रिय हाथ विकसित स्थिति। जो पर्वत सालों में कड़ा हुआ है, वह मेहनत का सबूत है, किस्मत का नहीं।",
      ),
      ),
      s(
        "Jupiter, Saturn and Apollo",
        "गुरु, शनि और सूर्य",
      p(
        "Jupiter, under the index finger, rules confidence, ethics, teaching and leadership. A firm Jupiter mount shows self-belief and generosity; a flat one shows humility or self-doubt; an overdeveloped one can show arrogance and a need to be right.",
        "तर्जनी के नीचे गुरु पर्वत आत्मविश्वास, नैतिकता, शिक्षण और नेतृत्व का है। कड़ा गुरु पर्वत आत्म-भरोसा और उदारता बताता है; सपाट विनम्रता या संदेह; ज्यादा उभरा अहंकार और सही साबित होने की जरूरत।",
      ),
      p(
        "Saturn, under the middle finger, rules discipline, duty and patience. Apollo, under the ring finger, rules creativity, recognition and taste. A strong Apollo mount often belongs to artists and public figures; a flat one often belongs to people who prefer private, functional work.",
        "मध्यमा के नीचे शनि अनुशासन, कर्तव्य और धैर्य का है। अनामिका के नीचे सूर्य रचनात्मकता, पहचान और सौंदर्यबोध का। मजबूत सूर्य पर्वत अक्सर कलाकारों और सार्वजनिक लोगों का होता है; सपाट अक्सर उनका जो निजी, काम के अनुसार जीना पसंद करते हैं।",
      ),
      ),
      s(
        "Mercury and Venus",
        "बुध और शुक्र",
      p(
        "Mercury, under the little finger, rules communication, trade and quick thinking. A full Mercury mount is the negotiator's mark. Venus, at the base of the thumb, rules love, beauty, comfort and vitality. A full Venus mount shows warmth and appetite for life; a flat one shows restraint or low physical energy.",
        "कनिष्ठा के नीचे बुध संवाद, व्यापार और तेज सोच का है। भरा बुध पर्वत सौदेबाज का निशान है। अंगूठे की जड़ पर शुक्र प्रेम, सौंदर्य, सुख और जीवनशक्ति का। भरा शुक्र पर्वत गर्मजोशी और जीवन की भूख बताता है; सपाट संयम या कम शारीरिक ऊर्जा।",
      ),
      p(
        "A very full Venus mount with many lines can mean strong desires and emotional intensity. A hard, red Venus mount often signals impatience in love. The reading is about balance: warmth without dependence, pleasure without excess.",
        "बहुत भरा शुक्र पर्वत और कई रेखाएँ तीव्र इच्छाएँ और भावनात्मक गहराई बता सकते हैं। कड़ा, लाल शुक्र पर्वत प्रेम में अधीरता बताता है। पाठ संतुलन का है: निर्भरता के बिना गर्मजोशी, अति के बिना सुख।",
      ),
      ),
      s(
        "Moon, Mars and Neptune",
        "चंद्र, मंगल और नेपच्यून",
      p(
        "The Moon mount, on the lower outer edge, rules imagination, travel and the mother. Mars has two zones: upper Mars between the head and heart lines (courage, resistance) and lower Mars between the thumb and index (aggression, drive).",
        "चंद्र पर्वत निचले बाहरी किनारे पर कल्पना, यात्रा और माँ का है। मंगल के दो क्षेत्र हैं: मस्तिष्क और हृदय रेखा के बीच ऊपरी मंगल (साहस, प्रतिरोध) और अंगूठे व तर्जनी के बीच निचला मंगल (आक्रामकता, गति)।",
      ),
      p(
        "Neptune, also called the mount of Neptune or the outer Mars zone, sits below the Moon mount and rules intuition, dreams and the subconscious. A well-developed Neptune mount shows imagination and empathy; an overactive one can show escapism and confusion.",
        "नेपच्यून, जिसे नेपच्यून पर्वत या बाहरी मंगल क्षेत्र कहते हैं, चंद्र पर्वत के नीचे होता है और अंतर्ज्ञान, सपनों व अवचेतन का है। विकसित नेपच्यून पर्वत कल्पना और सहानुभूति बताता है; ज्यादा सक्रिय भागने की प्रवृत्ति और उलझन।",
      ),
      ),
      s(
        "Reading Mounts Together",
        "पर्वतों को साथ पढ़ना",
      p(
        "No mount works alone. A strong Jupiter with a weak Saturn can mean big plans and poor follow-through. A strong Mercury with a weak Venus can mean sharp speech and strained relationships. A strong Mars with a weak Moon can mean courage without emotional rest.",
        "कोई पर्वत अकेले काम नहीं करता। मजबूत गुरु और कमजोर शनि बड़ी योजनाएँ पर कमजोर पूर्ति बता सकते हैं। मजबूत बुध और कमजोर शुक्र तीखी वाणी पर तनावपूर्ण रिश्ते। मजबूत मंगल और कमजोर चंद्र भावनात्मक आराम के बिना साहस।",
      ),
      p(
        "The goal is not to flatten every mount. It is to know which quality is naturally loud and which needs conscious practice. That is a far more useful reading than 'your Venus is weak, wear this gemstone'.",
        "लक्ष्य हर पर्वत को सपाट करना नहीं। लक्ष्य यह जानना है कि कौन सा गुण स्वाभाविक रूप से ऊँचा है और किसे सचेत अभ्यास चाहिए। यह 'आपका शुक्र कमजोर है, यह रत्न पहनें' से कहीं ज्यादा काम का पाठ है।",
      ),
      ),
    ],
    tip: p(
      "Press each mount gently and compare both hands. A springy mount is healthy; a hard or flat one is information, not a verdict. Balance matters more than size.",
      "हर पर्वत को हल्के से दबाएँ और दोनों हाथ मिलाएँ। लचीला पर्वत स्वस्थ है; कड़ा या सपाट जानकारी है, फैसला नहीं। आकार से ज्यादा संतुलन मायने रखता है।",
    ),
  },
  {
    slug: "nakshatra-compatibility-marriage",
    cat: "rashi",
    title: p(
      "Nakshatra Compatibility for Marriage: Beyond Guna Milan",
      "विवाह के लिए नक्षत्र अनुकूलता: गुण मिलान से आगे",
    ),
    excerpt: p(
      "Guna Milan gives a score out of 36, but nakshatra compatibility goes deeper. Learn the Nadi, Bhakoot and Yoni checks — and when a low score is still workable.",
      "गुण मिलान 36 में अंक देता है, पर नक्षत्र अनुकूलता गहरी है। नाड़ी, भकूट और योनि की जाँच, और कब कम अंक के बाद भी रिश्ता चल सकता है।",
    ),
    tags: {
      en: ["nakshatra compatibility", "guna milan", "marriage matching", "nadi dosh"],
      hi: ["नक्षत्र अनुकूलता", "गुण मिलान", "विवाह मिलान", "नाड़ी दोष"],
    },
    date: "2026-11-07",
    mins: 8,
    intro: [
      p(
        "Guna Milan is the most familiar part of marriage matching: eight factors, 36 points, and a pass mark that families treat as a verdict. Nakshatra compatibility is the deeper layer that explains why some 18-point couples thrive and some 32-point couples struggle.",
        "गुण मिलान विवाह मिलान का सबसे जाना-पहचाना हिस्सा है: आठ कारक, 36 अंक, और ऐसा पास मार्क जिसे परिवार फैसला मान लेते हैं। नक्षत्र अनुकूलता वह गहरी परत है जो बताती है कि कुछ 18 अंक वाले जोड़े क्यों फलते-फूलते हैं और कुछ 32 अंक वाले क्यों संघर्ष करते हैं।",
      ),
      p(
        "This guide explains the eight gunas, the three checks that matter most — Nadi, Bhakoot and Yoni — and the honest truth: a score is a conversation starter, not a permission slip.",
        "यह गाइड आठ गुण, सबसे जरूरी तीन जाँच — नाड़ी, भकूट और योनि — और एक ईमानदार सच बताएगी: अंक बातचीत की शुरुआत है, शादी की अनुमति नहीं।",
      ),
    ],
    sections: [
      s(
        "The Eight Gunas",
        "आठ गुण",
      p(
        "Varna (1 point) checks ego and social temperament. Vashya (2) checks mutual influence. Tara (3) checks health and destiny. Yoni (4) checks physical and sexual compatibility. Graha Maitri (5) checks mental friendship. Gana (6) checks temperament type. Bhakoot (7) checks emotional and material direction. Nadi (8) checks genetic and energetic balance.",
        "वर्ण (1 अंक) अहंकार और सामाजिक स्वभाव देखता है। वश्य (2) आपसी प्रभाव। तारा (3) सेहत और भाग्य। योनि (4) शारीरिक और यौन अनुकूलता। ग्रह मैत्री (5) मानसिक मित्रता। गण (6) स्वभाव प्रकार। भकूट (7) भावनात्मक और भौतिक दिशा। नाड़ी (8) अनुवांशिक और ऊर्जा संतुलन।",
      ),
      p(
        "The total is 36. Tradition treats 18 as the minimum for a normal match and 24+ as strong. But the distribution matters more than the total: a couple can lose all 8 Nadi points and still score 20, which is a very different situation from losing 7 Bhakoot points.",
        "कुल 36 है। परंपरा 18 को सामान्य रिश्ते की न्यूनतम सीमा और 24+ को मजबूत मानती है। पर बँटवारा कुल से ज्यादा मायने रखता है: जोड़ा पूरे 8 नाड़ी अंक खोकर भी 20 पर पहुँच सकता है, जो 7 भकूट अंक खोने से बहुत अलग स्थिति है।",
      ),
      ),
      s(
        "Nadi: The 8-Point Check",
        "नाड़ी: 8 अंक की जाँच",
      p(
        "Nadi divides nakshatras into Adi (Vata), Madhya (Pitta) and Antya (Kapha). The classical rule says the same Nadi on both sides creates Nadi Dosh — an imbalance linked with health, progeny and long-term friction. It is the highest-weighted single factor.",
        "नाड़ी नक्षत्रों को आदि (वात), मध्य (पित्त) और अंत्य (कफ) में बाँटती है। शास्त्रीय नियम कहता है दोनों तरफ एक ही नाड़ी नाड़ी दोष बनाती है — सेहत, संतान और दीर्घकालिक टकराव से जुड़ा असंतुलन। यह सबसे ज्यादा भार वाला एकल कारक है।",
      ),
      p(
        "Nadi Dosh has classical cancellations: same rashi but different nakshatra, strong Graha Maitri, or a matching Bhakoot can reduce it. It is not an automatic rejection. A good astrologer explains the cancellation instead of simply saying 'nadi dosh hai, shaadi nahi ho sakti'.",
        "नाड़ी दोष के शास्त्रीय भंग हैं: एक ही राशि पर अलग नक्षत्र, मजबूत ग्रह मैत्री, या मिलता भकूट इसे कम कर सकते हैं। यह अपने आप अस्वीकृति नहीं। अच्छा ज्योतिषी भंग समझाता है, सिर्फ 'नाड़ी दोष है, शादी नहीं हो सकती' नहीं कहता।",
      ),
      ),
      s(
        "Bhakoot and Yoni",
        "भकूट और योनि",
      p(
        "Bhakoot (7 points) checks the moon signs' relationship. Certain 2-12, 5-9, 6-8 and 1-7 combinations create Bhakoot Dosh, traditionally linked with financial friction, family opposition or emotional distance. It is often cancelled when the moon signs are in a friendly relationship or the rashi lords are friends.",
        "भकूट (7 अंक) चंद्र राशियों का संबंध देखता है। कुछ 2-12, 5-9, 6-8 और 1-7 संयोग भकूट दोष बनाते हैं, जो पारंपरिक रूप से आर्थिक टकराव, परिवार का विरोध या भावनात्मक दूरी से जुड़ा है। जब चंद्र राशियाँ मित्र संबंध में हों या राशि स्वामी मित्र हों, तो यह अक्सर भंग हो जाता है।",
      ),
      p(
        "Yoni (4 points) compares animal symbols and is the most physical check — it describes instinctive and sexual compatibility. A low Yoni score does not doom a marriage, but it flags a need for honest conversation about intimacy, boundaries and love languages.",
        "योनि (4 अंक) पशु प्रतीकों की तुलना करती है और सबसे शारीरिक जाँच है — यह सहज और यौन अनुकूलता बताती है। कम योनि अंक शादी बर्बाद नहीं करता, पर अंतरंगता, सीमाओं और प्यार की भाषा पर ईमानदार बातचीत की जरूरत बताता है।",
      ),
      ),
      s(
        "When the Score Is Low",
        "जब अंक कम हों",
      p(
        "A low score is not a prohibition. First check the distribution: if the lost points are in Varna, Tara or Gana, the practical impact is usually temperament and family adjustment. If the lost points are Nadi plus Bhakoot plus Yoni, the couple needs a much more careful conversation.",
        "कम अंक मनाही नहीं। पहले बँटवारा देखें: अगर अंक वर्ण, तारा या गण में गए हैं, तो व्यावहारिक असर आमतौर पर स्वभाव और परिवार के सामंजस्य का होता है। अगर अंक नाड़ी, भकूट और योनि तीनों में गए हैं, तो जोड़े को ज्यादा सावधान बातचीत चाहिए।",
      ),
      p(
        "Also check the lagna, the 7th house, Venus and Jupiter in both charts. Two strong individual charts with a modest guna score often do better than a high score with weak 7th houses. Matching is a composite reading, not a single number.",
        "दोनों कुंडलियों में लग्न, 7वाँ भाव, शुक्र और गुरु भी देखें। मामूली गुण अंक वाली दो मजबूत व्यक्तिगत कुंडलियाँ अक्सर कमजोर 7वें भाव वाले ऊँचे अंक से बेहतर चलती हैं। मिलान समग्र पाठ है, एक संख्या नहीं।",
      ),
      ),
      s(
        "The Human Side of Matching",
        "मिलान का इंसानी पक्ष",
      p(
        "No guna score can measure respect, shared money habits, family boundaries or the willingness to apologise. Those four things decide more marriages than any 36-point total. Use the kundli to open those conversations, not to avoid them.",
        "कोई गुण अंक सम्मान, पैसे की आदतें, पारिवारिक सीमाएँ या माफी माँगने की तैयारी नहीं माप सकता। ये चार चीजें किसी 36 अंक के कुल से ज्यादा शादियाँ तय करती हैं। कुंडली का इस्तेमाल इन बातचीतों को खोलने के लिए करें, टालने के लिए नहीं।",
      ),
      p(
        "If a family rejects a good match only because the score is 17, ask which guna failed and whether a cancellation applies. If the answer is vague, the objection may be social, not astrological. A chart should clarify a decision, never replace it.",
        "अगर परिवार सिर्फ 17 अंक होने पर अच्छा रिश्ता ठुकरा दे, तो पूछें कौन सा गुण गिरा और कोई भंग लागू है या नहीं। जवाब अस्पष्ट हो तो आपत्ति ज्योतिषीय नहीं, सामाजिक हो सकती है। कुंडली फैसला साफ करे, उसकी जगह न ले।",
      ),
      ),
    ],
    tip: p(
      "Look at which gunas failed, not only the total. Nadi, Bhakoot and Yoni deserve the most attention — and the final decision still belongs to two adults, not a score.",
      "कुल अंक नहीं, कौन से गुण गिरे यह देखें। नाड़ी, भकूट और योनि पर सबसे ज्यादा ध्यान दें — और अंतिम फैसला दो वयस्कों का है, किसी अंक का नहीं।",
    ),
  },
  {
    slug: "finger-length-personality",
    cat: "palm",
    title: p(
      "Finger Length and Personality: What Your Hands Reveal",
      "उँगलियों की लंबाई और व्यक्तित्व: आपके हाथ क्या बताते हैं",
    ),
    excerpt: p(
      "Long fingers, short fingers, a long ring finger, a short little finger — learn the classical meanings and the modern research caveats before judging anyone.",
      "लंबी उँगलियाँ, छोटी उँगलियाँ, लंबी अनामिका, छोटी कनिष्ठा — पारंपरिक अर्थ और आधुनिक शोध की सीमाएँ जानें, किसी को आँकने से पहले।",
    ),
    tags: {
      en: ["finger length personality", "ring finger", "palmistry fingers", "hand reading"],
      hi: ["उँगली लंबाई", "अनामिका", "हस्तरेखा उँगलियाँ", "हाथ पढ़ना"],
    },
    date: "2026-11-06",
    mins: 7,
    intro: [
      p(
        "Finger length is the first thing people notice about a hand, and the first thing they misinterpret. Long fingers do not mean a long life, and a short little finger does not mean bad luck. Classical palmistry reads proportion, shape and relative length together.",
        "उँगलियों की लंबाई हाथ में सबसे पहले दिखती है, और सबसे पहले गलत समझी जाती है। लंबी उँगलियाँ लंबी उम्र नहीं, और छोटी कनिष्ठा बुरी किस्मत नहीं। शास्त्रीय हस्तरेखा अनुपात, आकार और सापेक्ष लंबाई साथ पढ़ती है।",
      ),
      p(
        "This guide covers the four finger types, the index-to-ring ratio, the little finger's link with communication, and the thumb's role as the anchor of willpower.",
        "यह गाइड चार उँगली प्रकार, तर्जनी-अनामिका अनुपात, कनिष्ठा का संवाद से संबंध, और अंगूठे की इच्छाशक्ति के आधार के रूप में भूमिका बताएगी।",
      ),
    ],
    sections: [
      s(
        "Long vs Short Fingers",
        "लंबी और छोटी उँगलियाँ",
      p(
        "Long fingers relative to the palm are read as detail-oriented, analytical and sensitive. Short fingers are read as practical, decisive and big-picture. Neither is better: long fingers notice the flaw in a plan; short fingers ship the plan before the flaw matters.",
        "हथेली के अनुपात में लंबी उँगलियाँ विस्तार-केंद्रित, विश्लेषणात्मक और संवेदनशील मानी जाती हैं। छोटी उँगलियाँ व्यावहारिक, निर्णायक और बड़ी तस्वीर वाली। कोई बेहतर नहीं: लंबी उँगलियाँ योजना की कमी देख लेती हैं; छोटी उँगलियाँ कमी मायने रखने से पहले योजना पूरी कर देती हैं।",
      ),
      p(
        "The palm-to-finger ratio matters more than absolute length. A broad palm with short fingers is an earth hand — doer, builder, operator. A narrow palm with long fingers is a water or air hand — thinker, designer, communicator.",
        "पूर्ण लंबाई से ज्यादा हथेली-उँगली अनुपात मायने रखता है। छोटी उँगलियों वाली चौड़ी हथेली पृथ्वी हाथ है — करने वाला, बनाने वाला, चलाने वाला। लंबी उँगलियों वाली पतली हथेली जल या वायु हाथ है — सोचने वाला, डिजाइनर, संवादक।",
      ),
      ),
      s(
        "Index and Ring Finger Ratio",
        "तर्जनी और अनामिका अनुपात",
      p(
        "A ring finger longer than the index finger is traditionally linked with risk-taking, competition and charisma. An index finger longer than the ring finger is linked with leadership, caution and the need for control. Equal length suggests balance.",
        "अनामिका के तर्जनी से लंबा होना पारंपरिक रूप से जोखिम लेने, प्रतिस्पर्धा और करिश्मे से जुड़ा है। तर्जनी का अनामिका से लंबा होना नेतृत्व, सावधानी और नियंत्रण की जरूरत से। बराबर लंबाई संतुलन बताती है।",
      ),
      p(
        "Modern research has studied the 2D:4D ratio as a marker of prenatal testosterone exposure, but the effect sizes are small and the findings are often overstated online. Use the ratio as a personality hint, never as a prediction of ability or character.",
        "आधुनिक शोध ने 2D:4D अनुपात को जन्म-पूर्व टेस्टोस्टेरोन के संकेत के रूप में पढ़ा है, पर प्रभाव छोटे हैं और नतीजे ऑनलाइन अक्सर बढ़ा-चढ़ाकर बताए जाते हैं। अनुपात को व्यक्तित्व का संकेत मानें, क्षमता या चरित्र की भविष्यवाणी कभी नहीं।",
      ),
      ),
      s(
        "The Little Finger",
        "कनिष्ठा उँगली",
      p(
        "The little finger rules communication, negotiation, intimacy and business sense. If it reaches the top joint of the ring finger, communication is usually strong. A short little finger is read as difficulty expressing feelings or asking for what you want.",
        "कनिष्ठा संवाद, बातचीत, अंतरंगता और व्यापारिक समझ की है। अगर यह अनामिका के ऊपरी जोड़ तक पहुँचे, तो संवाद आमतौर पर मजबूत होता है। छोटी कनिष्ठा भावनाएँ जताने या अपनी बात माँगने में कठिनाई बताती है।",
      ),
      p(
        "A little finger that curves inward is often read as guardedness in communication; one that stands apart suggests independence. These are tendencies, and they change with confidence and practice — a quiet person can become a strong negotiator.",
        "अंदर की ओर मुड़ी कनिष्ठा अक्सर संवाद में सतर्कता बताती है; अलग खड़ी कनिष्ठा स्वतंत्रता। ये प्रवृत्तियाँ हैं, और आत्मविश्वास व अभ्यास से बदलती हैं — शांत इंसान मजबूत सौदेबाज बन सकता है।",
      ),
      ),
      s(
        "The Thumb",
        "अंगूठा",
      p(
        "The thumb is the only finger with two phalanges, and classical palmistry treats it as the seat of willpower and logic. A strong, straight thumb with a firm tip shows determination; a flexible thumb shows adaptability; a short thumb shows instinct over analysis.",
        "अंगूठा एकमात्र उँगली है जिसमें दो पर्व होते हैं, और शास्त्रीय हस्तरेखा इसे इच्छाशक्ति और तर्क का स्थान मानती है। मजबूत, सीधा और कड़े सिरे वाला अंगूठा दृढ़ संकल्प बताता है; लचीला अंगूठा अनुकूलन; छोटा अंगूठा विश्लेषण से ज्यादा सहज ज्ञान।",
      ),
      p(
        "A thumb that bends backward easily is read as generosity and flexibility, but also as difficulty holding boundaries. A rigid thumb is read as principle, but also as stubbornness. The useful question is where you need more flexibility and where you need more firmness.",
        "आसानी से पीछे मुड़ने वाला अंगूठा उदारता और लचीलापन बताता है, पर सीमाएँ थामने में कठिनाई भी। कड़ा अंगूठा सिद्धांत बताता है, पर जिद भी। काम का सवाल यह है कि कहाँ ज्यादा लचीलापन चाहिए और कहाँ ज्यादा दृढ़ता।",
      ),
      ),
      s(
        "Reading Fingers Without Judgement",
        "बिना आँके उँगलियाँ पढ़ना",
      p(
        "Finger reading is most useful for self-understanding, not for screening partners or employees. A short little finger does not make someone a bad communicator; it makes them someone who may need to practise saying the difficult sentence.",
        "उँगली पाठ खुद को समझने के लिए सबसे उपयोगी है, साथी या कर्मचारी छाँटने के लिए नहीं। छोटी कनिष्ठा किसी को खराब संवादक नहीं बनाती; वह ऐसा इंसान बनाती है जिसे मुश्किल बात कहने का अभ्यास चाहिए।",
      ),
      p(
        "Hands also change with age, work and health. A musician's fingers thicken, a labourer's palm broadens, a desk worker's hand softens. Read the hand as a living record, not a fixed certificate.",
        "हाथ उम्र, काम और सेहत के साथ बदलते हैं। संगीतकार की उँगलियाँ मोटी होती हैं, मजदूर की हथेली चौड़ी, डेस्क कर्मी का हाथ मुलायम। हाथ को जीता-जागता रिकॉर्ड मानें, तय सर्टिफिकेट नहीं।",
      ),
      ),
    ],
    tip: p(
      "Read finger length as proportion, not size. Long fingers analyse, short fingers act, and the thumb decides whether either finishes. No single finger decides a future.",
      "उँगली की लंबाई को अनुपात में पढ़ें, आकार में नहीं। लंबी उँगलियाँ विश्लेषण करती हैं, छोटी काम करती हैं, और अंगूठा तय करता है कि कोई भी पूरा होगा या नहीं। कोई एक उँगली भविष्य तय नहीं करती।",
    ),
  },
];
