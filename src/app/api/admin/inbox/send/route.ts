import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  getConversation,
  pauseConversationAi,
  recordOutboundMessage,
  toInboxConversation,
  toInboxMessage,
} from "@/lib/whatsapp-inbox";
import { appendChatHistory } from "@/lib/whatsapp-chat";
import { sendTextMessageToWaId } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** POST /api/admin/inbox/send { conversationId, text } */
export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    conversationId?: unknown;
    text?: unknown;
  } | null;
  const conversationId =
    typeof body?.conversationId === "string" ? body.conversationId : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!UUID_RE.test(conversationId)) {
    return NextResponse.json({ error: "invalid conversation id" }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ error: "message is empty" }, { status: 400 });
  }
  if (text.length > 4096) {
    return NextResponse.json(
      { error: "message is too long (max 4096 characters)" },
      { status: 400 },
    );
  }

  const conversation = await getConversation(conversationId);
  if (!conversation) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  let providerMessageId: string;
  try {
    providerMessageId = await sendTextMessageToWaId(conversation.waId, text);
  } catch (error) {
    const message = error instanceof Error ? error.message : "WhatsApp send failed";
    const failed = await recordOutboundMessage(conversation, {
      providerMessageId: null,
      sender: "admin",
      body: text,
      messageType: "text",
      status: "failed",
      error: message,
    }).catch(() => null);
    return NextResponse.json(
      {
        error: message,
        message: failed ? toInboxMessage(failed) : null,
        conversation: toInboxConversation(conversation),
      },
      { status: 502 },
    );
  }

  let message;
  try {
    message = await recordOutboundMessage(conversation, {
      providerMessageId,
      sender: "admin",
      body: text,
      messageType: "text",
      status: "sent",
    });
  } catch (error) {
    console.error(
      "[whatsapp-inbox] sent but could not save:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      {
        error:
          "Message was sent to WhatsApp but could not be saved. Refresh the inbox before retrying.",
        providerMessageId,
      },
      { status: 500 },
    );
  }

  // A manual reply takes over the conversation for 30 minutes so Gemini does
  // not talk over the owner. The AI toggle can resume it sooner.
  await pauseConversationAi(conversation.id, 30).catch((error) => {
    console.error(
      "[whatsapp-inbox] pause AI failed:",
      error instanceof Error ? error.message : error,
    );
  });
  await appendChatHistory(conversation.phone, "assistant", text);

  const updated = (await getConversation(conversation.id)) ?? conversation;
  return NextResponse.json({
    message: toInboxMessage(message),
    conversation: toInboxConversation(updated),
  });
}
