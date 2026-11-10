import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { markConversationRead } from "@/lib/whatsapp-inbox";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** POST /api/admin/inbox/read { conversationId } */
export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    conversationId?: unknown;
  } | null;
  const conversationId =
    typeof body?.conversationId === "string" ? body.conversationId : "";

  if (!UUID_RE.test(conversationId)) {
    return NextResponse.json({ error: "invalid conversation id" }, { status: 400 });
  }

  await markConversationRead(conversationId);
  return NextResponse.json({ ok: true });
}
