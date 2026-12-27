"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { useLang } from "@/components/providers/LanguageProvider";
import type { PalmReport } from "@/lib/palm";
import type { ReadingDTO } from "@/lib/dto";
import { PDF_PRICE } from "@/lib/flags";
import ReportDownloadCta from "./ReportDownloadCta";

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
 * Split a point into the first sentence (visible) and everything after the first
 * purnviram (rendered in place but blurred), so the reader sees one clean line
 * of the reading and how much analysis is still locked.
 */
function splitFirstSentence(text: string): { visible: string; hidden: string } {
  const clean = text.trim();
  if (!clean) return { visible: "", hidden: "" };
  const match = clean.match(/^([\s\S]*?[।.!?])(?:\s+|$)([\s\S]*)$/);
  if (!match) return { visible: clean, hidden: "" };
  return { visible: match[1].trim(), hidden: match[2].trim() };
}

/**
 * The free report's six headline points. Each one is written from the reader's
 * own palm data (shape, element, line paragraphs and scores) and closes with a
 * clickable line that opens the ₹101 Pro report.
 */
export default function FreeReportPoints({
  reading,
  report,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  onUnlock?: () => void;
}) {
  const { L, cl } = useLang();
  const name = report.vars[cl].name || reading.fullName.split(/\s+/)[0] || "";
  const element = report.vars[cl].element || "";
  const hi = cl === "hi";

  const section = (key: string) => report.sections.find((s) => s.def.key === key)?.paragraphs ?? [];
  const love = section("love");
  const money = section("money");
  const family = section("family");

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
    },
    {
      title: hi ? "प्रेम जीवन (Love Life)" : "Love Life",
      body: hi
        ? `${firstSentences(love[0] ? L(love[0]) : "", 2)} किसी पुराने रिश्ते में आपने दिल से निभाने की कोशिश की होगी, पर परिणाम मन के अनुसार नहीं मिला होगा।`
        : `${firstSentences(love[0] ? L(love[0]) : "", 2)} In an old relationship you may have tried with all your heart, but the result did not match what you hoped for.`,
    },
    {
      title: hi ? "शिक्षा एवं करियर (Education & Career)" : "Education & Career",
      body: hi
        ? `जीवन में कभी ऐसा समय आया होगा जब आपने अपने करियर को लेकर असमंजस महसूस किया हो। ${careerLine}`
        : `There may have been a time when you felt unsure about your career. ${careerLine}`,
    },
    {
      title: hi ? "धन एवं आर्थिक स्थिति (Money & Finance)" : "Money & Finance",
      body: hi
        ? `${firstSentences(money[0] ? L(money[0]) : "", 2)} कमाई अच्छी होने पर भी बचत करना चुनौतीपूर्ण रहा होगा, क्योंकि खर्च परिवार और ज़रूरतों में निकल जाता रहा।`
        : `${firstSentences(money[0] ? L(money[0]) : "", 2)} Even when income was good, saving may have been difficult because expenses went into family needs.`,
    },
    {
      title: hi ? "परिवार एवं रिश्ते (Family & Relationships)" : "Family & Relationships",
      body: hi
        ? `${firstSentences(family[0] ? L(family[0]) : "", 2)} कभी-कभी आपने दूसरों की खुशी के लिए अपनी इच्छाओं को पीछे रखा होगा।`
        : `${firstSentences(family[0] ? L(family[0]) : "", 2)} At times you may have set your own wishes aside for the happiness of others.`,
    },
    {
      title: hi ? "दुर्घटना एवं जीवन की चुनौतियाँ (Accident & Challenges)" : "Accident & Challenges",
      body: hi
        ? "आपकी हथेली की रेखाएँ बताती हैं कि आप कई बार गंभीर दुर्घटनाओं से बाल-बाल बचे हैं, ईश्वरीय कृपा से कई बड़ी दुर्घटनाएँ छोटी सी घटना के रूप में बदल गईं। आगे की रेखाएँ बताती हैं कि सावधानी, नियमित दिनचर्या और सही समय पर लिए गए निर्णय इन चुनौतियों को कम कर सकते हैं।"
        : "The lines on your palm show that you have narrowly escaped serious accidents several times; by divine grace, many big accidents turned into small incidents. The lines ahead suggest that caution, a steady routine and well-timed decisions can reduce these challenges.",
    },
  ];

  const unlockPrefix = hi
    ? "इसके अलावा आपके भीतर कई खास विशेषताएँ और कमियाँ हैं जिनके बारे में आपको जानना आवश्यक है — "
    : "Beyond this, there are many special traits and shortcomings inside you that you need to know about — ";
  const unlockLink = hi
    ? `इसे जानने के लिए आपकी पूरी वैदिक रिपोर्ट अनलॉक करें मात्र ₹${PDF_PRICE} में`
    : `unlock your full Vedic report for just ₹${PDF_PRICE} to know them`;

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
            ? "आपकी हस्तरेखा और जन्म कुंडली के आधार पर तैयार — हर पॉइंट के नीचे पूरी रिपोर्ट अनलॉक करने का विकल्प है।"
            : "Prepared from your palm and birth chart — each point has a link to unlock the complete report."}
        </p>
      </div>

      {/* नमस्ते वाला Box के नीचे — new intro copy. The old
          "आप ___ भगवान की भक्ति करते हैं" line is removed. */}
      <div className="mb-6 max-w-3xl rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <p className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
          {hi
            ? "नाम आपकी हाथ की लकीरों से पता चलता है कि इस वक्त आप आर्थिक समस्याओं का सामना कर रहे हैं। अनेक लोगों के आपके आसपास होने के पश्चात भी आप अकेलापन महसूस कर रहे हैं; आप जो निर्णय ले रहे हैं उनमें से अधिकतम गलत साबित हो जाते हैं। आप भावुक हैं आसानी से किसी भी पर भी भरोसा कर लेते हैं।"
            : "Your name is read from your palm lines: right now you are facing financial problems. Many people around you feel lonely too; most of the decisions you make turn out wrong. You are emotional and trust easily."}
        </p>
        <p className="mt-2 text-[11px] text-slate-500">आपका अपना सवाल section यहां डाल</p>
      </div>

      <div className="space-y-4">
        {points.map((point, i) => {
          const { visible, hidden } = splitFirstSentence(point.body);
          return (
            <Fragment key={point.title}>
              <motion.div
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
                    <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                      {visible}
                      {hidden ? (
                        <span
                          aria-hidden
                          className="mt-1 block select-none text-slate-300 opacity-70 blur-[4px]"
                        >
                          {hidden}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-gold-200/85">
                      {unlockPrefix}
                      {onUnlock ? (
                        <button
                          type="button"
                          onClick={onUnlock}
                          className="font-semibold text-gold-300 underline decoration-gold-400/60 underline-offset-4 transition hover:text-gold-100"
                        >
                          {unlockLink}
                        </button>
                      ) : (
                        <span>{unlockLink}</span>
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>

              {(i + 1) % 2 === 0 && onUnlock && <ReportDownloadCta onUnlock={onUnlock} className="my-1" />}
            </Fragment>
          );
        })}
      </div>

      {/* इसके अलावा 3 point उस व्यक्ति के लग्न के लिखना पर इस तरह कि
          वो उस व्यक्ति की विशेषता हम बता रहे हो जैसे जैसे मान लो
          कुंभ लग्न का व्यक्ति हो तो - */}
      <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-cosmic-900/60 p-5 sm:p-7">
        <h3 className="font-display text-base leading-snug text-white sm:text-lg">
          {hi ? "लग्न के 3 point" : "3 Marriage Points"}
        </h3>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
          <li>① आप ज्ञान का अथाह भण्डार रखते हो हर क्षेत्र का ज्ञान आपके पास है पर discipline नहीं है</li>
          <li>② साथ ही 2 point person के मूलांक के आधार पर बताना।</li>
          <li>③ व्यक्ति की राशि जो हो वैसा गुणण व्यक्ति में होता है</li>
        </ol>
      </div>
    </section>
  );
}
