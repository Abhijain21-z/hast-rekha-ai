import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowUpRight, Inbox, MessageSquareHeart, Star, Users } from "lucide-react";
import { db } from "@/db";
import { exitFeedback } from "@/db/schema";
import { isAdminKey } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Reader feedback — Hast Rekha AI",
  robots: { index: false, follow: false },
};

const IST = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={
            n <= filled
              ? "h-4 w-4 fill-gold-400 text-gold-400"
              : "h-4 w-4 text-slate-600"
          }
        />
      ))}
    </span>
  );
}

/**
 * Owner-only list of back-button reviews left by free readers.
 *
 *   /admin/feedback?key=<REVIEWS_ADMIN_KEY or OUTREACH_ADMIN_KEY>
 *
 * Deliberately separate from /reviews: these are private conversion notes,
 * not public testimonials, so nothing here is published anywhere.
 */
export default async function AdminFeedbackPage({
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

  let rows: (typeof exitFeedback.$inferSelect)[] = [];
  let failed = false;
  try {
    rows = await db
      .select()
      .from(exitFeedback)
      .orderBy(desc(exitFeedback.createdAt))
      .limit(500);
  } catch {
    failed = true;
  }

  const rated = rows.filter((r) => r.rating > 0);
  const average = rated.length
    ? (rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1)
    : "—";
  const low = rows.filter((r) => r.rating > 0 && r.rating <= 2).length;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const today = rows.filter((r) => r.createdAt && r.createdAt >= startOfToday).length;

  const withKey = (path: string) => `${path}?key=${encodeURIComponent(key ?? "")}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400/90">
            Admin · Reader feedback
          </p>
          <h1 className="mt-2 font-display text-3xl text-white">
            Free reader reviews
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Back-button popup से आने वाली राय — जिन पाठकों ने Pro नहीं खरीदा और अपनी बात लिखी।
            ये राय सिर्फ़ यहीं दिखती है, public reviews page पर नहीं।
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={withKey("/admin/free-users")}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-gold-400/50 hover:text-gold-200"
          >
            <Users className="h-3.5 w-3.5" /> Free readers
          </Link>
          <Link
            href={withKey("/admin/inbox")}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
          >
            <Inbox className="h-3.5 w-3.5" /> WhatsApp inbox
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total reviews", value: rows.length },
          { label: "Average rating", value: average },
          { label: "1–2 star", value: low },
          { label: "Today", value: today },
        ].map((s) => (
          <div key={s.label} className="glass rounded-2xl px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">{s.label}</p>
            <p className="mt-1 font-display text-2xl text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {failed && (
        <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          Database से reviews नहीं पढ़ पाए। थोड़ी देर बाद refresh करें।
        </p>
      )}

      {!failed && rows.length === 0 && (
        <div className="glass mt-8 flex flex-col items-center rounded-3xl px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
            <MessageSquareHeart className="h-8 w-8 text-gold-300" />
          </span>
          <h2 className="mt-5 font-display text-xl text-white">अभी कोई राय नहीं आई</h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            जैसे ही कोई free पाठक back button दबाकर review भेजेगा, वह यहाँ दिखेगा।
          </p>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="glass rounded-3xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg text-white">
                    {row.name?.trim() || "Anonymous reader"}
                  </p>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-400">
                    {row.lang === "en" ? "English" : "हिंदी"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {row.createdAt ? IST.format(row.createdAt) : "—"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {row.rating > 0 ? (
                  <>
                    <Stars rating={row.rating} />
                    <span className="font-mono text-sm text-gold-200">{row.rating}/5</span>
                  </>
                ) : (
                  <span className="text-xs italic text-slate-500">बिना स्टार</span>
                )}
              </div>
            </div>

            {row.text ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                {row.text}
              </p>
            ) : (
              <p className="mt-3 text-sm italic text-slate-500">सिर्फ़ स्टार रेटिंग दी, कोई टेक्स्ट नहीं।</p>
            )}

            {row.readingId && (
              <Link
                href={`/reading/${row.readingId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-gold-300 underline decoration-gold-400/30 underline-offset-4 hover:text-gold-200"
              >
                रिपोर्ट देखें <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </li>
        ))}
      </ul>

      {rows.length >= 500 && (
        <p className="mt-4 text-center text-xs text-slate-500">
          नई से 500 राय दिख रही हैं। पुरानी राय database में सुरक्षित हैं।
        </p>
      )}
    </main>
  );
}
