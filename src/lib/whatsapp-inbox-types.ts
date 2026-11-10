/**
 * Shared shapes for the WhatsApp Live Inbox API and UI.
 *
 * Keep this file free of database/server imports: the client component imports
 * these types directly.
 */

export type WhatsAppDirection = "inbound" | "outbound";
export type WhatsAppSender = "user" | "ai" | "admin" | "system" | "make";
export type WhatsAppMessageStatus = "received" | "sent" | "delivered" | "read" | "failed";

export interface InboxConversation {
  id: string;
  waId: string;
  phone: string | null;
  name: string | null;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  lastMessageDirection: WhatsAppDirection | null;
  unreadCount: number;
  aiEnabled: boolean;
  aiPausedUntil: string | null;
  optedOut: boolean;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InboxMessage {
  id: string;
  conversationId: string;
  providerMessageId: string | null;
  direction: WhatsAppDirection;
  sender: WhatsAppSender;
  messageType: string;
  body: string | null;
  templateName: string | null;
  status: WhatsAppMessageStatus;
  error: string | null;
  createdAt: string;
  statusUpdatedAt: string | null;
}

export interface InboxListResponse {
  conversations: InboxConversation[];
  serverTime: string;
}

export interface InboxThreadResponse {
  conversation: InboxConversation;
  messages: InboxMessage[];
  serverTime: string;
}

export interface InboxSendResponse {
  message: InboxMessage;
  conversation: InboxConversation;
}
