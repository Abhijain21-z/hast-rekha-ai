import { readFileSync, writeFileSync } from "node:fs";

/**
 * Expand the existing /blog/diwali-pujan-vidhi post into a complete,
 * book-style puja guide. The slug is kept so the already-indexed URL and its
 * internal links keep working.
 */
const patch = JSON.parse(String.raw`{
  "mins": 18,
  "intro": [
    {
      "hi": "दिवाली केवल रोशनी का त्योहार नहीं — यह वह रात है जब धन, समृद्धि और संतोष की देवी माँ लक्ष्मी और विघ्नहर्ता भगवान गणेश का स्वागत घर में किया जाता है। पारंपरिक मान्यता है कि इस रात श्रद्धा और सही विधि से की गई पूजा पूरे वर्ष सुख, शांति और समृद्धि का आशीर्वाद देती है।",
      "en": "Diwali is not just the festival of lights — it is the night when Goddess Lakshmi, the giver of abundance, and Lord Ganesh, the remover of obstacles, are welcomed into the home. Tradition holds that a puja done on this night with devotion and correct method brings prosperity, health and harmony for the whole year."
    },
    {
      "hi": "बहुत लोग सोचते हैं कि पूजा जटिल है, पर वह छोटे-छोटे अर्थपूर्ण कदमों का सुंदर क्रम है। यह गाइड आपको शुरू से अंत तक ले जाती है — सही मुहूर्त, पूरी सामग्री सूची, सोलह उपचारों वाली मुख्य विधि, मंत्र, आरती, प्रसाद और विसर्जन — ताकि आप स्वयं आत्मविश्वास से पूजा कर सकें।",
      "en": "People often feel the puja is complicated, but it is actually a beautiful sequence of small, meaningful steps. This guide walks you through it from start to finish: the right muhurat, the complete samagri list, the main sixteen-step worship, mantras, aarti, prasad and visarjan — so you can perform it yourself with confidence."
    },
    {
      "hi": "पूरी पूजा में सामान्यतः 45 से 60 मिनट लगते हैं। जल्दबाजी में विधि छोड़ने से अच्छा है कि कम सामग्री हो पर हर कदम शांत मन से पूरा हो। नीचे दी गई विधि उत्तर भारत की प्रचलित लक्ष्मी-गणेश पूजा पर आधारित है; अपने परिवार की परंपरा और स्थानीय पंचांग से समय व क्रम की पुष्टि ज़रूर कर लें।",
      "en": "The full puja usually takes 45 to 60 minutes. It is better to have fewer items and complete every step calmly than to rush and skip the method. The sequence below follows the common North Indian Lakshmi-Ganesh tradition; confirm the exact timing and family customs with your local panchang and elders."
    }
  ],
  "sections": [
    {
      "h": { "hi": "पूजा कब करें: मुहूर्त और समय", "en": "When to do the puja: muhurat and timing" },
      "p": [
        {
          "hi": "दिवाली की रात लक्ष्मी पूजा का सबसे शुभ समय प्रदोष काल है — सूर्यास्त के बाद की वह संधि-बेला जब दिन और रात मिलते हैं। पारंपरिक रूप से यह सूर्यास्त के लगभग 1 से 2 घंटे बाद तक रहता है। 2026 में दिवाली रविवार, 8 नवंबर को है; दिल्ली में लक्ष्मी पूजा का मुहूर्त शाम 5:54 से 7:50 बजे तक बताया गया है। हर शहर में सूर्यास्त के अनुसार यह थोड़ा आगे-पीछे होता है, इसलिए अपने स्थानीय पंचांग से एक बार पुष्टि कर लें।",
          "en": "The best time for Lakshmi Puja on Diwali night is Pradosh Kaal — the twilight window after sunset when day and night meet. Traditionally it lasts for about one to two hours after sunset. In 2026, Diwali falls on Sunday, 8 November; the Delhi muhurat is 5:54 to 7:50 PM. The exact window shifts with local sunset, so confirm it once with your local panchang."
        },
        {
          "hi": "अगर ठीक मुहूर्त पर पूजा शुरू न हो पाए, तो सूर्यास्त के बाद से मध्यरात्रि से पहले तक कोई भी समय चलेगा — भावना और विधि का पालन सटीक मिनट से अधिक महत्वपूर्ण है। दिवाली की रात मध्यरात्रि के बाद लक्ष्मी पूजा न करें; परंपरा उस समय को अन्य देवताओं और तांत्रिक साधनाओं के लिए मानती है। पूजा शुरू करने से पहले 15 मिनट का बफर रखें ताकि सामग्री और परिवार तैयार हो सके।",
          "en": "If you cannot begin at the exact muhurat, any time after sunset and before midnight works — intention and a complete method matter more than the precise minute. Do not begin Lakshmi Puja after midnight on Diwali; tradition reserves that hour for other deities and tantric practices. Keep a 15-minute buffer before you start so the family and the samagri are ready."
        }
      ]
    },
    {
      "h": { "hi": "पूजा से पहले की तैयारी", "en": "Preparation before the puja" },
      "p": [
        {
          "hi": "पूजा की तैयारी सुबह से ही शुरू हो जाती है। घर की सफाई करें — खासकर पूजा-कक्ष, मुख्य द्वार, रसोई और जहाँ चौकी रखनी है। पुरानी और टूटी चीज़ें हटाएँ, कूड़ा बाहर करें, और पूजा स्थल को खाली करके पोंछ लें। स्नान करके साफ़ कपड़े पहनें; घर के सभी सदस्य पूजा से पहले हाथ-मुँह धो लें।",
          "en": "Preparation begins in the morning. Clean the house, especially the puja room, main entrance, kitchen and the place where the chowki will sit. Remove old or broken items, take out the rubbish, and wipe the puja area clean. Bathe and wear fresh clothes; every family member should wash their hands and face before the puja."
        },
        {
          "hi": "पूजा से पहले मुख्य द्वार पर एक दीया जलाएँ और पूजा-कक्ष में धूप या अगरबत्ती की सुगंध फैलाएँ। मोबाइल साइलेंट रखें, टीवी बंद करें और परिवार को साथ बैठने के लिए कहें। संकल्प के लिए एक गिलास जल और थोड़े चावल पास रखें; सामग्री की थाली पहले से तैयार कर लें ताकि पूजा के बीच में उठना न पड़े।",
          "en": "Light one diya at the main entrance before the puja and let incense fragrance fill the puja room. Put phones on silent, switch off the TV and ask the family to sit together. Keep a glass of water and a little rice nearby for the sankalp, and arrange the samagri thali in advance so you do not have to get up in the middle."
        }
      ]
    },
    {
      "h": { "hi": "सामग्री सूची: पूरी चेकलिस्ट", "en": "Samagri list: the complete checklist" },
      "p": [
        {
          "hi": "मूर्ति और चौकी: माँ लक्ष्मी और भगवान गणेश की मूर्ति या चित्र, लाल वस्त्र से ढकी चौकी, कलश, नारियल, आम के पत्ते, गंगाजल या साफ़ जल, कुमकुम, हल्दी, चंदन, रोली, अक्षत (चावल), मौली (लाल धागा), स्वस्तिक के लिए कुमकुम। पूजा सामग्री: लक्ष्मी और गणेश के लिए फूल — कमल, गेंदा, गुलाब, तुलसी, दूर्वा; पान के पत्ते, सुपारी, लौंग, इलायची; धूप, अगरबत्ती, कपूर, घी, रुई की बत्ती, मिट्टी के दीये, माचिस; घंटी, शंख, आरती की थाली; तिलक के लिए छोटी कटोरी; पंचामृत के लिए दूध, दही, शहद, चीनी और घी; फल, मिठाई (लड्डू, पेड़ा, खीर), सूखे मेवे; सिक्के और नोट; दक्षिणा; साफ़ कपड़ा और जल।",
          "en": "Idols and seat: Lakshmi and Ganesh idols or framed pictures, a chowki covered with red cloth, kalash, coconut, mango leaves, Ganga water or clean water, kumkum, haldi, chandan, roli, akshat (rice), mauli (red thread), and kumkum for drawing a swastika. Puja items: flowers for Lakshmi and Ganesh — lotus, marigold, rose, tulsi and durva; betel leaves, supari, cloves and cardamom; incense, camphor, ghee, cotton wicks, clay diyas and matchbox; bell, conch and aarti thali; a small bowl for tilak; panchamrit made from milk, curd, honey, sugar and ghee; fruits, sweets (laddoo, peda, kheer) and dry fruits; coins and notes; dakshina; a clean cloth and water."
        },
        {
          "hi": "अगर कोई चीज़ न मिले तो पूजा रोकने की ज़रूरत नहीं। मूर्ति की जगह चित्र, गंगाजल की जगह साफ़ जल, कमल की जगह गेंदा — जो उपलब्ध हो, वही भक्ति से अर्पित करें। टूटी मूर्ति या गंदा जल न इस्तेमाल करें; सामग्री साफ़ और सुगंधित हो। फूलों को कटी हुई सब्ज़ी या गंदे बर्तन के पास न रखें; उनके लिए एक अलग साफ़ थाली रखें।",
          "en": "If something is missing, do not stop the puja. Use a picture instead of an idol, clean water instead of Ganga water, and marigold instead of lotus — offer whatever is available with devotion. Never use a broken idol or impure water; keep every item clean and fragrant. Do not keep flowers near cut vegetables or dirty utensils; give them a separate clean plate."
        }
      ]
    },
    {
      "h": { "hi": "पूजा स्थल, चौकी और कलश स्थापना", "en": "Puja place, chowki and kalash sthapana" },
      "p": [
        {
          "hi": "पूजा स्थल पूर्व या उत्तर मुखी रखें। चौकी पर लाल कपड़ा बिछाएँ और उस पर लक्ष्मी-गणेश की मूर्ति या चित्र स्थापित करें। दोनों को एक साथ, एक ही चौकी पर रखें; किसी एक को ऊँचा-नीचा न बनाएँ। चौकी के आगे रंगोली बनाएँ और दीया रखें। देवताओं के सामने एक साफ़ आसन बिछाएँ ताकि आप आराम से बैठ सकें।",
          "en": "Keep the puja place facing east or north. Spread a red cloth on the chowki and place the Lakshmi and Ganesh idols or pictures on it. Keep both together on the same chowki; do not place one higher or lower than the other. Draw a rangoli in front and place a diya. Spread a clean seat for yourself so you can sit comfortably."
        },
        {
          "hi": "कलश को साफ़ जल से भरें, उसमें थोड़ा गंगाजल, अक्षत और एक फूल डालें। कलश के मुँह पर आम के पत्ते रखें, ऊपर नारियल रखें और मौली लपेटें। कुमकुम से कलश पर स्वस्तिक बनाएँ। कलश को देवताओं के पास या चौकी के दाईं ओर रखें। ध्यान रखें कि पूजा स्थल के आसपास कुछ जलने वाला, गिरने वाला या बच्चों की पहुँच में न हो।",
          "en": "Fill the kalash with clean water and add a little Ganga water, akshat and one flower. Place mango leaves around its mouth, put a coconut on top and tie a mauli around it. Draw a swastika on the kalash with kumkum. Place the kalash near the deities or to the right of the chowki. Make sure nothing flammable, unstable or within children's reach is kept around the puja area."
        }
      ]
    },
    {
      "h": { "hi": "संकल्प: पूजा का आधार", "en": "Sankalp: the foundation of the puja" },
      "p": [
        {
          "hi": "आसन पर बैठकर पूर्व या उत्तर की ओर मुख करें। दाहिने हाथ में जल और अक्षत लेकर आँखें बंद करें और अपने शब्दों में संकल्प बोलें: “मैं [अपना नाम], [गोत्र या कश्यप गोत्र], [शहर] निवासी, आज दिवाली के पावन पर्व पर भगवान श्री गणेश और माँ महालक्ष्मी की पूजा करने का संकल्प लेता/लेती हूँ। हे प्रभु, मेरी पूजा स्वीकार करें और घर में सुख, शांति और समृद्धि दें।”",
          "en": "Sit on the seat facing east or north. Hold water and akshat in your right hand, close your eyes and state your sankalp in your own words: “I, [your name], of [gotra or Kashyap gotra], residing at [city], resolve today on the auspicious festival of Diwali to worship Lord Ganesh and Goddess Mahalakshmi. O Lord, accept my puja and bless this home with happiness, peace and prosperity.”"
        },
        {
          "hi": "संकल्प के बाद जल को पूजा की थाली या फर्श पर छोड़ दें — उसे पीना नहीं है। अगर गोत्र नहीं पता, तो “गोत्र अज्ञात” कह दें; इससे संकल्प अधूरा नहीं होता। संकल्प में कोई स्वार्थी या दूसरों को नुकसान पहुँचाने वाली मनोकामना न रखें; जितना स्पष्ट और सात्विक संकल्प होगा, पूजा उतनी ही शांत रहेगी।",
          "en": "After the sankalp, release the water into the puja plate or on the floor — do not drink it. If you do not know your gotra, say “gotra unknown”; the sankalp is not incomplete because of that. Do not include a selfish wish or anything that harms others; the clearer and more sattvic the resolve, the calmer the puja will feel."
        }
      ]
    },
    {
      "h": { "hi": "गणेश आवाहन और पूजन", "en": "Ganesh avahan and worship" },
      "p": [
        {
          "hi": "पूजा की शुरुआत हमेशा भगवान गणेश से होती है। उन्हें पहला स्थान दें, तिलक करें, दूर्वा और लाल फूल अर्पित करें, धूप दिखाएँ और मोदक या लड्डू का नैवेद्य रखें। गणेश जी को “ॐ गं गणपतये नमः” मंत्र 11, 21 या 108 बार जपकर प्रणाम करें।",
          "en": "The puja always begins with Lord Ganesh. Give him the first place, apply tilak, offer durva and red flowers, show incense and place modak or laddoo as naivedya. Chant “Om Gam Ganpataye Namah” 11, 21 or 108 times and bow to him."
        },
        {
          "hi": "गणेश पहले क्यों? माना जाता है कि वे विघ्नहर्ता हैं — वे पूजा और जीवन की बाधाएँ हटाते हैं और शुभ आरंभ कराते हैं। उनका पूजन बुद्धि, संतुलन और धैर्य का आशीर्वाद भी देता है। इसलिए लक्ष्मी पूजा से पहले गणेश का आवाहन और पूजन करना परंपरा का अनिवार्य हिस्सा है।",
          "en": "Why Ganesh first? He is the remover of obstacles — he clears the path for the puja and for life, and he blesses every new beginning. His worship also brings wisdom, balance and patience. That is why invoking and worshipping Ganesh before Lakshmi is an essential part of the tradition."
        }
      ]
    },
    {
      "h": { "hi": "लक्ष्मी आवाहन और पूजन", "en": "Lakshmi avahan and worship" },
      "p": [
        {
          "hi": "गणेश जी के बाद माँ लक्ष्मी का आवाहन करें। मूर्ति या चित्र के सामने दीया जलाएँ, कमल या गेंदा के फूल अर्पित करें, कुमकुम और अक्षत का तिलक करें, और “ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः” मंत्र 11, 21 या 108 बार जपें।",
          "en": "After Ganesh, invoke Goddess Lakshmi. Light a diya before the idol or picture, offer lotus or marigold flowers, apply kumkum and akshat tilak, and chant “Om Shreem Hreem Kleem Mahalakshmyai Namah” 11, 21 or 108 times."
        },
        {
          "hi": "सरल मंत्र “ॐ श्रीं महालक्ष्म्यै नमः” भी पर्याप्त है। आवाहन करते समय मन में भाव रखें कि माँ लक्ष्मी आपके घर में सुख, शांति और संतोष के रूप में आ रही हैं — केवल धन के रूप में नहीं। फूल, मिठाई, फल और सिक्के अर्पित करें; सिक्कों को पूजा थाली में रखकर आशीर्वाद की भावना से चढ़ाएँ।",
          "en": "The simpler mantra “Om Shreem Mahalakshmyai Namah” is also enough. While invoking her, hold the feeling that Lakshmi is entering your home as happiness, peace and contentment — not only as money. Offer flowers, sweets, fruit and coins; place the coins in the puja thali and offer them with the intention of receiving her blessing."
        }
      ]
    },
    {
      "h": { "hi": "षोडशोपचार पूजा: सोलह अर्पण", "en": "Shodashopchar puja: the sixteen offerings" },
      "p": [
        {
          "hi": "षोडशोपचार का अर्थ है सोलह प्रकार से देवता का सत्कार। क्रम इस प्रकार है: 1) आवाहन — देवता को आमंत्रित करना, 2) आसन — बैठने का स्थान, 3) पाद्य — चरणों में जल, 4) अर्घ्य — फूलों सहित जल, 5) आचमन — जल अर्पित करना, 6) स्नान — पंचामृत से स्नान, 7) वस्त्र — वस्त्र अर्पित करना, 8) यज्ञोपवीत — जनेऊ (जहाँ परंपरा हो), 9) गंध — चंदन या कुमकुम, 10) पुष्प — फूल, 11) धूप — अगरबत्ती, 12) दीप — घी का दीया, 13) नैवेद्य — भोग, 14) ताम्बूल — पान-सुपारी, 15) नीराजन — आरती, 16) पुष्पांजलि — फूल अर्पित कर प्रणाम।",
          "en": "Shodashopchar means honouring the deity in sixteen ways. The order is: 1) avahan — invitation, 2) asan — seat, 3) padyam — water for the feet, 4) arghya — water with flowers, 5) achaman — water offering, 6) snan — panchamrit bath, 7) vastra — clothes, 8) yajnopavit — sacred thread (where the family tradition allows), 9) gandh — chandan or kumkum, 10) pushp — flowers, 11) dhoop — incense, 12) deep — ghee lamp, 13) naivedya — food, 14) tambool — betel leaf and supari, 15) neerajan — aarti, 16) pushpanjali — flowers and a final bow."
        },
        {
          "hi": "अगर समय कम है तो कम से कम पाँच चीज़ें ज़रूर करें: जल अर्पण, तिलक, फूल, दीया-धूप और नैवेद्य। सोलहों क्रम हर घर में एक जैसे नहीं होते; अपने परिवार की परंपरा और स्थानीय पुजारी की सलाह का पालन करें। महत्वपूर्ण यह है कि हर अर्पण दाहिने हाथ से, शांत मन से और क्रम बनाए रखते हुए हो।",
          "en": "If time is short, at least do five things: water offering, tilak, flowers, diya-incense and naivedya. The sixteen steps are not identical in every household; follow your family tradition and the guidance of your local priest. What matters is that every offering is made with the right hand, with a calm mind and in a steady order."
        }
      ]
    },
    {
      "h": { "hi": "मंत्र और स्तोत्र: क्या जपें", "en": "Mantras and stotras: what to chant" },
      "p": [
        {
          "hi": "मुख्य मंत्र: गणेश — “ॐ गं गणपतये नमः”; लक्ष्मी — “ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः”; कुबेर — “ॐ श्रीं ह्रीं क्लीं कुबेराय नमः”; सरस्वती — “ॐ ऐं सरस्वत्यै नमः”। श्री सूक्त का पहला श्लोक: “ॐ हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम्। चन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह॥”",
          "en": "Key mantras: Ganesh — “Om Gam Ganpataye Namah”; Lakshmi — “Om Shreem Hreem Kleem Mahalakshmyai Namah”; Kubera — “Om Shreem Hreem Kleem Kuberaya Namah”; Saraswati — “Om Aim Saraswatyai Namah”. The first verse of Shri Suktam: “Om Hiranyavarnam Harinim Suvarnarajatasrajam, Chandram Hiranyamayim Lakshmim Jatavedo Ma Avaha.”"
        },
        {
          "hi": "लक्ष्मी अष्टोत्तरशतनाम (108 नाम) का पाठ कर सकें तो उत्तम; न कर सकें तो 11 या 21 बार मूल मंत्र जप पर्याप्त है। संस्कृत उच्चारण सही न हो तो घबराएँ नहीं — भाव और श्रद्धा मुख्य हैं। माला से जप करें और संख्या गिनने के लिए मन में या कागज़ पर गिनती रखें।",
          "en": "If you can recite the Lakshmi Ashtottara (108 names), that is excellent; if not, 11 or 21 repetitions of the main mantra are enough. Do not worry if your Sanskrit pronunciation is not perfect — devotion and sincerity matter most. Use a mala and keep count mentally or on a piece of paper."
        }
      ]
    },
    {
      "h": { "hi": "दीप प्रज्वलन और घर में दीये", "en": "Lighting the lamp and placing diyas at home" },
      "p": [
        {
          "hi": "पूजा के दौरान घी का दीया जलाएँ और आरती तक जलता रखें। घर में दीये मुख्य द्वार, पूजा-कक्ष, तुलसी के पास, रसोई, खिड़कियों और बालकनी में रखें। संख्या विषम रखें — 5, 7, 11 या 21; जितने साफ़ और सुरक्षित तरीके से रख सकें, उतने ही अच्छे।",
          "en": "Light a ghee lamp during the puja and keep it burning until the aarti. Place diyas at the main entrance, in the puja room, near tulsi, in the kitchen, on windows and on the balcony. Keep the number odd — 5, 7, 11 or 21; as many as you can place cleanly and safely."
        },
        {
          "hi": "दीये को पर्दे, कागज़, प्लास्टिक, बच्चों और पालतू जानवरों से दूर रखें। एक दीये से दूसरा दीया न जलाएँ — माचिस या अगरबत्ती से जलाएँ। अगर रात भर अखंड ज्योति रखनी है तो उसे किसी धातु की थाली में, सुरक्षित जगह पर रखें और सोने से पहले बुझा दें या किसी जागते सदस्य को ज़िम्मा दें।",
          "en": "Keep diyas away from curtains, paper, plastic, children and pets. Do not light one diya from another — use a matchstick or incense stick. If you want an akhand jyoti through the night, place it on a metal plate in a safe spot and either extinguish it before sleeping or ask a family member who is awake to watch it."
        }
      ]
    },
    {
      "h": { "hi": "आरती: लक्ष्मी और गणेश", "en": "Aarti: Lakshmi and Ganesh" },
      "p": [
        {
          "hi": "आरती के लिए थाली में दीया, कपूर, फूल और थोड़ा जल रखें। देवताओं के सामने थाली को दक्षिणावर्त (घड़ी की दिशा में) घुमाते हुए “ॐ जय लक्ष्मी माता” गाएँ। साथ में घंटी बजाएँ और परिवार के सदस्य साथ गाएँ। आरती के बाद दीया जलता रहने दें और प्रसाद बाँटें।",
          "en": "For the aarti, keep a diya, camphor, flowers and a little water on a plate. Move the plate clockwise in front of the deities while singing “Om Jai Lakshmi Mata”. Ring the bell and have the family sing along. After the aarti, let the lamp keep burning and distribute the prasad."
        },
        {
          "hi": "आरती: “ॐ जय लक्ष्मी माता, मैया जय लक्ष्मी माता। तुमको निशिदिन सेवत, हरि विष्णु विधाता॥ उमा रमा ब्रह्माणी, तुम ही जग-माता। सूर्य-चन्द्रमा ध्यावत, नारद ऋषि गाता॥ दुर्गा रूप निरंजनी, सुख-सम्पत्ति दाता। जो कोई तुमको ध्याता, ऋद्धि-सिद्धि पाता॥ तुम पाताल-निवासिनि, तुम ही शुभदाता। ज्योति जले जगमगाती, मंगल गाता॥ भक्ति-भाव से जो भजे, मन-वांछित फल पाता। हरि-चरणों में लगी, मन की प्यास बुझाता॥” गणेश आरती: “जय गणेश जय गणेश जय गणेश देवा। माता जाकी पार्वती, पिता महादेवा॥” अगर आरती याद न हो तो “ॐ श्रीं महालक्ष्म्यै नमः” 11 बार बोलें।",
          "en": "Aarti: “Om Jai Lakshmi Mata, Maiya Jai Lakshmi Mata, Tumko Nishidin Sevat, Hari Vishnu Vidhata. Uma Rama Brahmmani, Tum Hi Jag-Mata, Surya-Chandrama Dhyavat, Narad Rishi Gata. Durga Roop Niranjani, Sukh-Sampatti Data, Jo Koi Tumko Dhyata, Riddhi-Siddhi Pata. Tum Patal-Nivasini, Tum Hi Shubhdata, Jyoti Jale Jagmagati, Mangal Gata. Bhakti-Bhav Se Jo Bhaje, Man-Vanchhit Phal Pata, Hari-Charanon Mein Lagi, Man Ki Pyas Bujhata.” Ganesh aarti: “Jai Ganesh Jai Ganesh Jai Ganesh Deva, Mata Jaki Parvati, Pita Mahadeva.” If you do not remember the aarti, chant “Om Shreem Mahalakshmyai Namah” 11 times."
        }
      ]
    },
    {
      "h": { "hi": "प्रसाद, दक्षिणा और पुष्पांजलि", "en": "Prasad, dakshina and pushpanjali" },
      "p": [
        {
          "hi": "नैवेद्य के रूप में मिठाई, फल और जो भी शुद्ध भोजन बना हो, देवताओं को अर्पित करें। अर्पण के बाद उसे ढक दें और थोड़ी देर बाद प्रसाद के रूप में परिवार में बाँटें। प्रसाद को कभी गंदे बर्तन में न रखें और न ही फेंकें।",
          "en": "Offer sweets, fruit and any pure food you have prepared as naivedya. After offering, cover it and, after a short while, distribute it as prasad. Never keep prasad in a dirty utensil or throw it away."
        },
        {
          "hi": "दक्षिणा पुजारी, बड़ों या ज़रूरतमंदों को दे सकते हैं; यह अनिवार्य नहीं, भाव है। पुष्पांजलि में दोनों हाथों में फूल लेकर परिवार की सुख-शांति की प्रार्थना करें और देवताओं के सामने तीन बार प्रदक्षिणा करें (या एक बार)। अंत में बड़ों के चरण छूकर आशीर्वाद लें और सबको “शुभ दीपावली” कहें।",
          "en": "Dakshina can be given to the priest, elders or someone in need; it is a gesture, not a compulsion. For pushpanjali, hold flowers in both hands, pray for the family's peace and happiness, and circumambulate the deities three times (or once). Finally, touch the feet of elders for blessings and wish everyone “Happy Diwali”."
        }
      ]
    },
    {
      "h": { "hi": "विसर्जन और अगले दिन", "en": "Visarjan and the next day" },
      "p": [
        {
          "hi": "पूजा के बाद कलश और सामग्री रात भर यथावत रखें। अगली सुबह कलश का नारियल, आम के पत्ते और फूल निकालकर किसी बहते जल, तालाब या नदी में विसर्जित करें। अगर बहता जल उपलब्ध न हो तो एक साफ़ बर्तन में जल भरकर उसमें रखें और बाद में किसी जल स्रोत में डालें — कूड़े में न फेंकें।",
          "en": "After the puja, leave the kalash and offerings in place overnight. The next morning, remove the coconut, mango leaves and flowers and immerse them in flowing water, a pond or a river. If flowing water is not available, keep them in a clean container of water and later release them into a water source — never throw them in the rubbish."
        },
        {
          "hi": "प्रसादित अक्षत और कुछ सिक्के अपने धन-पात्र, तिजोरी या पूजा-स्थान में रखें; माना जाता है कि ये पूरे वर्ष माँ लक्ष्मी का आशीर्वाद लिए रहते हैं। बचा हुआ प्रसाद पड़ोसियों, सुरक्षाकर्मियों, मaid या ज़रूरतमंदों को बाँटें। पूजा स्थल को साफ़ करें और दीयों को सुरक्षित रूप से बुझाएँ।",
          "en": "Keep the blessed akshat and a few coins in your cash box, safe or puja space; they are believed to carry Lakshmi's blessing through the year. Share the remaining prasad with neighbours, security staff, domestic help or anyone in need. Clean the puja area and extinguish the diyas safely."
        }
      ]
    },
    {
      "h": { "hi": "क्षेत्रीय परंपराएँ: हर घर का अपना तरीका", "en": "Regional traditions: every home has its own way" },
      "p": [
        {
          "hi": "हर क्षेत्र में दिवाली पूजा की अपनी परंपरा है। महाराष्ट्र में लक्ष्मी पूजन और दिवाली पहाट का विशेष महत्व है; गुजरात में चोपड़ा पूजन — बहीखातों और व्यापार के नए रजिस्टर की पूजा — होती है। उत्तर भारत में लक्ष्मी-गणेश पूजा प्रमुख है, बंगाल में काली पूजा, पंजाब में बंदी छोर दिवस और दक्षिण भारत में तेल-स्नान के बाद दीपावली मनाई जाती है।",
          "en": "Every region has its own Diwali puja tradition. Maharashtra gives special importance to Lakshmi Pujan and Diwali Pahat; Gujarat performs Chopda Pujan — worship of account books and new business ledgers. North India focuses on Lakshmi-Ganesh puja, Bengal celebrates Kali Puja, Punjab marks Bandi Chhor Divas, and South India begins Deepavali with an oil bath."
        },
        {
          "hi": "आपके घर में जो परंपरा पीढ़ियों से चली आ रही है, उसे प्राथमिकता दें। सभी क्षेत्रीय विधियों को एक साथ करने की ज़रूरत नहीं; एक ही विधि को पूरे मन से करना अधिक फलदायी माना जाता है। अगर परिवार में कोई बुज़ुर्ग या पुजारी हैं, तो उनसे क्रम और मंत्र की पुष्टि कर लें।",
          "en": "Give priority to the tradition that has come down through your family. There is no need to combine every regional method; one method done wholeheartedly is considered more fruitful. If there is an elder or priest in the family, confirm the order and mantras with them."
        }
      ]
    },
    {
      "h": { "hi": "सामान्य गलतियाँ और सावधानियाँ", "en": "Common mistakes and precautions" },
      "p": [
        {
          "hi": "सामान्य गलतियाँ: पूजा स्थल की सफाई न करना, मध्यरात्रि के बाद पूजा शुरू करना, गणेश जी को छोड़कर सीधे लक्ष्मी पूजा करना, टूटी मूर्ति या गंदा जल इस्तेमाल करना, नैवेद्य न चढ़ाना, जल्दबाजी में विधि पूरी न करना, और दीयों को असुरक्षित जगह रखना।",
          "en": "Common mistakes: not cleaning the puja area, starting after midnight, skipping Ganesh and going straight to Lakshmi, using a broken idol or impure water, not offering naivedya, rushing through the method, and placing diyas in unsafe spots."
        },
        {
          "hi": "इनसे बचें: साफ़ स्थान, शांत मन, सही क्रम, सुरक्षित दीये और पूरा ध्यान। पूजा दिखावे के लिए न करें; जितनी सादगी और भक्ति होगी, उतनी ही शांति मिलेगी। सबसे बड़ी गलती यह सोचना है कि सामग्री कम है — भाव से की गई छोटी पूजा भी बड़ी होती है।",
          "en": "Avoid these: keep the place clean, the mind calm, the order correct, the diyas safe and your attention complete. Do not perform the puja for display; the simpler and more devotional it is, the more peace it brings. The biggest mistake is thinking your samagri is insufficient — a small puja done with feeling is still a great one."
        }
      ]
    },
    {
      "h": { "hi": "अक्सर पूछे जाने वाले सवाल", "en": "Frequently asked questions" },
      "p": [
        {
          "hi": "सवाल: मुझे अपने शहर का सटीक मुहूर्त नहीं पता, क्या करूँ? जवाब: सूर्यास्त के बाद 1–2 घंटे के भीतर पूजा करें; स्थानीय पंचांग या मंदिर से समय पूछ लें। 2026 में दिल्ली का मुहूर्त 5:54–7:50 PM है; आपके शहर में यह सूर्यास्त के अनुसार बदलेगा।",
          "en": "Q: I do not know the exact muhurat for my city. What should I do? A: Perform the puja within one to two hours after sunset; confirm the time with your local panchang or temple. In 2026 the Delhi muhurat is 5:54–7:50 PM; your city will shift with local sunset."
        },
        {
          "hi": "सवाल: सामग्री में कुछ कम है तो? जवाब: जो उपलब्ध है उसी से पूजा करें; फोटो, साफ़ जल, गेंदा के फूल और मिठाई पर्याप्त हैं। सवाल: मूर्ति नहीं है? जवाब: लक्ष्मी-गणेश का चित्र, कलश या ॐ का चिह्न रखकर पूजा कर सकते हैं।",
          "en": "Q: What if some samagri is missing? A: Use what you have; a picture, clean water, marigold flowers and sweets are enough. Q: What if there is no idol? A: You can worship a picture of Lakshmi-Ganesh, a kalash or the symbol Om."
        },
        {
          "hi": "सवाल: मंत्र संस्कृत में नहीं आते? जवाब: “ॐ गं गणपतये नमः” और “ॐ श्रीं महालक्ष्म्यै नमः” 11–21 बार जपें; भाव मुख्य है। सवाल: महिलाएँ मासिक धर्म में पूजा कर सकती हैं? जवाब: परंपराएँ अलग-अलग हैं; कई परिवारों में अनुमति है, कुछ में नहीं। अपने परिवार और गुरु की परंपरा का पालन करें; मन में दोष का भाव न रखें।",
          "en": "Q: I do not know Sanskrit mantras. A: Chant “Om Gam Ganpataye Namah” and “Om Shreem Mahalakshmyai Namah” 11–21 times; intention matters most. Q: Can women worship during menstruation? A: Traditions differ; many families allow it, some do not. Follow your family and guru's custom, and do not carry a feeling of guilt."
        },
        {
          "hi": "सवाल: रात 12 बजे के बाद पूजा कर सकते हैं? जवाब: परंपरा में दिवाली की लक्ष्मी पूजा मध्यरात्रि से पहले करने का नियम है। देर हो जाए तो अगली शाम सरल पूजा करें। सवाल: कितने दीये जलाएँ? जवाब: कम से कम 5; विषम संख्या (7, 11, 21) शुभ मानी जाती है, पर सुरक्षा सबसे पहले।",
          "en": "Q: Can we do the puja after midnight? A: Tradition says Lakshmi Puja on Diwali should be completed before midnight. If you are late, do a simple puja the next evening. Q: How many diyas should we light? A: At least five; odd numbers (7, 11, 21) are considered auspicious, but safety comes first."
        },
        {
          "hi": "सवाल: पूजा में कितना समय लगता है? जवाब: 45–60 मिनट; जल्दी हो तो 15–20 मिनट में जल, तिलक, फूल, दीया-धूप और नैवेद्य — पाँच आवश्यक अर्पण कर लें। सवाल: क्या पूजा के बाद प्रसाद घर के बाहर बाँट सकते हैं? जवाब: हाँ, प्रसाद पड़ोसियों, सुरक्षाकर्मियों या ज़रूरतमंदों को बाँटना अच्छा माना जाता है; फेंकें नहीं।",
          "en": "Q: How long does the puja take? A: 45–60 minutes; if you are short on time, do the five essentials in 15–20 minutes — water, tilak, flowers, diya-incense and naivedya. Q: Can we share prasad outside the home? A: Yes, sharing with neighbours, security staff or people in need is considered good; never throw it away."
        }
      ]
    }
  ],
  "tip": {
    "hi": "पूजा के दौरान जल का गिलास और चावल की छोटी कटोरी पास रखें; हर अर्पण के बीच हाथ साफ़ करने से विधि सुचारु रहती है। सबसे ज़रूरी चीज़ है शांत मन — सामग्री की पूर्णता से अधिक भावना मायने रखती है।",
    "en": "Keep a glass of water and a small bowl of rice beside you during the puja; cleaning your hands between offerings keeps the method smooth. The most important thing is a calm mind — feeling matters more than a perfect list of items."
  }
}`);

const file = "src/content/blogs.json";
const blogs = JSON.parse(readFileSync(file, "utf8"));
const index = blogs.findIndex((b) => b.slug === "diwali-pujan-vidhi");
if (index === -1) {
  console.error("diwali-pujan-vidhi not found");
  process.exit(1);
}

blogs[index] = {
  ...blogs[index],
  mins: patch.mins,
  intro: patch.intro,
  sections: patch.sections,
  tip: patch.tip,
};

writeFileSync(file, `${JSON.stringify(blogs, null, 2)}\n`);
console.log(
  `updated ${blogs[index].slug}: ${patch.sections.length} sections, ${patch.intro.length} intro paragraphs`,
);
