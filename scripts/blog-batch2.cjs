// Batch 2 of 22 SEO blogs. Merged into src/content/blogs.json by
// scripts/add-22-blogs.cjs.
const p = (en, hi) => ({ en, hi });
const s = (hEn, hHi, ...paras) => ({ h: p(hEn, hHi), p: paras });

module.exports = [
  {
    slug: "pitra-dosh-guide",
    cat: "graha",
    title: p(
      "Pitra Dosh: Signs, Types and Remedies That Actually Help",
      "पितृ दोष: संकेत, प्रकार और सच में काम आने वाले उपाय",
    ),
    excerpt: p(
      "Does your kundli really have Pitra Dosh, or is it fear marketing? The 9th house, Sun-Saturn affliction, the five classical types, and honest, low-cost remedies.",
      "कुंडली में पितृ दोष है या सिर्फ डर बेचा जा रहा है? 9वाँ भाव, सूर्य-शनि की स्थिति, पाँच पारंपरिक प्रकार और कम खर्च वाले ईमानदार उपाय।",
    ),
    tags: {
      en: ["pitra dosh", "kundli dosh", "9th house", "pitra dosh remedies"],
      hi: ["पितृ दोष", "कुंडली दोष", "9वाँ भाव", "पितृ दोष उपाय"],
    },
    date: "2026-11-17",
    mins: 8,
    intro: [
      p(
        "Pitra Dosh is blamed for almost everything in Indian astrology — delayed marriage, money leaks, health problems, even a bad job. The classical definition is much narrower: an affliction of the 9th house, the Sun, or the ancestral line that shows unfinished responsibility toward family and elders.",
        "भारतीय ज्योतिष में पितृ दोष को लगभग हर चीज का कारण बताया जाता है — शादी में देरी, पैसे का रिसाव, सेहत, यहाँ तक कि खराब नौकरी। शास्त्रीय परिभाषा इससे कहीं सीमित है: 9वें भाव, सूर्य या पितृ-परंपरा पर ऐसा प्रभाव जो परिवार और बड़ों के प्रति किसी अधूरी जिम्मेदारी को दिखाता है।",
      ),
      p(
        "This guide separates the real chart condition from the sales pitch. You will learn the five classical types, how to verify the dosh in your own kundli, what it tends to correlate with in real life, and which remedies are free, safe and actually worth doing.",
        "यह गाइड असली कुंडली-स्थिति को सेल्स पिच से अलग करती है। आप पाँच पारंपरिक प्रकार, अपनी कुंडली में जाँच का तरीका, असली जीवन में इसका आमतौर पर क्या मतलब होता है, और कौन से उपाय मुफ्त, सुरक्षित और करने लायक हैं — सब जानेंगे।",
      ),
    ],
    sections: [
      s(
        "What Pitra Dosh Actually Means",
        "पितृ दोष का असली अर्थ",
      p(
        "The 9th house is dharma, father, teachers and the inherited belief system. When the Sun (natural karaka of the father) is weak, afflicted by Saturn, Rahu or Ketu, or placed in the 9th house with malefics, classical texts describe a Pitra Dosha. The same is read when the 9th lord is combust or in the 6th, 8th or 12th house.",
        "9वाँ भाव धर्म, पिता, गुरु और विरासत में मिली मान्यताओं का है। जब सूर्य (पिता का स्वाभाविक कारक) कमजोर हो, शनि, राहु या केतु से पीड़ित हो, या 9वें भाव में पाप ग्रहों के साथ बैठा हो, तो शास्त्रीय ग्रंथ पितृ दोष बताते हैं। यही स्थिति तब भी पढ़ी जाती है जब 9वें भाव का स्वामी अस्त हो या 6, 8, 12वें भाव में हो।",
      ),
      p(
        "Notice what is missing from that definition: your entire life. Pitra Dosh is a signature of inherited pressure and unfinished family duty. It is not a curse that guarantees poverty. Many people with a textbook dosh live stable, happy lives, and many without it struggle with the same issues.",
        "ध्यान दें कि इस परिभाषा में क्या नहीं है: आपकी पूरी जिंदगी। पितृ दोष विरासत में मिले दबाव और अधूरे पारिवारिक कर्तव्य का संकेत है। यह गरीबी की गारंटी देने वाला श्राप नहीं। किताबी दोष वाले बहुत से लोग स्थिर और खुशहाल जीवन जीते हैं, और बिना दोष वाले भी वही समस्याएँ भुगतते हैं।",
      ),
      ),
      s(
        "The Five Classical Types",
        "पाँच पारंपरिक प्रकार",
      p(
        "Traditional texts list five broad types. Anant Pitra Dosh involves the 9th house and Sun; Kulik involves the 2nd and 9th; Padma involves the 5th and 9th; Mahapadma involves the 4th and 9th; and Surya Pitra Dosh is a direct Sun-Saturn or Sun-Rahu affliction. The names sound heavy but simply point to which area of family life carries the pressure.",
        "पारंपरिक ग्रंथ पाँच व्यापक प्रकार बताते हैं। अनंत पितृ दोष में 9वाँ भाव और सूर्य; कुलिक में 2रा और 9वाँ; पद्म में 5वाँ और 9वाँ; महापद्म में 4था और 9वाँ; और सूर्य पितृ दोष में सीधा सूर्य-शनि या सूर्य-राहु प्रभाव आता है। नाम भारी लगते हैं, लेकिन ये सिर्फ बताते हैं कि पारिवारिक जीवन का कौन सा क्षेत्र दबाव ढो रहा है।",
      ),
      p(
        "Do not treat the type as a diagnosis. Two people with Anant Pitra Dosh can have completely different lives depending on the strength of Jupiter, the Moon and the running dasha. The type is a starting question — 'where does the family pattern repeat?' — not an ending label.",
        "प्रकार को निदान न मानें। अनंत पितृ दोष वाले दो लोगों का जीवन गुरु, चंद्र और चल रही दशा की ताकत के अनुसार पूरी तरह अलग हो सकता है। प्रकार शुरुआती सवाल है — 'परिवार का पैटर्न कहाँ दोहरा रहा है?' — आखिरी लेबल नहीं।",
      ),
      ),
      s(
        "How to Verify It in Your Kundli",
        "अपनी कुंडली में कैसे जाँचें",
      p(
        "Open the kundli and locate the 9th house, its lord and the Sun. Check whether Saturn, Rahu or Ketu sits there, aspects it, or conjoins the Sun. Then look at the 9th lord's dignity: exalted, own sign or friendly sign weakens the dosh; debilitated, combust or placed in a dusthana strengthens it.",
        "कुंडली खोलकर 9वाँ भाव, उसका स्वामी और सूर्य देखें। जाँचें कि शनि, राहु या केतु वहाँ बैठे हैं, दृष्टि डाल रहे हैं, या सूर्य के साथ हैं। फिर 9वें भाव के स्वामी की स्थिति देखें: उच्च, स्वराशि या मित्र राशि में हो तो दोष कमजोर; नीच, अस्त या दुस्थान में हो तो मजबूत।",
      ),
      p(
        "Finally, read the navamsa and the running dasha. A dosh that is dormant in one dasha can become visible in another. This is why a genuine astrologer asks for birth details and shows the chart instead of declaring 'aapko pitra dosh hai' within thirty seconds of a phone call.",
        "अंत में नवांश और चल रही दशा पढ़ें। जो दोष एक दशा में सुप्त है, वह दूसरी में दिख सकता है। इसीलिए सच्चा ज्योतिषी जन्म विवरण माँगता है और कुंडली दिखाता है, फोन पर तीस सेकंड में 'आपको पितृ दोष है' नहीं घोषित करता।",
      ),
      ),
      s(
        "What It Correlates With in Real Life",
        "असली जीवन में इसका असर",
      p(
        "In practice, the dosh often shows up as repeated family patterns: a father who was absent or overbearing, property disputes, the burden of caring for elders alone, or a feeling of being stuck in a role you never chose. Money may leak through family obligations rather than through bad luck.",
        "व्यवहार में यह दोष अक्सर दोहराते पारिवारिक पैटर्न के रूप में दिखता है: अनुपस्थित या अत्यधिक सख्त पिता, संपत्ति विवाद, अकेले बुजुर्गों की देखभाल का बोझ, या ऐसी भूमिका में फँसा महसूस करना जो आपने चुनी ही नहीं। पैसा किस्मत की जगह पारिवारिक जिम्मेदारियों में रिस सकता है।",
      ),
      p(
        "That framing is useful because it points to action. If the pattern is property, get the paperwork in order. If it is caregiving, share the load with siblings in writing. If it is an inherited belief ('humare khandan mein sab aise hi hote hain'), question it. The remedy begins with the pattern, not with a expensive havan.",
        "यह ढाँचा इसलिए काम का है क्योंकि यह काम की दिशा दिखाता है। पैटर्न संपत्ति का है तो कागजात ठीक करें। देखभाल का है तो भाई-बहनों के साथ जिम्मेदारी लिखित में बाँटें। विरासत में मिली मान्यता है ('हमारे खानदान में सब ऐसे ही होते हैं') तो उस पर सवाल करें। उपाय पैटर्न से शुरू होता है, महँगे हवन से नहीं।",
      ),
      ),
      s(
        "Remedies Worth Doing",
        "करने लायक उपाय",
      p(
        "The classical Pitra remedies are simple: tarpan and shraddha for ancestors in the Pitru Paksha, feeding crows and stray dogs on Saturdays, donating food or blankets in the family's name, and reciting the Pitra Gayatri or 'Om Pitru Devaya Namah'. None of these require a large payment, and none should be done in fear.",
        "शास्त्रीय पितृ उपाय सरल हैं: पितृ पक्ष में पितरों का तर्पण और श्राद्ध, शनिवार को कौओं और आवारा कुत्तों को भोजन, परिवार के नाम पर अन्न या कंबल का दान, और पितृ गायत्री या 'ॐ पितृ देवाय नमः' का जप। इनमें से किसी के लिए बड़ी रकम नहीं चाहिए, और कोई भी डर में नहीं करना चाहिए।",
      ),
      p(
        "The most powerful remedy is often practical: repair the relationship with your father or with his memory, take care of a document that has been pending for years, or apologise where an apology is due. Jyotish calls this karma; psychology calls it closure. Both reduce the same weight.",
        "सबसे शक्तिशाली उपाय अक्सर व्यावहारिक होता है: पिता से या उनकी याद से रिश्ता ठीक करना, सालों से अटका दस्तावेज पूरा करना, या जहाँ माफी बनती है वहाँ माफी माँगना। ज्योतिष इसे कर्म कहता है; मनोविज्ञान इसे क्लोजर। दोनों वही बोझ हल्का करते हैं।",
      ),
      ),
      s(
        "When the Dosh Is Not the Problem",
        "जब दोष असली समस्या नहीं है",
      p(
        "If a reading says Pitra Dosh and immediately quotes a five-figure remedy, treat it as a sales signal. A real chart discussion includes the strength of Jupiter, the 9th lord, the Moon and the current dasha. If none of those are mentioned, the reading is incomplete.",
        "अगर पाठ में पितृ दोष बताकर तुरंत पाँच अंकों का उपाय बताया जाए, तो उसे बिक्री का संकेत मानें। असली कुंडली-चर्चा में गुरु की ताकत, 9वें भाव का स्वामी, चंद्र और चल रही दशा शामिल होती है। इनमें से कुछ भी न बताया जाए तो पाठ अधूरा है।",
      ),
      p(
        "Use the dosh as a prompt for family repair, not as a life sentence. The ancestors you are asked to honour are also the people whose patterns you are allowed to break. That is the mature reading of Pitra Dosh — responsibility without fear.",
        "दोष को पारिवारिक सुधार का संकेत मानें, उम्र कैद नहीं। जिन पितरों का सम्मान करने को कहा जाता है, उन्हीं के पैटर्न तोड़ने की अनुमति भी आपके पास है। पितृ दोष का समझदारी वाला पाठ यही है — जिम्मेदारी, डर के बिना।",
      ),
      ),
    ],
    tip: p(
      "Check the 9th house, its lord and the Sun before accepting the label. Feed, serve and repair — those three actions do more than any expensive ritual sold in fear.",
      "लेबल मानने से पहले 9वाँ भाव, उसका स्वामी और सूर्य देखें। भोजन, सेवा और सुधार — ये तीन काम डर में बेचे जाने वाले किसी महँगे अनुष्ठान से ज्यादा करते हैं।",
    ),
  },
  {
    slug: "videsh-yatra-yog-palm",
    cat: "palm",
    title: p(
      "Videsh Yatra Yog: Palm Signs of Foreign Travel and Settlement",
      "विदेश यात्रा योग: हथेली पर विदेश जाने और बसने के संकेत",
    ),
    excerpt: p(
      "Which palm marks really indicate foreign travel, which ones are social-media myth, and how to read the travel line, fate line and mount of Moon together.",
      "हथेली पर विदेश यात्रा के कौन से निशान असली हैं, कौन से सोशल मीडिया के मिथक, और यात्रा रेखा, भाग्य रेखा व चंद्र पर्वत को साथ कैसे पढ़ें।",
    ),
    tags: {
      en: ["videsh yatra yog", "foreign travel palm", "travel line", "palmistry"],
      hi: ["विदेश यात्रा योग", "विदेश जाना हथेली", "यात्रा रेखा", "हस्तरेखा"],
    },
    date: "2026-11-16",
    mins: 7,
    intro: [
      p(
        "Videsh Yatra Yog is one of the most requested readings in India — a job abroad, a student visa, or a family settlement. Palmistry has a genuine travel signature, but it is a combination of marks, not a single line with an airplane drawn on it.",
        "विदेश यात्रा योग भारत में सबसे ज्यादा पूछे जाने वाले पाठों में से एक है — विदेश में नौकरी, छात्र वीजा या परिवार के साथ बसना। हस्तरेखा में विदेश-यात्रा का असली संकेत होता है, लेकिन वह कई निशानों का मेल है, हवाई जहाज बनी कोई एक रेखा नहीं।",
      ),
      p(
        "This guide covers the travel line on the percussion, the fate line's branches, the Moon mount, the influence of the 12th house and the practical truth: a palm can show restlessness and opportunity, but a visa is granted by an embassy, not by a crease.",
        "यह गाइड हथेली के किनारे की यात्रा रेखा, भाग्य रेखा की शाखाएँ, चंद्र पर्वत, 12वें भाव का प्रभाव और एक व्यावहारिक सच बताएगी: हथेली बेचैनी और अवसर दिखा सकती है, लेकिन वीजा दूतावास देता है, कोई रेखा नहीं।",
      ),
    ],
    sections: [
      s(
        "The Travel Line on the Percussion",
        "हथेली के किनारे यात्रा रेखा",
      p(
        "On the outer edge of the palm, between the base of the little finger and the wrist, short horizontal lines are read as travel. A clear line that runs toward the Moon mount or crosses the fate line is the classic videsh yatra mark. Several fine lines often mean many short trips rather than one relocation.",
        "हथेली के बाहरी किनारे, कनिष्ठा की जड़ और कलाई के बीच छोटी क्षैतिज रेखाएँ यात्रा की मानी जाती हैं। जो साफ रेखा चंद्र पर्वत की ओर जाए या भाग्य रेखा को काटे, वह पारंपरिक विदेश यात्रा चिह्न है। कई महीन रेखाएँ अक्सर एक बड़े स्थानांतरण की जगह कई छोटी यात्राएँ बताती हैं।",
      ),
      p(
        "Depth matters more than count. A deep, unbroken travel line suggests a journey that changes something — study, work, marriage. A faint or broken line often means the plan was discussed but postponed. Read it with the fate line, never alone.",
        "गिनती से ज्यादा गहराई मायने रखती है। गहरी और अटूट यात्रा रेखा ऐसी यात्रा बताती है जो कुछ बदलती है — पढ़ाई, काम, शादी। हल्की या टूटी रेखा अक्सर कहती है कि योजना बनी पर टल गई। इसे भाग्य रेखा के साथ पढ़ें, अकेले कभी नहीं।",
      ),
      ),
      s(
        "Fate Line Branches Toward the Moon",
        "भाग्य रेखा की चंद्र की ओर शाखा",
      p(
        "The fate line rising from the wrist can branch toward the Moon mount at the base of the palm. That branch is read as a career or life direction shaped by travel, water, foreign contact or public reach. If the branch is strong and the main fate line continues, the person often keeps both a home base and an international life.",
        "कलाई से उठती भाग्य रेखा हथेली के निचले हिस्से में चंद्र पर्वत की ओर शाखा बना सकती है। वह शाखा यात्रा, पानी, विदेशी संपर्क या जनसंपर्क से बनी करियर दिशा बताती है। अगर शाखा मजबूत हो और मुख्य भाग्य रेखा भी चलती रहे, तो इंसान अक्सर एक घर और एक अंतरराष्ट्रीय जीवन दोनों रखता है।",
      ),
      p(
        "A fate line that starts high, near the head line, and then moves outward often means the foreign move happens in the middle of a career rather than at the start. A fate line that begins at the wrist and leans out early points to study or a first job abroad.",
        "जो भाग्य रेखा मस्तिष्क रेखा के पास ऊँचाई से शुरू होकर बाहर जाए, वह अक्सर बताती है कि विदेश जाना करियर की शुरुआत में नहीं, बीच में होता है। कलाई से शुरू होकर जल्दी बाहर झुकने वाली रेखा पढ़ाई या पहली नौकरी विदेश में बताती है।",
      ),
      ),
      s(
        "Moon Mount and the Water Signs",
        "चंद्र पर्वत और जल राशियाँ",
      p(
        "The Moon mount sits on the lower outer edge of the palm, opposite the thumb. A full, soft Moon mount belongs to an imaginative, mobile mind that adapts to new cultures. Classical palmistry links it to water, travel and the mother's side of the family — and often to a life near coasts or abroad.",
        "चंद्र पर्वत हथेली के निचले बाहरी किनारे पर, अंगूठे के सामने होता है। भरा और मुलायम चंद्र पर्वत कल्पनाशील, गतिशील मन बताता है जो नई संस्कृतियों में ढल जाता है। शास्त्रीय हस्तरेखा इसे पानी, यात्रा और माँ के पक्ष से जोड़ती है — और अक्सर समुद्र तट या विदेश के जीवन से।",
      ),
      p(
        "A heavily lined Moon mount can mean restlessness and difficulty settling in one place. That is not a defect; it is a temperament that needs a portable career, remote work or a job that involves movement. The palm describes the appetite, not the ticket.",
        "बहुत ज्यादा रेखाओं वाला चंद्र पर्वत बेचैनी और एक जगह टिकने की कठिनाई बता सकता है। यह कमी नहीं; यह ऐसा स्वभाव है जिसे portable करियर, रिमोट काम या घूमने वाली नौकरी चाहिए। हथेली भूख बताती है, टिकट नहीं।",
      ),
      ),
      s(
        "The 12th House Connection",
        "12वें भाव का संबंध",
      p(
        "In the kundli, the 12th house rules foreign lands, long journeys, sleep and isolation. A strong 12th house, a connection between the 12th lord and the 9th or 10th, or Rahu in the 12th are the classical foreign-settlement combinations. The palm and the chart should agree before a reading becomes confident.",
        "कुंडली में 12वाँ भाव विदेश, लंबी यात्रा, नींद और एकांत का है। मजबूत 12वाँ भाव, 12वें स्वामी का 9वें या 10वें से संबंध, या 12वें भाव में राहु — ये पारंपरिक विदेश-निवास योग हैं। भरोसेमंद पाठ के लिए हथेली और कुंडली दोनों को एक ही बात कहनी चाहिए।",
      ),
      p(
        "Rahu is the planet of crossing boundaries, so its involvement often shows a sudden or unconventional move rather than a planned family migration. Saturn's involvement shows a slow, bureaucratic process — paperwork, patience, and a move that finally happens after delays.",
        "राहु सीमाएँ पार करने का ग्रह है, इसलिए इसकी भागीदारी अक्सर नियोजित पारिवारिक पलायन की जगह अचानक या अपरंपरागत कदम बताती है। शनि की भागीदारी धीमी, कागजी प्रक्रिया बताती है — फाइलें, धैर्य, और देरी के बाद आखिरकार होने वाला स्थानांतरण।",
      ),
      ),
      s(
        "Signs People Mistake for Travel",
        "जिन्हें लोग गलती से यात्रा समझते हैं",
      p(
        "A fork on the life line is not a plane ticket. A cross on the Moon mount is not a visa. A 'travel line' that is actually a skin crease is extremely common. Social media often circles random marks and calls them videsh yog, which creates false hope and unnecessary expense.",
        "जीवन रेखा पर काँटा हवाई टिकट नहीं है। चंद्र पर्वत पर क्रॉस वीजा नहीं। जिसे 'यात्रा रेखा' कहा जा रहा हो वह असल में त्वचा की सिलवट हो, यह बहुत आम है। सोशल मीडिया अक्सर कोई भी निशान घेरकर विदेश योग कह देता है, जिससे झूठी उम्मीद और फालतू खर्च बनता है।",
      ),
      p(
        "The honest test is simple: does the mark appear on both a clear photo and in person, and does the kundli support it? If yes, treat it as a tendency that rewards preparation — language test, skills, savings. If no, do not let a crease decide your future.",
        "ईमानदार जाँच आसान है: क्या निशान साफ फोटो और सामने दोनों में दिखता है, और क्या कुंडली उसका समर्थन करती है? हाँ तो इसे ऐसी प्रवृत्ति मानें जो तैयारी को इनाम देती है — भाषा परीक्षा, हुनर, बचत। नहीं तो किसी सिलवट को अपना भविष्य तय न करने दें।",
      ),
      ),
    ],
    tip: p(
      "Read travel as a combination: percussion line + fate branch + Moon mount + 12th house. Then do the boring work — IELTS, skill, savings — because the palm shows the door, not the key.",
      "यात्रा को मेल से पढ़ें: किनारे की रेखा + भाग्य शाखा + चंद्र पर्वत + 12वाँ भाव। फिर उबाऊ काम करें — IELTS, हुनर, बचत — क्योंकि हथेली दरवाजा दिखाती है, चाबी नहीं।",
    ),
  },
  {
    slug: "raj-yog-kundli",
    cat: "graha",
    title: p(
      "Raj Yog in Kundli: The Combinations That Really Matter",
      "कुंडली में राज योग: कौन से संयोग सच में मायने रखते हैं",
    ),
    excerpt: p(
      "Raj Yog is not one yoga but a family of power-and-status combinations. Learn the five real ones, how to check them, and why a strong Raj Yog still needs effort.",
      "राज योग एक योग नहीं, पद-प्रतिष्ठा के कई संयोग हैं। पाँच असली योग, उनकी जाँच, और यह भी कि मजबूत राज योग के बाद भी मेहनत क्यों जरूरी है।",
    ),
    tags: {
      en: ["raj yog", "kundli yog", "power combinations", "vedic astrology"],
      hi: ["राज योग", "कुंडली योग", "शक्ति संयोग", "वैदिक ज्योतिष"],
    },
    date: "2026-11-15",
    mins: 8,
    intro: [
      p(
        "Raj Yog is the most overused word in kundli consultations. Every second chart is declared 'raj yog wali kundli', usually right before a remedy is quoted. In classical Jyotish, Raj Yog is a specific family of combinations involving the kendra houses, their lords, and the strength of the lagna.",
        "कुंडली परामर्श में राज योग सबसे ज्यादा इस्तेमाल होने वाला शब्द है। हर दूसरी कुंडली 'राज योग वाली कुंडली' बताई जाती है, अक्सर उपाय का दाम बताने से ठीक पहले। शास्त्रीय ज्योतिष में राज योग केंद्र भाव, उनके स्वामियों और लग्न की ताकत से जुड़े विशिष्ट संयोगों का परिवार है।",
      ),
      p(
        "This guide explains the real combinations — dharma-karma adhipati, the kendra-trikona link, the Panch Mahapurusha yogas, and the role of the 10th lord — plus how to test whether the yoga is actually active in your dasha.",
        "यह गाइड असली संयोग बताएगी — धर्म-कर्म अधिपति, केंद्र-त्रिकोण संबंध, पंच महापुरुष योग और 10वें भाव के स्वामी की भूमिका — और यह भी कि आपकी दशा में योग सच में सक्रिय है या नहीं।",
      ),
    ],
    sections: [
      s(
        "What Raj Yog Means in Classical Texts",
        "शास्त्रीय ग्रंथों में राज योग का अर्थ",
      p(
        "The kendra houses — 1, 4, 7 and 10 — are the pillars of visible life. The trikona houses — 1, 5 and 9 — are the sources of fortune. When a kendra lord and a trikona lord connect by conjunction, aspect or exchange, classical texts call it a Raj Yog. The connection can be between their signs, their nakshatras or their dasha periods.",
        "केंद्र भाव — 1, 4, 7 और 10 — दिखने वाले जीवन के स्तंभ हैं। त्रिकोण भाव — 1, 5 और 9 — भाग्य के स्रोत हैं। जब केंद्र का स्वामी और त्रिकोण का स्वामी युति, दृष्टि या परिवर्तन से जुड़ें, तो शास्त्रीय ग्रंथ इसे राज योग कहते हैं। यह संबंध राशियों, नक्षत्रों या दशाओं के स्तर पर हो सकता है।",
      ),
      p(
        "The strength of the yoga depends on the dignity of both planets, their avastha, and whether they are afflicted. Two weak planets in a Raj Yog can promise status on paper and deliver very little in life. Two strong planets in a simple connection can deliver more than an exotic yoga with ten cancellations.",
        "योग की ताकत दोनों ग्रहों की गरिमा, उनकी अवस्था और पीड़ा पर निर्भर है। राज योग में दो कमजोर ग्रह कागज पर पद देकर जीवन में बहुत कम दे सकते हैं। साधारण संबंध में दो मजबूत ग्रह दस भंग वाले विचित्र योग से ज्यादा दे सकते हैं।",
      ),
      ),
      s(
        "Dharma-Karma Adhipati Yoga",
        "धर्म-कर्म अधिपति योग",
      p(
        "This is the most respected Raj Yog: a connection between the 9th lord (dharma) and the 10th lord (karma). It links fortune with profession — the person tends to find work that feels like a calling, and often receives recognition through ethical, teaching, advisory or leadership roles.",
        "यह सबसे सम्मानित राज योग है: 9वें स्वामी (धर्म) और 10वें स्वामी (कर्म) का संबंध। यह भाग्य को पेशे से जोड़ता है — इंसान अक्सर ऐसा काम पाता है जो विश्वास जैसा लगता है, और नैतिक, शिक्षण, सलाह या नेतृत्व की भूमिकाओं में पहचान पाता है।",
      ),
      p(
        "If the connection is by exchange (parivartana), the effect is especially strong but can arrive late. If it is by aspect, it works steadily across the career. Check the dasha: the yoga often activates when either lord's period runs, which is why the same chart can feel ordinary for years and then suddenly open up.",
        "अगर संबंध परिवर्तन (अदला-बदली) से है, तो असर खासतौर पर मजबूत होता है पर देर से आ सकता है। दृष्टि से है तो करियर में स्थिर रूप से काम करता है। दशा देखें: योग अक्सर तब सक्रिय होता है जब किसी एक स्वामी की महादशा चले, इसीलिए वही कुंडली सालों तक साधारण लगकर अचानक खुल सकती है।",
      ),
      ),
      s(
        "The Panch Mahapurusha Yogas",
        "पंच महापुरुष योग",
      p(
        "Five classical yogas are formed when Mars, Mercury, Jupiter, Venus or Saturn sits in its own or exaltation sign in a kendra house: Ruchaka, Bhadra, Hamsa, Malavya and Sasa. Each carries a distinct flavour of strength — courage, intellect, wisdom, charm or discipline.",
        "पाँच शास्त्रीय योग तब बनते हैं जब मंगल, बुध, गुरु, शुक्र या शनि अपनी या उच्च राशि में केंद्र भाव में बैठे: रुचक, भद्र, हंस, मालव्य और शश। हर एक ताकत का अलग स्वाद देता है — साहस, बुद्धि, ज्ञान, आकर्षण या अनुशासन।",
      ),
      p(
        "These yogas are real but not automatic success. A Hamsa Yoga with a weak Moon can produce a wise person who struggles to communicate; a Sasa Yoga with a strong Saturn can produce a disciplined leader who forgets his family. Read the yoga with the rest of the chart, not as a trophy.",
        "ये योग असली हैं, पर स्वतः सफलता नहीं। कमजोर चंद्र के साथ हंस योग ज्ञानी बनाकर भी संवाद में कमजोर छोड़ सकता है; मजबूत शनि के साथ शश योग अनुशासित नेता बनाकर परिवार भुला सकता है। योग को बाकी कुंडली के साथ पढ़ें, ट्रॉफी की तरह नहीं।",
      ),
      ),
      s(
        "How to Check If It Is Active",
        "कैसे पता करें कि योग सक्रिय है",
      p(
        "A Raj Yog is active when its planets are strong in the dasha, when they are not combust or debilitated, and when the lagna lord supports them. A yoga that exists only in the rashi chart but is weak in the navamsa often delivers much less than promised.",
        "राज योग तब सक्रिय होता है जब उसके ग्रह दशा में मजबूत हों, अस्त या नीच न हों, और लग्नेश उनका साथ दे। जो योग सिर्फ राशि कुंडली में हो और नवांश में कमजोर हो, वह अक्सर वादे से बहुत कम देता है।",
      ),
      p(
        "Practical test: look at the last time the yoga's planets ran a dasha or antardasha. Did your responsibility, income or public profile rise? If yes, the yoga is real for you. If nothing changed, the combination is likely cancelled or too weak to matter.",
        "व्यावहारिक जाँच: पिछली बार जब योग के ग्रहों की दशा या अंतर्दशा चली, तब क्या हुआ? क्या जिम्मेदारी, आय या पहचान बढ़ी? हाँ तो योग आपके लिए असली है। कुछ नहीं बदला तो संयोग संभवतः भंग या बहुत कमजोर है।",
      ),
      ),
      s(
        "Raj Yog and Real Effort",
        "राज योग और असली मेहनत",
      p(
        "A Raj Yog does not work while you sleep. It usually shows a door that opens when you are prepared: a promotion when your skills are ready, a partnership when your reputation is clean, a public role when you have done the quiet work. The yoga times the opportunity; your effort decides whether you can walk through.",
        "राज योग सोते हुए काम नहीं करता। यह आमतौर पर वह दरवाजा दिखाता है जो तैयारी पर खुलता है: हुनर तैयार हो तो प्रमोशन, साख साफ हो तो साझेदारी, चुपचाप काम किया हो तो सार्वजनिक भूमिका। योग अवसर का समय बताता है; अंदर जा पाएँगे या नहीं, यह आपकी मेहनत तय करती है।",
      ),
      p(
        "The healthiest use of a Raj Yog reading is planning: if the next two years activate the 10th lord, prepare for a bigger role now. If the yoga is weak, build skills and alliances instead of waiting for destiny. A chart is a timetable, not a guarantee.",
        "राज योग के पाठ का सबसे सेहतमंद इस्तेमाल योजना है: अगर अगले दो साल 10वें स्वामी को सक्रिय कर रहे हैं, तो अभी बड़ी भूमिका की तैयारी करें। योग कमजोर है तो किस्मत का इंतजार करने की जगह हुनर और संबंध बनाएँ। कुंडली समय-सारणी है, गारंटी नहीं।",
      ),
      ),
    ],
    tip: p(
      "Ask which planets form the yoga, how strong they are, and when their dasha runs. If the answer is only 'aapki kundli mein raj yog hai', ask for the details — or get a second reading.",
      "पूछें कि योग किन ग्रहों से बन रहा है, वे कितने मजबूत हैं, और उनकी दशा कब चलेगी। अगर जवाब सिर्फ 'आपकी कुंडली में राज योग है' हो, तो विवरण माँगें — या दूसरा पाठ लें।",
    ),
  },
  {
    slug: "education-line-palm",
    cat: "palm",
    title: p(
      "Education Line in Palm: Signs of Study, Degrees and Skill",
      "हथेली में शिक्षा रेखा: पढ़ाई, डिग्री और हुनर के संकेत",
    ),
    excerpt: p(
      "Where the education line sits, how it differs from the fate line, what a broken study line means, and how to read academic potential honestly.",
      "शिक्षा रेखा कहाँ होती है, भाग्य रेखा से कैसे अलग है, टूटी अध्ययन रेखा का मतलब क्या है, और पढ़ाई की क्षमता को ईमानदारी से कैसे पढ़ें।",
    ),
    tags: {
      en: ["education line palm", "vidya rekha", "study line", "palmistry career"],
      hi: ["शिक्षा रेखा", "विद्या रेखा", "पढ़ाई हथेली", "करियर हस्तरेखा"],
    },
    date: "2026-11-14",
    mins: 7,
    intro: [
      p(
        "Parents often ask whether the palm shows a doctor, an engineer or a failure. The honest answer is that the palm shows how a child learns — pace, focus, support needs — not a fixed profession. The education line is one of the clearest places to read that learning style.",
        "माता-पिता अक्सर पूछते हैं कि हथेली डॉक्टर, इंजीनियर या फेल होना दिखाती है क्या। ईमानदार जवाब यह है कि हथेली बताती है कि बच्चा कैसे सीखता है — गति, फोकस, सहयोग की जरूरत — कोई तय पेशा नहीं। शिक्षा रेखा सीखने का अंदाज पढ़ने की सबसे साफ जगहों में से एक है।",
      ),
      p(
        "This guide covers the vidya rekha under the fingers, the Mercury line's role in learning, the difference between education and career lines, and the marks that suggest a non-linear path — skill-based, creative or self-taught.",
        "यह गाइड उँगलियों के नीचे विद्या रेखा, सीखने में बुध रेखा की भूमिका, शिक्षा और करियर रेखा का अंतर, और ऐसे निशान बताएगी जो गैर-पारंपरिक रास्ता — हुनर आधारित, रचनात्मक या स्वयं सीखा हुआ — दिखाते हैं।",
      ),
    ],
    sections: [
      s(
        "Where the Education Line Is",
        "शिक्षा रेखा कहाँ होती है",
      p(
        "The education line is usually read as a small line rising from the head line toward the Mercury mount, or as a branch from the fate line toward the index finger. Some palmists also read the vertical lines under the little finger as study marks. Position varies, so use good light and compare both hands.",
        "शिक्षा रेखा आमतौर पर मस्तिष्क रेखा से बुध पर्वत की ओर उठती छोटी रेखा मानी जाती है, या भाग्य रेखा से तर्जनी की ओर जाती शाखा। कुछ हस्तरेखाविद् कनिष्ठा के नीचे खड़ी रेखाओं को भी अध्ययन चिह्न मानते हैं। जगह बदलती है, इसलिए अच्छी रोशनी लें और दोनों हाथ मिलाएँ।",
      ),
      p(
        "A clear, unbroken education line suggests steady study and the ability to finish a long course. A deep line that reaches Mercury suggests strong communication, commerce or analytical ability. A line that fades halfway often means the formal course lost momentum but learning continued elsewhere.",
        "साफ और अटूट शिक्षा रेखा स्थिर पढ़ाई और लंबा कोर्स पूरा करने की क्षमता बताती है। बुध तक पहुँचने वाली गहरी रेखा मजबूत संवाद, व्यापार या विश्लेषण क्षमता बताती है। बीच में हल्की पड़ती रेखा अक्सर कहती है कि औपचारिक कोर्स बीच में छूटा पर सीखना कहीं और चलता रहा।",
      ),
      ),
      s(
        "Education Line vs Fate Line",
        "शिक्षा रेखा और भाग्य रेखा का अंतर",
      p(
        "The fate line is vertical, rising from the wrist toward the middle finger; it tracks career direction and responsibility. The education line is shorter and more horizontal, sitting in the upper half of the palm. Beginners confuse the two because both can point toward the fingers.",
        "भाग्य रेखा खड़ी होती है, कलाई से मध्यमा की ओर उठती है; यह करियर दिशा और जिम्मेदारी दिखाती है। शिक्षा रेखा छोटी और ज्यादा क्षैतिज होती है, हथेली के ऊपरी हिस्से में। शुरुआती लोग दोनों में भ्रम करते हैं क्योंकि दोनों उँगलियों की ओर जा सकती हैं।",
      ),
      p(
        "Read them together: a strong education line with a weak fate line often means excellent learning that takes time to convert into a career. A strong fate line with a weak education line often means early work experience teaches more than college. Neither is failure.",
        "दोनों साथ पढ़ें: मजबूत शिक्षा रेखा और कमजोर भाग्य रेखा अक्सर बेहतरीन सीख बताती है जिसे करियर में बदलने में समय लगता है। मजबूत भाग्य रेखा और कमजोर शिक्षा रेखा अक्सर कहती है कि कॉलेज से ज्यादा जल्दी काम ने सिखाया। कोई भी असफलता नहीं।",
      ),
      ),
      s(
        "The Mercury Line and Learning",
        "बुध रेखा और सीखना",
      p(
        "Mercury rules memory, speech, calculation and trade. A clear Mercury line supports quick learning, good notes and the ability to explain what you know. A chained Mercury line can mean anxiety around exams rather than low intelligence — the knowledge is there, but performance fluctuates.",
        "बुध स्मृति, वाणी, गणना और व्यापार का ग्रह है। साफ बुध रेखा तेज सीख, अच्छे नोट्स और जानी बात समझाने की क्षमता बताती है। जंजीर जैसी बुध रेखा कम बुद्धि नहीं, परीक्षा का तनाव बता सकती है — जानकारी मौजूद है, पर प्रदर्शन ऊपर-नीचे होता है।",
      ),
      p(
        "For a student with this pattern, the fix is practical: mock tests, sleep, writing practice and a calm exam routine. A palm reading that says 'kamzor Budh hai, path padhao' without addressing exam anxiety is selling fear, not guidance.",
        "इस पैटर्न वाले विद्यार्थी के लिए इलाज व्यावहारिक है: मॉक टेस्ट, नींद, लिखने का अभ्यास और शांत परीक्षा दिनचर्या। जो पाठ 'बुध कमजोर है, पाठ पढ़ाओ' कहकर परीक्षा के तनाव को न छुए, वह मार्गदर्शन नहीं, डर बेच रहा है।",
      ),
      ),
      s(
        "A Broken or Faint Study Line",
        "टूटी या हल्की अध्ययन रेखा",
      p(
        "A broken education line does not mean a broken future. It often shows an interruption — a change of stream, a gap year, a course that was abandoned — followed by learning in a different form. Many successful professionals have exactly this mark.",
        "टूटी शिक्षा रेखा टूटा भविष्य नहीं है। यह अक्सर रुकावट बताती है — स्ट्रीम बदलना, गैप ईयर, छोड़ा हुआ कोर्स — और उसके बाद दूसरे रूप में सीखना। बहुत से सफल पेशेवरों के हाथ में यही निशान होता है।",
      ),
      p(
        "If the line restarts and deepens after the break, the reading is positive: the person found their real subject. If it stays faint, the advice is to build skill through practice, mentorship and short certifications rather than a long formal degree.",
        "अगर रेखा रुकने के बाद फिर शुरू होकर गहरी हो जाए, तो पाठ सकारात्मक है: इंसान ने अपना असली विषय पा लिया। अगर हल्की ही रहे, तो सलाह है कि लंबी औपचारिक डिग्री की जगह अभ्यास, मार्गदर्शक और छोटे सर्टिफिकेट से हुनर बनाएँ।",
      ),
      ),
      s(
        "Reading a Child's Hand Responsibly",
        "बच्चे का हाथ जिम्मेदारी से पढ़ना",
      p(
        "Children's hands change rapidly, so a reading should never be used to label a child as 'weak in studies' or 'not college material'. Use it to identify support needs: more structure, more movement, more visual learning, or a teacher who explains verbally.",
        "बच्चों के हाथ तेजी से बदलते हैं, इसलिए पाठ का इस्तेमाल बच्चे को 'पढ़ाई में कमजोर' या 'कॉलेज के लायक नहीं' कहने के लिए कभी न करें। इसका इस्तेमाल सहयोग की जरूरत समझने के लिए करें: ज्यादा ढाँचा, ज्यादा गतिविधि, ज्यादा दृश्य सीख, या ऐसा शिक्षक जो मौखिक समझाए।",
      ),
      p(
        "The palm is a mirror of temperament, and temperament can be trained. A faint line today can deepen with practice, and a strong line can fade with neglect. That is the most hopeful — and most accurate — thing palmistry says about education.",
        "हथेली स्वभाव का दर्पण है, और स्वभाव साधा जा सकता है। आज की हल्की रेखा अभ्यास से गहरी हो सकती है, और मजबूत रेखा लापरवाही से हल्की। शिक्षा के बारे में हस्तरेखा की सबसे उम्मीदवार — और सबसे सही — बात यही है।",
      ),
      ),
    ],
    tip: p(
      "Read the education line with the head line, Mercury line and fate line. Then ask the practical question: what kind of support does this learner need? That answer changes results more than any prediction.",
      "शिक्षा रेखा को मस्तिष्क रेखा, बुध रेखा और भाग्य रेखा के साथ पढ़ें। फिर व्यावहारिक सवाल पूछें: इस सीखने वाले को कैसा सहयोग चाहिए? यह जवाब किसी भविष्यवाणी से ज्यादा नतीजे बदलता है।",
    ),
  },
];
