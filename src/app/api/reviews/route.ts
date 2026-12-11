import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings, reviews } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isNegativeReview, listPublicReviews } from "@/lib/reviews";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const dynamic = "force-dynamic";

/**
 * The public review list is identical for every visitor and changes only when
 * someone posts a review. Caching it at the CDN keeps the two database queries
 * off the hot path — previously every homepage visit ran them.
 */
const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=0, s-maxage=120, stale-while-revalidate=600",
  "CDN-Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
  "Vercel-CDN-Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
};

/** Interface rating codes the form can send. */
const INTERFACE = new Set(["great", "good", "okay", "poor"]);

export async function GET(req: Request) {
  // The home carousel only needs the newest handful; the Public Reviews page
  // asks for the full list.
  const full = new URL(req.url).searchParams.get("all") === "1";
  try {
    // Active reviews plus previously archived negative reviews. Nothing is
    // filtered by rating or expiry anymore.
    const rows = await listPublicReviews(full ? 200 : 50);
    return NextResponse.json({ reviews: rows }, { headers: CACHE_HEADERS });
  } catch {
    // A database hiccup must not take the page down with a raw 500 — the UI
    // simply shows its empty state. Do not cache the failure: the next request
    // should retry the database.
    return NextResponse.json(
      { reviews: [], error: "unavailable" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(req: Request) {
  const limit = rateLimit(`reviews:${clientIp(req)}`, 3, 10 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });

  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    rating?: number;
    text?: string;
    lang?: string;
    interfaceRating?: string;
    agrees?: boolean | null;
    accuracy?: number;
    readingId?: string;
  };
  const rawName = (body.name ?? "").trim();
  const name = rawName.length >= 2 ? rawName : "एक पाठक";
  const text = (body.text ?? "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
  if (text.length < 10) return NextResponse.json({ error: "Text too short" }, { status: 400 });
  // Public wall spam guard: reviews are testimonials, not link drops.
  if (/(https?:\/\/|www\.|t\.me\/|wa\.me\/)/i.test(text)) {
    return NextResponse.json({ error: "Links are not allowed" }, { status: 400 });
  }
  const rawAccuracy = Number(body.accuracy);
  const accuracy = Number.isFinite(rawAccuracy)
    ? Math.min(100, Math.max(0, Math.round(rawAccuracy)))
    : null;

  const readingId =
    typeof body.readingId === "string" && UUID.test(body.readingId) ? body.readingId : null;
  // The badge is never trusted from the browser: only a reading that the
  // database already marks premium can make a review "Verified Pro".
  let verifiedPro = false;
  if (readingId) {
    try {
      const [reading] = await db
        .select({ premium: readings.premium })
        .from(readings)
        .where(eq(readings.id, readingId))
        .limit(1);
      verifiedPro = Boolean(reading?.premium);
    } catch {
      verifiedPro = false;
    }
  }

  // Answering the survey questions is optional — never reject a review over them.
  const interfaceRating = body.interfaceRating && INTERFACE.has(body.interfaceRating) ? body.interfaceRating : null;
  const agrees = typeof body.agrees === "boolean" ? body.agrees : null;
  const negative = isNegativeReview(rating);

  try {
    const user = await getCurrentUser();
    const [row] = await db
      .insert(reviews)
      .values({
        userId: user?.id ?? null,
        readingId,
        name: name.slice(0, 80),
        rating,
        text: text.slice(0, 1200),
        lang: body.lang === "en" ? "en" : "hi",
        interfaceRating,
        agrees,
        accuracy,
        verifiedPro,
        isNegative: negative,
        // Reviews are public permanently; the old negative-review expiry is
        // intentionally not applied anymore.
        expiresAt: null,
      })
      .returning();
    return NextResponse.json({ review: row }, { status: 201 });
  } catch {
    // Storage problem (e.g. a database that cannot store the script). Answer
    // with a clean error the form can show instead of a stack trace.
    return NextResponse.json({ error: "could_not_save" }, { status: 503 });
  }
}
