import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  getConversation,
  setConversationAi,
  toInboxConversation,
} from "@/lib/whatsapp-inbox";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** POST /api/admin/inbox/ai { conversationId, enabled } */
export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    conversationId?: unknown;
    enabled?: unknown;
  } | null;
  const conversationId =
    typeof body?.conversationId === "string" ? body.conversationId : "";
  const enabled = body?.enabled;

  if (!UUID_RE.test(conversationId)) {
    return NextResponse.json({ error: "invalid conversation id" }, { status: 400 });
  }
  if (typeof enabled !== "boolean") {
    return NextResponse.json({ error: "enabled must be a boolean" }, { status: 400 });
  }

  const updated = await setConversationAi(conversationId, enabled);
  if (!updated) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const full = await getConversation(conversationId);
  return NextResponse.json({
    conversation: toInboxConversation(full ?? updated),
  });
}
