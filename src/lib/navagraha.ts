import type { Bi } from "./i18n";

/**
 * Reference data for the two knowledge hubs:
 *   /graha — the nine Navagraha and the twelve rashi lords
 *   /ratna — the nine primary gemstones and the rashi-wise traditional gem
 *
 * Everything here is presented as classical/traditional belief, not as a
 * scientific claim. Wording stays descriptive ("is associated with") and avoids
 * promises about wealth, health or marriage.
 */

export interface GrahaInfo {
  key: string;
  symbol: string;
  name: Bi;
  english: string;
  day: Bi;
  gem: Bi;
  /** Rashis this graham rules in classical Jyotish. Empty for Rahu/Ketu. */
  rashiKeys: string[];
  theme: Bi;
  detail: Bi;
  /** Related published blog slug used for the "read more" link. */
  blog: string;
}

export const GRAHAS: GrahaInfo[] = [
  {
    key: "surya",
    symbol: "☉",
    name: { en: "Surya", hi: "सूर्य" },
    english: "Sun",
    day: { en: "Sunday", hi: "रविवार" },
    gem: { en: "Ruby (Manik)", hi: "माणिक" },
    rashiKeys: ["simha"],
    theme: { en: "Confidence, father, public standing", hi: "आत्मविश्वास, पिता और पद-प्रतिष्ठा" },
    detail: {
      en: "Classical Jyotish reads the Sun as the karaka of the soul, self-worth and leadership. Its sign and house are studied for confidence, the father's role and public standing.",
      hi: "शास्त्रीय ज्योतिष में सूर्य को आत्मा, आत्मविश्वास और नेतृत्व का कारक माना जाता है। कुंडली में उसकी राशि और भाव से आत्मबल, पिता से संबंध और समाज में पहचान को समझने की पारंपरिक कोशिश की जाती है।",
    },
    blog: "grahan-dosh-kundli",
  },
  {
    key: "chandra",
    symbol: "☾",
    name: { en: "Chandra", hi: "चंद्र" },
    english: "Moon",
    day: { en: "Monday", hi: "सोमवार" },
    gem: { en: "Pearl (Moti)", hi: "मोती" },
    rashiKeys: ["karka"],
    theme: { en: "Mind, emotions, mother", hi: "मन, भावना और माता" },
    detail: {
      en: "The Moon is the karaka of the mind, emotional patterns and the mother. A strong Moon is traditionally linked with steadiness of mood, sleep and the ability to nurture.",
      hi: "चंद्र को मन, भावनाओं और माता का कारक माना जाता है। परंपरा में मजबूत चंद्रमा को मन की स्थिरता, नींद और अपनापन निभाने की क्षमता से जोड़ा जाता है।",
    },
    blog: "grahan-dosh-kundli",
  },
  {
    key: "mangal",
    symbol: "♂",
    name: { en: "Mangal", hi: "मंगल" },
    english: "Mars",
    day: { en: "Tuesday", hi: "मंगलवार" },
    gem: { en: "Red Coral (Moonga)", hi: "मूंगा" },
    rashiKeys: ["mesha", "vrishchika"],
    theme: { en: "Courage, energy, competition", hi: "साहस, ऊर्जा और प्रतिस्पर्धा" },
    detail: {
      en: "Mars is associated with courage, physical energy and the will to compete. In matching and marriage discussions, its placement is also read through the traditional Mangal Dosha lens.",
      hi: "मंगल को साहस, शारीरिक ऊर्जा और प्रतिस्पर्धा की भावना से जोड़ा जाता है। विवाह और मिलान की चर्चा में इसकी स्थिति को पारंपरिक मंगल दोष के नज़रिए से भी देखा जाता है।",
    },
    blog: "mangal-dosh-truth",
  },
  {
    key: "budh",
    symbol: "☿",
    name: { en: "Budh", hi: "बुध" },
    english: "Mercury",
    day: { en: "Wednesday", hi: "बुधवार" },
    gem: { en: "Emerald (Panna)", hi: "पन्ना" },
    rashiKeys: ["mithuna", "kanya"],
    theme: { en: "Intellect, speech, trade", hi: "बुद्धि, वाणी और व्यापार" },
    detail: {
      en: "Mercury governs calculation, language and commercial sense. Its placement is studied for learning style, communication and the practical side of decision-making.",
      hi: "बुध को गणना, भाषा और व्यापारिक समझ का ग्रह माना जाता है। इसकी स्थिति से सीखने का तरीका, बोलचाल और निर्णय लेने का व्यावहारिक पक्ष समझा जाता है।",
    },
    blog: "numerology-palm-combo",
  },
  {
    key: "guru",
    symbol: "♃",
    name: { en: "Guru", hi: "गुरु" },
    english: "Jupiter",
    day: { en: "Thursday", hi: "गुरुवार" },
    gem: { en: "Yellow Sapphire (Pukhraj)", hi: "पुखराज" },
    rashiKeys: ["dhanu", "meena"],
    theme: { en: "Knowledge, marriage, children", hi: "ज्ञान, विवाह और संतान" },
    detail: {
      en: "Jupiter is the traditional karaka of wisdom, ethics, marriage and children. A well-placed Jupiter is read as patience, guidance and a sense of direction rather than instant luck.",
      hi: "गुरु को ज्ञान, नैतिकता, विवाह और संतान का पारंपरिक कारक माना जाता है। अच्छी स्थिति में गुरु को तुरंत भाग्य नहीं, बल्कि धैर्य, मार्गदर्शन और दिशा की समझ से जोड़ा जाता है।",
    },
    blog: "raj-yog-kundli",
  },
  {
    key: "shukra",
    symbol: "♀",
    name: { en: "Shukra", hi: "शुक्र" },
    english: "Venus",
    day: { en: "Friday", hi: "शुक्रवार" },
    gem: { en: "Diamond (Heera)", hi: "हीरा" },
    rashiKeys: ["vrishabha", "tula"],
    theme: { en: "Love, beauty, comfort", hi: "प्रेम, सौंदर्य और सुख" },
    detail: {
      en: "Venus is linked with affection, aesthetics and the enjoyment of comfort. Its placement is read for relationship style, taste and how a person values pleasure and balance.",
      hi: "शुक्र को स्नेह, सौंदर्य और सुख-सुविधा से जोड़ा जाता है। इसकी स्थिति से रिश्तों का अंदाज़, पसंद और सुख-संतुलन को कितना महत्व दिया जाता है, यह समझा जाता है।",
    },
    blog: "raj-yog-kundli",
  },
  {
    key: "shani",
    symbol: "♄",
    name: { en: "Shani", hi: "शनि" },
    english: "Saturn",
    day: { en: "Saturday", hi: "शनिवार" },
    gem: { en: "Blue Sapphire (Neelam)", hi: "नीलम" },
    rashiKeys: ["makara", "kumbha"],
    theme: { en: "Discipline, patience, karmic lessons", hi: "अनुशासन, धैर्य और कर्म" },
    detail: {
      en: "Saturn is the karaka of time, discipline and consequences. Sade Sati and Saturn return are traditional timing tools, not verdicts; they are usually read as periods that reward patience and structure.",
      hi: "शनि को समय, अनुशासन और कर्म के परिणाम का कारक माना जाता है। साढ़े साती और शनि की वापसी समय देखने के पारंपरिक तरीके हैं, कोई फैसला नहीं; इन्हें अक्सर धैर्य और व्यवस्था माँगने वाला दौर माना जाता है।",
    },
    blog: "sade-sati-upay",
  },
  {
    key: "rahu",
    symbol: "☊",
    name: { en: "Rahu", hi: "राहु" },
    english: "North Node",
    day: { en: "No fixed weekday", hi: "कोई निश्चित वार नहीं" },
    gem: { en: "Hessonite (Gomed)", hi: "गोमेद" },
    rashiKeys: [],
    theme: { en: "Ambition, confusion, sudden turns", hi: "महत्वाकांक्षा, भ्रम और अचानक मोड़" },
    detail: {
      en: "Rahu is a chhaya graha, not a visible planet. Traditional texts associate it with ambition, fascination, confusion and unexpected changes rather than a fixed personality.",
      hi: "राहु कोई दिखने वाला ग्रह नहीं, बल्कि छाया ग्रह माना जाता है। पारंपरिक ग्रंथ इसे महत्वाकांक्षा, आकर्षण, भ्रम और अचानक बदलावों से जोड़ते हैं, किसी स्थिर स्वभाव से नहीं।",
    },
    blog: "rahu-ketu-bhram-mukti",
  },
  {
    key: "ketu",
    symbol: "☋",
    name: { en: "Ketu", hi: "केतु" },
    english: "South Node",
    day: { en: "No fixed weekday", hi: "कोई निश्चित वार नहीं" },
    gem: { en: "Cat's Eye (Lahasunia)", hi: "लहसुनिया" },
    rashiKeys: [],
    theme: { en: "Detachment, intuition, closure", hi: "वैराग्य, अंतर्ज्ञान और समापन" },
    detail: {
      en: "Ketu is the second chhaya graha. It is traditionally read as detachment, spiritual instinct and the ability to let go, especially when Rahu-Ketu are studied as an axis.",
      hi: "केतु दूसरा छाया ग्रह है। परंपरा में इसे वैराग्य, आंतरिक समझ और छोड़ने की क्षमता से जोड़ा जाता है, खासकर जब राहु-केतु को एक अक्ष के रूप में देखा जाता है।",
    },
    blog: "rahu-ketu-karmic-axis",
  },
];

