import { NextResponse } from "next/server";
import { db } from "@/db";
import { funnelEvents } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EVENTS = new Set([
  "form_submit",
  "reading_view",
  "paywall_open",
  "paywall_dismiss",
  "checkout_click",
  "offer_shown",
  "offer_dismiss",
  "offer_claim",
  "exit_poll",
  "faq_query",
]);

function sanitizeProps(input: unknown): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= 10) break;
    if (key.length > 40) continue;
    if (typeof value === "string") out[key] = value.slice(0, 200);
    else if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
    else if (typeof value === "boolean" || value === null) out[key] = value;
  }
  return out;
}

/**
 * First-party funnel events. Beacons from the reading form, the report page,
 * the paywall and the back-out offer land here and in `funnel_events`.
 * Well-formed events always answer 200 so a beacon never surfaces an error
 * to the reader; unknown events are rejected with 400 and store nothing.
 */
export async function POST(req: Request) {
  const limit = rateLimit(`track:${clientIp(req)}`, 240, 60_000);
  if (!limit.ok) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 200 });

  const body = (await req.json().catch(() => ({}))) as {
    event?: unknown;
    readingId?: unknown;
    path?: unknown;
    props?: unknown;
  };
  const event = typeof body.event === "string" && EVENTS.has(body.event) ? body.event : null;
  if (!event) return NextResponse.json({ ok: false, error: "bad_event" }, { status: 400 });

  const readingId =
    typeof body.readingId === "string" && UUID.test(body.readingId) ? body.readingId : null;
  const path =
    typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : null;

  try {
    await db.insert(funnelEvents).values({
      event,
      readingId,
      path,
      props: sanitizeProps(body.props),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[track] insert failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
