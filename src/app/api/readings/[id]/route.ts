import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hashString } from "@/lib/content";
import { toReadingDTO } from "@/lib/dto";
import { ensureAdvanced } from "@/lib/astro/hydrate";
import { MANUAL_UPI_ENABLED, PRO_PAY_MODE } from "@/lib/flags";
import { analyzePalmImageForReading } from "@/lib/palm-vision";

export const dynamic = "force-dynamic";
// PATCH can re-run palm photo analysis when the photo is replaced.
export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const [row] = await db.select().from(readings).where(eq(readings.id, id)).limit(1);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const reading = { ...row, result: ensureAdvanced(row) };
  return NextResponse.json({ reading: toReadingDTO(reading) });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    notes?: string | null;
    isFavorite?: boolean;
    palmImage?: string | null;
    palmHand?: string | null;
    premiumUtr?: string;
    /** Which plan the UPI reference was paid for. Defaults to Pro. */
    plan?: "pro" | "bundle" | "ultra";
  };

  // Premium activation by UPI reference — available to the reading owner and to guests
  // who hold the reading link (the id is an unguessable UUID).
  // A reference number is always required: there is no "I have paid" shortcut,
  // so no reading can unlock without a payment reference.
  if (typeof body.premiumUtr === "string" && /^\d{8,20}$/.test(body.premiumUtr.trim())) {
    // Manual UPI is on hold while the gateway is live: nothing may unlock from a
    // hand-made request that skips the verified checkout.
    if (!MANUAL_UPI_ENABLED || PRO_PAY_MODE !== "upi") {
      return NextResponse.json({ error: "Manual UPI is disabled" }, { status: 403 });
    }

    const utr = body.premiumUtr.trim();
    // One UPI reference = one payment = one reading. Stops a single ₹351 payment
    // (or a reference passed around) from unlocking the book on many readings.
    const [used] = await db
      .select({ id: readings.id })
      .from(readings)
      .where(and(eq(readings.premiumUtr, utr), ne(readings.id, id)))
      .limit(1);
    if (used) return NextResponse.json({ error: "This UPI reference was already used" }, { status: 409 });

    const [row] = await db
      .update(readings)
      .set({
        premium: true,
        // Never downgrade a book unlock: each entitlement is additive.
        ...(body.plan === "ultra" || body.plan === "bundle" ? { ultra: true } : {}),
        premiumUtr: utr,
        premiumAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(readings.id, id))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ reading: toReadingDTO(row) });
  }

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const patch: Partial<typeof readings.$inferInsert> = { updatedAt: new Date() };
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 120);
  if (body.notes !== undefined) patch.notes = body.notes ? String(body.notes).slice(0, 5000) : null;
  if (typeof body.isFavorite === "boolean") patch.isFavorite = body.isFavorite;
  if (body.palmImage !== undefined) {
    patch.palmImage = typeof body.palmImage === "string" && body.palmImage.startsWith("data:image/") && body.palmImage.length < 1_200_000 ? body.palmImage : null;
    patch.palmSeed = patch.palmImage ? hashString(patch.palmImage.slice(0, 4000) + patch.palmImage.length) : null;
    // Vision is Pro-only: a free reading replaced photo stores no features;
    // a Pro reading gets the analysis for the new photo.
    if (patch.palmImage) {
      const [cur] = await db
        .select({ premium: readings.premium })
        .from(readings)
        .where(and(eq(readings.id, id), eq(readings.userId, user.id)))
        .limit(1);
      patch.palmFeatures = await analyzePalmImageForReading(patch.palmImage, !!cur?.premium);
    } else {
      patch.palmFeatures = null;
    }
    if (!patch.palmImage) patch.palmHand = null;
  }
  if (body.palmHand === "left" || body.palmHand === "right") patch.palmHand = body.palmHand;

  const [row] = await db
    .update(readings)
    .set(patch)
    .where(and(eq(readings.id, id), eq(readings.userId, user.id)))
    .returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ reading: toReadingDTO(row) });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const rows = await db.delete(readings).where(and(eq(readings.id, id), eq(readings.userId, user.id))).returning({ id: readings.id });
  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
