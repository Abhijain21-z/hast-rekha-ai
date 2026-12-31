import type { Metadata } from "next";
import ProPlanBenefitsPage from "@/components/pro-plan/ProPlanBenefitsPage";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pro plan में क्या मिलेगा — पूरी ₹101 रिपोर्ट की जानकारी | Hast Rekha AI",
  description:
    "₹101 Pro plan में क्या-क्या मिलता है: पूरी 12-क्षेत्र वैदिक रिपोर्ट, PDF डाउनलोड, 115 सवालों के उत्तर, हथेली फ़ोटो का Vision विश्लेषण, 5-वर्षीय रोडमैप, गुप्त मंत्र और उपाय — विस्तार से जानें।",
  alternates: { canonical: "/pro-planils" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/pro-planils`,
    siteName: "Hastrekha AI",
    title: "Pro plan में क्या मिलेगा | Hast Rekha AI",
    description:
      "एक बार ₹101 — पूरी वैदिक रिपोर्ट PDF,Vision palm analysis, 5-year roadmap, 115 answers. Payment के तुरंत बाद PDF डाउनलोड।",
    locale: "hi_IN",
    images: [{ url: "/images/hand.png", alt: "Hastrekha AI Pro plan — पूरी रिपोर्ट ₹101 में" }],
  },
};

export default function ProPlanBenefitsRoute() {
  return <ProPlanBenefitsPage />;
}
