import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Runtime database URL.
 *
 * `DATABASE_URL_TX` points at the Supabase transaction pooler (port 6543). It is
 * preferred in production because the session pooler (port 5432) caps the whole
 * project at 15 server connections, and every warm Vercel function holds its own
 * pool — a handful of concurrent page loads is enough to exhaust it and every
 * query then fails with `EMAXCONNSESSION`.
 *
 * The transaction pooler multiplexes many short-lived clients onto far fewer
 * server connections, which is what serverless functions need. Build-time
 * migrations keep using `DATABASE_URL` (scripts/migrate.mjs) because DDL is
 * easier to reason about on a dedicated connection.
 */
const databaseUrl = process.env.DATABASE_URL_TX || process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

// Local Postgres needs no SSL; hosted providers (Neon, Supabase, Vercel Postgres) require it.
const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    // Keep each function's footprint small: two connections is enough to serve
    // overlapping queries, and idle ones are released quickly so the pooler can
    // hand the server slot to another instance.
    max: isLocal ? 10 : 2,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
    // Let a frozen/teardown function exit without waiting on idle sockets.
    allowExitOnIdle: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
