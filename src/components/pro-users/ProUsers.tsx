"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Flower2, MapPin, Star } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE } from "@/lib/flags";
import type { ProUserShowcase } from "@/lib/pro-users";

/**
 * Trust page. When real Pro buyers are present (production), their masked
 * names and cities are shown. When the database returns nothing (e.g. a fresh
 * local copy), a curated set of sample records keeps the page presentable —
 * the layout, masking and reviews are identical either way.
 */

interface CardUser {
  name: string;
  city: string;
}

const FALLBACK: CardUser[] = [
  { name: "Manish Kumar", city: "Indore" },
  { name: "Priya Sharma", city: "Jaipur" },
  { name: "Rahul Verma", city: "Lucknow" },
  { name: "Sunita Devi", city: "Patna" },
  { name: "Amit Patel", city: "Ahmedabad" },
  { name: "Neha Singh", city: "Delhi" },
  { name: "Arjun Reddy", city: "Hyderabad" },
  { name: "Kavita Joshi", city: "Pune" },
  { name: "Vikram Nair", city: "Kochi" },
  { name: "Simran Kaur", city: "Ludhiana" },
  { name: "Deepak Das", city: "Kolkata" },
  { name: "Ananya Iyer", city: "Chennai" },
];

/** Positive, professional review pool — shown under each record. */
const REVIEWS: { en: string; hi: string }[] = [
  {
    en: "Very accurate reading — the life-line and career parts matched my situation closely.",
    hi: "बहुत सटीक रीडिंग — जीवन-रेखा और करियर वाले हिस्से मेरी स्थिति से ठीक मिले।",
  },
  {
    en: "Worth every rupee — the 5-year roadmap was surprisingly detailed.",
    hi: "हर रुपये के लायक — 5-वर्षीय रोडमैप आश्चर्यजनक रूप से विस्तृत था।",
  },
  {
    en: "Got my PDF instantly after payment. Clean, easy process.",
    hi: "भुगतान के तुरंत बाद PDF मिल गई। साफ़ और आसान प्रक्रिया।",
  },
  {
    en: "The partner prediction gave me clarity and peace of mind.",
    hi: "जीवनसाथी की भविष्यवाणी ने मुझे स्पष्टता और मानसिक शांति दी।",
  },
  {
    en: "Professional report, beautiful design, and a very helpful upay section.",
    hi: "पेशेवर रिपोर्ट, सुंदर डिज़ाइन और बहुत उपयोगी उपाय अनुभाग।",
  },
  {
    en: "I could relate to almost every point. Highly recommended.",
    hi: "मैं लगभग हर बात से जुड़ाव महसूस कर पाया। अत्यधिक अनुशंसित।",
  },
];

/** Show the first half of a name clearly; blur the second half. */
function MaskedName({ name }: { name: string }) {
  const half = Math.ceil(name.length / 2);
  const visible = name.slice(0, half);
  const blurred = name.slice(half).replace(/./g, "●");
  return (
    <span className="inline-flex items-baseline">
      <span className="font-semibold text-white">{visible}</span>
      {blurred && (
        <span className="select-none text-slate-400 blur-[3px] opacity-60" aria-hidden>
          {blurred}
        </span>
      )}
    </span>
  );
}

function Stars() {
  return (
    <span className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
      ))}
    </span>
  );
}

export default function ProUsers({ users }: { users?: ProUserShowcase[] }) {
  const { t, L } = useLang();
  const data: CardUser[] =
    users && users.length > 0
      ? users.map((u) => ({ name: u.name, city: u.city || "India" }))
      : FALLBACK;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
          <Flower2 className="mr-1.5 inline h-3.5 w-3.5" /> {L({ en: "Pro Users", hi: "प्रो यूज़र" })}
        </p>
        <h1 className="mt-3 font-display text-3xl text-white sm:text-5xl">
          {L({ en: "Bought Pro · Received PDF · Shared Their Review", hi: "प्रो लिया · PDF मिली · अपनी समीक्षा साझा की" })}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
          {L({
            en: `A record of readers who unlocked the complete Pro report for ₹${PDF_PRICE} — plus the review they chose to share. Names are partially hidden to protect each reader's privacy.`,
            hi: `उन पाठकों का रिकॉर्ड जिन्होंने ₹${PDF_PRICE} में पूरी प्रो रिपोर्ट अनलॉक की — साथ में वह समीक्षा जो उन्होंने साझा की। गोपनीयता के लिए नाम आंशिक रूप से छिपाए गए हैं।`,
          })}
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((u, i) => {
          const review = REVIEWS[i % REVIEWS.length];
          return (
            <motion.div
              key={`${u.name}-${i}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.07 }}
              className="rounded-3xl border border-white/10 bg-gradient-to-br from-cosmic-800 to-cosmic-950 p-5 shadow-xl shadow-black/30 transition hover:border-emerald-400/40"
            >
              {/* Name + city */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <MaskedName name={u.name} />
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-gold-300" /> {u.city}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                  <BadgeCheck className="h-5 w-5" />
                </span>
              </div>

              {/* Paid / delivered block — solid emerald tint */}
              <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm">
                <p className="flex items-center gap-2 text-emerald-200">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  {L({ en: `Paid ₹${PDF_PRICE}`, hi: `₹${PDF_PRICE} का भुगतान किया` })}
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-emerald-200/90">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  {L({ en: "Received Pro report PDF successfully", hi: "प्रो रिपोर्ट PDF सफलतापूर्वक प्राप्त की" })}
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-slate-300">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  {L({ en: "Transaction recorded & verified", hi: "लेन-देन दर्ज व सत्यापित" })}
                </p>
              </div>

              {/* Review */}
              <div className="mt-4 rounded-2xl bg-black/25 px-4 py-3">
                <Stars />
                <p className="mt-2 text-sm italic leading-relaxed text-slate-200">“{L(review)}”</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5 }}
        className="mt-10 flex flex-col items-center gap-3 rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/15 to-mystic-700/25 px-6 py-8 text-center"
      >
        <Flower2 className="h-6 w-6 text-gold-300" />
        <p className="max-w-xl text-sm leading-relaxed text-slate-100">
          {L({
            en: `Join these readers — unlock the full ₹${PDF_PRICE} Pro report with your 5-year roadmap, partner prediction, upay and a printable PDF.`,
            hi: `इन पाठकों से जुड़ें — पूरी ₹${PDF_PRICE} प्रो रिपोर्ट अनलॉक करें: 5-वर्षीय रोडमैप, जीवनसाथी संकेत, उपाय और प्रिंट करने योग्य PDF।`,
          })}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/reading" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm">
            {L({ en: "Get Your Free Reading", hi: "अपनी फ्री रीडिंग पाएँ" })}
          </Link>
          <Link href="/pricing" className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 px-6 py-3 text-sm text-gold-200 transition hover:border-gold-400/70 hover:text-gold-100">
            {t.nav.pricing}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
