import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteConversation } from "@/lib/whatsapp-inbox";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * POST /api/admin/inbox/delete { conversationId }
 *
 * Admin-only cleanup for test/spam chats. Messages cascade with the
 * conversation, and the AI's short-term history for that phone is cleared.
 */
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

  const deleted = await deleteConversation(conversationId);
  if (!deleted) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, conversationId });
}
