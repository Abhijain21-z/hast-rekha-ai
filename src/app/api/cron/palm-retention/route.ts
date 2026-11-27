import { NextResponse } from "next/server";
import { purgeOldPalmImages } from "@/lib/palm-retention";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * GET/POST /api/cron/palm-retention
 *
 * Manual / diagnostic entry point for the palm-photo retention sweep. The daily
 * run is piggy-backed on /api/cron/pro-reminder so it does not need its own
 * Vercel cron slot.
 *
 * Query params:
 *   days=25   retention window
 *   dryRun=1  only count what would be purged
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
  const days = Math.min(Math.max(Number(url.searchParams.get("days") ?? "25") || 25, 1), 3650);
  const dryRun = url.searchParams.get("dryRun") === "1";

  const purged = await purgeOldPalmImages(days, dryRun);
  return NextResponse.json({ days, dryRun, purged });
}

export async function GET(req: Request) {
  return run(req);
}

export async function POST(req: Request) {
  return run(req);
}
