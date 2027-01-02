/**
 * free3 free-preview copy.
 *
 * A single, continuous Hindi preview (no section bars) composed from the same
 * deterministic report the paid PDF uses: hand shape, thumb, the life/head
 * join, fate/wealth/heart lines, the Guru/Sun/Venus/Saturn mounts and the
 * money triangle. No extra AI call is made, so the copy is stable for a
 * reading and identical on the server and the client.
 *
 * The free preview deliberately stops at "what" and "when roughly": the exact
 * age, the remedy and the partner details stay locked for the Pro report.
 * Total copy is kept under 380 words.
 */
import type { PalmReport } from "./palm";
import type { AdvancedChart } from "./astro/types";
import { PDF_PRICE } from "./flags";
import { buildProQA, matchProQA } from "./pro-qa";
import { focusOption } from "./focus";
import { dailyHoroscope, hashString, rashiAt } from "./content";

/** One "special sign" / "kundli signal" line shown below the free preview. */
export interface Free3Point {
  title: string;
  body: string;
  pro: string;
}

export interface Free3Content {
  paragraphs: string[];
  lockedHeading: string;
  bullets: { title: string; body: string }[];
  twentyPercent: string;
  cta: string;
  /** Three free "विशेष चिह्न" shown here; the caution marks stay locked in Pro. */
  signs: Free3Point[];
  signsLocked: number;
  signsHeading: string;
  signsFooter: string;
  /** Four kundli signals: real yogas first, then the money/peak timing. */
  kundli: Free3Point[];
  kundliLocked: number;
  kundliHeading: string;
  kundliFooter: string;
  /** Headline life-area scores (combined into a single line in the preview). */
  scores: { label: string; value: number }[];
  /** Today's lucky strip for the reader's Moon sign. */
  lucky: { number: number; color: string; day: string };
  /** Two-line daily rashifal for the reader's Moon sign. */
  rashifalToday: string;
  /** Strongest challenging yoga ("" when the chart has none). */
  rukawatBadge: string;
  /** One free mini remedy tied to the strongest obstacle. */
  miniUpay: string;
  /** Prefilled first line for the WhatsApp share button. */
  shareHook: string;
  /** Peak-money golden phase label, e.g. "36–40 वर्ष". */
  goldenPhase: string;
  /** Concrete dasha date teaser (current → next mahadasha). */
  dateTeaser: string;
  /** One-line marriage-timing teaser from the palm timing years. */
  partnerLine: string;
  /** Direct answer for the concern the reader picked on the form ("" if none). */
  focusAnswer: string;
  /** Three brief answers matched to the reader's chosen concern. */
  focusQuestions: { q: string; a: string }[];
  /** Brief answer to the reader's own typed question (null when none). */
  customQA: { q: string; a: string } | null;
  /** Age-appropriate study/friendship guidance for readers under 18
   *  (exam, memory + its cause, field, friendship, sports, early-love advice).
   *  Empty for adults. */
  childPoints: { title: string; body: string }[];
  /** सिर्फ़ 10 of the 20 personal statements — वही जो इस कुंडली/हथेली से
   *  सबसे ज़्यादा मेल खाते हैं, हर user के लिए अलग क्रम में, नाम के साथ।
   *  बाकी 10 और personalPoints अब free में नहीं दिखते (Pro में रहते हैं) —
   *  free पेट नहीं भरता, Pro लेने की वजह बनी रहती है। */
  matchedPoints: string[];
  /** 10 locked "Pro mein kya milega" teaser points shown at the end of the
   *  free report. The marriage teaser becomes a study-obstacle teaser for
   *  readers under 18. */
  teaserPoints: { title: string; body: string }[];
  /** Four personal-trait statements (lagna 2 + rashi 2). PRO-only now:
   *  kept in the payload for the Pro report, no longer rendered free. */
  personalPoints: string[];
  /** Numerology root number (मूलांक) from the birth day, 1–9. */
  mulank: number;
  /** One free मूलांक point: "आपका मूलांक N (ग्रह) है — <एक पंक्ति स्वभाव>".
   *  The full मूलांक/भाग्यांक analysis stays in Pro. */
  mulankLine: string;
}

/** Short, printable meaning for each palm sign (kept out of the long JSON text). */
const SIGN_SHORT: Record<string, string> = {
  trident: "भाग्य या सूर्य रेखा के अंत में त्रिशूल — जीवन के उत्तरार्ध में धन, यश और सम्मान का संकेत।",
  fish: "हथेली के आधार पर मत्स्य — समृद्धि, पुण्य और वृद्धावस्था में सुख।",
  star: "गुरु या सूर्य पर्वत पर तारा — अपनी मेहनत से अचानक उन्नति और पहचान।",
  lotus: "कमल चिह्न — कलात्मक, उदार स्वभाव और आंतरिक शांति।",
  square: "जीवन रेखा पर रक्षक वर्ग — संकट में बचाव का चिह्न।",
  flag: "ध्वज चिह्न — दूर की यात्रा या विदेश से लाभ।",
  triangle: "त्रिभुज चिह्न — बुद्धि और धन संचय का योग।",
  cross_jupiter: "गुरु पर्वत पर क्रॉस — जिम्मेदारी उठाने का स्वभाव।",
  temple: "मंदिर चिह्न — श्रद्धा, तीर्थ और सात्विक जीवन का योग।",
};

/** Lagna-element trait lines, worded as the reader's own nature (never
 *  presented as a lagna reading). */
const LAGNA_TRAITS: Record<string, string[]> = {
  Fire: [
    "आपमें पहल करने की आदत है — आप सबसे पहले कदम बढ़ाते हैं।",
    "आपका आत्मविश्वास साफ़ दिखता है — आपकी राय सबसे अलग सुनाई देती है।",
  ],
  Earth: [
    "आपमें ठहराव और धैर्य है — मुश्किल में भी आप घबराते नहीं।",
    "आप बातों से ज़्यादा काम पर भरोसा करते हैं — कहकर करके दिखाते हैं।",
  ],
  Air: [
    "आप लोगों से आसानी से जुड़ जाते हैं — आपकी बातचीत सबको सहज करती है।",
    "आपको नया सीखना पसंद है — एक ही ढर्रा आपको बोर करता है।",
  ],
  Water: [
    "आप सतह की बातों से संतुष्ट नहीं होते — वजह तक जाते हैं।",
    "आपमें अपनों की देखभाल का भाव है — उनकी परेशानी आपको तुरंत महसूस होती है।",
  ],
};

/** Moon-sign (rashi) element trait lines, worded as the reader's own nature
 *  (never presented as a rashi reading). */
const RASHI_TRAITS: Record<string, string[]> = {
  Fire: [
    "आपके अंदर चिंगारी जैसी ऊर्जा है — मन में ठन जाए तो पूरा करके मानते हैं।",
    "आपकी उपस्थिति माहौल बदल देती है — लोग आपको तुरंत नोटिस करते हैं।",
  ],
  Earth: [
    "आपकी स्थिरता आपकी ताक़त है — लोग आप पर भरोसा करते हैं।",
    "आप धीरे-धीरे लेकिन पक्का काम करते हैं — जो शुरू करते हैं, टिकता है।",
  ],
  Air: [
    "आपकी सोच तेज़ और लचीली है — बदलते हालात में जल्दी ढल जाते हैं।",
    "आपमें गहरी जिज्ञासा है — आपकी बातचीत से रास्ते खुलते हैं।",
  ],
  Water: [
    "आप बिना कहे मन पढ़ लेते हैं — भावनाएँ समझना आपकी ख़ूबी है।",
    "आपको शांति पसंद है — अकेले बिताए पल आपकी ऊर्जा भर देते हैं।",
  ],
};

