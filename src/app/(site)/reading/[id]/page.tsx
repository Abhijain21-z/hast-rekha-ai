import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { toReadingDTO } from "@/lib/dto";
import { ensureAdvanced } from "@/lib/astro/hydrate";
import ReadingResult from "@/components/reading/ReadingResult";
import { fulfillCashfreePayment } from "@/lib/payments";
import { cashfreeConfigured, getCashfreeOrder } from "@/lib/cashfree";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Per-request cache — generateMetadata and the page share a single SELECT. */
const loadReading = cache(async (id: string) => {
  const [row] = await db.select().from(readings).where(eq(readings.id, id)).limit(1);
  return row;
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  if (!(await loadReading(id))) notFound();
  return { robots: { index: false, follow: false } };
}

export default async function PublicReadingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ order_id?: string; paid?: string; download?: string }> }) {
  const { id } = await params;
  const { order_id } = await searchParams;

  if (!UUID.test(id)) notFound();

  let row: typeof readings.$inferSelect | null = null;
  try {
    const [existing] = await db.select().from(readings).where(eq(readings.id, id)).limit(1);
    if (!existing) notFound();
    row = existing;

    // Repair path: if the reading is not yet premium but a Cashfree order exists
    // for it, verify with Cashfree and unlock before rendering.
    if (!existing.premium) {
      const [latestPayment] = await db
        .select()
        .from(payments)
        .where(and(eq(payments.readingId, id), eq(payments.status, "paid")))
        .orderBy(desc(payments.createdAt))
        .limit(1);

      const orderIdToVerify = order_id ?? latestPayment?.orderId;

      if (orderIdToVerify && cashfreeConfigured()) {
        try {
          const order = await getCashfreeOrder(orderIdToVerify);
          if (order?.order_status === "PAID") {
            await fulfillCashfreePayment(orderIdToVerify, { raw: order });
          }
        } catch {
          // Ignore verification errors; the page still renders (locked).
        }
      } else if (latestPayment) {
        await fulfillCashfreePayment(latestPayment.orderId).catch(() => {});
      }
    }
  } catch {
    // If anything fails during DB/Cashfree interaction, still try to render
    // the reading (it will show locked if premium is false).
    row = await db.select().from(readings).where(eq(readings.id, id)).limit(1).then((rs) => rs[0] ?? null);
    if (!row) notFound();
  }

  // Re-fetch after potential fulfilment so the rendered prop is current.
  const [freshRow] = await db.select().from(readings).where(eq(readings.id, id)).limit(1);
  if (!freshRow) notFound();
  const user = await getCurrentUser().catch(() => null);
  const isOwner = !!user && freshRow.userId === user.id;

  let reading;
  try {
    reading = { ...freshRow, result: ensureAdvanced(freshRow) };
  } catch {
    reading = { ...freshRow, result: freshRow.result };
  }

  return (
    <ReadingResult reading={toReadingDTO(reading)} backHref={isOwner ? `/dashboard/readings/${freshRow.id}` : undefined} />
  );
}
