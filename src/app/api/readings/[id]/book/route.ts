import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { BOOKS_LIBRARY_URL } from "@/lib/flags";

export const dynamic = "force-dynamic";

/**
 * Hands out the Ultra Pro book link, but only to a reading that actually bought
 * Ultra Pro. The URL itself lives in the server-only `ULTRA_BOOK_URL`
 * environment variable, so it is never part of the client bundle — a plain
 * "view source" on someone else's report cannot reveal it.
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

    const url = process.env.ULTRA_BOOK_URL?.trim();

    // The OmniRush Granth library is the SPECIAL OFFER bundled into every
    // book-entitled plan — every ₹101 Pro buyer gets it too.
    return NextResponse.json(
      { url: url ? url : null, library: BOOKS_LIBRARY_URL },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    // Missing column / database hiccup: the card falls back to its note.
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
}
