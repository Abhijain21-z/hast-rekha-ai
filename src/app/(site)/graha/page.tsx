import type { Metadata } from "next";
import GrahaHub from "@/components/hubs/GrahaHub";
import { BLOGS } from "@/lib/blogs";

const GRAHA_COUNT = BLOGS.filter((b) => b.cat === "graha").length;

export const metadata: Metadata = {
  title: "नवग्रह: 9 ग्रहों का अर्थ, राशि स्वामी और उपाय | Hast Rekha AI",
  description:
    "नवग्रहों का सरल परिचय — सूर्य से केतु तक हर ग्रह का स्वभाव, राशि स्वामी, जीवन-क्षेत्र, रत्न और पारंपरिक उपाय, हिंदी में विस्तृत गाइड।",
  keywords: [
    "नवग्रह",
    "नवग्रह अर्थ",
    "नौ ग्रह",
    "सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु केतु",
    "ग्रह राशि स्वामी",
    "नवग्रह रत्न",
    "साढ़े साती",
    "मंगल दोष",
    "काल सर्प दोष",
    "navagraha",
    "nine planets astrology",
    "graha rashi lord",
  ],
  alternates: { canonical: "/graha" },
  openGraph: {
    title: "नवग्रह: 9 ग्रहों का अर्थ और राशि स्वामी | Hast Rekha AI",
    description:
      "सूर्य से केतु तक नौ ग्रहों का पारंपरिक परिचय, राशि स्वामित्व, रत्न और संबंधित लेख — हिंदी में।",
    url: "/graha",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "नवग्रह: 9 ग्रहों का अर्थ और राशि स्वामी | Hast Rekha AI",
    description: "नौ ग्रह, बारह राशि स्वामी और पारंपरिक रत्न — एक ही पृष्ठ पर।",
  },
};

export default function GrahaPage() {
  return (
    <>
      <GrahaHub />
      <p className="sr-only">{GRAHA_COUNT} नवग्रह लेख उपलब्ध हैं।</p>
    </>
  );
}
