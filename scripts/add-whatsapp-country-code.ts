import { db } from "@/db";
import { readings } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { normalizeWhatsAppPhone } from "@/lib/whatsapp";

async function main() {
  // Find all readings where whatsappPhone does NOT start with +
  const rows = await db
    .select({ id: readings.id, whatsappPhone: readings.whatsappPhone })
    .from(readings)
    .where(sql`${readings.whatsappPhone} IS NOT NULL AND ${readings.whatsappPhone} != '' AND ${readings.whatsappPhone} NOT LIKE '+%'`);

  console.log(`Found ${rows.length} numbers without country code`);

  let updated = 0;
  let skipped = 0;
  for (const row of rows) {
    const normalized = normalizeWhatsAppPhone(row.whatsappPhone);
    if (!normalized) {
      skipped += 1;
      continue;
    }
    const phone = `+${normalized}`;
    await db
      .update(readings)
      .set({ whatsappPhone: phone })
      .where(eq(readings.id, row.id));
    updated += 1;
    console.log(`Updated ${row.id}: ${phone}`);
  }

  console.log(`Done. updated=${updated} skipped=${skipped}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
