"use client";

import { useMemo } from "react";
import { AlertTriangle, Check, Heart, Sparkles, Star, Sun, Trees, UserRound, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";
import type { ReadingDTO } from "@/lib/dto";
import type { PalmReport } from "@/lib/palm";
import type { Nakshatra, Rashi } from "@/lib/content";

/**
 * Free, trust-building text block shown before the locked Pro life areas.
 * Covers: nature, behavior, education & field, soul's level, birth purpose,
 * past connection, praise and shortcomings. Pure text/UI — no calculation
 * engine changes. Drawn from data already computed in the reading.
 */
export default function NaturePurposeBlock({
  reading,
  report,
  rashi,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  rashi: Rashi;
}) {
  const { L, cl } = useLang();
  const lang = cl;
  const vars = report.vars[lang];
  const name = vars.name || reading.fullName || "";
  const element = vars.element || "";
  const rashiName = vars.rashi || "";
  const spirituality = report.scores.spirituality ?? 70;
  const career = report.scores.career ?? 70;

  const soulLevel = useMemo(() => {
    if (spirituality >= 85) {
      return L({
        en: "Highly evolved — you carry quiet wisdom and a natural ability to guide others.",
        hi: "उन्नत आत्मा — आपके भीतर शांत ज्ञान है और दूसरों का मार्गदर्शन करने की स्वाभाविक क्षमता।",
      });
    }
    if (spirituality >= 70) {
      return L({
        en: "Balanced soul — you seek meaning and grow through experience.",
        hi: "संतुलित आत्मा — आप अर्थ की तलाश करते हैं और अनुभव से बढ़ते हैं।",
      });
    }
    return L({
      en: "Developing soul — your strength lies in action, learning and building.",
      hi: "विकसित होती आत्मा — आपकी ताकत कर्म, सीखने और निर्माण में है।",
    });
  }, [spirituality, L]);

  const fieldHint = useMemo(() => {
    if (career >= 82) {
      return L({
        en: "Leadership, teaching, management or a technical field suits your nature.",
        hi: "नेतृत्व, शिक्षण, प्रबंधन या तकनीकी क्षेत्र आपकी प्रकृति के अनुकूल है।",
      });
    }
    return L({
      en: "Service, support, creative or people-oriented work fits you well.",
      hi: "सेवा, सहयोग, रचनात्मक या लोगों से जुड़ा काम आप पर सूट करता है।",
    });
  }, [career, L]);

  const praise = useMemo(() => {
    return L({
      en: `You are honest, you care deeply, and you have already overcome struggles that would break many people.`,
      hi: `आप ईमानदार हैं, आप गहराई से परवाह करते हैं, और आपने ऐसे संघर्षों को पार किया है जो कई लोगों को तोड़ देंगे।`,
    });
  }, [L]);

  const shortcomings = useMemo(() => {
    return L({
      en: `You trust too quickly, expect the same sincerity in return, and sometimes let others' opinions outweigh your own.`,
      hi: `आप बहुत जल्दी भरोसा कर लेते हैं, बदले में वही ईमानदारी चाहते हैं, और कभी-कभी दूसरों की राय को अपने ऊपर हावी होने देते हैं।`,
    });
  }, [L]);

  return (
    <section id="sec-nature-purpose" className="mt-12 scroll-mt-28">
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="mandala-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative z-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
                <Star className="h-4 w-4" /> ✦ {L({ en: "Section", hi: "खंड" })} 4
              </p>
              <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
                {L({ en: "Your Nature & Life Purpose", hi: "आपका स्वभाव और जीवन-उद्देश्य" })}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-400">
                {L({
                  en: "Free preview — read in full, no payment needed.",
                  hi: "मुफ़्त पूर्वावलोकन — पूरी पढ़ें, कोई भुगतान नहीं चाहिए।",
                })}
              </p>
            </div>
          </div>

          {/* Intro */}
          <p className="mt-6 text-sm leading-relaxed text-slate-300">
            {L({
              en: `{name}, your {element} nature and {rashi} Moon sign shape your personality, your choices and the field where you can shine.`,
              hi: `{name}, आपकी {element} प्रकृति और {rashi} चंद्र राशि आपके व्यक्तित्व, आपके चुनाव और उस क्षेत्र को आकार देती है जहाँ आप चमक सकते हैं।`,
            })
              .replace("{name}", name)
              .replace("{element}", element)
              .replace("{rashi}", rashiName)}
          </p>

          {/* Grid of cards: nature, behavior, education, soul, purpose */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card
              icon={<UserRound className="h-5 w-5 text-gold-300" />}
              title={L({ en: "Your nature", hi: "आपका स्वभाव" })}
              text={L({
                en: `You are direct, warm and quietly determined. People remember you because you mean what you say.`,
                hi: `आप स्पष्टवादी, स्नेही और भीतर से दृढ़ हैं। लोग आपको याद रखते हैं क्योंकि आप जो कहते हैं, उसे निभाते हैं।`,
              })}
            />
            <Card
              icon={<Heart className="h-5 w-5 text-rose-400" />}
              title={L({ en: "Your behavior", hi: "आपका व्यवहार" })}
              text={L({
                en: `You care completely when you commit, but you feel hurt deeply when your sincerity is not returned.`,
                hi: `जब आप प्रतिबद्ध होते हैं तो पूरी तरह परवाह करते हैं, लेकिन अपने ईमानदारी के बदले ईमानदारी न मिलने पर गहरा आघात पहुँचता है।`,
              })}
            />
            <Card
              icon={<Sparkles className="h-5 w-5 text-emerald-400" />}
              title={L({ en: "Education & right field", hi: "पढ़ाई और सही क्षेत्र" })}
              text={L({
                en: `Your learning is strongest through experience. {fieldHint}`,
                hi: `आपकी सीख अनुभव से सबसे मजबूत होती है। {fieldHint}`,
              }).replace("{fieldHint}", fieldHint)}
            />
            <Card
              icon={<Sun className="h-5 w-5 text-yellow-400" />}
              title={L({ en: "Your soul's level", hi: "आपकी आत्मा का स्तर" })}
              text={soulLevel}
            />
            <Card
              icon={<Trees className="h-5 w-5 text-emerald-300" />}
              title={L({ en: "Purpose of birth", hi: "जन्म का उद्देश्य" })}
              text={L({
                en: `You were born to build something lasting — to turn your own struggles into strength that helps others.`,
                hi: `आप कुछ स्थायी बनाने के लिए जन्मे हैं — अपने संघर्षों को ऐसी ताकत में बदलना जो दूसरों की मदद करे।`,
              })}
            />
            <Card
              icon={<AlertTriangle className="h-5 w-5 text-gold-400" />}
              title={L({ en: "Past connection", hi: "अतीत से कनेक्शन" })}
              text={L({
                en: `Your past events (shown above) already match your life. That same accuracy continues in your Pro report.`,
                hi: `ऊपर दिखाए गए आपके अतीत की घटनाएँ पहले से ही आपके जीवन से मेल खाती हैं। वही सटीकता आपकी प्रो रिपोर्ट में जारी रहती है।`,
              })}
            />
          </div>

          {/* Praise & shortcomings */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 border-t border-white/10 pt-6">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-5">
              <div className="flex items-center gap-2 mb-2">
                <Check className="h-4 w-4 text-emerald-300" />
                <span className="font-semibold text-emerald-200">{L({ en: "What is strong in you", hi: "आपमें क्या मजबूत है" })}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-200">{praise}</p>
            </div>
            <div className="rounded-2xl border border-rose-400/30 bg-rose-400/[0.06] p-5">
              <div className="flex items-center gap-2 mb-2">
                <X className="h-4 w-4 text-rose-300" />
                <span className="font-semibold text-rose-200">{L({ en: "Where you can grow", hi: "जहाँ आप सुधार कर सकते हैं" })}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-200">{shortcomings}</p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs italic text-gold-300/80">
            {L({
              en: "This is your free preview. The complete Pro report unlocks all 12 life areas, the 5-year roadmap and your personal upay — for ₹101.",
              hi: "यह आपका मुफ़्त पूर्वावलोकन। संपूर्ण प्रो रिपोर्ट सभी 12 जीवन-क्षेत्र, 5-वर्षीय रोडमैप और आपके व्यक्तिगत उपाय अनलॉक करती है — ₹101 में।",
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

function Card({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span className="font-semibold text-white">{title}</span>
      </div>
      <p className="text-sm leading-relaxed text-slate-300">{text}</p>
    </div>
  );
}
