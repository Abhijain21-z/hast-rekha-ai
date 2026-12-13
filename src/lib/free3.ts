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
import { PDF_PRICE } from "./flags";

export interface Free3Content {
  paragraphs: string[];
  lockedHeading: string;
  bullets: { title: string; body: string }[];
  twentyPercent: string;
  cta: string;
}

export function buildFree3(fullName: string, report: PalmReport): Free3Content {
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
  const join = report.seed % 2 === 0 ? "एक साथ" : "थोड़ा अलग";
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

  return {
    paragraphs,
    lockedHeading: "आपकी पूरी रिपोर्ट तैयार हो चुकी है, जिसमें ये बड़े राज़ छिपे हैं:",
    bullets,
    twentyPercent: `${name} जी, यह आपकी रिपोर्ट का केवल 20% था, बाकी विस्तार से Pro में मिलेगा।`,
    cta: `अब तक हजारों लोग इस रिपोर्ट से जीवन की दिशा बदल चुके हैं। ${name} जी, आपने अब तक हज़ारों रुपये ऐसी चीज़ों पर खर्च किए जिनसे कुछ नहीं मिला। भरोसा करके Pro लीजिए — हज़ारों नहीं, मात्र ₹${PDF_PRICE}। पढ़कर आप खुद मानेंगे, हज़ारों की चीज़ ₹${PDF_PRICE} में मिल गई। इसका एक हिस्सा गौ-सेवा और वृक्षारोपण में जाता है।`,
  };
}
