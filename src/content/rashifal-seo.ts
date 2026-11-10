import { RASHIS, type Rashi } from "@/lib/content";
import type { Rashifal } from "@/lib/rashifal";

/**
 * Shared copy for the daily /rashifal/[sign] pages.
 *
 * Keeping titles, descriptions and FAQs here (instead of inside the route)
 * lets the SEO tests check all 12 pages without rendering React.
 */

export interface RashifalFaq {
  q: string;
  a: string;
}

/** Canonical slugs, in the same order as the rashi list. */
export const RASHIFAL_SIGN_SLUGS = RASHIS.map((r) => r.key);

export function rashifalSignBySlug(slug: string): Rashi | undefined {
  return RASHIS.find((r) => r.key === slug);
}

/** SERP title: Hindi sign + "today" + English horoscope keyword + brand. */
export function rashifalPageTitle(r: Rashi): string {
  return `${r.short.hi} राशिफल आज — ${r.short.en} Horoscope | Hast Rekha AI`;
}

/** Stable description; the daily message changes but the snippet stays useful. */
export function rashifalPageDescription(r: Rashi): string {
  return `${r.short.hi} राशि (${r.short.en}) का आज, कल और हफ्ते का राशिफल — करियर, प्रेम, स्वास्थ्य, धन, शुभ अंक और उपाय। ${r.dates}।`;
}

export function rashifalPageKeywords(r: Rashi): string[] {
  return [
    `${r.short.hi} राशिफल`,
    `${r.key} rashifal`,
    `aaj ka ${r.short.hi} rashifal`,
    `${r.short.en} horoscope today`,
    `kal ka ${r.short.hi} rashifal`,
    `${r.short.hi} weekly rashifal`,
    `${r.short.hi} rashi`,
    `${r.short.en} rashifal`,
  ];
}

/**
 * Five questions that mirror what the page actually answers. The answers are
 * built from the same rule-based engine the page renders, so visible text and
 * FAQ schema never disagree.
 */
export function buildRashifalFaqs(
  r: Rashi,
  today: Rashifal,
  tomorrow: Rashifal,
  week: Rashifal,
): RashifalFaq[] {
  return [
    {
      q: `${r.short.hi} राशि का आज का राशिफल क्या है?`,
      a: `आज ${today.message.hi} मूड ${today.mood.hi} रहने का संकेत है। करियर में ${today.scores.career}%, प्रेम में ${today.scores.love}%, स्वास्थ्य में ${today.scores.health}% और धन में ${today.scores.finance}% अनुकूलता दिख रही है। शुभ अंक ${today.luckyNumber} है और आज का फोकस ${today.focus.hi} पर रखें।`,
    },
    {
      q: `${r.short.hi} राशि के लिए आज का शुभ अंक, शुभ रंग और शुभ दिन क्या है?`,
      a: `आज का शुभ अंक ${today.luckyNumber} है, शुभ रंग ${today.luckyColor.hi} और शुभ दिन ${today.luckyDay.hi} है। इन्हें कपड़ों, पूजा या किसी नई शुरुआत के हल्के संकेत के रूप में इस्तेमाल कर सकते हैं। राशिफल सामान्य मार्गदर्शन है, इसलिए अपने विवेक और परिस्थिति को सबसे ऊपर रखें।`,
    },
    {
      q: `${r.short.hi} राशि का कल का राशिफल क्या कहता है?`,
      a: `कल ${tomorrow.message.hi} कल का मूड ${tomorrow.mood.hi} रहेगा और शुभ अंक ${tomorrow.luckyNumber} है। ${tomorrow.focus.hi} पर ध्यान दें और बड़े फैसले जल्दबाजी में न लें।`,
    },
    {
      q: `${r.short.hi} राशि की तारीख, स्वामी ग्रह और स्वभाव क्या है?`,
      a: `${r.short.hi} राशि ${r.dates} के बीच आती है। इसका स्वामी ग्रह ${r.lord.hi}, तत्व ${r.element.hi} और गुण ${r.quality.hi} है। स्वभाव में ${r.traits.hi.slice(0, 4).join(", ")} प्रमुख माने जाते हैं। पूरा स्वभाव, करियर, प्रेम और उपाय राशि गाइड में पढ़ें।`,
    },
    {
      q: `${r.short.hi} राशि के लिए इस हफ्ते का उपाय क्या है?`,
      a: `इस हफ्ते ${week.remedy.hi} के साथ ${week.focus.hi} पर ध्यान दें। हफ्ते की शुरुआत में एक छोटा संकल्प लिखें और रोज उसे पूरा करने की कोशिश करें। उपाय भक्ति और अनुशासन के लिए हैं, किसी परिणाम की गारंटी नहीं।`,
    },
  ];
}
