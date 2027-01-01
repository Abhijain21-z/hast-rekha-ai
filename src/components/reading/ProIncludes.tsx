"use client";

import { motion } from "framer-motion";
import {
  Baby,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Crown,
  FileText,
  Flame,
  Hand,
  Hash,
  Heart,
  HeartHandshake,
  HeartPulse,
  ListChecks,
  Plane,
  Sparkles,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE, PDF_PRICE_REGULAR, PDF_PRICE_SALE, isProSaleActive } from "@/lib/flags";

export const PRO_INCLUDES = [
  {
    icon: UserRound,
    title: { en: "Personality & Nature", hi: "व्यक्तित्व एवं स्वभाव" },
    text: {
      en: "Your natural strengths, weaknesses, self-respect and decision-making — read from your hand shape and lines.",
      hi: "आपकी स्वाभाविक शक्तियाँ, कमजोरियाँ, आत्मसम्मान और निर्णय क्षमता — हथेली की बनावट और रेखाओं से।",
    },
  },
  {
    icon: Heart,
    title: { en: "Love Life", hi: "प्रेम जीवन" },
    text: {
      en: "Your emotional nature, the effect of past relationships and the possibilities ahead.",
      hi: "आपका भावनात्मक स्वभाव, पुराने रिश्तों का असर और आगे की संभावनाएँ।",
    },
  },
  {
    icon: HeartHandshake,
    title: { en: "Marriage & Life Partner", hi: "विवाह एवं जीवनसाथी" },
    text: {
      en: "The likely marriage timing, your partner's nature and the stability of the relationship.",
      hi: "विवाह का संभावित समय, जीवनसाथी का स्वभाव और रिश्ते की स्थिरता।",
    },
  },
  {
    icon: Sparkles,
    title: { en: "Partner's Name Initial & Direction", hi: "जीवनसाथी का नाम अक्षर एवं दिशा" },
    text: {
      en: "For unmarried readers: name syllables, your partner's direction, and where you may meet.",
      hi: "अविवाहित पाठकों के लिए: नाम के अक्षर, साथी की दिशा और मिलन का संभावित स्थान।",
    },
  },
  {
    icon: Baby,
    title: { en: "Children & Home Life", hi: "संतान एवं गृहस्थ जीवन" },
    text: {
      en: "The happiness children bring, their nature and the family atmosphere at home.",
      hi: "संतान सुख, उनका स्वभाव और घर का पारिवारिक माहौल।",
    },
  },
  {
    icon: Briefcase,
    title: { en: "Career & Business", hi: "करियर एवं व्यवसाय" },
    text: {
      en: "Career direction, job or business, and the likely timing of growth and success.",
      hi: "करियर की दिशा, नौकरी या व्यापार और उन्नति एवं सफलता का संभावित समय।",
    },
  },
  {
    icon: Wallet,
    title: { en: "Money, Property & Savings", hi: "धन, संपत्ति एवं बचत" },
    text: {
      en: "When earning begins and peaks, property and vehicle signs, and savings stability.",
      hi: "कमाई कब शुरू होगी और कब शिखर पर, संपत्ति-वाहन के संकेत और बचत की स्थिरता।",
    },
  },
  {
    icon: Users,
    title: { en: "Family & Social Relations", hi: "परिवार एवं सामाजिक संबंध" },
    text: {
      en: "Support from family, your equation with friends and the wider social circle.",
      hi: "परिवार का सहयोग, मित्रों के साथ समीकरण और सामाजिक जीवन।",
    },
  },
  {
    icon: Plane,
    title: { en: "Foreign Travel & Settlement", hi: "विदेश यात्रा एवं विस्थापन" },
    text: {
      en: "Opportunities to travel abroad or settle in another city or country, with timing.",
      hi: "विदेश जाने या दूसरे शहर/देश में बसने के अवसर और संभावित समय।",
    },
  },
  {
    icon: HeartPulse,
    title: { en: "Health & Precautions", hi: "स्वास्थ्य एवं सावधानियाँ" },
    text: {
      en: "Health indications from your palm and the points you should keep an eye on.",
      hi: "हथेली से मिलने वाले स्वास्थ्य संकेत और किन बातों पर ध्यान रखना चाहिए।",
    },
  },
  {
    icon: Hash,
    title: { en: "Lucky Number, Colour, Day, Gem & Metal", hi: "भाग्यशाली अंक, रंग, दिन, रत्न एवं धातु" },
    text: {
      en: "The traditional lucky factors associated with your life-path number and Moon sign.",
      hi: "आपके जीवन-पथ अंक और चंद्र राशि से जुड़े पारंपरिक शुभ संकेत।",
    },
  },
  {
    icon: Flame,
    title: { en: "Your Personal Secret Mantra", hi: "आपका व्यक्तिगत गुप्त मंत्र" },
    text: {
      en: "Your beeja mantra, the day to chant it, and the traditional japa method.",
      hi: "आपका बीज मंत्र, किस दिन जपना है और पारंपरिक जप विधि।",
    },
  },
  {
    icon: ListChecks,
    title: { en: "9 Practical Upay", hi: "9 व्यावहारिक उपाय" },
    text: {
      en: "Simple remedies for money, career, marriage and health — no expensive rituals needed.",
      hi: "धन, करियर, विवाह और स्वास्थ्य के लिए आसान उपाय — महँगे अनुष्ठान की ज़रूरत नहीं।",
    },
  },
  {
    icon: CalendarRange,
    title: { en: "Your Next 3-Year Roadmap", hi: "अगले 3 साल का roadmap" },
    text: {
      en: "Major turning points, lucky years and the right time to take big decisions.",
      hi: "बड़े मोड़, भाग्यशाली वर्ष और बड़े निर्णय लेने का सही समय।",
    },
  },
  {
    icon: CalendarDays,
    title: { en: "Next 5-Year Year-by-Year Forecast", hi: "अगले 5 साल की वर्ष-दर-वर्ष भविष्यवाणी" },
    text: {
      en: "For every year: likely events, mistakes to avoid, upay, stotra, work field and gemstone note.",
      hi: "हर साल के लिए: संभावित घटनाएँ, किन गलतियों से बचें, उपाय, स्तोत्र, कार्यक्षेत्र और रत्न संकेत।",
    },
  },
  {
    icon: Hand,
    title: { en: "Full Palm Analysis", hi: "पूरा हस्तरेखा विश्लेषण" },
    text: {
      en: "Your main lines, mounts and signs — explained alongside your palm photo.",
      hi: "आपकी मुख्य रेखाएँ, पर्वत और संकेत — हथेली की फोटो के साथ विस्तार से।",
    },
  },
  {
    icon: Sparkles,
    title: { en: "Real Palm-Photo Vision Analysis", hi: "इसकी असली हथेली फ़ोटो का Vision विश्लेषण" },
    text: {
      en: "Pro unlocks a vision read of your own uploaded palm photo — line clarity, length, breaks, mounts and marks detected from the actual photo, not a template.",
      hi: "Pro unlock होते ही आपकी अपलोड की गई हथेली फ़ोटो पर Vision विश्लेषण चलता है — रेखाओं की स्पष्टता, लंबाई, टूट और चिन्ह फ़ोटो में दिखने के आधार पर पढ़े जाते हैं, टेम्पलेट से नहीं।",
    },
  },
  {
    icon: FileText,
    title: { en: "Instant PRO PDF Download", hi: "तुरंत डाउनलोड होने वाली PRO PDF" },
    text: {
      en: "The complete report in one clean PDF — one-time payment, download right after unlocking.",
      hi: "पूरी रिपोर्ट एक साफ PDF में — एक बार का भुगतान, unlock होते ही डाउनलोड।",
    },
  },
];

