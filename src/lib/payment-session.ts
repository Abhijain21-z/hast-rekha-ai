/**
 * Shared payment-session helpers.
 *
 * A verified payment signs the payer back in by phone (or by the account that
 * already owns the payment). This keeps a paid report reachable even for
 * readings created before phone-first accounts existed: the return page, the
 * report link and the dashboard all share the same session.
 */
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments, readings, users } from "@/db/schema";
import {
  createSession,
  getCurrentUser,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { findOrCreatePhoneUser } from "@/lib/phone-account";

export type PaymentRow = typeof payments.$inferSelect;

export async function sessionForPayment(payment: PaymentRow) {
  const current = await getCurrentUser().catch(() => null);
  if (current) return null;

  let userId = payment.userId;
  let name = "";
  if (payment.readingId) {
    const [reading] = await db
      .select({ fullName: readings.fullName, userId: readings.userId })
      .from(readings)
      .where(eq(readings.id, payment.readingId))
      .limit(1);
    name = reading?.fullName ?? "";
    if (!userId) userId = reading?.userId ?? null;
  }

  if (!userId && payment.customerPhone) {
    const user = await findOrCreatePhoneUser({ phone: payment.customerPhone, name });
    userId = user.id;
  }
  if (!userId) return null;

  // Make sure the paid reading belongs to the account, not to a guest row.
  if (payment.readingId) {
    await db
      .update(readings)
      .set({ userId, updatedAt: new Date() })
      .where(and(eq(readings.id, payment.readingId), isNull(readings.userId)));
  }

  const [account] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
  if (!account) return null;
  return createSession(userId);
}

export function paidResponse(
  body: Record<string, unknown>,
  session: Awaited<ReturnType<typeof sessionForPayment>>,
) {
  const res = NextResponse.json({ status: "PAID", ...body });
  if (session) {
    res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
  }
  return res;
}
