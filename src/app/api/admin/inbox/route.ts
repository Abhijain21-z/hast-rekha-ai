import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  getConversation,
  listConversations,
  listMessages,
  toInboxConversation,
  toInboxMessage,
} from "@/lib/whatsapp-inbox";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/admin/inbox
 *   -> conversation list
 * GET /api/admin/inbox?conversationId=<uuid>
 *   -> one conversation + its last 200 messages
 *
 * Auth: x-admin-key header (the page passes ?key= to the client, which sends
 * the header on every request).
 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const conversationId = url.searchParams.get("conversationId");

  if (conversationId) {
    if (!UUID_RE.test(conversationId)) {
      return NextResponse.json({ error: "invalid conversation id" }, { status: 400 });
    }
    const [conversation, messages] = await Promise.all([
      getConversation(conversationId),
      listMessages(conversationId),
    ]);
    if (!conversation) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({
      conversation: toInboxConversation(conversation),
      messages: messages.map(toInboxMessage),
      serverTime: new Date().toISOString(),
    });
  }

  const conversations = await listConversations();
  return NextResponse.json({
    conversations: conversations.map(toInboxConversation),
    serverTime: new Date().toISOString(),
  });
}
