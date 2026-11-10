import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HowItWorks from "@/components/home/HowItWorks";
import { Spinner } from "@/components/ui";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "हस्तरेखा कैसे काम करता है — फ्री हस्तरेखा विश्लेषण | Hast Rekha AI",
  description:
    "हस्तरेखा AI पर फ्री हथेली और कुंडली विश्लेषण कैसे करें — स्टेप बाय स्टेप गाइड: हथेली का फोटो अपलोड करें, जन्म विवरण डालें और रिपोर्ट पाएं।",
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/how-it-works`,
    siteName: "Hast Rekha AI",
    title: "हस्तरेखा कैसे काम करता है | Hast Rekha AI",
    description: "फ्री हस्तरेखा विश्लेषण का स्टेप बाय स्टेप प्रोसेस — हिंदी और English में।",
  },
  twitter: {
    card: "summary_large_image",
    title: "हस्तरेखा कैसे काम करता है | Hast Rekha AI",
    description: "फ्री हस्तरेखा विश्लेषण का स्टेप बाय स्टेप प्रोसेस।",
  },
};

export default function HowItWorksPage() {
  return (
    <div className="relative min-h-screen">
      <HowItWorks />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="border-t border-white/10 pt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400/90">अगला कदम</p>
          <h2 className="mt-2 font-display text-3xl text-white">अपनी फ्री रीडिंग शुरू करें</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
            बिना लॉगिन, बिना कार्ड — अपनी हथेली का फोटो अपलोड करें और अपनी कुंडली, राशि, नक्षत्र और 12 जीवन-क्षेत्र का विश्लेषण पाएं।
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <Link
              href="/reading"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-cosmic-950 transition hover:bg-gold-300"
            >
              फ्री रीडिंग शुरू करें <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:border-gold-400/60"
            >
              प्रो प्लान देखें <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