/**
 * The point-wise list of everything the PRO report contains, shown just before
 * the final CTA so the reader can see the full value before paying ₹{PDF_PRICE}.
 */
export default function ProIncludes() {
  const { L } = useLang();

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55 }}
      className="relative mt-8 overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-cosmic-900/95 via-cosmic-950/95 to-mystic-950/90 p-4 sm:p-5"
    >
      <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative">
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
            <Crown className="h-4 w-4" /> {L({ en: "Everything in your complete Vedic kundli report", hi: "आपकी पूरी वैदिक कुंडली रिपोर्ट में क्या-क्या मिलेगा" })}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-2xl leading-snug text-white sm:text-3xl">
            {L({ en: "Your complete report — point by point", hi: "आपकी पूरी रिपोर्ट — point wise" })}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
            {L({
              en: `One-time payment of ₹${PDF_PRICE}. Everything listed below is included in your PRO PDF.`,
              hi: `₹${PDF_PRICE} का एक बार का भुगतान। नीचे दी गई हर चीज़ आपकी PRO PDF में शामिल है।`,
            })}
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {PRO_INCLUDES.map((item, i) => (
            <motion.div
              key={item.title.en}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: Math.min(i, 6) * 0.03 }}
              className="flex gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-200">
                <item.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-[15px] leading-snug text-white">{L(item.title)}</h3>
                <p className="mt-0.5 text-[13px] leading-relaxed text-slate-300">{L(item.text)}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
          {L({
            en: "These are traditional beliefs, not scientific facts. One-time payment · Complete Vedic Report PDF downloads instantly.",
            hi: "ये पारंपरिक मान्यताएँ हैं, वैज्ञानिक तथ्य नहीं। एक बार का भुगतान · पूरी वैदिक रिपोर्ट PDF तुरंत डाउनलोड।",
          })}
        </p>
      </div>
    </motion.section>
  );
}
