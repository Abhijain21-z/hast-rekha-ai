"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  CheckCheck,
  Clock,
  ExternalLink,
  Loader2,
  MessageCircle,
  Pause,
  Play,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import type {
  InboxConversation,
  InboxListResponse,
  InboxMessage,
  InboxSendResponse,
  InboxThreadResponse,
  WhatsAppMessageStatus,
} from "@/lib/whatsapp-inbox-types";

const POLL_LIST_MS = 4_000;
const POLL_THREAD_MS = 3_000;

async function inboxFetch<T>(
  url: string,
  adminKey: string,
  init?: RequestInit,
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  headers.set("x-admin-key", adminKey);

  const res = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})`);
  }
  return json as T;
}

function dateKeyIST(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function formatListTime(iso: string | null): string {
  if (!iso) return "";
  const key = dateKeyIST(iso);
  const today = dateKeyIST(new Date().toISOString());
  if (key === today) return formatTime(iso);
  const yesterday = dateKeyIST(new Date(Date.now() - 86_400_000).toISOString());
  if (key === yesterday) return "Yesterday";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
  }).format(new Date(iso));
}

function aiIsPaused(conversation: InboxConversation): boolean {
  if (!conversation.aiEnabled) return true;
  return Boolean(
    conversation.aiPausedUntil &&
      new Date(conversation.aiPausedUntil).getTime() > Date.now(),
  );
}

function displayName(conversation: InboxConversation): string {
  return conversation.name?.trim() || `+${conversation.waId}`;
}

function formatPhone(conversation: InboxConversation): string {
  if (conversation.phone && conversation.phone.length === 10) {
    return `+91 ${conversation.phone.slice(0, 5)} ${conversation.phone.slice(5)}`;
  }
  return `+${conversation.waId}`;
}

function initials(conversation: InboxConversation): string {
  const source = conversation.name?.trim();
  if (source) {
    return source
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }
  return conversation.waId.slice(-2);
}

function senderLabel(message: InboxMessage): string {
  if (message.sender === "admin") return "You";
  if (message.sender === "ai") return "AI";
  if (message.sender === "make") return "Make.com";
  if (message.sender === "system") return "System";
  return "User";
}

function StatusIcon({ status }: { status: WhatsAppMessageStatus }) {
  if (status === "failed") {
    return <AlertCircle className="h-3.5 w-3.5 text-red-300" />;
  }
  if (status === "read") {
    return <CheckCheck className="h-3.5 w-3.5 text-sky-300" />;
  }
  if (status === "delivered") {
    return <CheckCheck className="h-3.5 w-3.5 text-emerald-100/70" />;
  }
  if (status === "sent") {
    return <Check className="h-3.5 w-3.5 text-emerald-100/70" />;
  }
  return <Clock className="h-3.5 w-3.5 text-emerald-100/50" />;
}

function DateDivider({ iso }: { iso: string }) {
  return (
    <div className="my-4 flex items-center gap-3 px-2">
      <div className="h-px flex-1 bg-white/10" />
      <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
        {formatDate(iso)}
      </span>
      <div className="h-px flex-1 bg-white/10" />
    </div>
  );
}

function MessageBubble({ message }: { message: InboxMessage }) {
  const outbound = message.direction === "outbound";
  return (
    <div className={`flex ${outbound ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[86%] rounded-2xl px-3 py-2 text-sm shadow-sm md:max-w-[72%] ${
          outbound
            ? "rounded-br-md bg-[#005c4b] text-emerald-50"
            : "rounded-bl-md bg-[#202c33] text-slate-100"
        }`}
      >
        {outbound && (
          <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200/70">
            {senderLabel(message)}
          </p>
        )}
        {(message.templateName || message.messageType === "template") && (
          <span className="mb-1 inline-block rounded bg-black/20 px-1.5 py-0.5 text-[10px] text-emerald-100/80">
            {message.templateName ? `Template: ${message.templateName}` : "Template"}
          </span>
        )}
        <p className="whitespace-pre-wrap break-words leading-relaxed">
          {message.body || "[empty message]"}
        </p>
        {message.status === "failed" && message.error && (
          <p className="mt-1 text-[11px] text-red-200">{message.error}</p>
        )}
        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            outbound ? "text-emerald-100/60" : "text-slate-400"
          }`}
        >
          <span>{formatTime(message.createdAt)}</span>
          {outbound && <StatusIcon status={message.status} />}
        </div>
      </div>
    </div>
  );
}

