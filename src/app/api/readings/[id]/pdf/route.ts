import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { toReadingDTO } from "@/lib/dto";
import { ensureAdvanced } from "@/lib/astro/hydrate";
import { generateReportPdf } from "@/lib/report-pdf";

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
    const reading = { ...toReadingDTO({ ...row, result: ensureAdvanced(row) }), palmImage: row.palmImage };
    const pdfBytes = await generateReportPdf(reading);
    const safeName = row.fullName.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "report";

    return new Response(new Blob([Buffer.from(pdfBytes)]), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="hast-rekha-vaidik-report-${safeName}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[reading-pdf] generation failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
