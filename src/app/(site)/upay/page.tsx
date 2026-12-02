import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hast Rekha AI",
  description: "हस्तरेखा और वैदिक ज्योतिष पर आधारित AI विश्लेषण।",
  alternates: { canonical: "/upay" },
  robots: { index: false, follow: false },
};

export default function UpayPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">✦ हस्तरेखा AI</p>
      <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">यह पृष्ठ अभी उपलब्ध नहीं है</h1>
      <p className="mx-auto mt-4 max-w-lg text-slate-300">
        अपनी हस्तरेखा और राशि का निःशुल्क AI विश्लेषण पाने के लिए नीचे दिए बटन पर जाएँ।
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/reading" className="btn-gold rounded-full px-6 py-3 text-sm">
          निःशुल्क विश्लेषण पाएँ
        </Link>
        <Link href="/" className="rounded-full border border-white/15 px-6 py-3 text-sm text-slate-200 hover:border-gold-400/50">
          होम पर जाएँ
        </Link>
      </div>
    </div>
  );
}