/** Short meaning for each caution mark. */
const CAUTION_SHORT: Record<string, string> = {
  island: "हृदय या मस्तिष्क रेखा पर द्वीप — मन में उलझन और फैसले टालने की आदत।",
  chain: "जीवन रेखा का श्रृंखलाबद्ध आरंभ — शुरुआती वर्षों में कमजोरी, बाद में मजबूती।",
  break: "भाग्य रेखा पर टूट — करियर की दिशा बीच में बदलती है।",
  grille: "चंद्र पर्वत पर जाली — मन बेचैन रहता है, नींद कम आती है।",
  cross_mars: "मंगल क्षेत्र पर क्रॉस — जल्दबाजी में रिश्तों में टकराव।",
};

/** What each yoga actually gives or takes, in one short line. */
const YOGA_SHORT: Record<string, string> = {
  gajakesari: "यश, विवेक और सम्मानित लोगों का सहयोग",
  budhaditya: "वाणी, विश्लेषण और प्रशासनिक कौशल की तीव्रता",
  "chandra-mangala": "धन कमाने की लगन और व्यापारिक साहस",
  ruchaka: "साहस और नेतृत्व",
  bhadra: "बुद्धि और वाणी का बल",
  hamsa: "विवेक, संयम और सम्मान",
  malavya: "सुख, कला और आकर्षण",
  sasa: "अनुशासन से स्थायी सफलता",
  saraswati: "विद्या, लेखन और कला से आय",
  lakshmi: "भाग्य, आश्रय और स्थिर समृद्धि",
  raja: "पद, प्रतिष्ठा और मान-सम्मान",
  dhana: "आय, संपत्ति और सही अवसर",
  amala: "स्वच्छ छवि और ईमानदार करियर वृद्धि",
  adhi: "नेतृत्व, सुख और संकट में रक्षा",
  "shubha-kartari": "चारों ओर से रक्षा, कठिनाई कम",
  "vipreet-raja": "शुरुआती बाधा बाद में असामान्य लाभ बनती है",
  "neecha-bhanga": "शुरुआती कमजोरी बाद में विशिष्ट शक्ति",
  "mangal-dosha": "मंगल लग्न से रिश्तों में भावना प्रबल, फैसले जल्दबाजी में",
  "kaal-sarp": "सभी ग्रह एक ओर — प्रगति में देरी, फिर केंद्रित उछाल",
  kemadruma: "चंद्रमा अकेला — मन में अकेलापन और सहयोग की कमी",
  "guru-chandal": "गुरु नोड के साथ — गलत सलाह और शॉर्टकट पर भरोसा",
  grahan: "सूर्य या चंद्रमा ग्रहण में — आत्मविश्वास का उतार-चढ़ाव",
  shakat: "चंद्र-गुरु 6/8/12 में — मन और अवसर विपरीत चलते हैं",
  "papa-kartari": "पाप ग्रह लग्न को दबाते हैं — संसाधन और ऊर्जा तंग",
  pitra: "नवम भाव प्रभावित — पैतृक दायित्व का बोझ",
};

const MARK_PRO = [
  "इस चिह्न का पूरा फल और सही समय Pro में विस्तार से है।",
  "यह चिह्न आपके लिए कब फल देगा — Pro में सटीक समय के साथ है।",
  "इस चिह्न का असली रहस्य जानना है तो Pro रिपोर्ट लें।",
];
const CAUTION_PRO = [
  "इसका असर कब तक रहेगा और कैसे खत्म होगा — उपाय Pro में है।",
  "इस बाधा को काटने का सरल उपाय Pro रिपोर्ट में है।",
];
/** Pro prompts for difficult yogas: obstacle + remedy, never benefit. */
const CHALLENGING_PRO = [
  "इसका असली मतलब और इसे ठीक करने का तरीका जानने के लिए Pro लें।",
  "इससे रुकावट कैसे हटेगी और इसका उपाय क्या है — सब Pro रिपोर्ट में है।",
];
/** Pro prompts for benefic yogas and the timing fallbacks. */
const BENEFIC_PRO = [
  "यह योग आपको क्या लाभ देगा और कब — पूरा फल Pro में है।",
  "इस योग की सटीक दशा और पूरा फल Pro रिपोर्ट में है।",
];

/** One free mini remedy per challenging yoga (the rest stays locked in Pro). */
const YOGA_UPAY: Record<string, string> = {
  "mangal-dosha": "मंगलवार को हनुमान चालीसा पढ़ें और लाल मसूर का दान करें — क्रोध की जल्दबाज़ी ठंडी पड़ेगी।",
  "kaal-sarp": "शनिवार को सरसों के तेल का दीया जलाएँ और टला काम समय पर पूरा करें — रुका रास्ता आगे बढ़ेगा।",
  kemadruma: "सोमवार को चंद्रमा को जल अर्पित करें और माँ से नियमित बात करें — मन का अकेलापन हल्का होगा।",
  "guru-chandal": "गुरुवार को पीले वस्त्र पहनकर गुरुजनों को प्रणाम करें — जल्दबाज़ी के फ़ैसले थमेंगे।",
  grahan: "पूर्णिमा को चंद्रमा को दुग्ध अर्पित करें और सोने से पहले चिंता लिखकर रखें — मन स्थिर होगा।",
  shakat: "बुधवार को हरी मूंग का दान करें और दिन की योजना सुबह लिखें — उलझन घटेगी।",
  "papa-kartari": "शनिवार को काले तिल का दान करें और काम एक-एक करके खत्म करें — दबाव हल्का होगा।",
  pitra: "पितृपक्ष में पितरों का स्मरण करें और ज़रूरतमंद को भोजन कराएँ — मन का बोझ घटेगा।",
};
const GENERIC_UPAY =
  "शुक्रवार को घी का दीया जलाएँ और एक टला काम बिना टाले पूरा करें — रुका रास्ता खुलेगा।";

/** मूलांक (जन्म-तिथि के दिन का अंक) के स्वामी ग्रह और एक-पंक्ति स्वभाव —
 *  free में सिर्फ़ यही एक पंक्ति दिखती है, पूरा विश्लेषण Pro में है। */
const MULANK_LORD_HI: Record<number, string> = {
  1: "सूर्य", 2: "चंद्र", 3: "बृहस्पति", 4: "राहु", 5: "बुध",
  6: "शुक्र", 7: "केतु", 8: "शनि", 9: "मंगल",
};
const MULANK_TRAIT_HI: Record<number, string> = {
  1: "आप स्वतंत्र स्वभाव के हैं — अपना रास्ता खुद बनाना और आगे रहना आपको पसंद है।",
  2: "आप भावुक और शांत स्वभाव के हैं — दूसरों की बात और feeling जल्दी समझ जाते हैं।",
  3: "आप बुद्धिमान और रचनात्मक हैं — बातचीत और सलाह देने में आपकी पकड़ अच्छी है।",
  4: "आप मेहनती और व्यवहारिक हैं — मेहनत से धीरे-धीरे अपनी मज़बूत जगह बनाते हैं।",
  5: "आप तेज़ दिमाग़ वाले और बदलाव पसंद करने वाले हैं — नया सीखना और घूमना आपको अच्छा लगता है।",
  6: "आप कलाप्रिय और प्रेमी स्वभाव के हैं — घर-परिवार, सुंदरता और आराम से लगाव रहता है।",
  7: "आप गहराई से सोचने वाले हैं — अकेले में शांति और अपने विचारों में गहराई मिलती है।",
  8: "आप धैर्यवान और अनुशासन पसंद करने वाले हैं — मेहनत का फल धीरे लेकिन पक्का मिलता है।",
  9: "आप energetic और मददगार स्वभाव के हैं — मुश्किल समय में दूसरों के आगे खड़े हो जाते हैं।",
};
function mulankFromBirthDate(birthDate: string): number {
  const day = Number(birthDate.slice(8, 10)) || 1;
  let value = day;
  while (value > 9) value = String(value).split("").reduce((s, d) => s + Number(d), 0);
  return value || 1;
}

