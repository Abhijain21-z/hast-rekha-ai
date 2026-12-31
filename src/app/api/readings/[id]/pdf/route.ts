import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { toReadingDTO } from "@/lib/dto";
import { ensureAdvanced } from "@/lib/astro/hydrate";
import { generateReportPdf } from "@/lib/report-pdf";
import { analyzePalmImageForReading } from "@/lib/palm-vision";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/readings/[id]/pdf
 *
 * The paid Pro report as a real PDF download. The gate is the server-side
 * `premium` flag, never a client prop: a reading that has not been unlocked
 * answers 402 and no PDF bytes are generated.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const [row] = await db.select().from(readings).where(eq(readings.id, id)).limit(1);
  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!row.premium) {
    return NextResponse.json({ error: "Payment required" }, { status: 402 });
  }

  try {
    // Pro-only vision: if this paid reading has no stored analysis yet (e.g.
    // paid before the Pro-gate, or the unlock-time call failed), run it now
    // so the PDF uses the real palm features. Best-effort, never blocks.
    if (!row.palmFeatures && row.palmImage) {
      const features = await analyzePalmImageForReading(row.palmImage, true);
      if (features) {
        await db.update(readings).set({ palmFeatures: features }).where(eq(readings.id, id));
        row.palmFeatures = features;
      }
    }
    const reading = { ...toReadingDTO({ ...row, result: ensureAdvanced(row) }), palmImage: row.palmImage };
    const pdfBytes = await generateReportPdf(reading);
    const safeName = row.fullName.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "report";
    // HTTP headers are ByteStrings: a Devanagari filename here throws before the
    // PDF is sent, so the visible filename stays ASCII and the UTF-8 original
    // rides along in RFC 5987 `filename*`.
    const asciiName =
      safeName
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Za-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "report";
    const utf8Name = encodeURIComponent(`hast-rekha-vaidik-report-${safeName}.pdf`).replace(
      /['()]/g,
      (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
    );

    return new Response(new Blob([Buffer.from(pdfBytes)]), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="hast-rekha-vaidik-report-${asciiName}.pdf"; filename*=UTF-8''${utf8Name}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[reading-pdf] generation failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
