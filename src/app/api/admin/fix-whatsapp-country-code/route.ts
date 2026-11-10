import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { isAdminKey } from "@/lib/admin-auth";
import { normalizeWhatsAppPhone } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * POST /api/admin/fix-whatsapp-country-code
 *
 * Adds +91 country code to all existing WhatsApp numbers that don't have one.
 * Idempotent: numbers already starting with + are skipped, and 91XXXXXXXXXX
 * is normalized without double-prefixing.
 *
 * Protected by admin key.
 */
export async function POST(req: Request) {
  const adminOk =
    isAdminKey(req.headers.get("x-admin-key")) ||
    isAdminKey(new URL(req.url).searchParams.get("key"));
  if (!adminOk) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({ id: readings.id, whatsappPhone: readings.whatsappPhone })
    .from(readings)
    .where(
      sql`${readings.whatsappPhone} IS NOT NULL AND ${readings.whatsappPhone} != '' AND ${readings.whatsappPhone} NOT LIKE '+%'`
    );

  let updated = 0;
  let skipped = 0;
  for (const row of rows) {
    const normalized = normalizeWhatsAppPhone(row.whatsappPhone);
    if (!normalized) {
      skipped += 1;
      continue;
    }
    await db
      .update(readings)
      .set({ whatsappPhone: `+${normalized}` })
      .where(eq(readings.id, row.id));
    updated += 1;
  }

  return NextResponse.json({ updated, skipped, total: rows.length });
}
