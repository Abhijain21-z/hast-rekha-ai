import { createReadStream, promises as fs } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";

export const dynamic = "force-dynamic";

/**
 * Streams the "Hast Rekha Complete Guide" PDF — the free book included with
 * every Pro purchase. The file sits outside /public and this route only
 * answers for a reading whose Pro report is actually unlocked (and the book
 * entitlement has landed), so the download can never be shared as a plain URL.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [row] = await db
      .select({ premium: readings.premium, ultra: readings.ultra })
      .from(readings)
      .where(eq(readings.id, id))
      .limit(1);

    if (!row || !row.premium || !row.ultra) {
      return NextResponse.json({ error: "Locked" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }

    const file = path.join(process.cwd(), "src", "assets", "books", "hast-rekha-guide.pdf");
    await stat(file);

    const stream = createReadStream(file) as unknown as ReadableStream<Uint8Array>;
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="hast-rekha-complete-guide.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

/** Cheap probe for the GuideCard: 200 only when the download would succeed. */
export async function HEAD(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [row] = await db
      .select({ premium: readings.premium, ultra: readings.ultra })
      .from(readings)
      .where(eq(readings.id, id))
      .limit(1);

    if (!row || !row.premium || !row.ultra) {
      return new NextResponse(null, { status: 403, headers: { "Cache-Control": "no-store" } });
    }

    const file = path.join(process.cwd(), "src", "assets", "books", "hast-rekha-guide.pdf");
    await fs.access(file);
    return new NextResponse(null, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch {
    return new NextResponse(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