export default function LiveInbox({ adminKey }: { adminKey: string }) {
  const [conversations, setConversations] = useState<InboxConversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<InboxConversation | null>(null);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const selectedIdRef = useRef<string | null>(null);
  const threadRequestRef = useRef(0);
  const listRequestRef = useRef(0);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const markRead = useCallback(
    async (conversationId: string) => {
      try {
        await inboxFetch<{ ok: boolean }>("/api/admin/inbox/read", adminKey, {
          method: "POST",
          body: JSON.stringify({ conversationId }),
        });
        setConversations((prev) =>
          prev.map((item) =>
            item.id === conversationId ? { ...item, unreadCount: 0 } : item,
          ),
        );
        setConversation((prev) =>
          prev && prev.id === conversationId ? { ...prev, unreadCount: 0 } : prev,
        );
      } catch {
        // Marking read is best-effort; never block the thread on it.
      }
    },
    [adminKey],
  );

  const loadConversations = useCallback(
    async (silent = false) => {
      const requestId = ++listRequestRef.current;
      if (!silent) setLoadingList(true);
      try {
        const data = await inboxFetch<InboxListResponse>("/api/admin/inbox", adminKey);
        if (requestId !== listRequestRef.current) return;
        setConversations(data.conversations);
        setError(null);
      } catch (err) {
        if (requestId !== listRequestRef.current) return;
        setError(err instanceof Error ? err.message : "Could not load conversations");
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [adminKey],
  );

  const loadThread = useCallback(
    async (conversationId: string, silent = false) => {
      const requestId = ++threadRequestRef.current;
      if (!silent) setLoadingThread(true);
      try {
        const data = await inboxFetch<InboxThreadResponse>(
          `/api/admin/inbox?conversationId=${encodeURIComponent(conversationId)}`,
          adminKey,
        );
        if (requestId !== threadRequestRef.current) return;
        setConversation(data.conversation);
        setMessages(data.messages);
        setError(null);
        if (data.conversation.unreadCount > 0) {
          void markRead(conversationId);
        }
      } catch (err) {
        if (requestId !== threadRequestRef.current) return;
        const message = err instanceof Error ? err.message : "Could not load this chat";
        if (message === "not found") {
          setSelectedId(null);
          setConversation(null);
          setMessages([]);
        }
        setError(message);
      } finally {
        if (!silent) setLoadingThread(false);
      }
    },
    [adminKey, markRead],
  );

  // Conversation list polling.
  useEffect(() => {
    void loadConversations();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadConversations(true);
      }
    }, POLL_LIST_MS);
    return () => window.clearInterval(timer);
  }, [loadConversations]);

  // Thread polling.
  useEffect(() => {
    if (!selectedId) {
      threadRequestRef.current += 1;
      setConversation(null);
      setMessages([]);
      return;
    }
    stickToBottomRef.current = true;
    setConversation(null);
    setMessages([]);
    setLoadingThread(true);
    void loadThread(selectedId);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadThread(selectedId, true);
      }
    }, POLL_THREAD_MS);
    return () => {
      window.clearInterval(timer);
      // A response for the old chat must never overwrite the new one.
      threadRequestRef.current += 1;
    };
  }, [selectedId, loadThread]);

  // Auto-select the newest chat on desktop only.
  useEffect(() => {
    if (selectedId || conversations.length === 0) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches
    ) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Keep the thread pinned to the newest message unless the owner scrolled up.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages.length, selectedId]);

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((item) =>
      [item.name, item.phone, item.waId, item.lastMessagePreview]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query)),
    );
  }, [conversations, search]);

  const unreadTotal = useMemo(
    () => conversations.reduce((sum, item) => sum + item.unreadCount, 0),
    [conversations],
  );

  const retry = () => {
    void loadConversations();
    if (selectedId) void loadThread(selectedId);
  };

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !conversation || sending) return;
    const targetConversationId = conversation.id;

    setSending(true);
    setError(null);
    const tempId = `temp-${Date.now()}`;
    const optimistic: InboxMessage = {
      id: tempId,
      conversationId: targetConversationId,
      providerMessageId: null,
      direction: "outbound",
      sender: "admin",
      messageType: "text",
      body: text,
      templateName: null,
      status: "sent",
      error: null,
      createdAt: new Date().toISOString(),
      statusUpdatedAt: null,
    };
    setMessages((prev) => [...prev, optimistic]);
    setDraft("");

    try {
      const data = await inboxFetch<InboxSendResponse>(
        "/api/admin/inbox/send",
        adminKey,
        {
          method: "POST",
          body: JSON.stringify({ conversationId: targetConversationId, text }),
        },
      );

      if (selectedIdRef.current === targetConversationId) {
        setMessages((prev) => {
          const withoutTemp = prev.filter((item) => item.id !== tempId);
          if (withoutTemp.some((item) => item.id === data.message.id)) {
            return withoutTemp;
          }
          return [...withoutTemp, data.message].sort((a, b) =>
            a.createdAt.localeCompare(b.createdAt),
          );
        });
        setConversation(data.conversation);
      }
      setConversations((prev) => {
        const next = prev.map((item) =>
          item.id === data.conversation.id ? data.conversation : item,
        );
        return next.sort((a, b) =>
          (b.lastMessageAt || b.createdAt).localeCompare(
            a.lastMessageAt || a.createdAt,
          ),
        );
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Send failed";
      setMessages((prev) =>
        prev.map((item) =>
          item.id === tempId ? { ...item, status: "failed", error: message } : item,
        ),
      );
      setError(message);
    } finally {
      setSending(false);
    }
  };

  const toggleAi = async () => {
    if (!conversation) return;
    const targetConversationId = conversation.id;
    const enable = aiIsPaused(conversation);
    try {
      const data = await inboxFetch<{ conversation: InboxConversation }>(
        "/api/admin/inbox/ai",
        adminKey,
        {
          method: "POST",
          body: JSON.stringify({ conversationId: targetConversationId, enabled: enable }),
        },
      );
      if (selectedIdRef.current === targetConversationId) {
        setConversation(data.conversation);
      }
      setConversations((prev) =>
        prev.map((item) =>
          item.id === data.conversation.id ? data.conversation : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update AI");
    }
  };

  const paused = conversation ? aiIsPaused(conversation) : false;

  return (
    <div className="relative z-10 flex h-[100dvh] flex-col overflow-hidden bg-[#0b141a] text-slate-100">
      {error && (
        <div className="flex items-center gap-2 border-b border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-red-100">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{error}</span>
          <button
            type="button"
            onClick={retry}
            className="shrink-0 rounded-lg border border-red-300/30 px-2 py-1 font-medium text-red-100 hover:bg-red-500/20"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Conversation list */}
        <aside
          className={`w-full flex-col border-r border-white/10 bg-[#111b21] md:flex md:w-[360px] md:shrink-0 ${
            selectedId ? "hidden" : "flex"
          }`}
        >
          <div className="border-b border-white/10 px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-lg text-gold-200">WhatsApp Inbox</h1>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {loadingList && conversations.length === 0
                    ? "Loading chats…"
                    : `${conversations.length} chats`}
                  {unreadTotal > 0 ? ` · ${unreadTotal} unread` : ""}
                </p>
              </div>
              <a
                href={`/admin/free-users?key=${encodeURIComponent(adminKey)}`}
                className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-white/5"
              >
                Free readers
              </a>
            </div>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search conversations"
                placeholder="Naam ya number search karein…"
                className="w-full rounded-xl border border-white/10 bg-black/20 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {loadingList ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <MessageCircle className="h-9 w-9 text-slate-600" />
                <p className="mt-3 text-sm font-medium text-slate-300">
                  {search ? "Koi chat match nahi hui" : "Abhi koi conversation nahi"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {search
                    ? "Search clear karke dobara dekhein."
                    : "Jab koi WhatsApp par reply karega, woh yahan dikhega."}
                </p>
              </div>
            ) : (
              filteredConversations.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`mb-1 flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${
                    selectedId === item.id
                      ? "bg-emerald-500/10 ring-1 ring-emerald-500/30"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-700/30 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/20">
                    {initials(item)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {displayName(item)}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-500">
                        {formatListTime(item.lastMessageAt)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-slate-400">
                        {item.lastMessagePreview || "No messages yet"}
                      </p>
                      {item.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-emerald-950">
                          {item.unreadCount > 99 ? "99+" : item.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {item.optedOut && (
                        <span className="rounded-full bg-red-500/10 px-1.5 py-0.5 text-[9px] font-medium text-red-300">
                          Opted out
                        </span>
                      )}
                      {aiIsPaused(item) && (
                        <span className="rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-medium text-amber-300">
                          AI paused
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Thread */}
        <section
          className={`min-w-0 flex-1 flex-col bg-[#0b141a] md:flex ${
            selectedId ? "flex" : "hidden"
          }`}
        >
          {!selectedId ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/20">
                <MessageCircle className="h-8 w-8 text-emerald-400" />
              </div>
              <h2 className="mt-4 font-display text-xl text-slate-200">
                WhatsApp Live Inbox
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Left side se ek chat select karein. Yahan incoming replies, AI
                messages aur aapke manual replies live dikhenge.
              </p>
            </div>
          ) : !conversation ? (
            <div className="flex h-full items-center justify-center">
              {loadingThread ? (
                <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
              ) : (
                <p className="text-sm text-slate-400">Chat load nahi ho paayi.</p>
              )}
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-white/10 bg-[#111b21] px-3 py-3 md:px-5">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Back to conversations"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/5 md:hidden"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-700/30 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/20">
                  {initials(conversation)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {displayName(conversation)}
                    </p>
                    {conversation.optedOut && (
                      <span className="shrink-0 rounded-full bg-red-500/10 px-1.5 py-0.5 text-[9px] font-medium text-red-300">
                        Opted out
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {formatPhone(conversation)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`hidden items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium sm:inline-flex ${
                      paused
                        ? "bg-amber-500/10 text-amber-300"
                        : "bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    <Bot className="h-3 w-3" />
                    {conversation.aiEnabled ? (paused ? "AI paused" : "AI On") : "AI Off"}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleAi()}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                      paused
                        ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                        : "border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                    }`}
                  >
                    {paused ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">{paused ? "Resume AI" : "Pause AI"}</span>
                  </button>
                  <a
                    href={`https://wa.me/${conversation.waId}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open in WhatsApp"
                    className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/5"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => void loadThread(conversation.id)}
                    aria-label="Refresh chat"
                    className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/5"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div
                ref={scrollRef}
                onScroll={() => {
                  const el = scrollRef.current;
                  if (!el) return;
                  stickToBottomRef.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 120;
                }}
                className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4 md:px-6"
              >
                {loadingThread && messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <MessageCircle className="h-8 w-8 text-slate-600" />
                    <p className="mt-3 text-sm text-slate-300">Abhi koi message nahi</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Neeche se pehla message bhejein.
                    </p>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const previous = messages[index - 1];
                    const showDate =
                      !previous ||
                      dateKeyIST(previous.createdAt) !== dateKeyIST(message.createdAt);
                    return (
                      <Fragment key={message.id}>
                        {showDate && <DateDivider iso={message.createdAt} />}
                        <MessageBubble message={message} />
                      </Fragment>
                    );
                  })
                )}
              </div>

              <div className="border-t border-white/10 bg-[#111b21] p-3 md:p-4">
                {paused && (
                  <p className="mb-2 text-[11px] text-amber-300/80">
                    AI is paused for this chat. Aap manually reply kar rahe hain.
                  </p>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        void sendMessage();
                      }
                    }}
                    rows={1}
                    maxLength={4096}
                    aria-label="Message"
                    placeholder="Message likhein…"
                    className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void sendMessage()}
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {sending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">
                  Enter = send · Shift+Enter = new line · Manual reply 30 min ke liye AI pause karta hai
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
