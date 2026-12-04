"use client";

import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import type { PalmReport } from "@/lib/palm";
import type { ReadingDTO } from "@/lib/dto";

/** Take the first `count` sentences of a paragraph; used to keep each point short. */
function firstSentences(text: string, count: number): string {
  const clean = text.trim();
  if (!clean) return "";
  const parts =
    clean
      .match(/[^।.!?]+[।.!?]+["'”’)\]]?|[^।.!?]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [clean];
  return parts.slice(0, count).join(" ");
}

/**
 * The free report's six headline points. Each one is written from the reader's
 * own palm data (shape, element, line paragraphs and scores) and ends with a
 * bold Pro line, so the reader sees exactly what the paid report adds.
 */
export default function FreeReportPoints({
  reading,
  report,
}: {
  reading: ReadingDTO;
  report: PalmReport;
}) {
  const { L, cl } = useLang();
  const name = report.vars[cl].name || reading.fullName.split(/\s+/)[0] || "";
  const element = report.vars[cl].element || "";
  const hi = cl === "hi";

  const section = (key: string) => report.sections.find((s) => s.def.key === key)?.paragraphs ?? [];
  const love = section("love");
  const money = section("money");
  const family = section("family");
  const square = report.signs.find((s) => s.key === "square");

  const personalityTrait =
    report.scores.fame >= 70
      ? hi
        ? "लोग आपकी सच्चाई और स्थिरता पर भरोसा करते हैं।"
        : "People trust your honesty and steadiness."
      : hi
        ? "आप अपने मन की बात सबको नहीं बताते, इसलिए कई बार आप गलत समझे जाते हैं।"
        : "You do not tell everyone what is on your mind, so at times you are misunderstood.";

  const careerLine =
    report.scores.career >= 80
      ? hi
        ? "आपकी भाग्य रेखा मज़बूत दिखती है — ज़िम्मेदारी वाला पद, प्रबंधन या अपना काम आपके अनुकूल हो सकता है।"
        : "Your fate line looks strong — a position of responsibility, management or your own work may suit you."
      : hi
        ? "आपकी भाग्य रेखा बताती है कि करियर में मेहनत के अनुसार परिणाम मिलने में देरी हुई है और दिशा को लेकर असमंजस रहा है।"
        : "Your fate line shows that career results have arrived later than your effort, and the direction has felt unclear at times.";

  const points = [
    {
      title: hi ? "व्यक्तित्व (Personality)" : "Personality",
      body: hi
        ? `${name} जी, आपकी ${element} प्रकृति और आपकी हथेली की बनावट बताती है कि आप स्वभाव से भावुक होने के साथ-साथ आत्मसम्मान को भी महत्व देने वाले व्यक्ति हो सकते हैं। कई बार आप अपनी परेशानियाँ दूसरों से साझा करने के बजाय खुद तक रख लेते हैं। ${personalityTrait}`
        : `${name}, your ${element} nature and the shape of your hand suggest that you are emotional yet value self-respect. Many times you keep your problems to yourself instead of sharing them. ${personalityTrait}`,
      pro: hi
        ? "PRO PLAN लेने पर आपको अपने स्वभाव, खूबियों, कमजोरियों और जीवन में आने वाली चुनौतियों की विस्तृत जानकारी मिलेगी।"
        : "With the PRO PLAN you get a detailed reading of your nature, strengths, weaknesses and the challenges ahead.",
    },
    {
      title: hi ? "प्रेम जीवन (Love Life)" : "Love Life",
      body: hi
        ? `${firstSentences(love[0] ? L(love[0]) : "", 2)} किसी पुराने रिश्ते में आपने दिल से निभाने की कोशिश की होगी, पर परिणाम मन के अनुसार नहीं मिला होगा।`
        : `${firstSentences(love[0] ? L(love[0]) : "", 2)} In an old relationship you may have tried with all your heart, but the result did not match what you hoped for.`,
      pro: hi
        ? "PRO PLAN लेने पर आपको प्रेम जीवन, पुराने रिश्तों और भविष्य में संबंधों की संभावनाओं का विस्तृत विश्लेषण मिलेगा।"
        : "With the PRO PLAN you get a detailed analysis of your love life, past relationships and future possibilities.",
    },
    {
      title: hi ? "शिक्षा एवं करियर (Education & Career)" : "Education & Career",
      body: hi
        ? `जीवन में कभी ऐसा समय आया होगा जब आपने अपने करियर को लेकर असमंजस महसूस किया हो। ${careerLine}`
        : `There may have been a time when you felt unsure about your career. ${careerLine}`,
      pro: hi
        ? "PRO PLAN लेने पर आपको करियर की दिशा, नौकरी, व्यवसाय और उन्नति के संभावित समय की विस्तृत जानकारी मिलेगी।"
        : "With the PRO PLAN you get your career direction, job or business path and the likely timing of growth.",
    },
    {
      title: hi ? "धन एवं आर्थिक स्थिति (Money & Finance)" : "Money & Finance",
      body: hi
        ? `${firstSentences(money[0] ? L(money[0]) : "", 2)} कमाई अच्छी होने पर भी बचत करना चुनौतीपूर्ण रहा होगा, क्योंकि खर्च परिवार और ज़रूरतों में निकल जाता रहा।`
        : `${firstSentences(money[0] ? L(money[0]) : "", 2)} Even when income was good, saving may have been difficult because expenses went into family needs.`,
      pro: hi
        ? "PRO PLAN लेने पर आपको धन लाभ, आर्थिक स्थिरता, संपत्ति और भविष्य की आर्थिक संभावनाओं का विस्तृत विश्लेषण मिलेगा।"
        : "With the PRO PLAN you get a detailed analysis of money gains, financial stability, property and future prospects.",
    },
    {
      title: hi ? "परिवार एवं रिश्ते (Family & Relationships)" : "Family & Relationships",
      body: hi
        ? `${firstSentences(family[0] ? L(family[0]) : "", 2)} कभी-कभी आपने दूसरों की खुशी के लिए अपनी इच्छाओं को पीछे रखा होगा।`
        : `${firstSentences(family[0] ? L(family[0]) : "", 2)} At times you may have set your own wishes aside for the happiness of others.`,
      pro: hi
        ? "PRO PLAN लेने पर आपको पारिवारिक संबंधों, जीवनसाथी के स्वभाव और वैवाहिक जीवन से जुड़ी विस्तृत जानकारी मिलेगी।"
        : "With the PRO PLAN you get details on family relationships, your partner's nature and married life.",
    },
    {
      title: hi ? "दुर्घटना एवं जीवन की चुनौतियाँ (Accident & Challenges)" : "Accident & Challenges",
      body: hi
        ? `हस्तरेखा की पारंपरिक मान्यताओं के अनुसार ${firstSentences(square ? L(square.text) : "", 2)} इन संकेतों से किसी वास्तविक दुर्घटना की पुष्टि नहीं की जा सकती।`
        : `Traditional palm reading points to this sign on your life line: ${firstSentences(square ? L(square.text) : "", 2)} These signs cannot confirm any real accident.`,
      pro: hi
        ? "PRO PLAN लेने पर आपको हस्तरेखा में दिखाई देने वाले चुनौतीपूर्ण समय और उनसे जुड़ी पारंपरिक व्याख्याओं की विस्तृत जानकारी मिलेगी।"
        : "With the PRO PLAN you get the challenging periods shown in your palm and their traditional interpretations in detail.",
    },
  ];

  return (
    <section id="sec-free-points" className="mt-14 scroll-mt-28">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          ✦ {hi ? "आपकी Free Report" : "Your Free Report"}
        </p>
        <h2 className="mt-2 font-display text-3xl text-white">
          {hi ? "आपकी रिपोर्ट के पहले 6 पॉइंट" : "The First 6 Points of Your Report"}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {hi
            ? "आपकी हस्तरेखा और जन्म कुंडली के आधार पर तैयार — हर पॉइंट के नीचे बताया गया है कि PRO PLAN में और क्या मिलेगा।"
            : "Prepared from your palm and birth chart — each point also shows what the PRO PLAN adds."}
        </p>
      </div>

      <div className="space-y-4">
        {points.map((point, i) => (
          <motion.div
            key={point.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.45, delay: Math.min(i, 3) * 0.05 }}
            className="glass-strong relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-400/15 font-display text-base text-gold-200">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-xl text-white sm:text-2xl">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-[15px]">{point.body}</p>
                <p className="mt-3 flex items-start gap-2 rounded-2xl border border-gold-400/40 bg-gold-400/[0.1] px-4 py-3 text-sm font-bold leading-relaxed text-gold-100">
                  <Crown className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  <span>{point.pro}</span>
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
