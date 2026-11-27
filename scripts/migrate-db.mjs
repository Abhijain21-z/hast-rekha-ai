// One-shot data migration: source Postgres-compatible DB -> Neon.
// Usage:
//   node migrate-db.mjs <SRC_URL> <DST_URL> [--wipe] [--strip-old-images DAYS]
//
// --wipe: drop every table in the destination first (fresh start).
// --strip-old-images DAYS: during copy, null out readings.palm_image for rows
//   older than DAYS (keeps the report/result; frees the ~370 MB of base64).
// Copies every public table in FK-dependency order, insert-only
// (ON CONFLICT DO NOTHING), so it can be re-run safely.
import { Client } from "pg";

const argv = process.argv.slice(2);
const [srcUrl, dstUrl] = argv.filter((a) => !a.startsWith("--"));
const wipe = argv.includes("--wipe");
const stripIdx = argv.indexOf("--strip-old-images");
const stripDays = stripIdx >= 0 ? Number(argv[stripIdx + 1]) : null;
if (!srcUrl || !dstUrl) {
  console.error("usage: node migrate-db.mjs <SRC_URL> <DST_URL> [--wipe] [--strip-old-images DAYS]");
  process.exit(1);
}
const stripCutoff =
  stripDays && stripDays > 0 ? new Date(Date.now() - stripDays * 86400000) : null;

const ssl = { rejectUnauthorized: false };

async function connect(url) {
  const c = new Client({ connectionString: url, ssl });
  await c.connect();
  return c;
}

async function listTables(c) {
  const res = await c.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY 1"
  );
  return res.rows.map((r) => r.table_name);
}

async function columnsOf(c, table) {
  const res = await c.query(
    `SELECT column_name, data_type, is_nullable, column_default
     FROM information_schema.columns
     WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position`,
    [table]
  );
  return res.rows;
}

async function pkColumns(c, table) {
  const res = await c.query(
    `SELECT a.attname AS col
     FROM pg_index i
     JOIN pg_class c ON c.oid = i.indrelid
     JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum = ANY(i.indkey)
     JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE i.indisprimary AND c.relname = $1 AND n.nspname = 'public'
     ORDER BY a.attnum`,
    [table]
  );
  return res.rows.map((r) => r.col);
}

/**
 * Create a destination table that exists in the source but not in the
 * destination (e.g. legacy tables). Columns + PK + defaults only; FKs and
 * secondary indexes are skipped on purpose — this is a one-time data copy.
 */
async function ensureTable(src, dst, table) {
  // column types + defaults from the source via pg_catalog
  const typed = await src.query(
    `SELECT a.attname AS name, pg_catalog.format_type(a.atttypid, a.atttypmod) AS type,
            a.attnotnull AS notnull, pg_get_expr(ad.adbin, ad.adrelid) AS def
     FROM pg_class c
     JOIN pg_namespace n ON n.oid = c.relnamespace
     JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
     LEFT JOIN pg_attrdef ad ON ad.adrelid = a.attrelid AND ad.adnum = a.attnum
     WHERE c.relname = $1 AND n.nspname = 'public'
     ORDER BY a.attnum`,
    [table]
  );
  if (!typed.rows.length) throw new Error(`source table ${table} not found via pg_catalog`);
  const pk = await pkColumns(src, table);
    const colDefs = typed.rows.map((r) => {
    // Legacy CockroachDB json columns can carry values Postgres's json/jsonb
    // parser rejects; copy them as TEXT so nothing is lost. CRDB "string" is
    // Postgres "text".
    const type = r.type.startsWith("json") ? "text" : r.type.replace(/\bstring\b/gi, "text");
    // CRDB default expressions can carry "::string" casts Postgres rejects.
    const def = r.def ? String(r.def).replace(/::string\b/gi, "::text") : "";
    return `"${r.name}" ${type}${r.notnull ? " NOT NULL" : ""}${def ? ` DEFAULT ${def}` : ""}`;
  });
  if (pk.length) colDefs.push(`PRIMARY KEY (${pk.map((c) => `"${c}"`).join(", ")})`);
  await dst.query(`CREATE TABLE IF NOT EXISTS "${table}" (${colDefs.join(", ")})`);
}

async function fks(c) {
  const res = await c.query(`
    SELECT
      tc.table_name AS child,
      ccu.table_name AS parent
    FROM information_schema.table_constraints tc
    JOIN information_schema.constraint_column_usage ccu
      ON tc.constraint_name = ccu.constraint_name
     AND tc.table_schema = ccu.table_schema
    WHERE tc.table_schema = 'public'
      AND tc.constraint_type = 'FOREIGN KEY'
      AND ccu.table_name <> tc.table_name
  `);
  return res.rows;
}

