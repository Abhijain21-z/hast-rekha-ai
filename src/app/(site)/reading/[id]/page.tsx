import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import { payments, readings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { toReadingDTO } from "@/lib/dto";
import { ensureAdvanced } from "@/lib/astro/hydrate";
import ReadingResult from "@/components/reading/ReadingResult";
import { fulfillCashfreePayment } from "@/lib/payments";
import { cashfreeConfigured, getCashfreeOrder } from "@/lib/cashfree";
import { getPhonePeOrderStatus, isPhonePeOrder, toPaise } from "@/lib/phonepe";
import { isDirectUpiOrder } from "@/lib/upi";
import { UPI_CONFIRM_AFTER_MS } from "@/lib/upi-server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Every column except the base64 palm photo. Reading the photo on each page
 * view is what burned the free-plan transfer quota; the photo is now fetched
 * from /api/readings/[id]/palm, which the CDN caches forever.
 */
const { palmImage: _palmImage, ...readingCols } = getTableColumns(readings);
const readingSelect = {
  ...readingCols,
  hasPalm: sql<boolean>`(${readings.palmImage} IS NOT NULL)`.as("has_palm"),
};

/** Per-request cache — generateMetadata and the page share a single SELECT. */
const loadReading = cache(async (id: string) => {
  const [row] = await db.select(readingSelect).from(readings).where(eq(readings.id, id)).limit(1);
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

  let row: Awaited<ReturnType<typeof loadReading>> | null = null;
  try {
    const [existing] = await db.select(readingSelect).from(readings).where(eq(readings.id, id)).limit(1);
    if (!existing) notFound();
    row = existing;

    // Repair path: if the reading is not yet premium but a Cashfree order exists
    // for it, verify with Cashfree and unlock before rendering.
    if (!existing.premium) {
      // Direct UPI: the paywall confirms after ~10 seconds, but a reload can
      // happen before that timer fires. Finish the same order here so the
      // rendered page is already unlocked. The delay is enforced server-side.
      const [pendingUpi] = await db
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.readingId, id),
            eq(payments.status, "created"),
            sql`${payments.orderId} LIKE 'hr_upi_%'`,
          ),
        )
        .orderBy(desc(payments.createdAt))
        .limit(1);

      if (
        pendingUpi &&
        isDirectUpiOrder(pendingUpi.orderId) &&
        Date.now() - pendingUpi.createdAt.getTime() >= UPI_CONFIRM_AFTER_MS
      ) {
        await fulfillCashfreePayment(pendingUpi.orderId, {
          method: "upi",
          raw: {
            ...(pendingUpi.raw && typeof pendingUpi.raw === "object" ? pendingUpi.raw : {}),
            provider: "upi_direct",
            assumedPaid: true,
            confirmedAt: new Date().toISOString(),
          },
        }).catch(() => {});
      }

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

      // PhonePe repair: a customer can close the browser after paying and never
      // reach /payment/return. Re-check the newest PhonePe order for this
      // reading so the paid report still opens (amount is verified in paise).
      const [pendingPhonePe] = await db
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.readingId, id),
            eq(payments.status, "created"),
            sql`${payments.orderId} LIKE 'hpp_%'`,
          ),
        )
        .orderBy(desc(payments.createdAt))
        .limit(1);

      if (pendingPhonePe && isPhonePeOrder(pendingPhonePe.orderId)) {
        try {
          const order = await getPhonePeOrderStatus(pendingPhonePe.orderId);
          const expected = toPaise(Number(pendingPhonePe.amount));
          if (
            order?.state === "COMPLETED" &&
            (order.amountPaise == null || Math.abs(order.amountPaise - expected) <= 1)
          ) {
            const completed = order.paymentDetails.find((detail) => detail.state === "COMPLETED");
            await fulfillCashfreePayment(pendingPhonePe.orderId, {
              cfPaymentId: completed?.transactionId ?? order.orderId,
              method: completed?.paymentMode ?? null,
              raw: {
                provider: "phonepe",
                state: order.state,
                orderId: order.orderId,
                paymentDetails: order.paymentDetails,
                raw: order.raw,
              },
            });
          }
        } catch {
          // Ignore verification errors; the page still renders (locked).
        }
      }
    }
  } catch {
    // If anything fails during DB/Cashfree interaction, still try to render
    // the reading (it will show locked if premium is false).
    row = await db.select(readingSelect).from(readings).where(eq(readings.id, id)).limit(1).then((rs) => rs[0] ?? null);
    if (!row) notFound();
  }

  // Re-fetch after potential fulfilment so the rendered prop is current.
  const [freshRow] = await db.select(readingSelect).from(readings).where(eq(readings.id, id)).limit(1);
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