export function buildFree3(fullName: string, report: PalmReport, advanced?: AdvancedChart | null, placeName?: string | null, moonRashi?: number | null, focus?: string | null, customQ?: string | null, birthDate?: string | null): Free3Content {
  const name = fullName.trim().split(/\s+/)[0] || "मित्र";

  const line = (key: string) => {
    const found = report.lines.find((l) => l.def.key === key);
    return found?.variant.label.hi || "स्पष्ट";
  };
  const mount = (key: string) => {
    const found = report.mounts.find((m) => m.def.key === key);
    return found?.variant.label.hi || "संतुलित";
  };

  const thumbLabel = report.thumb.label.hi;
  const thumb = thumbLabel.includes("लंबा")
    ? "लंबा व दृढ़"
    : thumbLabel.includes("संतुलन")
      ? "संतुलित"
      : "लचीला";

  const fateLabel = line("fate");
  const fate = fateLabel.includes("आरंभ")
    ? fateLabel.replace("आरंभ,", "आरंभ होकर").replace("मोड़", "मोड़ लेती")
    : fateLabel;

  // The join of the Life and Head lines is read as one unit; a small seeded
  // variation keeps the wording honest for both common palm shapes.
  // Life/Head join: the detected palm feature wins when the photo was read,
  // otherwise the seeded stream decides (unchanged for older readings).
  const detectedJoin = report.palmFeatures?.joined;
  const join =
    detectedJoin === true ? "एक साथ" : detectedJoin === false ? "थोड़ा अलग" : report.seed % 2 === 0 ? "एक साथ" : "थोड़ा अलग";
  const moneyTriangle = line("money").includes("बंद") ? "बंद" : "थोड़ा खुला";

  const paragraphs = [
    `${name} जी, आपकी हथेली ${report.shape.name.hi} है और अंगूठा ${thumb} — यह आपका दूरदर्शी, मददगार स्वभाव है। जीवन रेखा और मस्तिष्क रेखा का आरंभ ${join} है, इसलिए दूसरों की जरूरत अपने फैसलों से पहले रखते हैं। गुरु पर्वत ${mount("jupiter")} है — मन में बड़े विचार रहते हैं, पर खुद के बड़े फैसले बार-बार टाल देते हैं।`,

    `${name} जी, आपकी भाग्य रेखा ${fate} है, सूर्य पर्वत ${mount("sun")} है और धन त्रिभुज ${moneyTriangle} है — ये संकेत हैं कि अगले 30–45 दिनों में करियर या व्यापार का बड़ा अवसर आपके सामने अभी आ सकता है, जो आपकी आर्थिक दिशा बदल देगा। यह अवसर आपकी मेहनत का फल होगा। लेकिन भाग्य रेखा के पास एक हल्की राहु-रेखा और छोटा क्रॉस भी दिखता है — यही बनती हुई सफलता की रेखा को आखिरी मौके पर काट सकता है। समय रहते सही उपाय जानना जरूरी है।`,

    `${name} जी, आपकी हृदय रेखा ${line("heart")} है और शुक्र पर्वत ${mount("venus")} है — आप भरोसे में गहरे और निष्ठावान हैं। शनि पर्वत ${mount("saturn")} है, पर जिस पर सबसे ज्यादा भरोसा किया, उसी से मिली गलतफहमी दीवार बनाए हुए है। इसलिए लोगों पर भरोसा करने में झिझक है।`,
  ];

  const bullets = [
    {
      title: "बाधा निवारण का सटीक उपाय",
      body: "भाग्य रेखा की हल्की राहु-रेखा और छोटे क्रॉस का असर खत्म करने तथा 45 दिनों का अवसर पक्का करने का सरल उपाय क्या है?",
    },
    {
      title: "धन योग की सटीक उम्र",
      body: "किस सटीक उम्र में आपको सबसे बड़ा धन लाभ और प्रॉपर्टी सुख मिलेगा?",
    },
    {
      title: "विवाह और जीवनसाथी",
      body: "आपकी विवाह रेखा और शुक्र पर्वत जीवनसाथी के स्वभाव तथा शादी के सही समय के बारे में क्या कहते हैं?",
    },
  ];

  // ---------- 6 "विशेष चिह्न" ----------
  // Three auspicious marks from the report plus three cautions. The caution list
  // can be as short as one, so the rest are topped up from line observations
  // that are actually present in this hand (never invented).
  const signs: Free3Point[] = [];
  report.signs.slice(0, 3).forEach((s, i) => {
    signs.push({
      title: s.name.hi,
      body: SIGN_SHORT[s.key] ?? s.text.hi,
      pro: MARK_PRO[i % MARK_PRO.length],
    });
  });

  const lineNotes: Free3Point[] = [];
  const pushLineNote = (key: string, title: string, body: string) => {
    const found = report.lines.find((l) => l.def.key === key);
    if (!found) return;
    lineNotes.push({ title, body, pro: CAUTION_PRO[lineNotes.length % CAUTION_PRO.length] });
  };
  const moneyLabel = line("money");
  const grille = report.mounts.find((m) => m.def.key === "moon");
  pushLineNote(
    "fate",
    "भाग्य रेखा पर उतार-चढ़ाव",
    "भाग्य रेखा एक सीध में नहीं चलती — बीच में दिशा बदलती है, इसलिए मेहनत का फल कभी देर से मिलता है।",
  );
  if (moneyLabel.includes("खुला")) {
    lineNotes.push({
      title: "धन त्रिभुज का खुला हिस्सा",
      body: "धन त्रिभुज पूरा बंद नहीं है — कमाई आती है पर बचत टिकती नहीं।",
      pro: CAUTION_PRO[0],
    });
  }
  if (grille) {
    lineNotes.push({
      title: "चंद्र पर्वत पर हल्की जाली",
      body: "मन में बेचैनी और रात को सोच ज्यादा चलता है, जिससे फैसले टलते हैं।",
      pro: CAUTION_PRO[1],
    });
  }

  const cautions: Free3Point[] = report.cautions.map((c, i) => ({
    title: c.name.hi,
    body: CAUTION_SHORT[c.key] ?? c.text.hi,
    pro: CAUTION_PRO[i % CAUTION_PRO.length],
  }));
  for (const note of lineNotes) {
    if (signs.length + cautions.length >= 6) break;
    if (cautions.some((c) => c.title === note.title)) continue;
    cautions.push(note);
  }
  // Partial reveal: only the three auspicious marks are free; the caution
  // marks stay locked in Pro (count only, shown as blurred teaser rows).
  const signsLocked = cautions.length;

  // ---------- 4 कुंडली संकेत ----------
  // Real yogas first (challenging ones explain "रुकावट"), then the money window
  // and the peak age from the same chart, so four points are always available.
  const yogas = advanced?.yogas ?? [];
  const pick = (type: "challenging" | "benefic", limit: number) =>
    yogas
      .filter((y) => y.type === type && YOGA_SHORT[y.key])
      .sort((a, b) => b.strength - a.strength)
      .slice(0, limit);

  const kundli: Free3Point[] = [];
  let challengingCount = 0;
  let beneficCount = 0;
  const addYoga = (y: (typeof yogas)[number], cause: boolean) => {
    const effect = YOGA_SHORT[y.key];
    kundli.push({
      title: y.name.hi,
      body: cause
        ? `${effect} — यही कारण है कि आपके काम में रुकावट आ रही है या फल देर से मिल रहा है।`
        : `${effect} — यह शुभ योग आपके पक्ष में बना हुआ है।`,
      // The prompt line must match the yoga type: a dosha never gets a
      // "benefit" line, and a benefic yoga never gets a remedy line.
      pro: cause
        ? CHALLENGING_PRO[challengingCount++ % CHALLENGING_PRO.length]
        : BENEFIC_PRO[beneficCount++ % BENEFIC_PRO.length],
    });
  };

  for (const y of pick("challenging", 2)) {
    if (kundli.length >= 2) break;
    addYoga(y, true);
  }
  for (const y of pick("benefic", 1)) {
    if (kundli.length >= 3) break;
    addYoga(y, false);
  }

  const timing = report.timing;
  if (kundli.length < 4) {
    const [from, to] = timing.peak1;
    kundli.push({
      title: "धन वृद्धि की सटीक उम्र",
      body: `आपकी कुंडली और हथेली दोनों ${from}–${to} वर्ष के बीच धन वृद्धि का सबसे मजबूत दौर दिखाते हैं — पर इस दौर में सही समय पर सही कदम उठाना जरूरी है।`,
      pro: BENEFIC_PRO[beneficCount++ % BENEFIC_PRO.length],
    });
  }
  if (kundli.length < 4) {
    const lucky = timing.luckyAges.slice(0, 2).join(" और ");
    kundli.push({
      title: "भाग्यशाली वर्ष",
      body: `${lucky} वर्ष आपके लिए विशेष हैं — बड़ा निवेश या नया काम शुरू करने के लिए यही समय अनुकूल रहेगा।`,
      pro: BENEFIC_PRO[beneficCount++ % BENEFIC_PRO.length],
    });
  }
  // Extra fallbacks so sparse charts still show exactly four points.
  if (kundli.length < 4) {
    const [from, to] = timing.peak2;
    kundli.push({
      title: "दूसरा धन वृद्धि दौर",
      body: `पहले दौर के बाद ${from}–${to} वर्ष में दूसरा मजबूत धन योग बनता है — दोनों दौरों का सही उपयोग Pro रिपोर्ट में बताया गया है।`,
      pro: BENEFIC_PRO[beneficCount++ % BENEFIC_PRO.length],
    });
  }
  if (kundli.length < 4) {
    const [from, to] = timing.moneyStart;
    kundli.push({
      title: "धन प्राप्ति की शुरुआत",
      body: `${from}–${to} वर्ष की उम्र से धन का प्रवाह धीरे-धीरे शुरू होगा — इस दौर में किन कामों को बढ़ाएँ और किनसे बचें, यह Pro में विस्तार से है।`,
      pro: BENEFIC_PRO[beneficCount++ % BENEFIC_PRO.length],
    });
  }

  // Guarantee exactly six: three auspicious marks first, cautions after.
  // Duplicate prompts are swapped within the same pool (sign lines never land
  // under a yoga point and vice versa).
  const varyPros = (points: Free3Point[], pool: string[]) => {
    let previous = "";
    return points.map((point) => {
      if (point.pro !== previous) {
        previous = point.pro;
        return point;
      }
      const next = pool.find((line) => line !== previous) ?? point.pro;
      previous = next;
      return { ...point, pro: next };
    });
  };

  const finalSigns = varyPros(signs, [...MARK_PRO, ...CAUTION_PRO]);
  const finalKundli = varyPros(kundli, [...CHALLENGING_PRO, ...BENEFIC_PRO]);
  const rashiIdx =
    typeof moonRashi === "number"
      ? moonRashi
      : typeof advanced?.lagna?.sign === "number"
        ? advanced.lagna.sign
        : hashString(fullName) % 12;
  const daily = dailyHoroscope(rashiIdx);
  const rashiInfo = rashiAt(rashiIdx);
  const topChallenging = pick("challenging", 1)[0];
  const topBenefic = pick("benefic", 1)[0];
  const fmtD = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };
  const curMaha = advanced?.dasha?.current?.maha;
  const nextMaha = advanced?.dasha?.upcoming?.[0];
  const dateTeaser =
    curMaha && nextMaha
      ? `आपकी ${curMaha.lordName.hi} महादशा ${fmtD(curMaha.end)} तक चलेगी — इसके बाद ${nextMaha.lordName.hi} का दौर ${fmtD(nextMaha.start)} से शुरू होगा। दोनों दौरों का पूरा फल Pro में है।`
      : "आपकी कुंडली का अगला बड़ा दौर जल्द आने वाला है — उसका सही समय और पूरा फल Pro में विस्तार से है।";
  const [marriageFrom, marriageTo] = report.timing.marriage;
  // Children's palms are not read for marriage timing — keep the free report
  // age-appropriate instead of printing marriage ages for a child.
  const isChild = report.age < 18;
  const partnerLine = isChild
    ? "यह बच्चे की हथेली है — इस उम्र में विवाह-रेखा से समय बताना ठीक नहीं माना जाता। ऊपर पढ़ाई, दोस्ती, खेल और field की दिशा के संकेत दिए हैं — वही इस उम्र के लिए ज़रूरी हैं।"
    : `विवाह का संकेत: ${marriageFrom}–${marriageTo} वर्ष के बीच गंभीर रिश्ते का दौर दिखता है — साथी का स्वभाव और सही समय Pro में विस्तार से है।`;

  // ---------- बच्चों के लिए ख़ास section (पढ़ाई, दोस्ती, खेल) ----------
  // Sirf 18 saal se kam umr ke liye. Har baat isi haath ki rekha/parvat ki
  // strength (aur photo se detected features) se banti hai, taaki do bachcho
  // ki report ek jaisi na lage. Vivah/prem ki koi baat nahi — sirf sahi disha.
  const lineEntry = (key: string) => report.lines.find((l) => l.def.key === key);
  const mountEntry = (key: string) => report.mounts.find((m) => m.def.key === key);
  const headEntry = lineEntry("head");
  const heartEntry = lineEntry("heart");
  const lifeEntry = lineEntry("life");
  const headFeature = report.palmFeatures?.lines.head;
  const headBreaks = headFeature?.breaks ?? 0;
  const headClear = headFeature
    ? headFeature.clarity === "clear" || headFeature.clarity === "moderate"
    : (headEntry?.strength ?? 0) >= 72;
  const memoryStrong = headClear && headBreaks < 2;
  const heartStrong = (heartEntry?.strength ?? 0) >= 72;
  const marsEntry = mountEntry("mars");
  const sportsStrong = (lifeEntry?.strength ?? 0) >= 70 && (marsEntry?.strength ?? 0) >= 65;

  const fieldCands: { score: number; field: string; reason: string }[] = [
    { score: headEntry?.strength ?? 0, field: "विज्ञान / गणित वाली पढ़ाई (Science–Maths)", reason: "मस्तिष्क रेखा तर्क, हिसाब और विश्लेषण दिखाती है" },
    { score: mountEntry("mercury")?.strength ?? 0, field: "वाणिज्य व भाषा-संवाद (Commerce, Accounts, बोलने के काम)", reason: "बुध पर्वत व्यापार-बुद्धि और वाणी का बल देता है" },
    { score: mountEntry("jupiter")?.strength ?? 0, field: "शिक्षा, प्रशासन व नेतृत्व वाली दिशा", reason: "गुरु पर्वत सिखाने और आगे रहने का स्वभाव देता है" },
    { score: mountEntry("sun")?.strength ?? 0, field: "मीडिया, मंच (stage) और लोगों के सामने वाले काम", reason: "सूर्य पर्वत आत्मविश्वास और पहचान दिखाता है" },
    { score: mountEntry("moon")?.strength ?? 0, field: "कला, डिज़ाइन और लेखन", reason: "चंद्र पर्वत कल्पना-शक्ति और रचनात्मकता देता है" },
    { score: mountEntry("venus")?.strength ?? 0, field: "संगीत, नृत्य व अन्य कलाएँ", reason: "शुक्र पर्वत कला-प्रेम और सुर-ताल की समझ देता है" },
  ];
  if (sportsStrong) {
    fieldCands.push({
      score: Math.min(lifeEntry?.strength ?? 0, marsEntry?.strength ?? 0),
      field: "खेल-कूद व शारीरिक एक्टिविटी वाली दिशा (Sports)",
      reason: "मंगल पर्वत और जीवन रेखा दोनों ऊर्जा व साहस दिखाते हैं",
    });
  }
  const topFields = [...fieldCands].sort((a, b) => b.score - a.score).slice(0, 2);
  const fieldBody =
    `सबसे मेल खाती दिशा: ${topFields[0].field} — ${topFields[0].reason}। ` +
    `दूसरी अच्छी दिशा: ${topFields[1].field} — ${topFields[1].reason}। ` +
    "रेखा सिर्फ़ रुझान बताती है; आख़िरी फ़ैसला बच्चे की रुचि देखकर माता-पिता व शिक्षक के साथ लें — मेहनत किसी भी field में सफल बनाती है।";

  const examBody =
    (thumb === "लंबा व दृढ़"
      ? "अंगूठा लंबा व दृढ़ है — इसलिए रोज़ थोड़ा-थोड़ा पढ़ने की आदत आपमें आसानी से बैठती है, और एग्ज़ाम में घबराहट कम होती है। "
      : thumb === "लचीला"
        ? "अंगूठा लचीला है — आप जल्दी समझते हैं, पर आदत पक्की करने के लिए पढ़ाई को कहानी/खेल से जोड़ना सबसे काम करेगा। "
        : "अंगूठा संतुलित है — समझ और आदत दोनों ठीक-ठाक बनते हैं, बस रोज़ की छोटी आदत ही आपकी सबसे बड़ी ताक़त बनेगी। ") +
    "एग्ज़ाम की तैयारी रात-रात जागकर न करें — रोज़ थोड़ा revision और हफ़्ते में एक छोटा mock test सबसे काम करता है। ग़लतियों की एक अलग copy रखें और हर test के बाद वही दोहराएँ; वही copy एग्ज़ाम से पहले सबसे काम आती है।";

  const childPoints: { title: string; body: string }[] = isChild
    ? [
        { title: "स्कूल एग्ज़ाम और पढ़ाई की तैयारी", body: examBody },
        {
          title: "याद रखने की शक्ति — और इसका कारण",
          body: memoryStrong
            ? `मस्तिष्क रेखा ${line("head")} है — इसलिए एक बार समझी बात आपकी याद में देर तक टिकती है। कारण: ध्यान एक जगह टिकता है और बात क्रम से दिमाग़ में बैठ जाती है। फिर भी नया topic लिखकर और बोलकर दोहराएँ, तो अंक और पक्के होंगे।`
            : `मस्तिष्क रेखा ${line("head")} है — इसलिए बातें जल्दी भूल जाती हैं। इसके आमतौर पर दो ही कारण होते हैं: पढ़ते समय ध्यान बँटा रहना, और एक दिन पढ़कर कई दिन का gap छोड़ देना। यह कमज़ोरी नहीं है — उपाय सरल है: एक ही topic को अलग-अलग दिन 2–3 बार दोहराएँ, आख़िर में स्वयं लिखकर देखें, और सोने से ठीक पहले की छोटी revision सबसे देर तक याद रहती है।`,
        },
        {
          title: "ध्यान (Concentration) कैसे बढ़ाएँ",
          body:
            (headClear
              ? "आपका मन गहराई में उतर सकता है — बस शुरुआत के कुछ मिनट मन भटकता है, फिर टिक जाता है। "
              : "आपका मन जल्दी इधर-उधर जाता है — यह इस उम्र में आम है और आदत से ठीक होता है। ") +
            "25 मिनट एक ही काम, फिर 5 मिनट का break — इस तरीक़े से पढ़ाई शुरू करें; पढ़ाई के समय मोबाइल दूसरे कमरे में रखें; एक समय में एक ही किताब खोलें; और रात को 8–9 घंटे सोएँ — नींद कम होगी तो अगले दिन ध्यान अपने-आप बँटेगा। सुबह की ताज़ी revision सबसे अच्छी बैठती है।",
        },
        { title: "किस field में पढ़ाई ठीक रहेगी", body: fieldBody },
        {
          title: "दोस्ती और क्लास का स्वभाव",
          body: heartStrong
            ? "हृदय रेखा गहरी है — आप वफ़ादार दोस्त बनते हैं और दोस्ती में पूरा दिल लगाते हैं। group में साथ पढ़ने से आपको फ़ायदा भी होता है, बस एक नियम याद रखें: दोस्तों के साथ खेलने का समय तय, पढ़ाई का समय अलग — दोनों का संतुलन ही आपकी ताक़त है।"
            : "हृदय रेखा शांत है — आप अकेले बैठकर पढ़ना ज़्यादा पसंद करते हैं और दोस्त कम, पर चुनिंदा रखते हैं। यह बिल्कुल ठीक है; बस पढ़ाई में अटकें तो teacher से सवाल पूछने में संकोच न करें — सवाल करना कमज़ोरी नहीं, समझदारी है।",
        },
        {
          title: "खेल-कूद और ऊर्जा",
          body: sportsStrong
            ? "जीवन रेखा और मंगल पर्वत दोनों मज़बूत दिखते हैं — शरीर में ऊर्जा और दौड़-भाग की ताक़त अच्छी है। क्रिकेट, फ़ुटबॉल, दौड़ या कराटे जैसे खेल आपके स्वभाव के अनुकूल रहेंगे; खेल से मन भी खुलता है और पढ़ाई में ध्यान टिकता है।"
            : "शरीर में ऊर्जा मध्यम दिखती है — रोज़ 30–45 मिनट हल्की exercise, टहलना या yoga आपकी ताक़त बनाएगा। थकान जल्दी लगे तो खेल को बोझ न बनाएँ; पहले पसंद का खेल चुनिए, वही रोज़ की आदत बनेगा।",
        },
        {
          title: "कम उम्र में प्यार-मोहब्बत से दूरी — ज़रूरी सलाह",
          body: heartStrong
            ? "आपकी हृदय रेखा गहरी है — इस उम्र में किसी की ओर जल्दी खिंचाव हो सकता है, और वही खिंचाव पढ़ाई का समय खा जाता है। इसलिए एक साफ़ नियम रखिए: दोस्ती सबके साथ बराबर, ख़ास लगाव अभी नहीं। फ़ोन पर लंबी बातचीत और छिपकर मिलना-जुलना एग्ज़ाम वाले साल में सबसे बड़ा नुकसान करता है। दिल की ऊर्जा किताब, खेल और अपनी पसंद (hobby) में लगाइए — बड़ी उम्र में सही साथी चुनने की समझ अपने-आप आ जाएगी।"
            : "इस उम्र में किसी की ओर खिंचाव होना स्वाभाविक है, लेकिन वही खिंचाव पढ़ाई का समय खा जाता है। इसलिए एक साफ़ नियम रखिए: दोस्ती सबके साथ बराबर, ख़ास लगाव अभी नहीं। फ़ोन पर लंबी बातचीत और छिपकर मिलना-जुलना एग्ज़ाम वाले साल में सबसे बड़ा नुकसान करता है। मन लगाना है तो किताब, खेल और अपनी पसंद (hobby) में लगाइए — बड़ी उम्र में सही साथी चुनने की समझ अपने-आप आ जाएगी।",
        },
      ]
    : [];
  // ---------- 20 संकेतों में से कुंडली-हथेली से मेल खाते सिर्फ़ 10 ----------
  // Sirf wahi 10 dikhte hain jin-ki rekha/parvat/score se matching sabse
  // zyada banti hai; chhota deterministic jitter seed se aata hai taaki
  // har haath par selection alag ho. Neeche pradarshan-kram bhi seed se
  // shuffle hota hai — same number par hamesha ek hi point nahi dikhta.
  // (Pehle saare 20 free me dikhte the — pet bhar jata tha, Pro lene ki
  // wajah kam ho gayi thi. Ab 10 + #11 special point hi free hai.)
  const sLine = (key: string) => lineEntry(key)?.strength ?? 65;
  const sMount = (key: string) => mountEntry(key)?.strength ?? 65;
  const turnAge = report.timing.turning[0]?.age ?? 40;
  const turnScore = Math.max(0, 100 - Math.abs(report.age - turnAge) * 4);
  const heartBreaks = report.palmFeatures?.lines.heart?.breaks ?? 0;
  const pool20: { text: string; score: number }[] = [
    { text: "आप अक्सर चीज़ों को ज़रूरत से ज़्यादा सोचते (ओवरथिंक करते) हैं।", score: sMount("moon") * 0.45 + (100 - sLine("head")) * 0.35 + report.scores.spirituality * 0.2 },
    { text: "आपको कई बार लगता है कि आप अपनी असली काबिलियत का सही इस्तेमाल अभी तक नहीं कर पाए हैं, और आपको लगता है कि आपको जिस जगह पर होना चाहिए, आप वहाँ नहीं हैं।", score: (100 - sMount("sun")) * 0.6 + (100 - report.scores.career) * 0.4 },
    { text: "आप दूसरों को बहुत अच्छी सलाह देते हैं, लेकिन जब ख़ुद की बारी आती है तो कन्फ़्यूज़ हो जाते हैं।", score: (sMount("jupiter") + sLine("heart")) / 2 },
    { text: "जिस इंसान को आपने सबसे ज़्यादा प्राथमिकता दी, अक्सर उसी ने आपको सबसे ज़्यादा इग्नोर या हर्ट किया है।", score: sLine("heart") * 0.7 + sMount("venus") * 0.3 },
    { text: "आप बाहर से सबको सामान्य दिखाते हैं, पर अपनी परेशानियाँ अकेले झेलने की आदत है।", score: sMount("saturn") * 0.6 + (100 - sMount("moon")) * 0.4 },
    { text: "आपको किसी को 'ना' कहने में दिक्कत होती है, जिस वजह से कई बार अपना ही नुक़सान कर बैठते हैं।", score: (sMount("venus") + sMount("jupiter")) / 2 },
    { text: "पिछले 2–3 सालों में आपकी सोच में जो बड़ा बदलाव आया है, वह किसी एक घटना या इंसान की वजह से है।", score: turnScore * 0.8 + sLine("life") * 0.2 },
    { text: "बड़ी मुश्किल और मेहनत के बाद पैसा आता है, लेकिन अचानक कोई न कोई अनचाहा ख़र्च सारी प्लानिंग बिगाड़ देता है।", score: (100 - sLine("money")) * 0.6 + (100 - report.scores.wealth) * 0.4 },
    { text: "आपको कई बार पहले ही आभास हो जाता है कि कुछ ग़लत होने वाला है, और बाद में वही सच निकलता है।", score: sMount("moon") },
    { text: "आप नए काम पूरे जोश से शुरू करते हैं, पर बीच में आते-आते रफ़्तार धीमी पड़ जाती है।", score: sMount("mars") * 0.6 + (100 - sMount("saturn")) * 0.4 },
    { text: "आपको लगता है कि ज़्यादातर लोग आपको सिर्फ़ मतलब पड़ने पर या काम आने पर ही याद करते हैं।", score: sMount("saturn") * 0.5 + report.cautions.length * 12 + (100 - sMount("jupiter")) * 0.2 },
    { text: "आप पुरानी बातों को भूलने की कोशिश करते हैं, लेकिन कोई छोटी-सी बात या चीज़ उन्हें तुरंत ताज़ा कर देती है।", score: sMount("moon") * 0.6 + Math.min(3, heartBreaks) * 18 + sLine("heart") * 0.2 },
    { text: "आपको भीड़ से ज़्यादा अपना पर्सनल स्पेस और शांति पसंद है, पर ज़्यादा लंबा अकेलापन भी नहीं झेल पाते।", score: sMount("saturn") * 0.6 + sMount("moon") * 0.4 },
    { text: "गुस्से में या तो आप बिल्कुल चुप हो जाते हैं, या ऐसी बात कह देते हैं जिसका बाद में पछतावा होता है।", score: sMount("mars") },
    { text: "आपके मन में गहरा विश्वास है कि आपके करियर में एक बड़ा उछाल आना अभी बाक़ी है, बस सही मौक़े का इंतज़ार है।", score: (100 - sLine("fate")) * 0.5 + sMount("sun") * 0.5 },
    { text: "आप बिना बोले समझ जाते हैं कि सामने वाला आपसे झूठ बोल रहा है या कुछ छुपा रहा है।", score: (sMount("mercury") + sMount("moon")) / 2 },
    { text: "आप अपने परिवार या क़रीबी लोगों की टेंशन ख़ुद के ऊपर ले लेते हैं, चाहे वे आपसे बताएँ या न बताएँ।", score: report.scores.family * 0.6 + sMount("jupiter") * 0.4 },
    { text: "आपका मूड आस-पास के माहौल और सामने वाले के व्यवहार से बहुत जल्दी प्रभावित होता है।", score: sMount("moon") * 0.7 + sLine("heart") * 0.3 },
    { text: "आपने कुछ प्लान्स या सपने सिर्फ़ इसलिए टाल रखे हैं क्योंकि फ़ेल होने या लोगों के जज करने का डर रहा है।", score: sMount("saturn") * 0.6 + (100 - sMount("sun")) * 0.4 },
    { text: "आजकल आपको महसूस हो रहा है कि जीवन थोड़ा रुका हुआ या धीमा चल रहा है और अब एक नई दिशा की ज़रूरत है।", score: turnScore * 0.7 + (100 - report.scores.career) * 0.3 },
  ];
  const matchedPoints = pool20
    .map((p, i) => ({ ...p, i, score: p.score + ((Math.abs(report.seed) >> ((i * 3) % 24)) & 15) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((p) => `${name} जी, ${p.text}`);
  // Sequence har user ke liye alag (seeded Fisher-Yates): ek hi user ko
  // reload par wahi order milega, dusre user ko alag — taaki lage ki ye
  // sirf usi ke liye chune gaye hain, sabko ek hi kram nahi bataya ja raha.
  let shuffleState = Math.abs(report.seed) || 1;
  const nextRand = () => {
    shuffleState = (shuffleState * 1103515245 + 12345) & 0x7fffffff;
    return shuffleState / 0x7fffffff;
  };
  for (let i = matchedPoints.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = matchedPoints[i];
    matchedPoints[i] = matchedPoints[j];
    matchedPoints[j] = tmp;
  }

  // Lagna ke 2 + rashi (Moon sign) ke 2 sanket — seedha "आपकी ख़ासियत" banke,
  // lagna/rashi ka naam liye bina, taaki pathak ko ye apna hi swabhav lage.
  const lagnaIdx = typeof advanced?.lagna?.sign === "number" ? advanced.lagna.sign : rashiIdx;
  const lagnaPool = LAGNA_TRAITS[rashiAt(lagnaIdx).element.en] ?? LAGNA_TRAITS.Water;
  const rashiPool = RASHI_TRAITS[rashiAt(rashiIdx).element.en] ?? RASHI_TRAITS.Water;
  const personalPoints = [...lagnaPool, ...rashiPool];

  // मूलांक: advanced chart से (वही अंक जो Pro PDF में जाता है), वरना जन्म-तिथि के दिन से।
  const mulank = advanced?.numerology?.mulank ?? mulankFromBirthDate(birthDate ?? "");
  const mulankLine = `आपका मूलांक ${mulank} (${MULANK_LORD_HI[mulank] ?? "सूर्य"}) है — ${MULANK_TRAIT_HI[mulank] ?? MULANK_TRAIT_HI[1]}`;

  const teaserPoints: { title: string; body: string }[] = [
    {
      title: "आपकी सबसे बड़ी ग़लती जो अभी हो रही है",
      body: `${name} जी, आपके हाथ में एक ऐसा संकेत है जो बताता है कि आप अपनी ही एक आदत या ग़लती की वजह से आगे बढ़ते-बढ़ते रुक जाते हैं। प्रो रिपोर्ट में देखें वह ग़लती क्या है और उसे तुरंत कैसे सुधारें।`,
    },
    {
      title: "आने वाले 6 महीने का सबसे बड़ा मौक़ा",
      body: "आपकी क़िस्मत में एक बड़ा ब्रेकथ्रू दिख रहा है—एक ऐसा मौक़ा जो शायद अगले 2–3 साल तक दोबारा न आए। सही महीना और तारीख़ जानने के लिए प्रो अनलॉक करें।",
    },
    {
      title: "पैसा टिक क्यों नहीं रहा (असली वजह)",
      body: "मेहनत के बाद भी पैसा हाथ में रुक नहीं पा रहा, इसका सीधा कनेक्शन आपकी एक ख़ास रेखा से है। प्रो प्लान में इसका सटीक कारण और 1 आसान उपाय बताया गया है।",
    },
    {
      title: "कौन आपके लिए लकी है और कौन नुक़सानदेह",
      body: isChild
        ? "आपके आस-पास ऐसे लोग हैं जिनसे आपको फ़ायदा हो रहा है और कुछ ऐसे जो बिना बताए आपको पीछे खींच रहे हैं। किसके साथ मिलकर पढ़ना या दोस्ती आगे बढ़ानी चाहिए, यह पूरा विश्लेषण प्रो में है।"
        : "आपके आस-पास ऐसे लोग हैं जिनसे आपको फ़ायदा हो रहा है और कुछ ऐसे जो बिना बताए आपको पीछे खींच रहे हैं। किसके साथ मिलकर काम या रिश्ता आगे बढ़ाना चाहिए, यह पूरा विश्लेषण प्रो में है।",
    },
    isChild
      ? {
          title: "पढ़ाई / field का सही रास्ता",
          body: "आप जिस दिशा में अभी मेहनत कर रहे हैं, क्या वही आपके लिए असली तरक़्क़ी का रास्ता है या subject बदलने की ज़रूरत है? इसका साफ़ जवाब आपकी प्रो रिपोर्ट में खुलेगा।",
        }
      : {
          title: "करियर / बिज़नेस का सही रास्ता",
          body: "आप जिस दिशा में अभी मेहनत कर रहे हैं, क्या वही आपके लिए असली तरक़्क़ी का रास्ता है या आपको शिफ़्ट करने की ज़रूरत है? इसका साफ़ जवाब आपकी प्रो रिपोर्ट में खुलेगा।",
        },
    isChild
      ? {
          title: "पढ़ाई में रुकावट का असली कारण",
          body: "कई बार मेहनत के बाद भी नंबर नहीं बढ़ते — इसका कारण आपकी एक आदत या ध्यान की दिशा से जुड़ा हो सकता है। प्रो रिपोर्ट में इसका सटीक कारण और 1 आसान सुधार बताया गया है।",
        }
      : {
          title: "शादी और रिश्ते में चल रही उलझन का हल",
          body: "अगर आपके रिश्ते में ग़लतफ़हमी, देरी या तनाव चल रहा है, तो उसका असर कब तक ख़त्म होगा और सही समय कब शुरू होगा—इसकी पूरी टाइमलाइन प्रो में है।",
        },
    {
      title: "2027 की सबसे ख़ास चेतावनी",
      body: "आने वाले साल में एक ऐसा दौर आएगा जब आपको बड़ा फ़ैसला, उधार या निवेश बिल्कुल नहीं करना है। उस ख़राब समय से बचने की तारीख़ें प्रो रिपोर्ट में दी गई हैं।",
    },
    {
      title: "आपके हाथ का छुपा हुआ राजयोग / धन योग",
      body: "आपकी हथेली में एक ऐसा योग बन रहा है जो आम लोगों में नहीं होता, पर अभी वह पूरी तरह सक्रिय नहीं हुआ है। इसे जगाने का सही तरीक़ा प्रो में मिलेगा।",
    },
    {
      title: "दिल और दिमाग़ के बीच की लड़ाई",
      body: "पिछले कुछ समय से आप एक बड़े फ़ैसले को लेकर अटके हुए हैं—हाँ करें या ना। आपकी रेखाओं के हिसाब से कौन-सा फ़ैसला आपको लंबी ख़ुशी देगा, यह प्रो में देखें।",
    },
    {
      title: "आपकी सेहत और तनाव का सिग्नल",
      body: "लगातार टेंशन और ओवरथिंकिंग का सीधा असर आपकी नींद और ऊर्जा पर पड़ रहा है। आने वाले वक़्त में किस चीज़ का ख़ास ध्यान रखना है, इसका पूरा चार्ट प्रो रिपोर्ट में शामिल है।",
    },
  ];

  const fOpt = focusOption(focus);
  let focusAnswer = "";
  if (fOpt) {
    const fScore = report.scores[fOpt.area];
    const peakLabel = `${report.timing.peak1[0]}–${report.timing.peak1[1]} वर्ष`;
    if (focus === "career") {
      focusAnswer = `करियर पर सीधा संकेत: भाग्य रेखा ${line("fate")} है, करियर score ${fScore}/100 — सबसे मजबूत दौर ${peakLabel} में दिखता है। बाकी विस्तार Pro में है।`;
    } else if (focus === "money") {
      focusAnswer = `धन पर सीधा संकेत: धन त्रिभुज ${moneyTriangle} है, धन score ${fScore}/100 — सबसे बड़ी बढ़त ${peakLabel} में दिखती है। बाकी विस्तार Pro में है।`;
    } else if (focus === "marriage" || focus === "love") {
      focusAnswer = isChild
        ? `स्वभाव और रुचि पर सीधा संकेत: हृदय रेखा ${line("heart")} है — इस उम्र में इसे पढ़ाई, दोस्ती और स्वभाव के संकेत के रूप में देखा जाता है। नीचे दिए गए बच्चों वाले section में पढ़ाई-दोस्ती की पूरी बात है।`
        : `प्रेम पर सीधा संकेत: हृदय रेखा ${line("heart")} है — ${marriageFrom}–${marriageTo} वर्ष के बीच गंभीर रिश्ते का दौर दिखता है। साथी का स्वभाव और सही समय Pro में विस्तार से है।`;
    } else {
      focusAnswer = `${fOpt.label.hi} पर सीधा संकेत: score ${fScore}/100 है — इस क्षेत्र का विस्तार, सही समय और उपाय Pro में विस्तार से है।`;
    }
  }
  const qaAll = buildProQA(report, advanced);
  const qaCatKey =
    isChild && (focus === "marriage" || focus === "love")
      ? "future"
      : focus === "career" || focus === "fame"
        ? "career"
        : focus === "money"
          ? "money"
          : focus === "marriage" || focus === "love"
            ? "marriage"
            : focus === "family"
              ? "family"
              : "future";
  const qaCat = qaAll.find((c) => c.key === qaCatKey) ?? qaAll[qaAll.length - 1];
  const rajaYoga = advanced?.yogas.find((y) => y.key === "raja");
  const starSign = report.signs.some((s) => s.key === "star");
  const BRIEF_OVERRIDE: Record<number, string> = {
    16: `धन के मामले में आपकी स्थिति ${report.scores.wealth >= 75 ? "काफी अच्छी" : "ठीक-ठाक"} दिखती है — सबसे बड़ी बढ़त ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल में आती दिखती है, लेकिन करोड़पति बनने की गारंटी न हथेली देती है, न कुंडली।`,
    17: `${starSign ? "हथेली पर तारा-चिह्न है, इसलिए अचानक बड़े मौके के संकेत मिलते हैं। " : ""}भाग्यशाली साल ${report.timing.luckyAges.slice(0, 2).join(" और ")} हैं — इन सालों में कोई बड़ा अवसर सामने आ सकता है, तैयार रहिए।`,
    18: `परिवार से संपत्ति मिलने के संकेत ${report.scores.wealth >= 72 ? "काफी दिखते हैं" : "कमज़ोर दिखते हैं"} — ये संकेत रुझान बताते हैं, हक़ या काग़ज़ी प्रक्रिया तय नहीं करते।`,
    36: `प्रेम विवाह के बारे में सौ प्रतिशत हथेली की रेखाओं से जानना संभव नहीं है, लेकिन आपकी हृदय रेखा गहरी है और गुरु पर्वत की ओर उठती है, और विवाह रेखाओं की स्थिति भी love marriage की ओर इशारा करती है — ${marriageFrom}–${marriageTo} साल के बीच गंभीर रिश्ता बनने के आसार दिखते हैं।`,
    37: `सच्चा प्यार मिलने के पूरे आसार दिखते हैं — हृदय रेखा ${line("heart")} है और प्रेम score ${report.scores.love}/100 है। असली परख व्यवहार से होगी: जो वादा निभाए, वही साथी सही है।`,
    38: `प्रेम विवाह सफल होने के आसार अच्छे दिखते हैं — प्रेम score ${report.scores.love}/100 है और ${marriageFrom}–${marriageTo} साल का समय गंभीर रिश्ते के लिए सबसे ठीक दिखता है।`,
    56: `सरकारी नौकरी के आसार ${report.scores.career >= 72 ? "अच्छे दिखते हैं" : "मध्यम दिखते हैं"} — करियर score ${report.scores.career}/100 है। पक्का वादा कोई नहीं कर सकता; तैयारी और सही परीक्षा-चक्र चुनना ही असली काम है।`,
    57: `प्रशासनिक अधिकारी बनने के संकेत ${report.scores.career >= 72 ? "अच्छे दिखते हैं" : "मध्यम दिखते हैं"} — करियर score ${report.scores.career}/100 है। सबसे अच्छा मौका ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल में दिखता है।`,
    58: `उच्च पद के संकेत दिखते हैं — करियर score ${report.scores.career}/100 है${rajaYoga ? ` और ${rajaYoga.name.hi} योग भी बना है` : ""}। ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल में बड़ा मौका सबसे संभावित दिखता है।`,
    76: `आपका सबसे अच्छा समय ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल दिखता है — यही दौर करियर, धन और रिश्ते तीनों में सबसे आगे बढ़ने का दिखता है।`,
    77: `बड़े बदलाव के पूरे आसार दिखते हैं — सबसे बड़ा मोड़ ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल के आसपास आता दिखता है। बदलाव अच्छा भी हो सकता है, बस जल्दबाज़ी में फ़ैसला न लें।`,
    78: `जीवन में 2–3 बड़े मोड़ दिखते हैं — पहला ${report.timing.moneyStart[0]} साल में, फिर ${report.timing.peak1[0]} में सबसे बड़ा। हर मोड़ पर लिया फ़ैसला आगे के साल तय करता दिखता है, इसलिए सोचकर कदम बढ़ाइए।`,
    96: `पारिवारिक सुख के आसार ${report.scores.family >= 72 ? "अच्छे" : "ठीक-ठाक"} दिखते हैं — परिवार score ${report.scores.family}/100 है। सुख का मतलब है आपस में समझ, जो रोज़ के व्यवहार से बनती है।`,
    97: `माता-पिता के लिए बड़ा करना ${report.timing.peak1[0]}–${report.timing.peak1[1]} साल में सबसे संभव दिखता है — करियर और धन दोनों की खिड़की उसी समय खुलती दिखती है।`,
    98: `संतान सुख के संकेत ${report.scores.family >= 72 ? "अच्छे" : "मध्यम"} दिखते हैं — लेकिन संतान की संख्या जैसी पक्की बात हथेली नहीं बताती, और ऐसी बात कहना ठीक भी नहीं है।`,
  };
  // ---------- focus questions ----------
  // "आपके 3 सवालों के उत्तर में 2 सवालों का उत्तर दें" — only 2 of the 3.
  const focusQuestions = (qaCat?.items.slice(0, 2) ?? []).map((it) => ({
    q: it.q,
    a: BRIEF_OVERRIDE[it.n] ?? `${it.a.split("।")[0]}।`,
  }));
  const customText = (customQ ?? "").trim();
  let customQA: { q: string; a: string } | null = null;
  if (customText) {
    const matched = matchProQA(customText, qaAll.flatMap((c) => c.items));
    customQA = matched
      ? { q: customText, a: `${matched.a.split("।")[0]}।` }
      : {
          q: customText,
          a: "इस सवाल का पूरा जवाब आपकी कुंडली व हथेली के संकेतों को जोड़कर Pro report में विस्तार से मिलेगा — free में सिर्फ़ संकेत इतना है कि इस दिशा पर अभी ध्यान देना बनता है।",
        };
  }

  return {
    paragraphs,
    lockedHeading: "आपकी पूरी रिपोर्ट तैयार हो चुकी है, जिसमें ये बड़े राज़ छिपे हैं:",
    bullets,
    twentyPercent: `${name} जी, यह आपकी रिपोर्ट का केवल 20% था, बाकी विस्तार से Pro में मिलेगा।`,
    cta: `अब तक हजारों लोग इस रिपोर्ट से जीवन की दिशा बदल चुके हैं। ${name} जी, आपने अब तक हज़ारों रुपये ऐसी चीज़ों पर खर्च किए जिनसे कुछ नहीं मिला। भरोसा करके Pro लीजिए — हज़ारों नहीं, मात्र ₹${PDF_PRICE}। पढ़कर आप खुद मानेंगे, हज़ारों की चीज़ ₹${PDF_PRICE} में मिल गई। इसका एक हिस्सा गौ-सेवा और वृक्षारोपण में जाता है।`,
    signs: finalSigns,
    signsLocked,
    signsHeading: "आपकी हथेली में ये विशेष चिह्न हैं",
    signsFooter: `${name} जी, ये सिर्फ़ चिह्न हैं — इनका असली मतलब, कब फल देंगे और रुकावट कैसे हटेगी, यह सब Pro रिपोर्ट में विस्तार से है।`,
    kundli: finalKundli.slice(0, 2),
    kundliLocked: Math.max(0, finalKundli.length - 2),
    kundliHeading: "आपकी कुंडली के ये संकेत सबसे ज़रूरी हैं",
    kundliFooter: `${name} जी, ऊपर के योग इसी जन्म-कुंडली से बने हैं। इनका पूरा फल, सटीक दशा और इन्हें ठीक करने का तरीका Pro रिपोर्ट में दिया गया है।`,
    scores: [
      { label: "धन", value: report.scores.wealth },
      { label: "करियर", value: report.scores.career },
      { label: "प्रेम", value: report.scores.love },
    ],
    lucky: { number: daily.luckyNumber, color: daily.luckyColor.hi, day: rashiInfo.lucky.day.hi },
    rashifalToday: daily.message.hi,
    rukawatBadge: topChallenging?.name.hi ?? "",
    miniUpay: topChallenging ? (YOGA_UPAY[topChallenging.key] ?? GENERIC_UPAY) : GENERIC_UPAY,
    shareHook: topBenefic
      ? `${name} जी की कुंडली में ${topBenefic.name.hi} बना है — अपनी free prediction देखें:`
      : `${name} जी की free हस्तरेखा prediction तैयार है — अपनी prediction देखें:`,
    goldenPhase: `${report.timing.peak1[0]}–${report.timing.peak1[1]} वर्ष`,
    dateTeaser,
    partnerLine,
    focusAnswer,
    focusQuestions,
    customQA,
    childPoints,
    matchedPoints,
    teaserPoints,
    personalPoints,
    mulank,
    mulankLine,
  };
}
