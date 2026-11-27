// Catch-up sync between any two Postgres DBs (insert-only, safe to re-run).
// Usage: node scripts/sync-delta-args.mjs <SRC_URL> <DST_URL> [CUTOFF_ISO]
// Copies rows newer than the cutoff (default: end of the Cockroach migration).
import { Client } from "pg";

const ssl = { rejectUnauthorized: false };
const [SRC_URL, DST_URL, cutoffArg] = process.argv.slice(2);
const cutoff = cutoffArg ? new Date(cutoffArg) : new Date("2026-11-10T21:05:11Z");
if (!SRC_URL || !DST_URL) {
  console.error("usage: node scripts/sync-delta-args.mjs <SRC_URL> <DST_URL> [CUTOFF_ISO]");
  process.exit(1);
}

const TABLES = [
  "users",
  "readings",
  "payments",
  "sessions",
  "token_ledger",
  "whatsapp_messages",
  "whatsapp_daily_sends",
  "whatsapp_subscribers",
  "whatsapp_conversations",
  "outreach_sends",
  "outreach_sync_runs",
  "chat_wallets",
  "whatsapp_chat_history",
  "birth_profiles",
  "contact_messages",
  "reviews",
];

const src = new Client({ connectionString: SRC_URL, ssl });
const dst = new Client({ connectionString: DST_URL, ssl });
await src.connect();
await dst.connect();

for (const t of TABLES) {
  try {
    const dstCols = (
      await dst.query(
        `SELECT column_name FROM information_schema.columns
         WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position`,
        [t]
      )
    ).rows.map((r) => r.column_name);
    if (!dstCols.length) {
      console.log(`${t}: missing in destination, skipped`);
      continue;
    }
    const hasCreatedAt = dstCols.includes("created_at");
    const cols = dstCols.map((c) => `"${c}"`);
    const rows = (
      await src.query(
        hasCreatedAt
          ? `SELECT ${cols.join(", ")} FROM ${t} WHERE created_at > $1 ORDER BY created_at`
          : `SELECT ${cols.join(", ")} FROM ${t}`,
        hasCreatedAt ? [cutoff] : []
      )
    ).rows;
    let inserted = 0;
    for (const row of rows) {
      const vals = cols.map((_, i) => `$${i + 1}`);
      const r = await dst.query(
        `INSERT INTO ${t} (${cols.join(", ")}) VALUES (${vals.join(", ")}) ON CONFLICT DO NOTHING`,
        cols.map((c) => row[c.replace(/"/g, "")])
      );
      inserted += r.rowCount ?? 0;
    }
    console.log(`${t}: ${rows.length} newer rows found, ${inserted} inserted`);
  } catch (e) {
    console.log(`${t}: ERR ${e.message.slice(0, 120)}`);
  }
}

await src.end();
await dst.end();
