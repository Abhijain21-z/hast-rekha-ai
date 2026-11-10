import { desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { readings, users } from "@/db/schema";

export interface ProUserShowcase {
  name: string;
  city: string;
}

/**
 * Real Pro/Ultra buyers for the /pro-users trust page. One row per reading
 * that has been unlocked to Pro or Ultra. Names are masked by the component;
 * only the city (from the reading's place) is shown in the clear. A DB
 * hiccup returns an empty array so the page still renders its fallback.
 */
export async function listProUsersForShowcase(limit = 24): Promise<ProUserShowcase[]> {
  try {
    const rows = await db
      .select({
        name: readings.fullName,
        city: readings.placeName,
        createdAt: readings.createdAt,
      })
      .from(readings)
      .leftJoin(users, eq(users.id, readings.userId))
      .where(or(eq(readings.premium, true), eq(readings.ultra, true)))
      .orderBy(desc(readings.createdAt))
      .limit(limit);

    const seen = new Set<string>();
    const out: ProUserShowcase[] = [];
    for (const r of rows) {
      const city = (r.city ?? "").split(",")[0]?.trim() || "";
      const name = (r.name ?? "").trim() || "Reader";
      const key = `${name.toLowerCase()}|${city.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ name, city });
    }
    return out;
  } catch {
    return [];
  }
}
