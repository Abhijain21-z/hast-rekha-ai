import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviewArchive, reviews } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Owner-only review moderation for the free2 review wall.
 * Hide keeps the row (and its audit trail) but removes it from the public
 * listing; delete removes it from both `reviews` and `review_archive`.
 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const [active, archived] = await Promise.all([
      db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(500),
      db.select().from(reviewArchive).orderBy(desc(reviewArchive.createdAt)).limit(200),
    ]);
    return NextResponse.json({ reviews: active, archived });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { id?: string; action?: string };
  const id = typeof body.id === "string" && UUID.test(body.id) ? body.id : null;
  const action = body.action;
  if (!id || (action !== "hide" && action !== "unhide" && action !== "delete")) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  try {
    if (action === "delete") {
      await db.transaction(async (tx) => {
        await tx.delete(reviews).where(eq(reviews.id, id));
        await tx.delete(reviewArchive).where(eq(reviewArchive.reviewId, id));
      });
    } else {
      await db.update(reviews).set({ hidden: action === "hide" }).where(eq(reviews.id, id));
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 500 });
  }
}
