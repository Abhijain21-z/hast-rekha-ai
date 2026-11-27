import { pool } from "@/db";

/**
 * Palm photos are the only large column in the database (~100 KB each, and the
 * site creates dozens a day). Keeping them forever would fill the 500 MB free
 * tier in a few months, so photos older than the retention window are dropped.
 *
 * This does NOT change any report: the reading keeps its `palm_seed`, and every
 * section is derived from that seed. Only the photo itself disappears from the
 * reading page and the PDF.
 */
export async function purgeOldPalmImages(days = 25, dryRun = false): Promise<number> {
  const interval = `${Math.max(1, Math.floor(days))} days`;

  if (dryRun) {
    const { rows } = await pool.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM readings
       WHERE palm_image IS NOT NULL AND created_at < now() - $1::interval`,
      [interval],
    );
    return rows[0]?.n ?? 0;
  }

  const res = await pool.query(
    `UPDATE readings SET palm_image = NULL
     WHERE palm_image IS NOT NULL AND created_at < now() - $1::interval`,
    [interval],
  );
  return res.rowCount ?? 0;
}
