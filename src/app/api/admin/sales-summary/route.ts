import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { isAdminKey } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/admin/sales-summary
 *
 * Owner-only sales counter. Returns one row per day + plan + status + payment
 * method + free-report pattern for the last `days` (default 30), plus all-time
 * totals, a per-pattern conversion table and the latest payment timestamp. No
 * customer name, phone or order id leaves this route.
 *
 * Auth: x-admin-key header or ?key= query param (same owner key as the other
 * admin endpoints). `?days=7` narrows the window; max 90.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const adminOk =
    isAdminKey(req.headers.get("x-admin-key")) || isAdminKey(url.searchParams.get("key"));
  if (!adminOk) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const requested = Number(url.searchParams.get("days") ?? 30);
  const days = Number.isFinite(requested) ? Math.min(90, Math.max(1, Math.floor(requested))) : 30;

  const daily = await db.execute(sql`
    select
      to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day,
      plan,
      status,
      case when order_id like 'hr_upi_%' then 'upi_direct' else 'gateway' end as flow,
      coalesce(payment_method, 'none') as payment_method,
      coalesce(raw->>'pattern', 'unknown') as pattern,
      count(*)::int as count,
      coalesce(sum(amount), 0)::int as amount
    from payments
    where created_at >= now() - (${days}::int * interval '1 day')
    group by 1, 2, 3, 4, 5, 6
    order by 1 desc, 2 asc, 3 asc
  `);

  const patterns = await db.execute(sql`
    select
      coalesce(raw->>'pattern', 'unknown') as pattern,
      count(*)::int as attempts,
      count(*) filter (where status = 'paid')::int as paid,
      coalesce(sum(amount) filter (where status = 'paid'), 0)::int as paid_amount
    from payments
    where created_at >= now() - (${days}::int * interval '1 day')
    group by 1
    order by paid desc, attempts desc
  `);

  const totals = await db.execute(sql`
    select
      count(*)::int as total_payments,
      count(*) filter (where status = 'paid')::int as paid_count,
      count(*) filter (where status = 'created')::int as created_count,
      count(*) filter (where status = 'failed')::int as failed_count,
      coalesce(sum(amount) filter (where status = 'paid'), 0)::int as paid_amount,
      max(created_at) as last_payment_at,
      max(created_at) filter (where status = 'paid') as last_paid_at
    from payments
  `);

  const recent = await db.execute(sql`
    select
      to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') as at,
      plan,
      status,
      case when order_id like 'hr_upi_%' then 'upi_direct' else 'gateway' end as flow,
      amount
    from payments
    order by created_at desc
    limit 25
  `);

  return NextResponse.json({
    ok: true,
    days,
    daily: daily.rows,
    patterns: patterns.rows,
    totals: totals.rows[0] ?? null,
    recent: recent.rows,
    // Non-secret diagnostics: which checkout the server is configured for.
    checkout: {
      upiDirect: process.env.NEXT_PUBLIC_UPI_DIRECT_ENABLED !== "0",
      cashfreeConfigured: Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY),
      cashfreeEnv: process.env.CASHFREE_ENV ?? null,
      payuConfigured: Boolean(process.env.PAYU_MERCHANT_KEY && process.env.PAYU_SALT),
    },
  });
}
