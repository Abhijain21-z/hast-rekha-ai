/**
 * GET /api/readings/[id]/palm
 *
 * Streams the palm photo for a reading as raw image bytes instead of shipping
 * the base64 data URL inside the reading JSON (that payload was re-reading
 * ~1.5 MB from Neon on every page view and exhausted the free-plan transfer).
 *
 * The id is the unguessable reading UUID, same access model as the reading
 * page itself. Content never changes for an id, so the response is immutable
 * and Vercel's CDN caches it — Neon is read once per image, not per visit.
 */
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });

  const [row] = await db
    .select({ palmImage: readings.palmImage, updatedAt: readings.updatedAt })
    .from(readings)
    .where(eq(readings.id, id))
    .limit(1);

  const data = row?.palmImage;
  if (!data || !data.startsWith("data:image/")) return new Response("Not found", { status: 404 });

  const comma = data.indexOf(",");
  const meta = data.slice(5, comma); // e.g. image/jpeg;base64
  const mime = meta.split(";")[0] || "image/jpeg";
  const isBase64 = meta.includes("base64");
  const payload = data.slice(comma + 1);
  const bytes = isBase64 ? Buffer.from(payload, "base64") : Buffer.from(decodeURIComponent(payload), "utf8");

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Content-Length": String(bytes.length),
      // Immutable: a reading's photo never changes for a given id (replacing it
      // updates updatedAt, and the client cache-busts with ?v=...).
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}

export async function HEAD(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const res = await GET(req, ctx);
  return new Response(null, { status: res.status, headers: res.headers });
}
