import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import StarField from "@/components/layout/StarField";
import AmbientMusic from "@/components/layout/AmbientMusic";
import FloatingHand from "@/components/layout/FloatingHand";
import AdSenseLoader from "@/components/layout/AdSenseLoader";
import { LANGS } from "@/lib/lang-overrides";
import { SITE_URL } from "@/lib/site";
import { CASHFREE_ENABLED } from "@/lib/flags";
import { DEFAULT_THEME, THEME_COOKIE, isTheme } from "@/lib/theme";
import type { Lang } from "@/lib/i18n";

// Canonical host is www — Vercel 308-redirects the apex to www, so every
// canonical/sitemap/OG URL must use www or Search Console reports
// "Duplicate without user-selected canonical". See src/lib/site.ts.
const SITE = SITE_URL;

// Google Search Console ownership proof. Set GOOGLE_SITE_VERIFICATION to the
// token from Search Console → Settings → Ownership verification → HTML tag
// (the `content="..."` value only), then redeploy. Left unset, no tag is
// emitted and the site is unaffected.
const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
  title: "हस्तरेखा AI — Palmistry, Hath Ki Rekha & Kundali Vishleshan | Hast Rekha AI",
  description:
    "Palmistry और हस्तरेखा से जानें अपना भविष्य — हाथ की रेखा (hath ki rekha) का सटीक विश्लेषण, मेरे हाथ की रेखा, हस्त रेखा पढ़े, साथ में कुंडली का सटीक विश्लेषण — राशि, नक्षत्र, लग्न और विस्तृत रिपोर्ट, हिंदी व English में, तुरंत और निःशुल्क।",
  keywords: [
    "palmistry", "hast rekha", "हस्तरेखा", "हथ की रेखा", "hath ki rekha", "हाथ की रेखा से जाने अपना भविष्य",
    "मेरे हाथ की रेखा", "हस्त रेखा पढे", "हस्तरेखा शास्त्र", "hast rekha shastra", "palm lines meaning",
    "palm reading", "hand lines", "kundali", "कुंडली", "kundli vishleshan", "कुंडली का सटीक विश्लेषण",
    "राशिफल", "rashi", "nakshatra", "lagna", "jyotish", "vedic astrology", "हस्तरेखा से भविष्य",
    "palmistry in hindi", "हथेली की रेखाएं", "heart line", "life line", "भविष्य जाने",
  ],
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    siteName: "Hast Rekha AI",
    title: "Hast Rekha AI — Vedic Astrology & Palmistry",
    description: "Rashi, Nakshatra, Lagna and a complete palm-reading report — bilingual, instant, rule-based.",
    images: [{ url: "/images/hand.png", width: 832, height: 1216, alt: "Golden palm with glowing lines" }],
  },
  twitter: { card: "summary_large_image", title: "Hast Rekha AI", description: "Vedic astrology & palmistry, bilingual.", images: ["/images/hand.png"] },
};

export const viewport: Viewport = {
  themeColor: "#0b0618",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const store = await cookies();
  // Hindi is the default language; others only when the visitor explicitly chose them.
  const cookieLang = store.get("hr_lang")?.value;
  const lang: Lang = cookieLang && (cookieLang === "en" || cookieLang === "hi" || LANGS.some((l) => l.code === cookieLang)) ? cookieLang : "hi";
  const langMeta = LANGS.find((l) => l.code === lang);
  const extraFont = langMeta?.font && langMeta.font !== "Noto Sans Devanagari" ? `&family=${langMeta.font.replace(/ /g, "+")}:wght@400;500;600;700` : "";
  // Theme is a cookie so the server-rendered HTML already carries the right
  // palette (no flash of the wrong theme on first paint).
  const cookieTheme = store.get(THEME_COOKIE)?.value;
  const theme = isTheme(cookieTheme) ? cookieTheme : DEFAULT_THEME;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Hast Rekha AI",
        url: SITE,
        logo: `${SITE}/images/golden-hand.jpg`,
        email: "abhijain.technical@gmail.com",
        telephone: "+91-9522333669",
        sameAs: [],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91-9522333669",
          email: "abhijain.technical@gmail.com",
          contactType: "customer support",
          availableLanguage: ["Hindi", "English"],
          areaServed: "IN",
        },
      },
      {
        "@type": "WebSite",
        name: "Hast Rekha AI",
        url: SITE,
        inLanguage: ["hi", "en"],
        description: "Vedic astrology and palmistry reports in Hindi and English.",
      },
      {
        "@type": "WebApplication",
        name: "Hast Rekha AI",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      },
    ],
  };

  return (
    <html lang={lang} data-lang={lang} data-theme={theme} data-scroll-behavior="smooth" dir={lang === "ur" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        {/* Google AdSense — site verification + ads. Loaded on idle so the
            ad script never competes with the first paint or the reader's
            interaction; the verification meta tag above works without it. */}
        <meta name="google-adsense-account" content="ca-pub-1067207431102415" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {CASHFREE_ENABLED && (
          <>
            {/* Warm the gateway connection before the visitor taps Pay. */}
            <link rel="preconnect" href="https://sdk.cashfree.com" />
            <link rel="dns-prefetch" href="https://sdk.cashfree.com" />
            <link rel="preconnect" href="https://payments.cashfree.com" />
            <link rel="dns-prefetch" href="https://payments.cashfree.com" />
          </>
        )}
        <link
          href={`https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Poppins:wght@300;400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700${extraFont}&display=swap`}
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-screen antialiased">
        {/* Google AdSense loads after first paint via AdSenseLoader; the
            verification meta tag stays in <head>. */}
        <AdSenseLoader />
        <LanguageProvider initial={lang}>
          <ToastProvider>
            <StarField />
            <FloatingHand />
            <div className="relative z-10">{children}</div>
            <AmbientMusic />
            <Analytics />
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
