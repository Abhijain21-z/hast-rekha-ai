"use client";

import { useState } from "react";
import { PDF_PRICE } from "@/lib/flags";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";
import { supportWhatsAppNumber } from "@/lib/support";
import { trackEvent } from "@/lib/track-client";

interface Msg {
  from: "user" | "bot";
  text: string;
}

const BANK: { keys: string[]; a: string }[] = [
  {
    keys: ["dhan", "paisa", "ameer", "crorepati", "sampatti", "lakshmi"],
    a: "धन के संकेत आपकी धन रेखा, सूर्य पर्वत और कुंडली के धन योगों से पढ़े जाते हैं। Free prediction बनाइए — वहाँ आपका धन score और सबसे मज़बूत दौर दिखेगा।",
  },
  {
    keys: ["shaadi", "shadi", "vivah", "marriage", "pati", "patni", "rishta"],
    a: "शादी का समय विवाह रेखाओं और गुरु की दशा से पढ़ा जाता है — यह समय-खिड़की देता है, पक्की तारीख़ नहीं। Free report में आपका विवाह-संकेत दिखेगा।",
  },
  {
    keys: ["gf", "bf", "girlfriend", "boyfriend", "prem", "pyar", "love"],
    a: "प्रेम के संकेत हृदय रेखा और शुक्र पर्वत से पढ़े जाते हैं। Free prediction में आपका प्रेम-संकेत और साथी का झुकाव दिखेगा।",
  },
  {
    keys: ["naukri", "job", "sarkari", "business", "vyapar", "karobar", "career"],
    a: "करियर के संकेत भाग्य रेखा, सूर्य-बुध पर्वतों और करियर score से पढ़े जाते हैं। Free report में करियर score और सबसे मज़बूत दौर दिखेगा।",
  },
  {
    keys: ["videsh", "foreign", "abroad", "yatra"],
    a: "विदेश योग यात्रा score और हथेली के ध्वज-चिह्न से जुड़कर पढ़ा जाता है। Free report में आपका यात्रा-संकेत दिखेगा।",
  },
  {
    keys: ["isht", "bhagwan", "devta", "pooja", "bhakti", "mandir", "god"],
    a: "भक्ति संकेत आपकी हथेली के संकेतों से पता चलता है — free report में आपका हथेली-आधार संकेत दिखेगा।",
  },
  {
    keys: ["pro", "101", "price", "kimat", "keemat", "cost", "rate"],
    a: `पूरी Pro report — 115 सवालों के विस्तृत उत्तर सहित — सिर्फ़ ₹\${PDF_PRICE} में है। एक बार का भुगतान, कोई subscription नहीं।`,
  },
  {
    keys: ["payment", "pay", "pdf", "download", "report nahi mili"],
    a: "Payment complete होते ही Pro report तुरंत खुल जाती है और PDF download हो जाती है। फिर भी दिक्कत हो तो WhatsApp support से तुरंत मदद मिलेगी।",
  },
  {
    keys: ["sehat", "health", "bimar", "bimari"],
    a: "स्वास्थ्य के बारे में कोई निश्चित भविष्यवाणी नहीं की जाती — हथेली के संकेत सिर्फ़ जीवनशैली का ध्यान रखने के लिए होते हैं। किसी भी स्वास्थ्य चिंता के लिए डॉक्टर से सलाह ज़रूर लें।",
  },
];

function botReply(query: string): string {
  const s = query.toLowerCase();
  for (const t of BANK) {
    if (t.keys.some((k) => s.includes(k))) return t.a;
  }
  return "समझ गया — यह सवाल आपकी कुंडली व हथेली के संकेतों से जुड़ेगा। सबसे सही जवाब आपकी free prediction में मिलेगा, जो 2 मिनट में बनती है। फिर भी कोई खास बात पूछनी हो तो WhatsApp पर team से बात कर सकते हैं।";
}

const QUICK = ["धन कब मिलेगा?", "मेरी शादी कब होगी?", "प्रेम जीवन कैसा रहेगा?"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Namaste 🙏 Main Hastrekha AI sahayak hoon. Dhan, shaadi, career ya kisi bhi sawal par poochhiye — ya seedha free prediction bana lijiye.",
    },
  ]);

  const send = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setInput("");
    trackEvent("faq_query", null, { source: "chatwidget" });
    const reply = botReply(text);
    window.setTimeout(() => setMsgs((m) => [...m, { from: "bot", text: reply }]), 350);
  };

  return (
    <>
      {open && (
        <div className="glass-strong fixed bottom-36 right-4 z-50 flex h-[420px] w-[330px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-gold-400/30 shadow-2xl sm:bottom-36">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-sm font-bold text-white">Hastrekha AI — sawal poochho</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={
                  m.from === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl bg-gold-400 px-3 py-2 text-sm text-cosmic-950"
                    : "mr-auto max-w-[85%] rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm leading-relaxed text-slate-200"
                }
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 px-3 pb-2">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-white/10 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawal likho..."
              maxLength={200}
              className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm text-slate-100 outline-none focus:border-gold-400/60"
            />
            <button type="submit" aria-label="Send" className="btn-gold flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
              <Send className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px]">
            <Link href="/reading" className="font-semibold text-gold-300 underline-offset-4 hover:underline">
              Free prediction banayein →
            </Link>
            <a
              href={`https://wa.me/${supportWhatsAppNumber()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-300 underline-offset-4 hover:underline"
            >
              WhatsApp support
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open chat"
        className="btn-gold fixed bottom-20 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg sm:bottom-6"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </>
  );
}
