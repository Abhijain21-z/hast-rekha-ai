// Fast palm_seed backfill: only pulls the first 4000 chars of each image
// (that is all hashString() uses) instead of the full ~1.2 MB data URL.
// Usage: node scripts/backfill-palm-seed-fast.mjs <DATABASE_URL>
import { Client } from "pg";

const ssl = { rejectUnauthorized: false };
const url = process.argv[2];
if (!url) {
  console.error("usage: node scripts/backfill-palm-seed-fast.mjs <DATABASE_URL>");
  process.exit(1);
}

// Identical to hashString() in src/lib/content.ts.
function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

(async () => {
  const c = new Client({ connectionString: url, ssl, connectionTimeoutMillis: 30000 });
  await c.connect();
  await c.query("ALTER TABLE readings ADD COLUMN IF NOT EXISTS palm_seed integer");
  // hashString() returns unsigned 32-bit values (up to 4294967295), which do
  // not fit in Postgres integer. Widen to bigint.
  await c.query("ALTER TABLE readings ALTER COLUMN palm_seed TYPE bigint");
  console.log("column ready");

  const { rows } = await c.query(
    "SELECT id, left(palm_image, 4000) AS head, length(palm_image) AS len FROM readings WHERE palm_image IS NOT NULL AND palm_seed IS NULL"
  );
  console.log("rows to backfill:", rows.length);

  let done = 0;
  for (const r of rows) {
    const seed = hashString(r.head + r.len);
    await c.query("UPDATE readings SET palm_seed = $1 WHERE id = $2", [seed, r.id]);
    done++;
    if (done % 100 === 0) console.log("  ", done);
  }
  const check = await c.query("SELECT COUNT(*)::int total, COUNT(palm_seed)::int seeded FROM readings WHERE palm_image IS NOT NULL");
  console.log("verify:", JSON.stringify(check.rows[0]));
  await c.end();
})().catch((e) => {
  console.error("FAILED:", e.message.slice(0, 300));
  process.exit(1);
});
