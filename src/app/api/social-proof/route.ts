import { NextResponse } from "next/server";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";

export const dynamic = "force-dynamic";

/**
 * Real recent Pro purchases for the social-proof toast on free reports.
 * Privacy-safe: first name + city only — never phone, full name or order ids.
 * Only full-price (₹101) purchases are shown; ₹51 back-out buys stay out.
 * Test readings (name contains "test") are excluded.
 */
export async function GET() {
  try {
    const rows = await db
      .select({
        fullName: readings.fullName,
        place: readings.placeName,
        amount: payments.amount,
        at: payments.createdAt,
      })
      .from(payments)
      .innerJoin(readings, eq(payments.readingId, readings.id))
      .where(and(eq(payments.status, "paid"), gte(payments.amount, 100), lte(payments.amount, 102)))
      .orderBy(desc(payments.createdAt))
      .limit(60);

    const items = rows
      .filter((row) => !/test/i.test(row.fullName))
      .map((row) => ({
        name: row.fullName.trim().split(/\s+/)[0] || "एक पाठक",
        city: (row.place.split(",")[0] || "").trim(),
        amount: Math.round(row.amount),
        at: row.at.toISOString(),
      }))
      .filter((item) => item.name && item.amount >= 100 && item.amount <= 102)
      .slice(0, 20);

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[social-proof]", error instanceof Error ? error.message : error);
    return NextResponse.json({ items: [] });
  }
}
