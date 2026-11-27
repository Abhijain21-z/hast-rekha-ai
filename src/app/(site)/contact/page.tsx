import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Mail, Send, IndianRupee, Clock, HelpCircle } from "lucide-react";
import legal from "@/content/legal.json";
import { dictionaries, pick, type Bi, type Lang } from "@/lib/i18n";
import ContactPageForm from "@/components/legal/ContactPageForm";

export const metadata: Metadata = {
  title: "Contact Us — Hast Rekha AI | संपर्क करें",
  description:
    "Contact Hast Rekha AI — support, feedback, refunds aur payment help ke liye email ya message karein. Reply within 2 working days.",
  alternates: { canonical: "/contact" },
};

const ICONS = [Mail, IndianRupee, Clock];

export default async function ContactPage() {
  const store = await cookies();
  const lang: Lang = store.get("hr_lang")?.value === "en" ? "en" : "hi";
  const t = dictionaries[lang];
  const L = (v: Bi) => pick(lang, v);
  const contact = legal.contact as { title: Bi; intro: Bi; channels: { label: Bi; value: Bi | string }[] };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ {t.nav.contact}</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">{L(contact.title)}</h1>
      <p className="mt-4 max-w-2xl text-slate-300">{L(contact.intro)}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-3">
          {contact.channels.map((c, i) => {
            const Icon = ICONS[i] ?? Mail;
            return (
              <div key={i} className="glass flex items-center gap-4 rounded-2xl p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-400/30 bg-gold-400/10 text-gold-300"><Icon className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">{L(c.label)}</p>
                  <p className="font-medium text-white">{typeof c.value === "string" ? c.value : L(c.value)}</p>
                </div>
              </div>
            );
          })}
          <div className="glass rounded-2xl p-4 text-xs leading-relaxed text-slate-400">
            {t.footer.disclaimer}
          </div>
        </div>
        <ContactPageForm />
      </div>

      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-2xl text-white">
          <HelpCircle className="h-5 w-5 text-gold-300" />
          {L({ en: "Frequently asked questions", hi: "अक्सर पूछे जाने वाले सवाल" })}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          {L({
            en: "Quick answers about readings, payments and refunds. If your question is not here, email or message us — a real person replies.",
            hi: "रीडिंग, भुगतान और रिफंड से जुड़े छोटे जवाब। आपका सवाल यहाँ न हो तो ईमेल या मैसेज करें — असली व्यक्ति जवाब देता है।",
          })}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            {
              q: { en: "How do I get my free reading?", hi: "मेरी फ्री रीडिंग कैसे मिलेगी?" },
              a: {
                en: "Open the reading page, enter your birth date, time and place, and your Rashi, Nakshatra, Lagna, Panchang and two life-area readings appear instantly. No login or card is needed.",
                hi: "रीडिंग पेज खोलें, जन्म तिथि, समय और स्थान भरें — राशि, नक्षत्र, लग्न, पंचांग और दो जीवन-क्षेत्र तुरंत दिख जाएँगे। लॉगिन या कार्ड की ज़रूरत नहीं।",
              },
            },
            {
              q: { en: "Which payment methods work right now?", hi: "अभी कौन-से पेमेंट तरीके चलते हैं?" },
              a: {
                en: "UPI only — GPay, PhonePe, Paytm or BHIM. The ₹101 Pro report opens your UPI app with the exact amount. Card and net-banking checkout are not live yet, so the site does not advertise them.",
                hi: "सिर्फ़ UPI — GPay, PhonePe, Paytm या BHIM। ₹101 की प्रो रिपोर्ट सही राशि के साथ आपका UPI ऐप खोलती है। कार्ड और नेट-बैंकिंग चेकआउट अभी लाइव नहीं है, इसलिए साइट उनका दावा नहीं करती।",
              },
            },
            {
              q: { en: "I paid but the report did not unlock. What now?", hi: "भुगतान हो गया पर रिपोर्ट अनलॉक नहीं हुई। अब क्या करें?" },
              a: {
                en: "Keep the report page open for about 10 seconds after returning from your UPI app. If it still does not unlock, email us the payment order ID, amount and phone number — we check it manually and unlock or refund.",
                hi: "UPI ऐप से लौटने के बाद रिपोर्ट पेज को लगभग 10 सेकंड खुला रखें। फिर भी अनलॉक न हो तो ऑर्डर ID, राशि और फ़ोन नंबर के साथ ईमेल करें — हम जाँचकर अनलॉक या रिफंड करते हैं।",
              },
            },
            {
              q: { en: "What is the refund policy?", hi: "रिफंड नीति क्या है?" },
              a: {
                en: "Digital reports are delivered instantly and are generally non-refundable once generated. If money was charged but no report arrived, we fix it or refund it. Read the full policy on the Refund Policy page.",
                hi: "डिजिटल रिपोर्ट तुरंत मिलती है और बनने के बाद सामान्यतः गैर-धनवापसी योग्य है। अगर पैसे कटे पर रिपोर्ट नहीं मिली, तो हम उसे ठीक या रिफंड करते हैं। पूरी नीति रिफंड पॉलिसी पेज पर पढ़ें।",
              },
            },
            {
              q: { en: "Is this medical, legal or financial advice?", hi: "क्या यह चिकित्सा, कानूनी या वित्तीय सलाह है?" },
              a: {
                en: "No. The reading is traditional astrology and palmistry for entertainment and self-reflection. For health, legal or money decisions, consult a qualified professional.",
                hi: "नहीं। रीडिंग पारंपरिक ज्योतिष और हस्तरेखा पर आधारित है — मनोरंजन और आत्म-चिंतन के लिए। स्वास्थ्य, कानूनी या धन के फ़ैसलों के लिए योग्य पेशेवर से सलाह लें।",
              },
            },
            {
              q: { en: "How fast do you reply?", hi: "आप कितनी जल्दी जवाब देते हैं?" },
              a: {
                en: "Usually within two working days, Monday to Saturday, 10:00–18:00 IST. Payment issues are treated first.",
                hi: "आमतौर पर दो कार्यदिवसों में, सोम–शनि, 10:00–18:00 IST। भुगतान से जुड़े मामले पहले देखे जाते हैं।",
              },
            },
          ].map((f) => (
            <div key={f.q.en} className="glass rounded-2xl p-5">
              <p className="font-semibold text-white">{L(f.q)}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{L(f.a)}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-400">
          {L({ en: "Full refund rules:", hi: "पूरे रिफंड नियम:" })}{" "}
          <Link href="/refund-policy" className="text-gold-300 underline underline-offset-4 hover:text-gold-200">
            {L({ en: "Refund & Cancellation Policy", hi: "रिफंड और रद्दीकरण नीति" })}
          </Link>
        </p>
      </section>
    </div>
  );
}
