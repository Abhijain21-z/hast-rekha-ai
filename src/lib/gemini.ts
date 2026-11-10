/**
 * Gemini 2.5 Flash helper for WhatsApp auto-replies.
 *
 * The rest of the site's AI chat uses an OpenAI-compatible endpoint. WhatsApp
 * prefers Gemini when `GEMINI_API_KEY` is present, then falls back to that
 * endpoint so the bot keeps working during a Gemini outage.
 */

export interface GeminiConfig {
  apiKey: string;
  model: string;
  configured: boolean;
}

export function getGeminiConfig(): GeminiConfig {
  const apiKey =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  return { apiKey, model, configured: Boolean(apiKey) };
}

/**
 * Pull the answer text out of a Gemini generateContent response. Thinking
 * parts (`thought: true`) are intentionally ignored.
 */
export function extractGeminiText(json: unknown): string {
  if (!json || typeof json !== "object") return "";
  const candidates = (json as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return "";
  const candidate = candidates[0];
  if (!candidate || typeof candidate !== "object") return "";
  const content = (candidate as { content?: unknown }).content;
  if (!content || typeof content !== "object") return "";
  const parts = (content as { parts?: unknown }).parts;
  if (!Array.isArray(parts)) return "";

  return parts
    .filter((part): part is { text: string; thought?: boolean } => {
      if (!part || typeof part !== "object") return false;
      const record = part as { text?: unknown; thought?: unknown };
      return typeof record.text === "string" && record.thought !== true;
    })
    .map((part) => part.text)
    .join("")
    .trim();
}

export interface GeminiReplyInput {
  system: string;
  history: { role: "user" | "assistant"; content: string }[];
  userText: string;
}

export async function generateGeminiReply(input: GeminiReplyInput): Promise<string> {
  const config = getGeminiConfig();
  if (!config.configured) throw new Error("Gemini is not configured");

  const contents = [
    ...input.history.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    })),
    { role: "user", parts: [{ text: input.userText }] },
  ];

  const generationConfig: Record<string, unknown> = {
    temperature: 0.8,
    maxOutputTokens: 600,
    topP: 0.95,
  };
  // Gemini 2.5 Flash can spend the whole budget "thinking"; WhatsApp replies
  // need to be fast and short, so turn thinking off for that model.
  if (config.model.includes("2.5-flash")) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      config.model,
    )}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: input.system }] },
        contents,
        generationConfig,
      }),
      signal: AbortSignal.timeout(25_000),
    },
  );

  const json = (await res.json().catch(() => null)) as
    | {
        error?: { message?: string };
        promptFeedback?: { blockReason?: string };
      }
    | null;

  if (!res.ok) {
    throw new Error(json?.error?.message || `Gemini returned ${res.status}`);
  }

  const text = extractGeminiText(json);
  if (!text) {
    const blocked = json?.promptFeedback?.blockReason;
    throw new Error(blocked ? `Gemini blocked the reply: ${blocked}` : "Gemini returned an empty reply");
  }
  return text;
}
