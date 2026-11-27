// Batch 5 of 22 SEO blogs. Merged into src/content/blogs.json by
// scripts/add-22-blogs.cjs.
const p = (en, hi) => ({ en, hi });
const s = (hEn, hHi, ...paras) => ({ h: p(hEn, hHi), p: paras });

module.exports = [
  {
    slug: "12-bhav-kundli-guide",
    cat: "rashi",
    title: p(
      "12 Bhav in Kundli: A Complete Guide to the Houses",
      "कुंडली के 12 भाव: ग्रहों के घर की पूरी गाइड",
    ),
    excerpt: p(
      "Each house rules one department of life. Learn the 12 bhav, their significations, the kendra-trikona-dusthana logic and how to read a planet's address.",
      "हर भाव जीवन का एक विभाग चलाता है। 12 भाव, उनके कारकत्व, केंद्र-त्रिकोण-दुस्थान का तर्क और ग्रह का पता कैसे पढ़ें।",
    ),
    tags: {
      en: ["12 bhav", "kundli houses", "vedic astrology basics", "birth chart"],
      hi: ["12 भाव", "कुंडली भाव", "ज्योतिष मूल", "जन्म कुंडली"],
    },
    date: "2026-11-05",
    mins: 9,
    intro: [
      p(
        "A kundli is a map with twelve rooms. The planets are the people living in those rooms, and the houses are the departments of life they influence. Without the houses, a planet's position tells you almost nothing useful.",
        "कुंडली बारह कमरों का नक्शा है। ग्रह उन कमरों में रहने वाले लोग हैं, और भाव जीवन के विभाग हैं जिन पर उनका असर होता है। भावों के बिना ग्रह की स्थिति लगभग कुछ भी काम का नहीं बताती।",
      ),
      p(
        "This guide walks through all twelve houses, explains why the 1st, 4th, 7th and 10th are called pillars, and shows how to read a planet by combining its house, sign and lord.",
        "यह गाइड सभी बारह भाव समझाएगी, बताएगी कि 1, 4, 7 और 10वें को स्तंभ क्यों कहते हैं, और ग्रह को भाव, राशि व स्वामी मिलाकर कैसे पढ़ें।",
      ),
    ],
    sections: [
      s(
        "Houses 1 to 4: Self, Money, Effort, Home",
        "भाव 1 से 4: स्वयं, धन, प्रयास, घर",
      p(
        "The 1st house is body, identity and direction. The 2nd is money, speech, food and family values. The 3rd is effort, siblings, communication and short travel. The 4th is home, mother, property and emotional roots.",
        "पहला भाव शरीर, पहचान और दिशा है। दूसरा धन, वाणी, भोजन और पारिवारिक मूल्य। तीसरा प्रयास, भाई-बहन, संवाद और छोटी यात्रा। चौथा घर, माँ, संपत्ति और भावनात्मक जड़ें।",
      ),
      p(
        "A strong 2nd house usually shows steady savings and honest speech; an afflicted 2nd can show money leaks or harsh words. A strong 4th gives a stable home base; an afflicted 4th can show frequent relocation or family tension.",
        "मजबूत दूसरा भाव आमतौर पर स्थिर बचत और सच्ची वाणी बताता है; पीड़ित दूसरा पैसे का रिसाव या कठोर बोल। मजबूत चौथा स्थिर घर आधार देता है; पीड़ित चौथा बार-बार स्थानांतरण या पारिवारिक तनाव बता सकता है।",
      ),
      ),
      s(
        "Houses 5 to 8: Creativity, Service, Partnership, Depth",
        "भाव 5 से 8: रचना, सेवा, साझेदारी, गहराई",
      p(
        "The 5th rules children, education, creativity and speculation. The 6th rules health, service, debt and daily discipline. The 7th rules marriage, business partners and public dealing. The 8th rules inheritance, secrets, transformation and longevity.",
        "पाँचवाँ बच्चे, शिक्षा, रचनात्मकता और सट्टा। छठा सेहत, सेवा, कर्ज और रोज का अनुशासन। सातवाँ विवाह, व्यापार साझेदार और जनसंपर्क। आठवाँ विरासत, रहस्य, रूपांतरण और दीर्घायु।",
      ),
      p(
        "The 6th and 8th are often feared, but they are also houses of healing and research. A strong 6th can mean excellent problem-solving and immunity through routine; a strong 8th can mean deep insight, inheritance or success in investigation.",
        "छठा और आठवाँ अक्सर डराए जाते हैं, पर ये उपचार और शोध के भाव भी हैं। मजबूत छठा बेहतरीन समस्या-समाधान और दिनचर्या से प्रतिरक्षा बता सकता है; मजबूत आठवाँ गहरी अंतर्दृष्टि, विरासत या जाँच में सफलता।",
      ),
      ),
      s(
        "Houses 9 to 12: Fortune, Career, Gains, Release",
        "भाव 9 से 12: भाग्य, करियर, लाभ, विसर्जन",
      p(
        "The 9th rules dharma, father, teachers and long journeys. The 10th rules career, status and public action. The 11th rules income, networks and fulfilled desires. The 12th rules foreign lands, sleep, isolation, expenses and spiritual release.",
        "नौवाँ धर्म, पिता, गुरु और लंबी यात्रा। दसवाँ करियर, पद और सार्वजनिक कर्म। ग्यारहवाँ आय, नेटवर्क और पूर्ण इच्छाएँ। बारहवाँ विदेश, नींद, एकांत, खर्च और आध्यात्मिक विसर्जन।",
      ),
      p(
        "The 10th house is the stage, the 11th is the reward and the 12th is the cost. A person with a strong 10th but a weak 11th may get recognition without money; a strong 11th with a weak 10th may earn well from behind the scenes.",
        "दसवाँ भाव मंच है, ग्यारहवाँ इनाम और बारहवाँ कीमत। मजबूत 10वाँ पर कमजोर 11वाँ वाला व्यक्ति पहचान पाकर भी पैसा न पा सकता है; मजबूत 11वाँ पर कमजोर 10वाँ वाला पर्दे के पीछे से अच्छा कमा सकता है।",
      ),
      ),
      s(
        "Kendra, Trikona and Dusthana",
        "केंद्र, त्रिकोण और दुस्थान",
      p(
        "Kendra houses (1, 4, 7, 10) are the visible pillars of life. Trikona houses (1, 5, 9) are the sources of fortune and grace. Dusthana houses (6, 8, 12) are the places of struggle, transformation and release.",
        "केंद्र भाव (1, 4, 7, 10) जीवन के दिखने वाले स्तंभ हैं। त्रिकोण भाव (1, 5, 9) भाग्य और कृपा के स्रोत। दुस्थान भाव (6, 8, 12) संघर्ष, रूपांतरण और विसर्जन के स्थान।",
      ),
      p(
        "A planet in a kendra gains visibility; in a trikona, it gains grace; in a dusthana, it gains depth but also struggle. The same Jupiter in the 1st, 5th or 9th is usually a blessing; in the 6th it becomes a healer; in the 8th it becomes a researcher; in the 12th it becomes a mystic.",
        "केंद्र में ग्रह को दृश्यता मिलती है; त्रिकोण में कृपा; दुस्थान में गहराई पर संघर्ष भी। वही गुरु 1, 5 या 9 में आमतौर पर वरदान; 6ठे में उपचारक; 8वें में शोधक; 12वें में रहस्यवादी बनता है।",
      ),
      ),
      s(
        "How to Read a Planet's Address",
        "ग्रह का पता कैसे पढ़ें",
      p(
        "Read three things together: the house the planet sits in, the sign it occupies, and the house its sign lord rules. A Venus in the 7th in Libra is very different from a Venus in the 7th in Scorpio, because the sign changes Venus's dignity and the lord changes the story.",
        "तीन चीजें साथ पढ़ें: ग्रह किस भाव में है, किस राशि में है, और उस राशि का स्वामी किस भाव का है। 7वें भाव में तुला का शुक्र, 7वें भाव में वृश्चिक के शुक्र से बहुत अलग है, क्योंकि राशि शुक्र की गरिमा बदलती है और स्वामी कहानी।",
      ),
      p(
        "Then add the dasha. A planet can be weak in the chart but strong in its period because of aspects or avastha. A house is not a sentence; it is a department that gets active at certain times. That is why the same chart reads differently at 25 and at 45.",
        "फिर दशा जोड़ें। कोई ग्रह कुंडली में कमजोर होकर भी दृष्टि या अवस्था के कारण अपने काल में मजबूत हो सकता है। भाव सजा नहीं; वह विभाग है जो कुछ समय में सक्रिय होता है। इसीलिए वही कुंडली 25 और 45 की उम्र में अलग पढ़ी जाती है।",
      ),
      ),
    ],
    tip: p(
      "Never read a planet without its house, sign and lord. The house tells where, the sign tells how, and the dasha tells when. That three-part sentence is the whole method.",
      "ग्रह को भाव, राशि और स्वामी के बिना कभी न पढ़ें। भाव बताता है कहाँ, राशि कैसे, और दशा कब। यही तीन-हिस्सों वाला वाक्य पूरा तरीका है।",
    ),
  },
  {
    slug: "swastik-temple-signs-palm",
    cat: "palm",
    title: p(
      "Swastik, Temple and Trishul Marks on the Palm",
      "हथेली पर स्वस्तिक, मंदिर और त्रिशूल के निशान",
    ),
    excerpt: p(
      "Auspicious marks on the palm — swastik, temple, trishul, lotus and flag — where they appear, what classical texts say, and how to avoid fake claims.",
      "हथेली के शुभ चिह्न — स्वस्तिक, मंदिर, त्रिशूल, कमल और ध्वज — कहाँ बनते हैं, शास्त्रीय ग्रंथ क्या कहते हैं, और झूठे दावों से कैसे बचें।",
    ),
    tags: {
      en: ["swastik palm", "temple sign palm", "auspicious marks", "palmistry symbols"],
      hi: ["स्वस्तिक हथेली", "मंदिर चिह्न", "शुभ निशान", "हस्तरेखा प्रतीक"],
    },
    date: "2026-11-04",
    mins: 7,
    intro: [
      p(
        "Auspicious marks are the feel-good part of palmistry: a swastik under the fingers, a temple on the Mount of Jupiter, a trishul on the Moon mount. They are beautiful symbols, and they are also the easiest marks to fake in a photo.",
        "शुभ चिह्न हस्तरेखा का अच्छा महसूस कराने वाला हिस्सा हैं: उँगलियों के नीचे स्वस्तिक, गुरु पर्वत पर मंदिर, चंद्र पर्वत पर त्रिशूल। ये सुंदर प्रतीक हैं, और फोटो में इन्हें नकली बनाना सबसे आसान भी।",
      ),
      p(
        "This guide covers the five classical auspicious marks, their locations, the realistic reading, and the rule that protects you from a 'rare mark' sales pitch.",
        "यह गाइड पाँच पारंपरिक शुभ चिह्न, उनकी जगह, यथार्थपरक पाठ, और उस नियम को बताएगी जो 'दुर्लभ निशान' की बिक्री से बचाता है।",
      ),
    ],
    sections: [
      s(
        "The Swastik",
        "स्वस्तिक",
      p(
        "The swastik is read as a sign of protection, stability and good fortune. It is most valued under the index or middle finger, on the Mount of Jupiter or Saturn. A clear, independent swastik is rare; most marks people call swastik are intersecting creases.",
        "स्वस्तिक को सुरक्षा, स्थिरता और सौभाग्य का चिह्न माना जाता है। यह तर्जनी या मध्यमा के नीचे, गुरु या शनि पर्वत पर सबसे ज्यादा महत्वपूर्ण है। साफ, स्वतंत्र स्वस्तिक दुर्लभ है; जिन्हें लोग स्वस्तिक कहते हैं वे ज्यादातर काटती रेखाएँ होती हैं।",
      ),
      p(
        "Traditionally it is linked with a protective family environment and the ability to recover from setbacks. The practical reading is simple: the person tends to build stable structures — home, savings, routine — and others feel safe around them.",
        "पारंपरिक रूप से यह सुरक्षात्मक पारिवारिक वातावरण और असफलताओं से उबरने की क्षमता से जुड़ा है। व्यावहारिक पाठ आसान है: इंसान स्थिर ढाँचे बनाता है — घर, बचत, दिनचर्या — और लोग उसके पास सुरक्षित महसूस करते हैं।",
      ),
      ),
      s(
        "The Temple",
        "मंदिर",
      p(
        "A temple mark is a small square or rectangle with a line at the top, usually on the Mount of Jupiter. It is read as an inclination toward spirituality, teaching, charity or a life guided by values rather than only profit.",
        "मंदिर चिह्न छोटा वर्ग या आयत होता है जिसके ऊपर एक रेखा होती है, आमतौर पर गुरु पर्वत पर। इसे आध्यात्मिक झुकाव, शिक्षण, दान, या सिर्फ मुनाफे से ज्यादा मूल्यों से चले जीवन का संकेत माना जाता है।",
      ),
      p(
        "It does not mean the person will become a priest or renounce family life. In modern reading it often shows someone who needs meaning in their work — a teacher, counsellor, doctor, social worker or founder with a mission.",
        "इसका मतलब पुजारी बनना या गृहस्थी छोड़ना नहीं। आधुनिक पाठ में यह अक्सर ऐसे इंसान को दिखाता है जिसे काम में अर्थ चाहिए — शिक्षक, काउंसलर, डॉक्टर, सामाजिक कार्यकर्ता या मिशन वाला संस्थापक।",
      ),
      ),
      s(
        "Trishul, Lotus and Flag",
        "त्रिशूल, कमल और ध्वज",
      p(
        "A trishul — three prongs — is usually read on the Moon mount or under the ring finger as protection and creative fire. A lotus is read as purity, beauty and spiritual growth. A flag is read as leadership and public recognition.",
        "त्रिशूल — तीन नोक — आमतौर पर चंद्र पर्वत या अनामिका के नीचे सुरक्षा और रचनात्मक अग्नि के रूप में पढ़ा जाता है। कमल शुद्धता, सौंदर्य और आध्यात्मिक विकास। ध्वज नेतृत्व और सार्वजनिक पहचान।",
      ),
      p(
        "These marks are best read as themes, not promises. A lotus on a hand with a weak fate line suggests spiritual interest that may not translate into a career. A flag with a strong Sun line suggests recognition that actually arrives.",
        "इन चिह्नों को विषय मानें, वादे नहीं। कमजोर भाग्य रेखा वाले हाथ पर कमल आध्यात्मिक रुचि बताता है जो करियर में न बदले। मजबूत सूर्य रेखा के साथ ध्वज ऐसी पहचान बताता है जो सच में आती है।",
      ),
      ),
      s(
        "How to Verify a Mark",
        "निशान की जाँच कैसे करें",
      p(
        "Use natural daylight, a clean dry palm and a magnifying glass. Take two photos — one straight, one angled — because shadows create fake lines. A real mark is a groove or ridge in the skin, not a shadow or a pen mark.",
        "प्राकृतिक दिन की रोशनी, साफ सूखी हथेली और आवर्धक लेंस लें। दो फोटो लें — एक सीधी, एक तिरछी — क्योंकि छाया नकली रेखाएँ बनाती है। असली निशान त्वचा में गड्ढा या उभार होता है, छाया या पेन का निशान नहीं।",
      ),
      p(
        "Then check whether the mark appears on both hands. A mark on the passive hand is inherited tendency; on the active hand it is developed. A mark that exists only in one edited photo is not evidence of anything.",
        "फिर देखें कि निशान दोनों हाथों पर है या नहीं। निष्क्रिय हाथ का निशान विरासत की प्रवृत्ति है; सक्रिय हाथ का विकसित। जो निशान सिर्फ एक एडिटेड फोटो में हो, वह किसी बात का सबूत नहीं।",
      ),
      ),
      s(
        "The Sales Pitch to Avoid",
        "जिस बिक्री से बचें",
      p(
        "If someone says 'you have a rare swastik, pay for a special puja or it will turn into a curse', close the chat. Auspicious marks are not licenses to extort. A genuine reader will explain the mark, its location and its limits, and will not attach a price to removing bad luck.",
        "अगर कोई कहे 'आपके हाथ पर दुर्लभ स्वस्तिक है, विशेष पूजा कराओ नहीं तो श्राप बन जाएगा', तो चैट बंद करें। शुभ चिह्न उगाही का लाइसेंस नहीं। सच्चा पाठक निशान, उसकी जगह और सीमा समझाएगा, और बदकिस्मत हटाने का दाम नहीं लगाएगा।",
      ),
      p(
        "Auspicious marks are reminders, not guarantees. They can inspire confidence, but confidence without action changes nothing. The best use of a swastik on your palm is to behave like the stability it symbolizes.",
        "शुभ चिह्न याद दिलाते हैं, गारंटी नहीं देते। वे आत्मविश्वास दे सकते हैं, पर बिना काम के आत्मविश्वास कुछ नहीं बदलता। हथेली के स्वस्तिक का सबसे अच्छा उपयोग यह है कि आप उस स्थिरता जैसा व्यवहार करें जिसका वह प्रतीक है।",
      ),
      ),
    ],
    tip: p(
      "Verify the mark in daylight on both hands before believing it. Auspicious symbols should give direction and calm — never fear, and never a bill.",
      "निशान को दिन की रोशनी में दोनों हाथों पर जाँचें, फिर मानें। शुभ प्रतीक दिशा और शांति दें — डर कभी नहीं, और बिल कभी नहीं।",
    ),
  },
  {
    slug: "rudraksha-guide",
    cat: "ratna",
    title: p(
      "Rudraksha Guide: Which Mukhi for Which Purpose",
      "रुद्राक्ष गाइड: किस मुखी का क्या उपयोग",
    ),
    excerpt: p(
      "1 to 14 mukhi, the ruling planet and deity of each, how to identify a real bead, and why a ₹100 Rudraksha can work as well as a ₹10,000 one.",
      "1 से 14 मुखी, हर एक का स्वामी ग्रह और देवता, असली दाना कैसे पहचानें, और ₹100 का रुद्राक्ष ₹10,000 वाले जितना क्यों काम कर सकता है।",
    ),
    tags: {
      en: ["rudraksha", "mukhi rudraksha", "rudraksha benefits", "gemstones"],
      hi: ["रुद्राक्ष", "मुखी रुद्राक्ष", "रुद्राक्ष लाभ", "रत्न"],
    },
    date: "2026-11-03",
    mins: 8,
    intro: [
      p(
        "Rudraksha is the most accessible spiritual bead in India: cheap, durable and backed by a long tradition. It is also the most faked. This guide explains the mukhi system, the correct wearing method and the honest limits of any bead.",
        "रुद्राक्ष भारत का सबसे सुलभ आध्यात्मिक दाना है: सस्ता, टिकाऊ और लंबी परंपरा वाला। यह सबसे ज्यादा नकली भी बनाया जाता है। यह गाइड मुखी प्रणाली, सही धारण विधि और किसी भी दाने की ईमानदार सीमा बताएगी।",
      ),
      p(
        "You will learn which mukhi is traditionally linked with which planet and purpose, how to spot a machine-cut fake, and why the mantra and discipline matter more than the price tag.",
        "आप जानेंगे कि कौन सा मुखी पारंपरिक रूप से किस ग्रह और उद्देश्य से जुड़ा है, मशीन से कटा नकली कैसे पहचानें, और मंत्र व अनुशासन कीमत से ज्यादा क्यों मायने रखते हैं।",
      ),
    ],
    sections: [
      s(
        "What Mukhi Means",
        "मुखी का अर्थ",
      p(
        "Mukhi means 'face' — the number of grooves or lines running from top to bottom on a Rudraksha bead. A five-mukhi bead has five such lines. The mukhi count is the primary identifier, followed by size, shape and origin.",
        "मुखी का अर्थ 'चेहरा' है — रुद्राक्ष के दाने पर ऊपर से नीचे चलने वाली धारियों या रेखाओं की संख्या। पाँच मुखी दाने पर पाँच ऐसी रेखाएँ होती हैं। मुखी संख्या मुख्य पहचान है, फिर आकार, बनावट और उत्पत्ति।",
      ),
      p(
        "The traditional source is the Himalayan region and Indonesia. Nepali beads are usually larger and more textured; Indonesian beads are smaller and smoother. Both can be genuine. A bead's power is traditionally linked to its mukhi and mantra, not to its price.",
        "पारंपरिक स्रोत हिमालय क्षेत्र और इंडोनेशिया हैं। नेपाली दाने आमतौर पर बड़े और ज्यादा बनावटी; इंडोनेशियाई छोटे और चिकने। दोनों असली हो सकते हैं। दाने की शक्ति पारंपरिक रूप से मुखी और मंत्र से जुड़ी है, कीमत से नहीं।",
      ),
      ),
      s(
        "One to Five Mukhi",
        "एक से पाँच मुखी",
      p(
        "One mukhi is linked with Shiva and detached wisdom; it is rare and often expensive. Two mukhi is linked with Ardhanarishvara, unity and relationships. Three mukhi with Agni, confidence and digestion. Four mukhi with Brahma, creativity and learning. Five mukhi with Kalagni Rudra, health and general protection.",
        "एक मुखी शिव और वैराग्यपूर्ण ज्ञान से जुड़ा है; दुर्लभ और अक्सर महँगा। दो मुखी अर्धनारीश्वर, एकता और रिश्तों से। तीन मुखी अग्नि, आत्मविश्वास और पाचन से। चार मुखी ब्रह्मा, रचनात्मकता और शिक्षा से। पाँच मुखी कालाग्नि रुद्र, सेहत और सामान्य सुरक्षा से।",
      ),
      p(
        "The five-mukhi bead is the most common and the most recommended for beginners. It is considered safe, balancing and suitable for daily wear. A genuine five-mukhi bead at a fair price is a better start than an expensive one-mukhi of doubtful authenticity.",
        "पाँच मुखी दाना सबसे आम और शुरुआती लोगों के लिए सबसे अनुशंसित है। इसे सुरक्षित, संतुलित और रोज पहनने योग्य माना जाता है। उचित कीमत का असली पाँच मुखी, संदिग्ध असली एक मुखी से बेहतर शुरुआत है।",
      ),
      ),
      s(
        "Six to Fourteen Mukhi",
        "छह से चौदह मुखी",
      p(
        "Six mukhi: Kartikeya, focus and victory. Seven: Lakshmi, wealth and abundance. Eight: Ganesha, obstacles and beginnings. Nine: Durga, courage and protection. Ten: Vishnu, stability and duty. Eleven: Hanuman, strength and devotion. Twelve: Sun, leadership and vitality.",
        "छह मुखी: कार्तिकेय, फोकस और विजय। सात: लक्ष्मी, धन और समृद्धि। आठ: गणेश, बाधा और शुभारंभ। नौ: दुर्गा, साहस और सुरक्षा। दस: विष्णु, स्थिरता और कर्तव्य। ग्यारह: हनुमान, बल और भक्ति। बारह: सूर्य, नेतृत्व और जीवनशक्ति।",
      ),
      p(
        "Thirteen is linked with Indra and attraction; fourteen with Hanuman and fearlessness. Higher mukhis exist but are rare and often misrepresented. For most people, one to seven mukhi covers every practical need. Do not buy a fourteen-mukhi bead from a street stall without certification.",
        "तेरह इंद्र और आकर्षण से; चौदह हनुमान और निर्भयता से। इससे ऊँचे मुखी होते हैं पर दुर्लभ और अक्सर गलत बताए जाते हैं। ज्यादातर लोगों के लिए एक से सात मुखी हर व्यावहारिक जरूरत पूरी करते हैं। बिना प्रमाणन के सड़क के ठेले से चौदह मुखी न खरीदें।",
      ),
      ),
      s(
        "How to Identify a Real Bead",
        "असली दाना कैसे पहचानें",
      p(
        "A real Rudraksha has natural, irregular grooves, a rough surface and a slight variation between beads. Machine-cut fakes are perfectly uniform, too smooth and often have a seam. Soak a bead in water: a genuine bead may leave a faint brown tint, but colour alone is not proof.",
        "असली रुद्राक्ष में स्वाभाविक, अनियमित धारियाँ, खुरदरी सतह और दानों में थोड़ा अंतर होता है। मशीन से कटे नकली बहुत एक जैसे, बहुत चिकने और अक्सर जोड़ वाले होते हैं। दाने को पानी में भिगोएँ: असली दाना हल्का भूरा रंग छोड़ सकता है, पर सिर्फ रंग सबूत नहीं।",
      ),
      p(
        "The copper-coin test and the 'float in water' test are folklore, not reliable authentication. If you are paying a large amount, ask for a lab certificate and a return policy. For daily wear, a simple five-mukhi from a trusted seller is enough.",
        "तांबे के सिक्के की जाँच और 'पानी में तैरना' परीक्षण लोककथा हैं, भरोसेमंद प्रमाणन नहीं। बड़ी रकम दे रहे हैं तो लैब सर्टिफिकेट और वापसी नीति माँगें। रोज पहनने के लिए भरोसेमंद विक्रेता का साधारण पाँच मुखी काफी है।",
      ),
      ),
      s(
        "Wearing and Caring for It",
        "धारण और देखभाल",
      p(
        "Traditionally a Rudraksha is worn on a Monday or a Shivratri after soaking in Ganga water or clean water, applying sandalwood paste, and reciting 'Om Namah Shivaya' 108 times. A red or yellow thread, silver chain or gold chain are all acceptable.",
        "पारंपरिक रूप से रुद्राक्ष सोमवार या शिवरात्रि को गंगाजल या साफ पानी में भिगोकर, चंदन लगाकर, और 'ॐ नमः शिवाय' 108 बार जपकर धारण किया जाता है। लाल या पीला धागा, चाँदी की जंजीर या सोने की चेन — सब स्वीकार्य हैं।",
      ),
      p(
        "Clean it with clean water and a soft brush, avoid soap and perfume, and remove it before swimming or heavy work. More important than ritual is consistency: a bead worn with respect and a calm routine does more than an expensive bead worn carelessly.",
        "साफ पानी और मुलायम ब्रश से साफ करें, साबुन और परफ्यूम से बचाएँ, तैराकी या भारी काम से पहले उतारें। अनुष्ठान से ज्यादा नियमितता मायने रखती है: सम्मान और शांत दिनचर्या के साथ पहना सस्ता दाना लापरवाही से पहने महँगे दाने से ज्यादा करता है।",
      ),
      ),
    ],
    tip: p(
      "Start with a genuine five-mukhi. Learn the mantra, wear it consistently, and do not let anyone sell you fear. A bead supports discipline; it cannot replace it.",
      "असली पाँच मुखी से शुरुआत करें। मंत्र सीखें, नियम से पहनें, और किसी को डर न बेचने दें। दाना अनुशासन का सहारा है; उसकी जगह नहीं।",
    ),
  },
  {
    slug: "kuber-mantra-wealth",
    cat: "upay",
    title: p(
      "Kuber Mantra for Wealth: Method, Timing and Realistic Results",
      "धन के लिए कुबेर मंत्र: विधि, समय और यथार्थपरक परिणाम",
    ),
    excerpt: p(
      "The Kuber mantra, its correct pronunciation, the Friday method, and an honest look at what a mantra can and cannot do for your money.",
      "कुबेर मंत्र, सही उच्चारण, शुक्रवार की विधि, और एक ईमानदार नजर कि मंत्र पैसे के लिए क्या कर सकता है और क्या नहीं।",
    ),
    tags: {
      en: ["kuber mantra", "wealth mantra", "lakshmi kuber", "money upay"],
      hi: ["कुबेर मंत्र", "धन मंत्र", "लक्ष्मी कुबेर", "धन उपाय"],
    },
    date: "2026-11-02",
    mins: 7,
    intro: [
      p(
        "Kuber is the treasurer of the gods — the deity of stored wealth, not sudden lottery money. His mantra is popular because it is short, free and easy to start. It is also surrounded by exaggerated claims.",
        "कुबेर देवताओं के कोषाध्यक्ष हैं — संचित धन के देवता, अचानक लॉटरी के नहीं। उनका मंत्र छोटा, मुफ्त और शुरू करने में आसान होने के कारण लोकप्रिय है। इसके चारों ओर बढ़े-चढ़े दावे भी हैं।",
      ),
      p(
        "This guide gives the mantra, the pronunciation, the Friday method, the yantra connection and the realistic expectation: a mantra builds focus and discipline, and money follows discipline.",
        "यह गाइड मंत्र, उच्चारण, शुक्रवार की विधि, यंत्र संबंध और यथार्थपरक अपेक्षा बताएगी: मंत्र फोकस और अनुशासन बनाता है, और पैसा अनुशासन का पीछा करता है।",
      ),
    ],
    sections: [
      s(
        "The Mantra and Its Meaning",
        "मंत्र और उसका अर्थ",
      p(
        "The common Kuber mantra is 'Om Yakshaya Kuberaya Vaishravanaya Dhanadhanyadi Padayeh Dhana Dhanya Samruddhim Me Dehi Dapaya Swaha'. A shorter bija form is 'Om Shreem Kuberaya Namah'. Both are traditional; the shorter one is easier for beginners.",
        "सामान्य कुबेर मंत्र है 'ॐ यक्षाय कुबेराय वैश्रवणाय धनधान्यादि पदयेः धन धान्य समृद्धिं मे देहि दापय स्वाहा'। छोटा बीज रूप 'ॐ श्रीं कुबेराय नमः' है। दोनों पारंपरिक हैं; छोटा शुरुआती लोगों के लिए आसान।",
      ),
      p(
        "The mantra addresses Kuber as Yaksha, Vaishravana and the lord of wealth and grain. It asks for sufficiency — dhana and dhanya — not for endless accumulation. That distinction matters: the traditional prayer is for enough, not for everything.",
        "मंत्र कुबेर को यक्ष, वैश्रवण और धन-धान्य के स्वामी के रूप में संबोधित करता है। यह पर्याप्तता माँगता है — धन और धान्य — अंतहीन संचय नहीं। यह अंतर मायने रखता है: पारंपरिक प्रार्थना इतना माँगती है कि काम चले, सब कुछ नहीं।",
      ),
      ),
      s(
        "The Friday Method",
        "शुक्रवार की विधि",
      p(
        "Traditionally the Kuber mantra is recited on Fridays, ideally in the morning after a bath, facing north or east. Light a diya, offer yellow flowers or a little turmeric, and recite 108 times on a mala. Keep a clean notebook to write your income and expenses that day.",
        "पारंपरिक रूप से कुबेर मंत्र शुक्रवार को, स्नान के बाद सुबह, उत्तर या पूर्व मुख करके जपा जाता है। दीया जलाएँ, पीले फूल या थोड़ी हल्दी अर्पित करें, और माला पर 108 बार जपें। उस दिन आय-खर्च लिखने के लिए साफ डायरी रखें।",
      ),
      p(
        "The notebook is not a ritual add-on; it is the actual wealth practice. A mantra without tracking becomes superstition. A mantra with tracking becomes a weekly money review — and that is where most financial improvement begins.",
        "डायरी अनुष्ठान का अतिरिक्त हिस्सा नहीं; यही असली धन अभ्यास है। बिना हिसाब के मंत्र अंधविश्वास बन जाता है। हिसाब के साथ मंत्र साप्ताहिक धन समीक्षा बन जाता है — और ज्यादातर आर्थिक सुधार वहीं से शुरू होता है।",
      ),
      ),
      s(
        "Kuber Yantra and Placement",
        "कुबेर यंत्र और स्थापना",
      p(
        "A Kuber yantra is traditionally placed in the north or north-east of the home or shop, near the cash box or accounts. It should be clean, at eye level or slightly above, and not in a bathroom or bedroom.",
        "कुबेर यंत्र पारंपरिक रूप से घर या दुकान के उत्तर या उत्तर-पूर्व में, गल्ले या हिसाब की जगह के पास रखा जाता है। यह साफ, आँख के स्तर पर या थोड़ा ऊपर हो, और शौचालय या शयनकक्ष में न हो।",
      ),
      p(
        "Do not buy an expensive yantra as a substitute for fixing your accounts. A ₹50 printed yantra with a clean ledger is more useful than a silver one with pending bills. The yantra is a reminder of order; order is the actual energy.",
        "अपने हिसाब ठीक करने के विकल्प के रूप में महँगा यंत्र न खरीदें। साफ बहीखाते के साथ ₹50 का छपा यंत्र बकाया बिलों के साथ चाँदी के यंत्र से ज्यादा उपयोगी है। यंत्र व्यवस्था की याद दिलाता है; व्यवस्था ही असली ऊर्जा है।",
      ),
      ),
      s(
        "What the Mantra Can and Cannot Do",
        "मंत्र क्या कर सकता है और क्या नहीं",
      p(
        "A mantra can build focus, calm money anxiety and create a weekly habit of gratitude and review. It cannot fix a bad business model, recover a scam loss or replace a salary. If a seller promises 'mantra se paisa barsega', that is marketing.",
        "मंत्र फोकस बना सकता है, पैसे की चिंता शांत कर सकता है, और कृतज्ञता व समीक्षा की साप्ताहिक आदत बना सकता है। यह खराब बिजनेस मॉडल ठीक नहीं कर सकता, ठगी का नुकसान नहीं लौटा सकता, नौकरी की जगह नहीं ले सकता। जो विक्रेता 'मंत्र से पैसा बरसेगा' का वादा करे, वह मार्केटिंग है।",
      ),
      p(
        "The realistic formula is mantra + budget + skill + follow-up. The mantra keeps you calm while the other three do the work. That is not a lesser reading; it is the reading that actually changes bank balances.",
        "यथार्थपरक सूत्र है मंत्र + बजट + हुनर + फॉलो-अप। मंत्र आपको शांत रखता है जबकि बाकी तीन काम करते हैं। यह छोटा पाठ नहीं; यही पाठ बैंक बैलेंस बदलता है।",
      ),
      ),
      s(
        "A Simple Weekly Practice",
        "सरल साप्ताहिक अभ्यास",
      p(
        "Friday morning: 108 repetitions, then ten minutes with the ledger. Write what came in, what went out, and one bill to follow up. Sunday evening: one hour of skill learning or a small business task. Repeat for eight weeks before judging results.",
        "शुक्रवार सुबह: 108 जप, फिर बहीखाते के साथ दस मिनट। लिखें क्या आया, क्या गया, और कौन सा बिल फॉलो-अप चाहिए। रविवार शाम: एक घंटा हुनर सीखने या छोटे व्यापार के काम में। नतीजे आँकने से पहले आठ हफ्ते दोहराएँ।",
      ),
      p(
        "If nothing changes after eight weeks, change the plan, not the deity. Maybe the income needs a new skill, maybe expenses need a hard cut, maybe a client needs to be dropped. The mantra's job is to keep you steady while you make those decisions.",
        "आठ हफ्ते बाद कुछ न बदले तो योजना बदलें, भगवान नहीं। शायद आय को नया हुनर चाहिए, खर्च को सख्त कटौती, या किसी ग्राहक को छोड़ना। मंत्र का काम है उन फैसलों के समय आपको स्थिर रखना।",
      ),
      ),
    ],
    tip: p(
      "Recite on Friday, then open the ledger. Kuber is the god of stored wealth — so store, track and protect what you already earn before asking for more.",
      "शुक्रवार को जप करें, फिर बहीखाता खोलें। कुबेर संचित धन के देवता हैं — इसलिए ज्यादा माँगने से पहले जो कमाया है उसे संचित, हिसाब और सुरक्षित करें।",
    ),
  },
  {
    slug: "nazar-dosh-upay",
    cat: "upay",
    title: p(
      "Nazar Dosh: Symptoms, Logic and Simple Protection Upay",
      "नजर दोष: लक्षण, तर्क और सरल सुरक्षा उपाय",
    ),
    excerpt: p(
      "Why does everything go wrong after a good phase? The traditional answer is nazar. Here is the psychological logic, the common signs, and simple, non-fear-based remedies.",
      "अच्छा दौर आने के बाद सब कुछ बिगड़ने लगे तो? पारंपरिक जवाब नजर है। मनोवैज्ञानिक तर्क, आम संकेत और डर-रहित सरल उपाय।",
    ),
    tags: {
      en: ["nazar dosh", "evil eye", "nazar utarna", "protection upay"],
      hi: ["नजर दोष", "बुरी नजर", "नजर उतारना", "सुरक्षा उपाय"],
    },
    date: "2026-11-01",
    mins: 7,
    intro: [
      p(
        "Nazar — the evil eye — is the most universal folk belief in India. A child falls sick after a compliment, a business dips after a good month, a wedding has a sudden argument. The explanation people reach for is nazar.",
        "नजर — बुरी नजर — भारत की सबसे सार्वभौमिक लोक मान्यता है। तारीफ के बाद बच्चा बीमार, अच्छे महीने के बाद व्यापार गिर, शादी में अचानक झगड़ा। लोग जो कारण खोजते हैं वह नजर है।",
      ),
      p(
        "This guide treats nazar respectfully but honestly: what the tradition says, the psychological mechanism behind it, the common signs, and simple remedies that cost almost nothing and harm no one.",
        "यह गाइड नजर को सम्मान से पर ईमानदारी से देखती है: परंपरा क्या कहती है, इसके पीछे मनोवैज्ञानिक तंत्र, आम संकेत, और ऐसे सरल उपाय जो लगभग मुफ्त हैं और किसी को नुकसान नहीं देते।",
      ),
    ],
    sections: [
      s(
        "What the Tradition Says",
        "परंपरा क्या कहती है",
      p(
        "Nazar is described as the harmful effect of an envious or overly attached gaze. Classical texts mention drishti dosha and prescribe protective practices: black thread, lemon and chilli, alum, mustard seeds, and salt. Every region has its own version.",
        "नजर को ईर्ष्यालु या अत्यधिक आसक्त दृष्टि का हानिकारक प्रभाव बताया जाता है। शास्त्रीय ग्रंथ दृष्टि दोष का उल्लेख करते हैं और काले धागे, नींबू-मिर्ची, फिटकरी, राई और नमक जैसे सुरक्षात्मक उपाय बताते हैं। हर क्षेत्र का अपना रूप है।",
      ),
      p(
        "The important detail: traditional nazar remedies are almost always about removal and return, not about punishing anyone. You do not need to know who cast the eye. The practice is to release the heaviness and return to normal life.",
        "जरूरी बात: पारंपरिक नजर उपाय लगभग हमेशा हटाने और लौटाने के बारे में हैं, किसी को सजा देने के बारे में नहीं। आपको यह जानने की जरूरत नहीं कि किसने नजर डाली। अभ्यास है बोझ छोड़कर सामान्य जीवन में लौटना।",
      ),
      ),
      s(
        "The Psychological Logic",
        "मनोवैज्ञानिक तर्क",
      p(
        "Nazar often follows a public good phase: a promotion, a wedding, a new house, a healthy baby. That is exactly when attention, advice and comparison increase. The 'symptoms' — sleep loss, irritability, arguments — are also normal responses to sudden change and social pressure.",
        "नजर अक्सर सार्वजनिक अच्छे दौर के बाद आती है: प्रमोशन, शादी, नया घर, स्वस्थ बच्चा। ठीक तभी ध्यान, सलाह और तुलना बढ़ती है। 'लक्षण' — नींद की कमी, चिड़चिड़ापन, झगड़े — अचानक बदलाव और सामाजिक दबाव की सामान्य प्रतिक्रिया भी हैं।",
      ),
      p(
        "Believing in nazar can help by giving a name to diffuse anxiety, and it can hurt by making people secretive, fearful and dependent on a self-appointed healer. The useful middle path is to take the feeling seriously without handing over your power or your money.",
        "नजर पर भरोसा फैली चिंता को नाम देकर मदद कर सकता है, और लोगों को गुप्त, डरपोक और स्वयंभू उपचारक पर निर्भर बनाकर नुकसान भी। काम का मध्य मार्ग है भावना को गंभीरता से लेना, पर अपनी शक्ति या पैसा किसी को न सौंपना।",
      ),
      ),
      s(
        "Common Signs People Report",
        "लोग जो आम संकेत बताते हैं",
      p(
        "Frequent yawning, sudden fatigue, disturbed sleep, a heavy feeling after meeting someone, repeated small accidents, or a run of arguments at home. In business: a sudden drop after a good month, or repeated payment delays from otherwise reliable clients.",
        "बार-बार जम्हाई, अचानक थकान, नींद में गड़बड़ी, किसी से मिलने के बाद भारीपन, बार-बार छोटी दुर्घटनाएँ, या घर में लगातार झगड़े। व्यापार में: अच्छे महीने के बाद अचानक गिरावट, या भरोसेमंद ग्राहकों से बार-बार भुगतान में देरी।",
      ),
      p(
        "None of these are proof of nazar. They are also signs of poor sleep, anaemia, stress, infection or a cash-flow problem. Rule out the boring causes first. A doctor and an accountant solve more 'nazar' cases than any ritual.",
        "इनमें से कोई भी नजर का सबूत नहीं। ये खराब नींद, खून की कमी, तनाव, संक्रमण या कैश फ्लो की समस्या के संकेत भी हैं। पहले उबाऊ कारणों को बाहर करें। डॉक्टर और अकाउंटेंट किसी अनुष्ठान से ज्यादा 'नजर' के मामले ठीक करते हैं।",
      ),
      ),
      s(
        "Simple Protection Upay",
        "सरल सुरक्षा उपाय",
      p(
        "The most common folk remedy is to rotate a lemon with a few green chillies around the person or place, then discard it outside. Alum (phitkari) in water, a pinch of salt over the shoulder, and a black thread on the wrist are equally common. None of these cause harm.",
        "सबसे आम लोक उपाय है नींबू में कुछ हरी मिर्ची लगाकर व्यक्ति या जगह के चारों ओर घुमाकर बाहर फेंक देना। पानी में फिटकरी, कंधे के ऊपर चुटकी नमक, और कलाई पर काला धागा भी उतने ही आम हैं। इनमें से कोई नुकसान नहीं करता।",
      ),
      p(
        "A stronger practice is social hygiene: do not announce every good thing immediately, keep one private circle, share news after it stabilises, and avoid people who constantly compare. Protecting your peace is a form of protection from nazar.",
        "इससे मजबूत अभ्यास सामाजिक स्वच्छता है: हर अच्छी बात तुरंत न बताएँ, एक निजी दायरा रखें, खबर स्थिर होने के बाद साझा करें, और लगातार तुलना करने वालों से दूर रहें। अपनी शांति बचाना नजर से बचाव का एक रूप है।",
      ),
      ),
      s(
        "When to See a Professional",
        "डॉक्टर कब दिखाएँ",
      p(
        "If a child has fever, weight loss, persistent crying or developmental concerns, see a paediatrician. If an adult has months of low mood, panic or sleep loss, see a doctor or therapist. Nazar upay can run alongside treatment, but it must never replace it.",
        "बच्चे को बुखार, वजन घटना, लगातार रोना या विकास की चिंता हो तो बाल रोग विशेषज्ञ को दिखाएँ। वयस्क में महीनों तक उदासी, घबराहट या नींद की कमी हो तो डॉक्टर या थेरेपिस्ट। नजर उपाय इलाज के साथ चल सकते हैं, उसकी जगह कभी नहीं।",
      ),
      p(
        "The healthiest attitude to nazar is this: keep the ritual if it comforts you, drop the fear, and keep your agency. No one's gaze can decide your life unless you hand them that power.",
        "नजर के प्रति सबसे सेहतमंद रवैया यह है: अगर अनुष्ठान सांत्वना देता है तो रखें, डर छोड़ें, और अपनी स्वतंत्रता रखें। कोई किसी की नजर आपकी जिंदगी तय नहीं कर सकती, जब तक आप वह शक्ति उसे न सौंपें।",
      ),
      ),
    ],
    tip: p(
      "Rule out medical and money causes first. Then use the simple upay that comforts you, keep good news private for a while, and never pay large sums to remove a fear.",
      "पहले मेडिकल और पैसे के कारण बाहर करें। फिर जो सरल उपाय सांत्वना दे वह करें, अच्छी खबर कुछ समय निजी रखें, और डर हटाने के लिए बड़ी रकम कभी न दें।",
    ),
  },
];
