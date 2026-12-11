import type { Metadata } from "next";
import PublicReviews from "@/components/reviews/PublicReviews";
import { listPublicReviews } from "@/lib/reviews";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews — Hast Rekha AI | समीक्षाएँ",
  description:
    "हस्तरेखा AI पर दिए गए सभी पाठकों के रिव्यू और रेटिंग एक जगह — देखें कि लोगों को इंटरफ़ेस और भविष्यवाणी कैसी लगी, और अपनी समीक्षा भी लिखें।",
  alternates: { canonical: `${SITE_URL}/reviews` },
  // Keep the page reachable for readers who want to write a review, but do not
  // ask Google to index an empty review wall. Remove this once real reviews
  // exist and the page is added back to the sitemap.
  robots: { index: false, follow: true },
};

export default async function ReviewsPage() {
  let initial: {
    id: string;
    name: string;
    rating: number;
    text: string;
    interfaceRating: string | null;
    agrees: boolean | null;
    accuracy: number | null;
    verifiedPro: boolean;
    createdAt: string | undefined;
    expiresAt: string | null | undefined;
  }[] = [];

  try {
    const rows = await listPublicReviews(200);
    initial = rows.map((r) => ({
      id: r.id,
      name: r.name,
      rating: r.rating,
      text: r.text,
      interfaceRating: r.interfaceRating ?? null,
      agrees: r.agrees ?? null,
      accuracy: r.accuracy ?? null,
      verifiedPro: r.verifiedPro,
      createdAt: r.createdAt?.toISOString(),
      expiresAt: r.expiresAt?.toISOString() ?? null,
    }));
  } catch {
    // A database hiccup should still render the page (with a friendly empty
    // state) rather than a 500.
    initial = [];
  }

  return <PublicReviews initial={initial} />;
}
