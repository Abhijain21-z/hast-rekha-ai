import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowUpRight, Eye, MessageSquareQuote, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { reviewArchive, reviews } from "@/db/schema";
import { isAdminKey } from "@/lib/admin-auth";
import AdminReviewsTable, { type AdminReviewRow } from "./AdminReviewsTable";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Reviews — Hast Rekha AI",
  robots: { index: false, follow: false },
};

/**
 * Owner-only review moderation.
 *   /admin/reviews?key=<REVIEWS_ADMIN_KEY or OUTREACH_ADMIN_KEY>
 * Hide removes a row from the public wall immediately; delete removes it from
 * both the active table and the archive.
 */
export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const params = await searchParams;
  const key = Array.isArray(params.key) ? params.key[0] : params.key;

  if (!isAdminKey(key)) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl text-gold-200">Not found</h1>
        <p className="mt-3 text-sm text-slate-400">
          यह पेज खोलने के लिए सही एडमिन लिंक चाहिए।
        </p>
      </main>
    );
  }

  let rows: AdminReviewRow[] = [];
  let failed = false;
  try {
    const [active, archived] = await Promise.all([
      db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(500),
      db.select().from(reviewArchive).orderBy(desc(reviewArchive.createdAt)).limit(200),
    ]);
    rows = [
      ...active.map((r) => ({
        id: r.id,
        name: r.name,
        rating: r.rating,
        text: r.text,
        verifiedPro: r.verifiedPro,
        hidden: r.hidden,
        isNegative: r.isNegative,
        createdAt: r.createdAt.toISOString(),
      })),
      ...archived.map((r) => ({
        id: r.reviewId,
        name: r.name,
        rating: r.rating,
        text: r.text,
        verifiedPro: false,
        hidden: false,
        isNegative: true,
        createdAt: r.createdAt.toISOString(),
        archived: true,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    failed = true;
  }

  const withKey = (path: string) => `${path}?key=${encodeURIComponent(key ?? "")}`;
  const hidden = rows.filter((r) => r.hidden).length;
  const verified = rows.filter((r) => r.verifiedPro).length;
  const negative = rows.filter((r) => r.rating < 4).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
            ✦ Owner only
          </p>
          <h1 className="mt-2 font-display text-3xl text-white">Reviews moderation</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            पब्लिक रिव्यू पेज पर दिखने वाले सारे रिव्यू यहाँ से छिपाएँ या डिलीट करें।
            Positive (4–5★) ऊपर और negative (1–3★) नीचे दिखते हैं।
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={withKey("/admin/feedback")}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-gold-400/50 hover:text-gold-200"
          >
            <MessageSquareQuote className="h-3.5 w-3.5" /> Feedback
          </Link>
          <Link
            href="/reviews"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
          >
            <Eye className="h-3.5 w-3.5" /> Public page <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total", value: rows.length },
          { label: "Verified Pro", value: verified },
          { label: "1–3 star", value: negative },
          { label: "Hidden", value: hidden },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-2xl px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">{stat.label}</p>
            <p className="mt-1 font-display text-2xl text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {failed ? (
        <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          Database से reviews नहीं पढ़ पाए। थोड़ी देर बाद refresh करें।
        </p>
      ) : (
        <AdminReviewsTable adminKey={key ?? ""} rows={rows} />
      )}

      <p className="mt-6 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-400">
        <ShieldCheck className="h-4 w-4 shrink-0 text-gold-300" />
        “Verified Pro” बैज सिर्फ़ उन रिव्यू पर लगता है जिनका reading database में paid (premium) है — ब्राउज़र से भेजा गया कोई टेक्स्ट इसे नहीं बदल सकता।
      </p>
    </main>
  );
}
