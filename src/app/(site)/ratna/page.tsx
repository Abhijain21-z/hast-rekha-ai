import type { Metadata } from "next";
import RatnaHub from "@/components/hubs/RatnaHub";
import { BLOGS } from "@/lib/blogs";

const RATNA_COUNT = BLOGS.filter((b) => b.cat === "ratna").length;

export const metadata: Metadata = {
  title: "रत्न गाइड: नवग्रहों के 9 रत्न और राशि अनुसार रत्न | Hast Rekha AI",
  description:
    "माणिक से लहसुनिया तक नौ प्रमुख रत्न — कौन सा रत्न किस ग्रह और राशि से जुड़ा है, धारण से पहले क्या ध्यान रखें, पारंपरिक मान्यता के आधार पर पढ़ें।",
  keywords: [
    "रत्न",
    "रत्न गाइड",
    "नवग्रह रत्न",
    "राशि अनुसार रत्न",
    "माणिक",
    "मोती",
    "मूंगा",
    "पन्ना",
    "पुखराज",
    "हीरा",
    "नीलम",
    "गोमेद",
    "लहसुनिया",
    "ratna",
    "gemstone astrology",
    "rashi ratna",
  ],
  alternates: { canonical: "/ratna" },
  openGraph: {
    title: "रत्न गाइड: 9 रत्न और राशि अनुसार रत्न | Hast Rekha AI",
    description:
      "माणिक से लहसुनिया तक नौ रत्न, उनके ग्रह और धारण से पहले की व्यावहारिक जाँच — हिंदी में।",
    url: "/ratna",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "रत्न गाइड: 9 रत्न और राशि अनुसार रत्न | Hast Rekha AI",
    description: "कौन सा रत्न किस ग्रह और राशि का है — पारंपरिक मान्यता के आधार पर पढ़ें।",
  },
};

export default function RatnaPage() {
  return (
    <>
      <RatnaHub />
      <p className="sr-only">{RATNA_COUNT} रत्न लेख उपलब्ध हैं।</p>
    </>
  );
}
