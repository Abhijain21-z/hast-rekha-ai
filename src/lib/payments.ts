/**
 * Payment fulfilment: turn a verified Cashfree order into an unlocked reading,
 * a book/PDF entitlement, or an active membership.
 *
 * Called from the webhook and from the return-page verification — whichever
 * arrives first wins, and the second call is a harmless no-op. WhatsApp report
 * delivery is transactional, Pro-only and deliberately non-blocking: a failed
 * message never rolls back a payment or leaves a report locked.
 */
import { and, eq, ne, sql } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/db";
import { payments, readings, users, type Payment } from "@/db/schema";
import { extendMembership } from "./membership";
import { syncFreeUsersToSheet, syncProUsersToSheet } from "./google-sheets";
import { DIWALI_ENTITLEMENT_CUTOFF } from "./flags";
import { includesBook, includesDiwaliPdf, includesProReport, type PaidPlan } from "./plans";
import { sendProReportWhatsApp } from "./whatsapp-report";
import { analyzePalmImageForReading } from "./palm-vision";
import { tokenLedger } from "@/db/schema";

/**
 * Refresh both sheet tabs after a verified first payment. The Pro tab only
 * syncs from this path (and the owner button), so a new buyer would otherwise
 * wait for a manual sync. Runs after the response: payment never waits on it.
 */
function scheduleSheetRefresh() {
  const run = async () => {
    const results = await Promise.allSettled([
      syncFreeUsersToSheet(),
      syncProUsersToSheet(),
    ]);
    for (const result of results) {
      if (result.status === "rejected") {
        console.error("[sheet] post-payment sync failed:", result.reason);
      } else if (!result.value.ok) {
        console.error("[sheet] post-payment sync failed:", result.value.error ?? "unknown");
      }
    }
  };

  try {
    after(run);
  } catch {
    // Outside a request scope (scripts/tests): best effort only.
    void run();
  }
}

