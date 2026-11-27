import { NextResponse } from "next/server";
import { sendDueProReminders } from "@/lib/pro-reminder";
import { purgeOldPalmImages } from "@/lib/palm-retention";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * GET/POST /api/cron/pro-reminder
 *
 * Safety net for the ten-minute WhatsApp nudge: the reading page fires the
 * client timer, but a reader who closes the tab early would otherwise never be
 * reminded. This cron runs once a day (Hobby plan limit) and picks up any free
 * reading that is 10 minutes–48 hours old and has no reminder row yet. A daily
 * sweep inside the 48-hour window still catches every drop-off even though the
 * primary path stays the in-page ten-minute timer.
 *
 * Vercel Cron sends `Authorization: Bearer $CRON_SECRET`; the x-cron-secret
 * header is also accepted for manual curl calls.
 */
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  return (
    req.headers.get("authorization") === `Bearer ${secret}` ||
    req.headers.get("x-cron-secret") === secret
  );
}

async function run(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const limit = Math.min(
    Math.max(Number(url.searchParams.get("limit") ?? "40") || 40, 1),
    100,
  );
  const dryRun = url.searchParams.get("dryRun") === "1";

  const result = await sendDueProReminders({ limit, dryRun });

  // Daily housekeeping: drop palm photos past the retention window so the
  // database stays inside the free tier. Reports are unaffected (they are
  // rebuilt from palm_seed). Failures must never break the reminder run.
  let palmsPurged: number | null = null;
  if (!dryRun) {
    try {
      palmsPurged = await purgeOldPalmImages(25);
    } catch (err) {
      console.error("palm retention failed:", err);
    }
  }

  return NextResponse.json({ ...result, palmsPurged });
}

export async function GET(req: Request) {
  return run(req);
}

export async function POST(req: Request) {
  return run(req);
}
