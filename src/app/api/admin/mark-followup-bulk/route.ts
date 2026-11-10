import { NextResponse } from "next/server";
import { isAdminKey } from "@/lib/admin-auth";
import { syncFreeUsersToSheet } from "@/lib/google-sheets";
import { markFollowupSent } from "@/lib/outreach-marker";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * POST /api/admin/mark-followup-bulk
 *
 * Owner-only repair tool for the "Follow-up Sent" column. Use it when a batch
 * was sent outside the app (for example Make.com) before the outbound-log
 * callback was wired up.
 *
 * Body:
 *   {
 *     "phones": ["919876543210"],                  // 10-digit or 91-prefixed
 *     "items": [{ "phone": "...", "sentAt": "..." }], // optional per-phone time
 *     "sentAt": "2026-11-07T16:23:19.000Z",         // default for phones[]
 *     "syncSheet": true                             // rewrite the sheet after
 *   }
 *
 * Auth: x-admin-key header or ?key=.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const adminOk =
    isAdminKey(req.headers.get("x-admin-key")) || isAdminKey(url.searchParams.get("key"));
  if (!adminOk) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: {
    phones?: unknown;
    items?: unknown;
    sentAt?: unknown;
    syncSheet?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const defaultSentAt =
    typeof body.sentAt === "string" && body.sentAt.trim()
      ? new Date(body.sentAt)
      : new Date();

  const entries: { phone: string; sentAt: Date; name?: string }[] = [];

  if (Array.isArray(body.phones)) {
    for (const value of body.phones) {
      if (typeof value === "string" && value.trim()) {
        entries.push({ phone: value, sentAt: defaultSentAt });
      }
    }
  }

  if (Array.isArray(body.items)) {
    for (const item of body.items) {
      if (!item || typeof item !== "object") continue;
      const row = item as { phone?: unknown; sentAt?: unknown; name?: unknown };
      if (typeof row.phone !== "string" || !row.phone.trim()) continue;
      const parsed =
        typeof row.sentAt === "string" && row.sentAt.trim()
          ? new Date(row.sentAt)
          : defaultSentAt;
      entries.push({
        phone: row.phone,
        sentAt: Number.isNaN(parsed.getTime()) ? defaultSentAt : parsed,
        name: typeof row.name === "string" ? row.name : undefined,
      });
    }
  }

  if (entries.length === 0) {
    return NextResponse.json({ error: "phones or items is required" }, { status: 400 });
  }
  if (entries.length > 1000) {
    return NextResponse.json({ error: "too many phones (max 1000)" }, { status: 400 });
  }

  const results = [];
  let marked = 0;
  for (const entry of entries) {
    try {
      const result = await markFollowupSent({
        phone: entry.phone,
        name: entry.name,
        template: "pro_followup_v4",
        sentAt: entry.sentAt,
      });
      if (result.updated > 0) marked += 1;
      results.push({ phone: result.phone, updated: result.updated, inserted: result.inserted });
    } catch (error) {
      results.push({
        phone: entry.phone,
        updated: 0,
        inserted: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const sheet =
    body.syncSheet === true
      ? await syncFreeUsersToSheet().catch((error) => ({
          ok: false,
          configured: false,
          dryRun: false,
          rowCount: 0,
          totalReadings: 0,
          skippedPaid: 0,
          syncedAt: new Date().toISOString(),
          sheetUrl: "",
          error: error instanceof Error ? error.message : String(error),
        }))
      : undefined;

  return NextResponse.json({
    ok: results.every((row) => !("error" in row) || !row.error),
    total: entries.length,
    marked,
    results,
    ...(sheet ? { sheet } : {}),
  });
}
