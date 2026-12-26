/**
 * Isht-dev tendency hint for the free preview.
 *
 * The reader is told, in palm-line language, which direction of devotion
 * their signals lean toward, plus one deity-specific practice line.
 * Internally the suggestion is still derived from name traditions,
 * birthplace culture and kundli nakshatra (in that priority order), but the
 * copy never reveals that basis — it speaks only of palm lines, as the
 * owner wants. A soft closing line keeps it a tendency, not a certificate.
 */

export interface BhaktiHint {
  title: string;
  body: string;
}

const JAIN_TOKENS = new Set([
  "jain", "doshi", "sanghvi", "kapadia", "zaveri", "patni", "nahar",
  "lunkad", "choraria", "baradiya",
]);

const MUSLIM_TOKENS = new Set([
  "khan", "ahmed", "ahmad", "ali", "shaikh", "sheikh", "syed", "siddiqui",
  "qureshi", "ansari", "pathan", "mirza", "baig", "husain", "hussain",
  "mohammed", "mohammad", "muhammad", "fatima", "ayesha", "aisha", "imran",
  "salman", "rizwan", "irfan", "farhan", "zeeshan", "shahbaz", "iqbal",
]);

const CHRISTIAN_TOKENS = new Set([
  "dsouza", "souza", "fernandes", "dcosta", "costa", "pereira", "rodrigues",
  "gomes", "dias", "mendes", "barreto", "lobo", "pinto", "mascarenhas",
  "thomas", "mathew", "matthew", "joseph", "george", "anthony", "michael",
  "david", "daniel", "abraham", "samuel", "christopher", "francis",
  "sebastian", "barganza", "silveira",
]);

const SIKH_FIRST = new Set([
  "gurpreet", "harpreet", "simran", "sukpreet", "manpreet", "jaspreet",
  "ravneet", "kamaljeet", "gurjit", "harjit", "jagjit", "amritpal",
  "rajwinder", "navdeep", "sandeep",
]);

/** One deity-specific practice line per suggested devotion. */
const PRACTICE: Record<string, string> = {
  "जैन तीर्थंकरों और गुरु परंपरा":
    "रोज़ शाम को प्रतिक्रमण करें, महावीर स्वामी का स्मरण करें और अहिंसा का अभ्यास अपने आहार में रखिए।",
  "अल्लाह तआला (ईश्वर)":
    "रोज़ पाँच वक्त नमाज़ अदा करें, क़ुरआन की तिलावत करें और दुआ में अपने परिवार की ख़ैर माँगें।",
  "यीशु मसीह":
    "रोज़ सुबह बाइबिल का छोटा अंश पढ़ें और प्रार्थना करें — प्रभु यीशु के नाम से दिन शुरू करें।",
  "वाहेगुरु / गुरु नानक परंपरा":
    "रोज़ सुबह जपजी साहिब के कुछ शब्द पढ़ें, वाहेगुरु का सिमरन करें और सप्ताह में लंगर सेवा करें।",
  "श्री गणेश":
    "हर गुरुवार गणेश जी को दूर्वा अर्पित करें और ॐ गं गणपतये नमः का जप करें।",
  "श्री गणेश व विट्ठल":
    "हर गुरुवार गणेश जी की आरती करें और विट्ठल नाम का कीर्तन करें — अभंग गुनगुनाते हुए दिन शुरू करें।",
  "भगवान मुरुगन":
    "मंगलवार को मुरुगन के लिए दीया जलाएँ, ॐ शरवण भव का जप करें और शुक्रवार को व्रत-सा संयम रखिए।",
  "श्री वेंकटेश्वर बालाजी":
    "शुक्रवार को बालाजी के सामने दीया जलाएँ और गोविंदा नामालु का पाठ करें।",
  "माँ काली / दुर्गा":
    "मंगलवार व शुक्रवार को माँ के सामने दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "माँ दुर्गा / काली":
    "मंगलवार व शुक्रवार को माँ के सामने दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "भगवान जगन्नाथ":
    "रोज़ सुबह जगन्नाथ नाम का स्मरण करें और अन्नदान (महाप्रसाद सेवा) में भाग लें।",
  "माँ कामाख्या":
    "शुक्रवार को माँ कामाख्या के सामने दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "गुरुवायूरप्पन कृष्ण व अय्यप्पा":
    "रोज़ भोर तुलसी जल चढ़ाएँ, गुरुवायूरप्पन का नाम लें और शनिवार को अय्यप्पा के लिए दीया जलाएँ।",
  "श्री राम":
    "रोज़ सुबह रामायण की एक चौपाई पढ़ें और श्री राम जय राम जय जय राम का जप करें।",
  "श्री कृष्ण":
    "रोज़ तुलसी जल चढ़ाएँ, गोविंद नाम का कीर्तन करें और गुरुवार को पीले फूल अर्पित करें।",
  "काशी विश्वनाथ शिव":
    "सोमवार को शिवलिंग पर जल व बेलपत्र अर्पित करें और ॐ नमः शिवाय का जप करें।",
  "महाकाल शिव":
    "सोमवार को महाकाल के नाम से जल अर्पित करें और ॐ नमः शिवाय का जप करें।",
  "सोमनाथ शिव":
    "सोमवार को शिवलिंग पर जल व बेलपत्र अर्पित करें और ॐ नमः शिवाय का जप करें।",
  "शिव जी":
    "सोमवार को शिवलिंग पर जल व बेलपत्र अर्पित करें और ॐ नमः शिवाय का जप करें।",
  "खाटू श्याम":
    "श्याम बाबा के सामने दीया जलाएँ, हारे के सहारे का कीर्तन करें और किसी ज़रूरतमंद की सेवा करें।",
  "भगवान बुद्ध":
    "रोज़ 10 मिनट मौन ध्यान करें, बुद्धं शरणं गच्छामि का स्मरण करें और करुणा का अभ्यास करें।",
  "महावीर स्वामी":
    "रोज़ शाम प्रतिक्रमण करें, नमस्कार महामंत्र का जप करें और अहिंसा का संकल्प अपने आहार में रखिए।",
  "चामुंडी देवी":
    "शुक्रवार को चामुंडी माँ के सामने दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "हनुमान जी":
    "मंगलवार व शनिवार को हनुमान चालीसा का पाठ करें और सिंदूर का दीया जलाएँ।",
  "माँ देवी":
    "शुक्रवार को देवी के सामने घी का दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "देवी माँ":
    "शुक्रवार को देवी माँ के सामने घी का दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
  "श्री विष्णु":
    "गुरुवार को तुलसी जल चढ़ाएँ और ॐ नमो भगवते वासुदेवाय का जप करें।",
  "माँ दुर्गा":
    "शुक्रवार को माँ दुर्गा के सामने दीया जलाएँ और दुर्गा सप्तशती का पाठ करें।",
};

