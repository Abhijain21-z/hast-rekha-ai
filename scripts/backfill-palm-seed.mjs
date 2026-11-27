// Adds readings.palm_seed and backfills it from palm_image so the client can
// rebuild the exact same report without receiving the image.
// Usage: node scripts/backfill-palm-seed.mjs <DATABASE_URL>
import { Client } from "pg";

const ssl = { rejectUnauthorized: false };
const url = process.argv[2];
if (!url) {
  console.error("usage: node scripts/backfill-palm-seed.mjs <DATABASE_URL>");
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

const seedFor = (img) => hashString(img.slice(0, 4000) + img.length);

(async () => {
  const c = new Client({ connectionString: url, ssl, connectionTimeoutMillis: 30000 });
  await c.connect();
  await c.query("ALTER TABLE readings ADD COLUMN IF NOT EXISTS palm_seed integer");
  console.log("column ready");

  const { rows } = await c.query("SELECT id, palm_image FROM readings WHERE palm_image IS NOT NULL AND palm_seed IS NULL");
  console.log("rows to backfill:", rows.length);
  let done = 0;
  for (const r of rows) {
    const seed = seedFor(r.palm_image);
    await c.query("UPDATE readings SET palm_seed = $1 WHERE id = $2", [seed, r.id]);
    done++;
    if (done % 50 === 0) console.log("  ", done);
  }
  const check = await c.query("SELECT COUNT(*)::int n FROM readings WHERE palm_image IS NOT NULL AND palm_seed IS NULL");
  console.log("remaining without seed:", check.rows[0].n);
  const sample = await c.query("SELECT id, palm_seed, length(palm_image) AS img_len FROM readings WHERE palm_image IS NOT NULL ORDER BY created_at DESC LIMIT 3");
  console.log(JSON.stringify(sample.rows));
  await c.end();
})().catch((e) => {
  console.error("FAILED:", e.message.slice(0, 300));
  process.exit(1);
});
