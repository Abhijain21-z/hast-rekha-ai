// Adds the "light through closed fingers / wealth leakage" blog at the top of
// the archive so it is the first card on /blog. Textual insert keeps the rest
// of the 700 KB archive byte-for-byte unchanged.
import { readFileSync, writeFileSync } from "fs";

const p = "src/content/blogs.json";
const raw = readFileSync(p, "utf8");

const blog = {
  slug: "ungliyon-se-roshni-dhan-hani",
  cat: "palm",
  title: {
    en: "Light Through Closed Fingers: Does It Really Mean Wealth Leakage?",
    hi: "उंगलियों के बीच से रोशनी निकलना: क्या यह धन हानि का संकेत है?",
  },
  excerpt: {
    en: "Press your fingers together against sunlight and see if light slips through the gaps. Does that really mean money does not stay? What traditional palmistry says, what is only folklore, and where the real wealth signs actually sit.",
    hi: "उंगलियाँ सटाकर धूप के सामने हाथ रखें और बीच से रोशनी दिखे — तो क्या पैसा टिकता नहीं? पारंपरिक हस्तरेखा क्या कहती है, क्या सिर्फ़ लोक मान्यता है, और धन के असली संकेत कहाँ देखें।",
  },
  tags: {
    en: [
      "light through fingers",
      "wealth leakage palmistry",
      "money loss signs",
      "finger gap meaning",
      "dhan hani hast rekha",
    ],
    hi: [
      "उंगलियों के बीच से रोशनी",
      "धन हानि के संकेत",
      "हस्तरेखा में धन",
      "उंगलियों का गैप",
      "हाथ देखकर आर्थिक स्थिति",
      "धन का रिसाव",
    ],
  },
  date: "2026-11-27",
  mins: 9,
  intro: [
    {
      en: "A small test is spreading fast on social media: press all four fingers together and hold your hand against sunlight or a strong lamp. If thin lines of light pass through the gaps between the fingers, people say money will not stay with you. The real question is whether this is classical palmistry at all, or just a folk belief dressed up as shastra.",
      hi: "सोशल मीडिया पर एक छोटा-सा प्रयोग तेज़ी से फैल रहा है: चारों उंगलियाँ आपस में सटाकर हाथ को धूप या किसी तेज़ रोशनी के सामने रखिए। अगर उंगलियों के बीच से रोशनी की पतली रेखाएँ आर-पार दिखें, तो कहा जाता है कि पैसा टिकता नहीं। असली सवाल यह है — क्या यह वाकई हस्तरेखा शास्त्र है, या शास्त्र के नाम पर बस एक लोक मान्यता?",
    },
    {
      en: "This article separates three things that are usually mixed together: what the tradition actually says, where the classical wealth signs sit on a palm, and what science says about light passing through fingers. Read to the end, because the answer is meant to calm you down, not scare you.",
      hi: "इस लेख में हम तीन चीज़ें अलग-अलग करेंगे जो आमतौर पर मिला दी जाती हैं: पारंपरिक मान्यता असल में क्या कहती है, शास्त्र में धन के संकेत कहाँ होते हैं, और उंगलियों से रोशनी निकलने पर विज्ञान क्या कहता है। अंत तक पढ़िए — क्योंकि इसका जवाब डराने वाला नहीं, समझाने वाला है।",
    },
  ],
  sections: [
    {
      h: {
        en: "What the Test Is and How to Do It Properly",
        hi: "यह प्रयोग क्या है और सही तरीके से कैसे करें",
      },
      p: [
        {
          en: "Hold the hand in a normal, relaxed position with the palm facing you or facing the light. Bring the four fingers together without pressing them hard, then turn the palm toward sunlight or a bright lamp. Look at how much light comes through the narrow gaps. Repeat the same test on the other hand so you compare like with like.",
          hi: "हाथ को सामान्य, ढीली स्थिति में रखें — हथेली अपनी ओर या रोशनी की ओर। चारों उंगलियाँ बिना ज़ोर लगाए आपस में सटाएँ, फिर हथेली को धूप या तेज़ लैंप की ओर घुमाएँ। देखें कि पतले गैप से कितनी रोशनी निकलती है। यही प्रयोग दूसरे हाथ पर भी करें, ताकि तुलना बराबर की बराबर हो।",
        },
        {
          en: "In traditional reading the thing being observed is the natural space between the fingers, not the light itself. Light is only a convenient way to make that space visible. That difference matters, and the next two sections explain why.",
          hi: "पारंपरिक रीडिंग में देखी जाने वाली चीज़ उंगलियों के बीच की प्राकृतिक जगह है, रोशनी नहीं। रोशनी सिर्फ़ उस जगह को दिखाने का आसान ज़रिया है। यह अंतर महत्वपूर्ण है, और अगले दो भाग इसे साफ़ करते हैं।",
        },
      ],
    },
    {
      h: {
        en: "The Traditional Belief: Wealth Leakage",
        hi: "पारंपरिक मान्यता: धन का रिसाव",
      },
      p: [
        {
          en: "Folk palmistry calls a wide space between the fingers wealth leakage. The idea is simple: money does arrive, but it does not settle — like sand slipping out of a loosely closed fist. Notice that the belief is about flow and saving, not about poverty.",
          hi: "लोक-हस्तरेखा उंगलियों के बीच ज़्यादा खाली जगह को धन का रिसाव कहती है। बात सीधी है: पैसा आता तो है, पर रुकता नहीं — जैसे ढीली मुट्ठी से रेत फिसल जाती है। ध्यान दें, यह मान्यता बचत और प्रवाह के बारे में है, गरीबी के बारे में नहीं।",
        },
        {
          en: "The same belief is usually explained in four ways. First, saving feels difficult because small expenses keep adding up. Second, unplanned expenses arrive again and again. Third, there is a gap between earning and financial discipline. Fourth, the person spends generously on others, or spends more than intended when emotions run high.",
          hi: "इसी मान्यता को आमतौर पर चार तरह से समझाया जाता है। पहला, छोटे-छोटे खर्च जुड़कर बचत मुश्किल बना देते हैं। दूसरा, बिना योजना के खर्च बार-बार आते हैं। तीसरा, कमाई और आर्थिक अनुशासन के बीच दूरी रह जाती है। चौथा, व्यक्ति दूसरों पर उदारता से खर्च करता है, या भावना में आकर ज़रूरत से ज़्यादा खर्च कर देता है।",
        },
        {
          en: "Read those four lines carefully: every one of them describes a habit, not a destiny. No classical text says that a person with open fingers cannot earn or cannot keep money. At most, the tradition points at a tendency worth watching.",
          hi: "इन चारों पंक्तियों को ध्यान से पढ़िए: हर एक आदत का वर्णन करती है, भाग्य का नहीं। कोई भी शास्त्र यह नहीं कहता कि खुली उंगलियों वाला व्यक्ति कमा नहीं सकता या पैसा रख नहीं सकता। परंपरा अधिकतम इतना कहती है कि एक प्रवृत्ति है, जिस पर ध्यान देना ठीक रहेगा।",
        },
      ],
    },
    {
      h: {
        en: "Finger Gaps and Light Passing Through Are Not the Same Thing",
        hi: "उंगलियों का गैप और रोशनी का आर-पार जाना एक बात नहीं है",
      },
      p: [
        {
          en: "The classical method looks at the natural gap: keep the fingers straight and relaxed and see how much space remains between them. A palm with tight fingers is read as careful and conserving; a palm with open fingers is read as expressive and free-handed. The light test only makes that gap easier to see.",
          hi: "शास्त्रीय विधि प्राकृतिक गैप देखती है: उंगलियाँ सीधी और ढीली रखकर देखें कि बीच में कितनी जगह बचती है। सटी उंगलियों वाली हथेली सतर्क और बचत-प्रिय पढ़ी जाती है; खुली उंगलियों वाली हथेली खुले और उदार स्वभाव की। रोशनी वाला प्रयोग बस उस गैप को दिखाना आसान बनाता है।",
        },
        {
          en: "When you press the fingers hard, three other things decide how much light escapes: the thickness of each finger, the texture of the skin, and the angle of the light. A hand with slender fingers will always show more light, whatever its lines look like. That is why the light test alone cannot be treated as a reading.",
          hi: "जब आप उंगलियाँ ज़ोर से सटाते हैं, तो तीन और चीज़ें तय करती हैं कि कितनी रोशनी निकलेगी: हर उंगली की मोटाई, त्वचा की बनावट और प्रकाश का कोण। पतली उंगलियों वाले हाथ में रोशनी हमेशा ज़्यादा दिखेगी, चाहे उसकी रेखाएँ कैसी भी हों। इसलिए सिर्फ़ रोशनी वाले टेस्ट को रीडिंग नहीं माना जा सकता।",
        },
      ],
    },
    {
      h: {
        en: "Is It Always a Bad Sign? No",
        hi: "क्या यह हमेशा अशुभ है? नहीं",
      },
      p: [
        {
          en: "Several traditions read open fingers as independence of thought, generosity and an easy-going nature rather than misfortune. People who give easily, host often or support family members usually show this openness in the hand. The same feature is a virtue in one reading and a warning in another.",
          hi: "कई परंपराएँ खुली उंगलियों को दुर्भाग्य नहीं, बल्कि स्वतंत्र सोच, उदारता और सहज स्वभाव का संकेत मानती हैं। जो लोग आसानी से देते हैं, मेहमाननवाज़ी करते हैं या परिवार को सहारा देते हैं, उनके हाथ में यह खुलापन अक्सर दिखता है। एक ही लक्षण एक व्याख्या में गुण है और दूसरी में चेतावनी।",
        },
        {
          en: "That contradiction is the honest answer. When two respected traditions disagree about the same mark, no single video or one-line claim can settle it. Treat any reading that begins with fear as marketing, not as shastra.",
          hi: "यही विरोध ईमानदार जवाब है। जब दो प्रतिष्ठित परंपराएँ एक ही चिह्न पर असहमत हों, तो कोई एक वीडियो या एक पंक्ति का दावा उसे तय नहीं कर सकता। जो रीडिंग डर से शुरू हो, उसे शास्त्र नहीं, मार्केटिंग मानिए।",
        },
      ],
    },
    {
      h: {
        en: "The Scientific View",
        hi: "वैज्ञानिक दृष्टिकोण",
      },
      p: [
        {
          en: "From a scientific point of view, light passing between fingers is simple optics. It depends on the shape of the fingers, the space between them and the angle of the light source. There is no proven link between that and a person's income, savings or future.",
          hi: "विज्ञान की दृष्टि से उंगलियों के बीच से रोशनी निकलना सिर्फ़ प्रकाशिकी है। यह उंगलियों की बनावट, उनके बीच की दूरी और प्रकाश-स्रोत के कोण पर निर्भर करता है। इसका व्यक्ति की आय, बचत या भविष्य से कोई प्रमाणित संबंध नहीं है।",
        },
        {
          en: "So this is a traditional belief, not a scientific fact. Enjoy it as cultural knowledge and self-reflection. Do not make a financial decision, a loan or an investment because of it, and do not let anyone pressure you using it.",
          hi: "यानी यह एक पारंपरिक मान्यता है, वैज्ञानिक तथ्य नहीं। इसे सांस्कृतिक जानकारी और आत्म-चिंतन की तरह लें। इसके आधार पर कोई आर्थिक फैसला, कर्ज़ या निवेश न करें, और किसी को इसका डर दिखाकर आप पर दबाव डालने न दें।",
        },
      ],
    },
    {
      h: {
        en: "Where the Real Wealth Signs Sit in Palmistry",
        hi: "तो धन के असली संकेत हस्तरेखा में कहाँ देखें?",
      },
      p: [
        {
          en: "Classical palmistry never reads money from one mark. It reads a pattern. The first place is the money triangle, formed where the head line and life line meet with a third connecting line. A clear, unbroken triangle is read as steady accumulation; a broken one as money moving in and out.",
          hi: "शास्त्रीय हस्तरेखा धन कभी एक चिह्न से नहीं पढ़ती, पैटर्न पढ़ती है। पहली जगह धन त्रिभुज है, जो मस्तिष्क रेखा और जीवन रेखा के मिलने पर तीसरी जोड़ने वाली रेखा से बनता है। स्पष्ट, अटूट त्रिभुज स्थिर संचय पढ़ा जाता है; टूटा त्रिभुज धन के आने-जाने को।",
        },
        {
          en: "The second is the fate line running toward Saturn: a straight, unbroken line is read as steady professional growth. The third is the sun line under the ring finger, tied to income that follows reputation. Around them, the Mercury mount shows business sense and the Jupiter mount shows leadership and opportunity.",
          hi: "दूसरी जगह शनि की ओर जाती भाग्य रेखा है: सीधी, अटूट रेखा स्थिर पेशेवर विकास पढ़ी जाती है। तीसरी जगह अनामिका के नीचे सूर्य रेखा है, जो प्रतिष्ठा के साथ आने वाली आय से जुड़ी है। इनके आसपास बुध पर्वत व्यापार-बुद्धि और गुरु पर्वत नेतृत्व व अवसर दिखाते हैं।",
        },
        {
          en: "The most honest sentence in all of palmistry is this: the hand shows temperament, not bank balance. If you want to read wealth signs in your own palm, look for at least three signals that agree. A single mark proves nothing on its own.",
          hi: "पूरी हस्तरेखा का सबसे ईमानदार वाक्य यह है: हथेली स्वभाव बताती है, बैंक बैलेंस नहीं। अगर आप अपने हाथ में धन-संकेत पढ़ना चाहते हैं, तो कम से कम तीन संकेत मिलाइए जो एक-दूसरे से सहमत हों। अकेला चिह्न अपने आप कुछ साबित नहीं करता।",
        },
      ],
    },
    {
      h: {
        en: "If It Worries You, Do These Practical Things",
        hi: "अगर चिंता हो तो ये व्यावहारिक कदम करें",
      },
      p: [
        {
          en: "There is no reason to panic over a gap between fingers. What actually keeps money is not on the palm, it is in habits: move savings out at the start of the month instead of the end, track expenses for thirty days, and wait one night before any large purchase. These three habits change more than any line.",
          hi: "उंगलियों के बीच की जगह देखकर घबराने की कोई वजह नहीं। पैसा सचमुच टिकाने वाली चीज़ें हथेली पर नहीं, आदतों में हैं: बचत महीने के अंत में नहीं, शुरुआत में अलग करें; तीस दिन तक खर्चों का हिसाब रखें; और कोई बड़ी खरीद से पहले एक रात रुक जाएँ। ये तीन आदतें किसी भी रेखा से ज़्यादा बदलाव लाती हैं।",
        },
        {
          en: "Traditional remedies for wealth — Lakshmi worship on Fridays, watering tulsi, feeding someone who needs it — can be done with faith. Just do not treat them as a replacement for a budget. Ritual and planning work best together, not one instead of the other.",
          hi: "धन से जुड़े पारंपरिक उपाय — शुक्रवार को लक्ष्मी का ध्यान, तुलसी की सेवा, ज़रूरतमंद को भोजन देना — श्रद्धा से कर सकते हैं। बस उन्हें बजट का विकल्प न मानें। उपाय और योजना साथ काम करते हैं, एक-दूसरे की जगह नहीं।",
        },
      ],
    },
    {
      h: {
        en: "The Bottom Line",
        hi: "निष्कर्ष",
      },
      p: [
        {
          en: "Light passing between closed fingers is not proof of wealth loss. It is one traditional interpretation of a natural gap, and traditions disagree about it. The balanced approach is to treat it as information, never as a verdict — and never as a reason to buy something out of fear.",
          hi: "सटी उंगलियों के बीच से रोशनी निकलना धन हानि का प्रमाण नहीं है। यह प्राकृतिक गैप की एक पारंपरिक व्याख्या है, और परंपराएँ इसमें असहमत भी हैं। संतुलित रवैया यही है: इसे जानकारी मानें, फैसला नहीं — और डर में आकर कुछ खरीदने का कारण कभी नहीं।",
        },
        {
          en: "If you want to understand your hand properly — lines, mounts, rashi and nakshatra together — you can get a free reading at hastrekhaai.online. Whatever the reading says, the decision stays yours.",
          hi: "अगर आप अपनी हथेली को पूरी तरह समझना चाहते हैं — रेखाएँ, पर्वत, राशि और नक्षत्र एक साथ — तो hastrekhaai.online पर मुफ़्त रीडिंग ले सकते हैं। रीडिंग कुछ भी कहे, फैसला आपका ही रहेगा।",
        },
      ],
    },
  ],
  tip: {
    en: "Never decide money, marriage or your future from a single mark. A palm maps temperament, not destiny, and financial security is built by habits rather than lines.",
    hi: "किसी भी एक चिह्न से धन, विवाह या भविष्य तय न करें। हथेली स्वभाव का नक्शा है, नियति का फैसला नहीं — और आर्थिक सुरक्षा आदतों से बनती है, रेखाओं से नहीं।",
  },
};

const open = raw.indexOf("[");
const head = raw.slice(0, open + 1);
const rest = raw.slice(open + 1).replace(/^[\s]+/, "");

const body = JSON.stringify(blog, null, 1)
  .split("\n")
  .map((line, i) => (i === 0 ? line : " " + line))
  .join("\n");

const out = `${head}\n ${body},\n ${rest}`;

// Fail before writing if the result is not valid JSON.
const parsed = JSON.parse(out);
if (!Array.isArray(parsed) || parsed[0].slug !== blog.slug) {
  throw new Error("Inserted blog is not at the top of the archive");
}

writeFileSync(p, out);
console.log("Added", blog.slug, "| total blogs:", parsed.length);
