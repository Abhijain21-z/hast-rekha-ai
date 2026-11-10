import { NextResponse } from "next/server";
import { sendProReminder } from "@/lib/pro-reminder";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/**
 * POST /api/readings/[id]/remind
 *
 * The reading page calls this once, ten minutes after the reading was created,
 * while the report is still locked. The server decides everything: consent,
 * phone, age, entitlement and duplicate sends. A guest tab cannot trigger a
 * message for a paid reader, and a stale timer cannot send twice.
 */
export async function POST(_req: Request, { params }: Ctx) {
  const { id } = await params;

  try {
    const result = await sendProReminder(id);
    if (result.reason === "invalid_id" || result.reason === "not_found") {
      return NextResponse.json(result, { status: 404 });
    }
    if (result.reason === "send_failed" || result.reason === "not_configured") {
      // Not an error for the reader: the page simply stays quiet.
      return NextResponse.json(result, { status: 200 });
    }
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        sent: false,
        reason: "send_failed",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