// Topological order: parents before children.
function topoOrder(tables, fkRows) {
  const deps = new Map(tables.map((t) => [t, new Set()]));
  for (const fk of fkRows) {
    if (deps.has(fk.child) && deps.has(fk.parent)) deps.get(fk.child).add(fk.parent);
  }
  const done = new Set();
  const order = [];
  let pending = [...tables];
  while (pending.length) {
    const ready = pending.filter((t) => [...deps.get(t)].every((d) => done.has(d)));
    if (!ready.length) { order.push(...pending); break; } // circular FKs — best effort
    order.push(...ready);
    ready.forEach((t) => done.add(t));
    pending = pending.filter((t) => !done.has(t));
  }
  return order;
}

async function copyTable(src, dst, table, dstTables) {
  const srcColsRes = await columnsOf(src, table);
  const srcCols = srcColsRes.map((r) => r.column_name);

  // Destination columns: intersect so legacy source columns don't break inserts.
  let cols = srcCols;
  const destHas = dstTables.has(table);
  if (destHas) {
    const dstCols = new Set((await columnsOf(dst, table)).map((r) => r.column_name));
    const missing = srcCols.filter((c) => !dstCols.has(c));
    if (missing.length) {
      console.log(`  (skipping ${table}.${missing.join(", ")} — not in destination schema)`);
      cols = srcCols.filter((c) => dstCols.has(c));
    }
  }
  if (!cols.length) return { total: 0, inserted: 0, stripped: 0 };

  const colList = cols.map((c) => `"${c}"`).join(", ");
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");

  const rowsRes = await src.query(`SELECT ${cols.map((c) => `"${c}"`).join(", ")} FROM "${table}"`);
  const rows = rowsRes.rows;
  let inserted = 0;
  let stripped = 0;
  // Multi-row batches: far fewer round trips than one INSERT per row.
  const BATCH = 20;
  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    let p = 0;
    const tuples = [];
    const values = [];
    for (const row of batch) {
      let rowValues = cols.map((c) => row[c]);
      // Photo strip: old readings keep their report, lose the base64 image.
      if (stripCutoff && table === "readings" && row.palm_image) {
        const at = row.created_at ? new Date(row.created_at) : null;
        if (at && at < stripCutoff) {
          rowValues = cols.map((c) => (c === "palm_image" ? null : row[c]));
          stripped++;
        }
      }
      tuples.push(`(${cols.map(() => `$${++p}`).join(", ")})`);
      values.push(...rowValues);
    }
    try {
      const r = await dst.query(
        `INSERT INTO "${table}" (${cols.map((c) => `"${c}"`).join(", ")})
         VALUES ${tuples.join(", ")}
         ON CONFLICT DO NOTHING`,
        values
      );
      inserted += r.rowCount;
    } catch (e) {
      // Fall back to one-by-one so a single bad row doesn't lose the batch.
      for (const row of batch) {
        let rowValues = cols.map((c) => row[c]);
        try {
          const r = await dst.query(
            `INSERT INTO "${table}" (${cols.map((c) => `"${c}"`).join(", ")})
             VALUES (${cols.map((_, j) => `$${j + 1}`).join(", ")})
             ON CONFLICT DO NOTHING`,
            rowValues
          );
          inserted += r.rowCount;
        } catch (e2) {
          console.error(`  ! ${table}: ${e2.message.slice(0, 140)}`);
        }
      }
    }
  }
  return { total: rows.length, inserted, stripped };
}

const src = await connect(srcUrl);
const dst = await connect(dstUrl);

try {
  const tables = await listTables(src);
  const fkRows = await fks(src);
  const order = topoOrder(tables, fkRows);
  console.log("order:", order.join(" -> "));

  const dstTables = new Set(await listTables(dst));
  for (const t of order) {
    if (!dstTables.has(t)) {
      console.log(`creating missing table in destination: ${t}`);
      await ensureTable(src, dst, t);
      dstTables.add(t);
    }
  }

  if (wipe) {
    console.log("wiping destination…");
    await dst.query(`
      DO $$ DECLARE r RECORD; BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname='public') LOOP
          EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `);
  }

  for (const t of order) {
    const { total, inserted, stripped } = await copyTable(src, dst, t, dstTables);
    console.log(`${t}: ${inserted}/${total} rows copied${stripped ? `, old photos stripped: ${stripped}` : ""}`);
  }

  // Post-copy photo-strip summary + destination size
  if (stripCutoff) {
    const s = await dst.query(
      `SELECT count(*)::int AS n FROM readings WHERE palm_image IS NOT NULL`
    );
    console.log(`readings still carrying an image: ${s.rows[0].n}`);
  }
  const size = await dst.query(
    `SELECT pg_size_pretty(pg_database_size(current_database())) AS size`
  );
  console.log(`destination DB size: ${size.rows[0].size}`);

  // Verify: destination counts
  console.log("\nverification (dst counts):");
  for (const t of order) {
    const n = await dst.query(`SELECT count(*)::int AS n FROM "${t}"`);
    console.log(`${t}: ${n.rows[0].n}`);
  }
} finally {
  await src.end().catch(() => {});
  await dst.end().catch(() => {});
}
