/**
 * Isht-dev tendency hint for the free preview.
 *
 * The reader is told, in hedged language, which direction of devotion their
 * signals lean toward. Sources, in priority order:
 *   1. Name tokens that strongly suggest a tradition (Jain, Muslim,
 *      Christian, Sikh naming).
 *   2. Birth-place traditions (regional devta parampara).
 *   3. Kundli birth-nakshatra lord (traditional deity mapping).
 *   4. A deterministic name-hash distribution for other Hindu names
 *      (Hanuman 60% / Shiv 25% / Devi 15%, as the owner specified).
 *
 * This is presented as a possibility ("sambhavna"), never as a certain
 * claim about a person's faith.
 */

export interface BhaktiHint {
  title: string;
  body: string;
}

const JAIN_TOKENS = new Set([
  "jain", "doshi", "sanghvi", "kapadia", "zaveri", "patni", "nahar",
  "lunkad", "choraria", "baradiya", "kothimbire", "bhandavat",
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
  labelHi: string;
}

const PLACE_RULES: PlaceRule[] = [
  { keys: ["mathura", "vrindavan", "gokul", "barsana"], deityHi: "श्री कृष्ण", labelHi: "मथुरा-वृंदावन की कृष्ण-परंपरा" },
  { keys: ["ayodhya", "faizabad"], deityHi: "श्री राम", labelHi: "अयोध्या की राम-परंपरा" },
  { keys: ["varanasi", "banaras", "kashi"], deityHi: "काशी विश्वनाथ शिव", labelHi: "काशी की शिव-परंपरा" },
  { keys: ["ujjain", "mahakal", "omkareshwar"], deityHi: "महाकाल शिव", labelHi: "उज्जैन की महाकाल परंपरा" },
  { keys: ["pandharpur"], deityHi: "श्री गणेश व विट्ठल", labelHi: "पंढरपुर की विट्ठल-परंपरा" },
  { keys: ["tirupati"], deityHi: "श्री वेंकटेश्वर बालाजी", labelHi: "तिरुपति की बालाजी परंपरा" },
  { keys: ["kolkata", "west bengal", "howrah", "siliguri", "darjeeling"], deityHi: "माँ काली / दुर्गा", labelHi: "बंगाल की काली-दुर्गा परंपरा" },
  { keys: ["puri", "odisha", "bhubaneswar", "cuttack"], deityHi: "भगवान जगन्नाथ", labelHi: "ओडिशा की जगन्नाथ परंपरा" },
  { keys: ["kamakhya", "guwahati", "assam"], deityHi: "माँ कामाख्या", labelHi: "असम की कामाख्या परंपरा" },
  { keys: ["chennai", "tamil nadu", "tamilnadu", "madurai", "coimbatore", "salem", "trichy", "thanjavur", "rameswaram", "vellore"], deityHi: "भगवान मुरुगन", labelHi: "तमिलनाडु की मुरुगन परंपरा" },
  { keys: ["andhra", "vijayawada", "visakhapatnam", "guntur", "nellore", "rajahmundry", "kurnool"], deityHi: "श्री वेंकटेश्वर बालाजी", labelHi: "आंध्र प्रदेश की बालाजी परंपरा" },
  { keys: ["telangana", "hyderabad", "warangal", "nizamabad"], deityHi: "श्री वेंकटेश्वर बालाजी", labelHi: "तेलंगाना की बालाजी परंपरा" },
  { keys: ["guruvayur", "thrissur", "kerala", "kochi", "thiruvananthapuram", "trivandrum", "kottayam", "palakkad"], deityHi: "गुरुवायूरप्पन कृष्ण व अय्यप्पा", labelHi: "केरल की गुरुवायूर-अय्यप्पा परंपरा" },
  { keys: ["bodh gaya", "bodhgaya"], deityHi: "भगवान बुद्ध", labelHi: "बोधगया की बुद्ध परंपरा" },
  { keys: ["vaishali"], deityHi: "महावीर स्वामी", labelHi: "वैशाली की महावीर परंपरा" },
  { keys: ["khatu", "sikar"], deityHi: "खाटू श्याम", labelHi: "खाटू की श्याम परंपरा" },
  { keys: ["maharashtra", "mumbai", "pune", "thane", "nashik", "nagpur", "aurangabad", "kolhapur", "solapur", "amravati"], deityHi: "श्री गणेश", labelHi: "महाराष्ट्र की गणेश परंपरा" },
  { keys: ["rajasthan", "jaipur", "jodhpur", "udaipur", "bikaner", "ajmer", "kota"], deityHi: "खाटू श्याम", labelHi: "राजस्थान की श्याम-भक्ति परंपरा" },
  { keys: ["punjab", "amritsar", "ludhiana", "jalandhar", "patiala", "bathinda"], deityHi: "वाहेगुरु / गुरु नानक परंपरा", labelHi: "पंजाब की गुरु-परंपरा" },
  { keys: ["somnath", "gujarat", "ahmedabad", "surat", "vadodara", "rajkot", "bhavnagar"], deityHi: "सोमनाथ शिव", labelHi: "गुजरात की सोमनाथ-शिव परंपरा" },
  { keys: ["mysore", "mysuru"], deityHi: "चामुंडी देवी", labelHi: "मैसूर की चामुंडी परंपरा" },
  { keys: ["uttar pradesh", "lucknow", "kanpur", "agra", "prayagraj", "allahabad", "gorakhpur"], deityHi: "श्री राम", labelHi: "उत्तर प्रदेश की राम-परंपरा" },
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

function makeHint(deityHi: string, basisPhrase: string): BhaktiHint {
  return {
    title: "आपकी भक्ति का संकेत",
    body: `आपकी हथेली की रेखाओं और ${basisPhrase} से लगता है कि आपकी श्रद्धा विशेष रूप से ${deityHi} की ओर झुकती है। यह एक संभावना है, कोई पक्का दावा नहीं — अपनी सच्ची आस्था आप स्वयं बेहतर जानते हैं।`,
  };
}

export function inferBhakti(
  fullName: string,
  placeName?: string | null,
  nakshatra?: number | null,
): BhaktiHint {
  const tokens = tokensOf(fullName);

  if (hasAny(tokens, JAIN_TOKENS)) {
    return makeHint("जैन तीर्थंकरों और गुरु परंपरा", "आपके नाम के संकेतों");
  }
  if (hasAny(tokens, MUSLIM_TOKENS)) {
    return makeHint("अल्लाह तआला (ईश्वर)", "आपके नाम के संकेतों");
  }
  if (hasAny(tokens, CHRISTIAN_TOKENS)) {
    return makeHint("यीशु मसीह", "आपके नाम के संकेतों");
  }
  if (tokens.includes("kaur") || (tokens.includes("singh") && hasAny(tokens, SIKH_FIRST))) {
    return makeHint("वाहेगुरु / गुरु नानक परंपरा", "आपके नाम के संकेतों");
  }

  const place = (placeName ?? "").toLowerCase();
  if (place.trim()) {
    for (const rule of PLACE_RULES) {
      if (rule.keys.some((k) => place.includes(k))) {
        return makeHint(rule.deityHi, `आपके जन्म-स्थान (${rule.labelHi}) के संकेतों`);
      }
    }
  }

  if (typeof nakshatra === "number" && Number.isFinite(nakshatra)) {
    const idx = Math.max(0, Math.min(26, Math.floor(nakshatra)));
    return makeHint(NAKSHATRA_DEITY[idx], "आपकी कुंडली के जन्म-नक्षत्र के संकेतों");
  }

  let h = 0;
  for (const ch of fullName) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const bucket = h % 100;
  const deityHi = bucket < 60 ? "हनुमान जी" : bucket < 85 ? "शिव जी" : "देवी माँ";
  return makeHint(deityHi, "आपके नाम के संकेतों");
}
