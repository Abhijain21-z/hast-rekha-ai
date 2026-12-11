import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exitFeedback, readings } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Back-button feedback from a free reader.
 *
 * The reader is still on the free report, so the reading id is the only identity
 * we need: it gives us the name and the account without asking again. A reader
 * may leave a star rating, a comment, or both — neither is required on its own.
 * These rows are private (owner-only /admin/feedback), never the public wall.
 */
export async function POST(req: Request) {
  const limit = rateLimit(`exit-feedback:${clientIp(req)}`, 6, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    readingId?: string;
    rating?: number;
    text?: string;
    lang?: string;
    name?: string;
    reason?: string;
    problem?: string;
    accuracy?: number;
    predictionRating?: string;
    source?: string;
  };

  const text = (body.text ?? "").trim().slice(0, 1200);
  const problem = (body.problem ?? "").trim().slice(0, 1200);
  const rawRating = Number(body.rating);
  const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(0, Math.round(rawRating))) : 0;
  const REASONS = new Set(["price", "trust", "payment", "more_info", "other"]);
  const reason = body.reason && REASONS.has(body.reason) ? body.reason : null;
  const PREDICTIONS = new Set(["great", "good", "okay", "poor"]);
  const predictionRating =
    body.predictionRating && PREDICTIONS.has(body.predictionRating) ? body.predictionRating : null;
  const rawAccuracy = Number(body.accuracy);
  const accuracy = Number.isFinite(rawAccuracy)
    ? Math.min(100, Math.max(0, Math.round(rawAccuracy)))
    : null;
  const source = body.source === "payment_decline" ? "payment_decline" : "exit";

  // A submission with no star, comment, problem or reason carries no information.
  if (rating === 0 && !text && !problem && !reason) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  const readingId = typeof body.readingId === "string" && UUID.test(body.readingId) ? body.readingId : null;

  let reading: { id: string; userId: string | null; fullName: string } | null = null;
  if (readingId) {
    try {
      const [row] = await db
        .select({ id: readings.id, userId: readings.userId, fullName: readings.fullName })
        .from(readings)
        .where(eq(readings.id, readingId))
        .limit(1);
      reading = row ?? null;
    } catch {
      reading = null;
    }
  }

  try {
    const providedName = (body.name ?? "").trim();
    await db.insert(exitFeedback).values({
      readingId: reading?.id ?? null,
      userId: reading?.userId ?? null,
      name: providedName
        ? providedName.slice(0, 80)
        : (reading?.fullName?.slice(0, 80) ?? null),
      rating,
      text,
      lang: body.lang === "en" ? "en" : "hi",
      reason,
      problem,
      accuracy,
      predictionRating,
      source,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 500 });
  }
}