export async function fulfillCashfreePayment(
  orderId: string,
  info: { cfPaymentId?: string | null; method?: string | null; raw?: unknown } = {},
) {
  let [payment] = await db.select().from(payments).where(eq(payments.orderId, orderId)).limit(1);
  if (!payment) return null;

  // Claim the paid transition atomically. The webhook, the return page and the
  // direct-UPI confirm route can all arrive at once; only the request that
  // actually flips `created` → `paid` may send WhatsApp or grant tokens twice.
  let firstPayment = false;
  if (payment.status !== "paid") {
    // Keep checkout-side metadata (coupon, free-report pattern) when the
    // gateway payload is stored at fulfilment; it is the only conversion
    // attribution we have for which free layout produced the sale.
    const previous = payment.raw;
    const mergedRaw =
      info.raw &&
      previous &&
      typeof info.raw === "object" &&
      typeof previous === "object" &&
      !Array.isArray(info.raw) &&
      !Array.isArray(previous)
        ? { ...previous, ...info.raw }
        : (info.raw ?? previous);
    const claimed = await db
      .update(payments)
      .set({
        status: "paid",
        cfPaymentId: info.cfPaymentId ?? payment.cfPaymentId,
        paymentMethod: info.method ?? payment.paymentMethod,
        raw: mergedRaw as Payment["raw"],
        updatedAt: new Date(),
      })
      .where(and(eq(payments.orderId, orderId), ne(payments.status, "paid")))
      .returning();
    if (claimed[0]) {
      payment = claimed[0];
      firstPayment = true;
    }
  }

  const plan = payment.plan as PaidPlan;
  let reading: typeof readings.$inferSelect | null = null;
  let proUnlockedNow = false;

  if (payment.readingId) {
    const [existing] = await db
      .select()
      .from(readings)
      .where(eq(readings.id, payment.readingId))
      .limit(1);

    if (existing) {
      const updates: Partial<typeof readings.$inferInsert> = { updatedAt: new Date() };
      if (includesProReport(plan) && !existing.premium) {
        updates.premium = true;
        updates.premiumAt = new Date();
        proUnlockedNow = true;
      }
      // Never downgrade or re-date: the book and the legacy Diwali PDF are
      // separate, additive entitlements, and an add-on purchase must not reset
      // the original Pro timestamp (the Diwali grandfathering cutoff uses it).
      if (includesBook(plan) && !existing.ultra) updates.ultra = true;
      // The Diwali campaign is over: only payments created before the cutoff
      // keep the legacy PDF entitlement. Existing unlocked readings already
      // carry the flag and are never downgraded.
      const legacyDiwali = payment.createdAt.getTime() < DIWALI_ENTITLEMENT_CUTOFF.getTime();
      if (legacyDiwali && includesDiwaliPdf(plan) && !existing.diwaliPdf) {
        updates.diwaliPdf = true;
      }

      [reading] = await db
        .update(readings)
        .set(updates)
        .where(eq(readings.id, payment.readingId))
        .returning();
    }
  }

  // Vision palm analysis is a Pro benefit: run it once, at the moment a
  // verified payment unlocks Pro (free readings never trigger a vision call).
  // Best-effort — a vision outage must never roll back the unlock.
  if (reading && proUnlockedNow && !reading.palmFeatures && reading.palmImage) {
    try {
      const features = await analyzePalmImageForReading(reading.palmImage, true);
      if (features) {
        const [updated] = await db
          .update(readings)
          .set({ palmFeatures: features })
          .where(eq(readings.id, reading.id))
          .returning();
        if (updated) reading = updated;
      }
    } catch (error) {
      console.error("[palm-vision] post-unlock analysis failed (report stays seeded):", error instanceof Error ? error.message : error);
    }
  }

  let membershipUntil: Date | null = null;
  if (plan === "membership") {
    const userId = payment.userId ?? reading?.userId ?? null;
    if (userId) {
      const [user] = await db
        .select({ until: users.membershipUntil })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      membershipUntil = extendMembership(user?.until ?? null);
      await db.update(users).set({ membershipUntil }).where(eq(users.id, userId));
    }
  }

  // Send the report link only on the first successful fulfilment, only when
  // this payment actually unlocked Pro, and only for plans that include it.
  // Free users never reach this path.
  if (firstPayment && reading && proUnlockedNow) {
    void sendProReportWhatsApp({
      phone: payment.customerPhone,
      name: reading.fullName,
      readingId: reading.id,
    }).catch((error) => {
      console.error(
        "[whatsapp] report delivery failed (payment stays unlocked):",
        error instanceof Error ? error.message : error,
      );
    });
  }

  // Pro users get 200 AI chat tokens (20 messages instead of 50 minutes).
  if (firstPayment && proUnlockedNow && reading?.userId) {
    try {
      const [u] = await db
        .select({ balance: users.tokenBalance })
        .from(users)
        .where(eq(users.id, reading.userId))
        .limit(1);
      const before = u?.balance ?? 0;
      await db.insert(tokenLedger).values({
        userId: reading.userId,
        delta: 200,
        reason: "pro_bonus",
        balanceAfter: before + 200,
        readingId: reading.id,
        metadata: { note: "Pro report unlocked — 200 AI tokens bonus" },
      } as any);
      await db
        .update(users)
        .set({ tokenBalance: sql`${users.tokenBalance} + 200` })
        .where(eq(users.id, reading.userId));
    } catch {
      // Token bonus failure must never roll back a verified payment.
      console.error("[tokens] Pro bonus grant failed for user", reading.userId);
    }
  }

  // New buyer (or membership): refresh the sheet so the Pro tab and the
  // Free tab's Plan Status are correct without waiting for a manual sync.
  if (firstPayment) scheduleSheetRefresh();

  if (!reading && plan !== "membership") return null;
  return { reading, plan, orderId: payment.orderId, membershipUntil };
}
