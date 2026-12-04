"use client";

import { motion } from "framer-motion";
import { Check, Crown, Flame, Users } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PDF_PRICE, PDF_PRICE_ANCHOR } from "@/lib/flags";

/**
 * The closing argument before the final CTA. It names the reader's hesitation
 * (negative planets), gives social proof, anchors the ₹901 value against the
 * ₹101 price, and compares it with a pandit's dakshina — then sends them to the
 * two buttons below without adding a third CTA of its own.
 */
export default function ProPersuasion() {
  const { L } = useLang();

  const included = [
    { en: "Detailed analysis of every life area", hi: "हर जीवन-क्षेत्र का विस्तृत विश्लेषण" },
    { en: "Personal mantras and practical upay", hi: "व्यक्तिगत मंत्र एवं व्यावहारिक उपाय" },
    { en: "The next 3-year roadmap", hi: "अगले 3 साल का roadmap" },
    { en: "Lucky numbers, colours and gemstone", hi: "भाग्यशाली अंक, रंग और रत्न" },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55 }}
      className="relative mt-12 overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-cosmic-900/90 via-cosmic-950/95 to-mystic-950/90 p-6 sm:p-8"
    >
      <div className="mandala-bg pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative">
        <p className="flex items-center justify-center gap-2 text-center text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
          <Flame className="h-4 w-4" /> {L({ en: "You are one step away", hi: "आप सिर्फ एक कदम दूर हैं" })}
        </p>

        <h2 className="mx-auto mt-3 max-w-2xl text-center font-display text-2xl leading-snug text-white sm:text-3xl">
          {L({
            en: "Your planetary period says the PRO PLAN was made for you",
            hi: "आपकी ग्रह दशा कहती है — PRO PLAN आपके लिए ही बना है",
          })}
        </h2>

        <p className="mx-auto mt-4 max-w-3xl text-center text-sm leading-relaxed text-slate-200 sm:text-[15px]">
          {L({
            en: "According to your planetary period, you want to see your detailed analysis with the PRO PLAN — but your negative planets are telling you not to take it. That is only a doubt in the mind. You are just one step away.",
            hi: "आपकी ग्रह दशा के अनुसार आप PRO PLAN लेकर अपना विस्तृत विश्लेषण देखना चाहते हैं, पर आपकी नकारात्मक ग्रह आपके मन में PRO PLAN लेने से मना कर रहे हैं। यह सिर्फ मन का भ्रम है — आप सिर्फ एक कदम दूर हैं।",
          })}
        </p>

        <div className="mx-auto mt-5 flex max-w-2xl items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] px-4 py-3">
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <p className="text-sm font-semibold leading-relaxed text-emerald-100">
            {L({
              en: "Hundreds of people have already received their detailed PDF with the PRO PLAN — why are you holding back?",
              hi: "सैकड़ों लोग PRO PLAN में अपनी विस्तृत PDF प्राप्त कर चुके हैं — आप क्यों पीछे रह रहे हैं?",
            })}
          </p>
        </div>

        <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-slate-300 sm:text-[15px]">
          {L({
            en: "You spend thousands on things that add nothing. This report gives you a detailed reading of every area of your life, mantras, upay, the next 3-year roadmap and much more.",
            hi: "आप हजारों रुपये उन चीजों में खर्च कर देते हैं जो व्यर्थ की होती हैं, परंतु इस बहुमूल्य रिपोर्ट में आपको आपके हर क्षेत्र की विस्तृत जानकारी, मंत्र, उपाय, अगले 3 साल का roadmap और भी बहुत कुछ मिलेगा।",
          })}
        </p>

        <div className="mx-auto mt-6 flex max-w-xl flex-col items-center justify-center gap-1 rounded-2xl border border-gold-400/40 bg-gold-400/[0.08] px-5 py-4 text-center sm:flex-row sm:gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              {L({ en: "Real value", hi: "वास्तविक कीमत" })}
            </p>
            <p className="font-display text-2xl text-slate-400 line-through">₹{PDF_PRICE_ANCHOR}</p>
          </div>
          <div className="hidden h-10 w-px bg-gold-400/30 sm:block" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              {L({ en: "Today only", hi: "आज मात्र" })}
            </p>
            <p className="font-display text-4xl font-bold gold-text">₹{PDF_PRICE}</p>
          </div>
          <div className="hidden h-10 w-px bg-gold-400/30 sm:block" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
              {L({ en: "You save", hi: "आपकी बचत" })}
            </p>
            <p className="font-display text-xl font-semibold text-emerald-300">
              ₹{PDF_PRICE_ANCHOR - PDF_PRICE}
            </p>
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-slate-300 sm:text-[15px]">
          {L({
            en: "A pandit's dakshina starts at ₹501 — and even then, he does not explain everything in this much detail the way we do for you.",
            hi: "एक पंडितजी की दक्षिणा ₹501 से शुरू होती है — वो भी इतने विस्तृत रूप से नहीं बताते जो हम आपको बता रहे हैं।",
          })}
        </p>

        <ul className="mx-auto mt-5 grid max-w-2xl gap-2 sm:grid-cols-2">
          {included.map((item) => (
            <li key={item.en} className="flex items-start gap-2 text-sm text-slate-200">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>{L(item)}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 flex items-center justify-center gap-2 text-center font-display text-lg text-gold-200 sm:text-xl">
          <Crown className="h-5 w-5 shrink-0" />
          {L({ en: "Do not let this opportunity slip away.", hi: "तो इस अवसर को हाथ से न जाने दें।" })}
        </p>
      </div>
    </motion.section>
  );
}