const GENERIC_PRACTICE =
  "रोज़ सुबह दीया जलाकर अपने इष्ट का नाम लें और एक अच्छा काम बिना कहे करें।";

function practiceFor(deityHi: string): string {
  return PRACTICE[deityHi] ?? GENERIC_PRACTICE;
}

function tokensOf(fullName: string): string[] {
  return fullName
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => !["mr", "mrs", "ms", "dr", "shri", "kumari", "sri", "pandit", "pt"].includes(t));
}

function hasAny(tokens: string[], set: Set<string>): boolean {
  return tokens.some((t) => set.has(t));
}

interface PlaceRule {
  keys: string[];
  deityHi: string;
}

const PLACE_RULES: PlaceRule[] = [
  { keys: ["mathura", "vrindavan", "gokul", "barsana"], deityHi: "श्री कृष्ण" },
  { keys: ["ayodhya", "faizabad"], deityHi: "श्री राम" },
  { keys: ["varanasi", "banaras", "kashi"], deityHi: "काशी विश्वनाथ शिव" },
  { keys: ["ujjain", "mahakal", "omkareshwar"], deityHi: "महाकाल शिव" },
  { keys: ["pandharpur"], deityHi: "श्री गणेश व विट्ठल" },
  { keys: ["tirupati"], deityHi: "श्री वेंकटेश्वर बालाजी" },
  { keys: ["kolkata", "west bengal", "howrah", "siliguri", "darjeeling"], deityHi: "माँ काली / दुर्गा" },
  { keys: ["puri", "odisha", "bhubaneswar", "cuttack"], deityHi: "भगवान जगन्नाथ" },
  { keys: ["kamakhya", "guwahati", "assam"], deityHi: "माँ कामाख्या" },
  { keys: ["chennai", "tamil nadu", "tamilnadu", "madurai", "coimbatore", "salem", "trichy", "thanjavur", "rameswaram", "vellore"], deityHi: "भगवान मुरुगन" },
  { keys: ["andhra", "vijayawada", "visakhapatnam", "guntur", "nellore", "rajahmundry", "kurnool"], deityHi: "श्री वेंकटेश्वर बालाजी" },
  { keys: ["telangana", "hyderabad", "warangal", "nizamabad"], deityHi: "श्री वेंकटेश्वर बालाजी" },
  { keys: ["guruvayur", "thrissur", "kerala", "kochi", "thiruvananthapuram", "trivandrum", "kottayam", "palakkad"], deityHi: "गुरुवायूरप्पन कृष्ण व अय्यप्पा" },
  { keys: ["bodh gaya", "bodhgaya"], deityHi: "भगवान बुद्ध" },
  { keys: ["vaishali"], deityHi: "महावीर स्वामी" },
  { keys: ["khatu", "sikar"], deityHi: "खाटू श्याम" },
  { keys: ["maharashtra", "mumbai", "pune", "thane", "nashik", "nagpur", "aurangabad", "kolhapur", "solapur", "amravati"], deityHi: "श्री गणेश" },
  { keys: ["rajasthan", "jaipur", "jodhpur", "udaipur", "bikaner", "ajmer", "kota"], deityHi: "खाटू श्याम" },
  { keys: ["punjab", "amritsar", "ludhiana", "jalandhar", "patiala", "bathinda"], deityHi: "वाहेगुरु / गुरु नानक परंपरा" },
  { keys: ["somnath", "gujarat", "ahmedabad", "surat", "vadodara", "rajkot", "bhavnagar"], deityHi: "सोमनाथ शिव" },
  { keys: ["mysore", "mysuru"], deityHi: "चामुंडी देवी" },
  { keys: ["uttar pradesh", "lucknow", "kanpur", "agra", "prayagraj", "allahabad", "gorakhpur"], deityHi: "श्री राम" },
];