export interface RatnaInfo {
  key: string;
  name: Bi;
  english: string;
  graha: Bi;
  grahaKey: string;
  /** Rashis traditionally associated with the gem. Empty for Rahu/Ketu gems. */
  rashis: string[];
  /** CSS background used for the small gem illustration. */
  color: string;
  theme: Bi;
  note: Bi;
  /** Related published blog slug. */
  blog: string;
}

export const RATNAS: RatnaInfo[] = [
  {
    key: "manik",
    name: { en: "Manik", hi: "माणिक" },
    english: "Ruby",
    graha: { en: "Surya (Sun)", hi: "सूर्य" },
    grahaKey: "surya",
    rashis: ["simha"],
    color: "radial-gradient(circle at 32% 28%, #ffb3b3, #e02424 45%, #7f1010 100%)",
    theme: { en: "Confidence and identity", hi: "आत्मविश्वास और पहचान" },
    note: {
      en: "The red ruby is traditionally linked with the Sun.",
      hi: "लाल रंग का माणिक पारंपरिक रूप से सूर्य से जोड़ा जाता है।",
    },
    blog: "ratna-vigyan-sahi-ratna",
  },
  {
    key: "moti",
    name: { en: "Moti", hi: "मोती" },
    english: "Pearl",
    graha: { en: "Chandra (Moon)", hi: "चंद्र" },
    grahaKey: "chandra",
    rashis: ["karka"],
    color: "radial-gradient(circle at 32% 28%, #ffffff, #e7e5e4 50%, #a8a29e 100%)",
    theme: { en: "Calm mind and emotional balance", hi: "मन की शांति और भावनात्मक संतुलन" },
    note: {
      en: "The pearl is traditionally associated with the Moon.",
      hi: "मोती को पारंपरिक रूप से चंद्र का रत्न माना जाता है।",
    },
    blog: "ratna-dharan-vidhi",
  },
  {
    key: "moonga",
    name: { en: "Moonga", hi: "मूंगा" },
    english: "Red Coral",
    graha: { en: "Mangal (Mars)", hi: "मंगल" },
    grahaKey: "mangal",
    rashis: ["mesha", "vrishchika"],
    color: "radial-gradient(circle at 32% 28%, #ffb08a, #f05a28 45%, #9a2c0f 100%)",
    theme: { en: "Courage and energy", hi: "साहस और ऊर्जा" },
    note: {
      en: "Red coral is the traditional gem of Mars.",
      hi: "लाल मूंगा मंगल का पारंपरिक रत्न माना जाता है।",
    },
    blog: "ratna-vigyan-sahi-ratna",
  },
  {
    key: "panna",
    name: { en: "Panna", hi: "पन्ना" },
    english: "Emerald",
    graha: { en: "Budh (Mercury)", hi: "बुध" },
    grahaKey: "budh",
    rashis: ["mithuna", "kanya"],
    color: "radial-gradient(circle at 32% 28%, #a7f3d0, #10b981 45%, #065f46 100%)",
    theme: { en: "Intellect, speech and trade", hi: "बुद्धि, वाणी और व्यापार" },
    note: {
      en: "The green emerald is traditionally associated with Mercury.",
      hi: "हरे पन्ने को पारंपरिक रूप से बुध का रत्न माना जाता है।",
    },
    blog: "ratna-vigyan-sahi-ratna",
  },
  {
    key: "pukhraj",
    name: { en: "Pukhraj", hi: "पुखराज" },
    english: "Yellow Sapphire",
    graha: { en: "Guru (Jupiter)", hi: "गुरु" },
    grahaKey: "guru",
    rashis: ["dhanu", "meena"],
    color: "radial-gradient(circle at 32% 28%, #fef3c7, #f59e0b 45%, #92400e 100%)",
    theme: { en: "Knowledge, marriage and children", hi: "ज्ञान, विवाह और संतान" },
    note: {
      en: "Yellow sapphire is the traditional gem of Jupiter.",
      hi: "पीले पुखराज को पारंपरिक रूप से गुरु का रत्न माना जाता है।",
    },
    blog: "ratna-dharan-vidhi",
  },
  {
    key: "heera",
    name: { en: "Heera", hi: "हीरा" },
    english: "Diamond",
    graha: { en: "Shukra (Venus)", hi: "शुक्र" },
    grahaKey: "shukra",
    rashis: ["vrishabha", "tula"],
    color: "radial-gradient(circle at 32% 28%, #ffffff, #e0f2fe 45%, #7dd3fc 100%)",
    theme: { en: "Love, beauty and art", hi: "प्रेम, सौंदर्य और कला" },
    note: {
      en: "Diamond is associated with Venus; white sapphire or opal are often described as gentler alternatives.",
      hi: "हीरा शुक्र से जोड़ा जाता है; सफेद पुखराज या ओपल को अक्सर हल्के विकल्प के रूप में बताया जाता है।",
    },
    blog: "ratna-vigyan-sahi-ratna",
  },
  {
    key: "neelam",
    name: { en: "Neelam", hi: "नीलम" },
    english: "Blue Sapphire",
    graha: { en: "Shani (Saturn)", hi: "शनि" },
    grahaKey: "shani",
    rashis: ["makara", "kumbha"],
    color: "radial-gradient(circle at 32% 28%, #bfdbfe, #2563eb 45%, #1e3a8a 100%)",
    theme: { en: "Discipline, patience and karma", hi: "अनुशासन, धैर्य और कर्म" },
    note: {
      en: "Blue sapphire is the traditional gem of Saturn; classical guidance asks for a careful chart check before wearing it.",
      hi: "नीलम को शनि का पारंपरिक रत्न माना जाता है; पुरानी सलाह इसे धारण करने से पहले कुंडली की सावधानी से जाँच करने की है।",
    },
    blog: "ratna-dharan-vidhi",
  },
  {
    key: "gomed",
    name: { en: "Gomed", hi: "गोमेद" },
    english: "Hessonite",
    graha: { en: "Rahu", hi: "राहु" },
    grahaKey: "rahu",
    rashis: [],
    color: "radial-gradient(circle at 32% 28%, #fcd9b6, #c2410c 45%, #7c2d12 100%)",
    theme: { en: "Finding direction through confusion", hi: "भ्रम से दिशा खोजना" },
    note: {
      en: "Hessonite is linked with Rahu; its suitability is traditionally judged from the birth chart.",
      hi: "गोमेद राहु से जुड़ा रत्न है; इसकी उपयुक्तता पारंपरिक रूप से कुंडली से देखी जाती है।",
    },
    blog: "ratna-vigyan-sahi-ratna",
  },
  {
    key: "lahasunia",
    name: { en: "Lahasunia", hi: "लहसुनिया" },
    english: "Cat's Eye",
    graha: { en: "Ketu", hi: "केतु" },
    grahaKey: "ketu",
    rashis: [],
    color: "radial-gradient(circle at 32% 28%, #fef9c3, #a3a30f 45%, #4d4d05 100%)",
    theme: { en: "Intuition and detachment", hi: "अंतर्ज्ञान और वैराग्य" },
    note: {
      en: "Cat's eye is the traditional gem of Ketu; it is usually discussed with an experienced astrologer first.",
      hi: "लहसुनिया को केतु का पारंपरिक रत्न माना जाता है; इस पर चर्चा पहले अनुभवी ज्योतिषी से करने की सलाह दी जाती है।",
    },
    blog: "ratna-dharan-vidhi",
  },
];
