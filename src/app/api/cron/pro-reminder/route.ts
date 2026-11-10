import { NextResponse } from "next/server";
import { sendDueProReminders } from "@/lib/pro-reminder";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * GET/POST /api/cron/pro-reminder
 *
 * Safety net for the ten-minute WhatsApp nudge: the reading page fires the
 * client timer, but a reader who closes the tab early would otherwise never be
 * reminded. This cron runs every ten minutes and picks up any free reading
 * that is 10 minutes–48 hours old and has no reminder row yet.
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
  return NextResponse.json(result);
}

export async function GET(req: Request) {
  return run(req);
}

export async function POST(req: Request) {
  return run(req);
}