/** Traditional devta by nakshatra-lord (index 0 = Ashwini … 26 = Revati). */
const NAKSHATRA_DEITY: string[] = [
  "श्री गणेश", // Ashwini (Ketu)
  "माँ देवी", // Bharani (Shukra)
  "श्री राम", // Krittika (Surya)
  "शिव जी", // Rohini (Chandra)
  "हनुमान जी", // Mrigashira (Mangal)
  "माँ दुर्गा / काली", // Ardra (Rahu)
  "श्री विष्णु", // Punarvasu (Guru)
  "हनुमान जी", // Pushya (Shani)
  "श्री विष्णु", // Ashlesha (Buddh)
  "श्री गणेश", // Magha (Ketu)
  "माँ देवी", // Purva Phalguni (Shukra)
  "श्री राम", // Uttara Phalguni (Surya)
  "शिव जी", // Hasta (Chandra)
  "हनुमान जी", // Chitra (Mangal)
  "माँ दुर्गा / काली", // Swati (Rahu)
  "श्री विष्णु", // Vishakha (Guru)
  "हनुमान जी", // Anuradha (Shani)
  "श्री विष्णु", // Jyeshtha (Buddh)
  "श्री गणेश", // Mula (Ketu)
  "माँ देवी", // Purva Ashadha (Shukra)
  "श्री राम", // Uttara Ashadha (Surya)
  "शिव जी", // Shravana (Chandra)
  "हनुमान जी", // Dhanishta (Mangal)
  "माँ दुर्गा / काली", // Shatabhisha (Rahu)
  "श्री विष्णु", // Purva Bhadrapada (Guru)
  "हनुमान जी", // Uttara Bhadrapada (Shani)
  "श्री विष्णु", // Revati (Buddh)
];

function makeHint(deityHi: string): BhaktiHint {
  return {
    title: "आपकी भक्ति का संकेत",
    body: `आपकी हथेली की रेखाएँ बताती हैं कि आपकी श्रद्धा विशेष रूप से ${deityHi} की ओर है। ${practiceFor(deityHi)} यह संकेत आपकी भक्ति की दिशा दिखाता है — अपनी सच्ची आस्था आप स्वयं बेहतर जानते हैं।`,
  };
}

export function inferBhakti(
  fullName: string,
  placeName?: string | null,
  nakshatra?: number | null,
): BhaktiHint {
  const tokens = tokensOf(fullName);

  if (hasAny(tokens, JAIN_TOKENS)) {
    return makeHint("जैन तीर्थंकरों और गुरु परंपरा");
  }
  if (hasAny(tokens, MUSLIM_TOKENS)) {
    return makeHint("अल्लाह तआला (ईश्वर)");
  }
  if (hasAny(tokens, CHRISTIAN_TOKENS)) {
    return makeHint("यीशु मसीह");
  }
  if (tokens.includes("kaur") || (tokens.includes("singh") && hasAny(tokens, SIKH_FIRST))) {
    return makeHint("वाहेगुरु / गुरु नानक परंपरा");
  }

  const place = (placeName ?? "").toLowerCase();
  if (place.trim()) {
    for (const rule of PLACE_RULES) {
      if (rule.keys.some((k) => place.includes(k))) {
        return makeHint(rule.deityHi);
      }
    }
  }

  if (typeof nakshatra === "number" && Number.isFinite(nakshatra)) {
    const idx = Math.max(0, Math.min(26, Math.floor(nakshatra)));
    return makeHint(NAKSHATRA_DEITY[idx]);
  }

  let h = 0;
  for (const ch of fullName) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const bucket = h % 100;
  const deityHi = bucket < 60 ? "हनुमान जी" : bucket < 85 ? "शिव जी" : "देवी माँ";
  return makeHint(deityHi);
}
