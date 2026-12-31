/**
 * Palm photo analysis via a vision model.
 *
 * Sends the downscaled palm data-URL with a strict "visible features only"
 * prompt and returns sanitized PalmFeatures (see ./palm-features.ts).
 * Gemini is used when GEMINI_API_KEY is configured; otherwise the
 * OpenAI-compatible endpoint already used by the AI chat (Groq) is tried with
 * a vision-capable model (PALM_VISION_MODEL, default qwen/qwen3.8-27b).
 * Never throws: any outage, missing key, timeout or malformed reply returns
 * null, and the report engine falls back to its deterministic seeded stream.
 *
 * Set PALM_VISION_ENABLED=0 to switch the analysis off without a deploy.
 *
 * Vision is a PRO benefit: free readings must never trigger a (paid) vision
 * call. Callers gate with analyzePalmImageForReading(image, isPro) — free
 * readings store null and the report engine uses its seeded stream instead.
 */
import { extractGeminiText, getGeminiConfig } from "./gemini";
import { sanitizePalmFeatures, type PalmFeatures } from "./palm-features";

const SYSTEM_PROMPT =
  "You are an expert hastrekha (palmistry) reader examining a photo of a single human palm. " +
  "You describe ONLY what is visibly present in the photo as strict JSON. " +
  "You never predict the future, never mention health or death, and never invent marks that are not visible.";

const USER_PROMPT = `Analyze this palm photo and return ONLY one JSON object with this exact shape:
{
  "hand": "left" | "right" | "unknown",
  "shape": "square" | "rectangular" | "spatulate" | "conical" | "mixed" | "unknown",
  "fingers": "long" | "balanced" | "short" | "unknown",
  "thumb": "long" | "balanced" | "flexible" | "unknown",
  "joined": true | false | null,
  "lines": {
    "life":     {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "head":     {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "heart":    {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "fate":     {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "sun":      {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "money":    {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "marriage": {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false},
    "travel":   {"clarity":"clear|moderate|faint|unknown","length":"long|medium|short|unknown","breaks":0,"fork":false}
  },
  "mounts": {
    "venus": "full|normal|flat|unknown",
    "jupiter": "full|normal|flat|unknown",
    "saturn": "full|normal|flat|unknown",
    "sun": "full|normal|flat|unknown",
    "mercury": "full|normal|flat|unknown",
    "mars": "full|normal|flat|unknown",
    "moon": "full|normal|flat|unknown"
  },
  "signs": [],
  "cautions": [],
  "quality": "good" | "poor" | "unknown",
  "confidence": 0.0,
  "summary": "one short Hindi sentence naming the clearest visible lines/marks"
}

Rules:
- Base every field ONLY on what is visible in the photo.
- If the photo is blurry, dark, shows the back of the hand, has no palm, or the palm lines are not visible: set quality to "poor", confidence below 0.3, and use "unknown" / [] instead of guessing.
- "joined" is true when the Life line and Head line start joined at the thumb web, false when they start separately, null when unclear.
- clarity: clear = deep and continuous, moderate = visible with light sections, faint = barely visible.
- breaks: count of clearly visible breaks, 0 to 3.
- fork: true only when the line clearly ends in a fork.
- mounts: full = visibly raised/full, normal = average, flat = flat.
- signs may contain ONLY keys from: trident, fish, star, lotus, square, flag, triangle, cross_jupiter, temple — and only when clearly visible.
- cautions may contain ONLY keys from: island, chain, break, grille, cross_mars — and only when clearly visible.
- Output JSON only. No markdown, no code fences, no extra text.`;

/** Parse a model reply into sanitized features, tolerating code fences/prose. */
function parseFeatures(text: string, engine: string): PalmFeatures | null {
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      parsed = JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  const features = sanitizePalmFeatures(parsed);
  if (!features) return null;
  return { ...features, engine, analyzedAt: new Date().toISOString() };
}

async function analyzeWithGemini(mimeType: string, data: string): Promise<PalmFeatures | null> {
  const config = getGeminiConfig();
  if (!config.configured) return null;

  const generationConfig: Record<string, unknown> = {
    temperature: 0.1,
    maxOutputTokens: 900,
    responseMimeType: "application/json",
  };
  // Gemini 2.5 Flash can spend the whole budget "thinking"; this is a short
  // structured extraction, so keep thinking off for latency.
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
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [{ text: USER_PROMPT }, { inlineData: { mimeType, data } }],
          },
        ],
        generationConfig,
      }),
      signal: AbortSignal.timeout(15_000),
    },
  );

  const json = (await res.json().catch(() => null)) as
    | { error?: { message?: string }; promptFeedback?: { blockReason?: string } }
    | null;

  if (!res.ok || !json) {
    console.error("[palm-vision] gemini failed:", res.status, json?.error?.message ?? "");
    return null;
  }

  const text = extractGeminiText(json);
  return text ? parseFeatures(text, "gemini") : null;
}

interface ChatVisionConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  configured: boolean;
}

function getChatVisionConfig(): ChatVisionConfig {
  const apiKey = process.env.AI_CHAT_API_KEY?.trim() || "";
  const rawBase = process.env.AI_CHAT_BASE_URL?.trim() || "https://api.openai.com/v1";
  const model = process.env.PALM_VISION_MODEL?.trim() || "qwen/qwen3.8-27b";
  return { apiKey, baseUrl: rawBase.replace(/\/+$/, ""), model, configured: Boolean(apiKey) };
}

/**
 * Fallback: OpenAI-compatible chat endpoint (Groq in production) with a
 * vision-capable model. The default text model on that endpoint may not
 * accept images, hence the dedicated PALM_VISION_MODEL.
 */
async function analyzeWithChatVision(imageDataUrl: string): Promise<PalmFeatures | null> {
  const config = getChatVisionConfig();
  if (!config.configured) return null;

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.1,
      max_tokens: 900,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: USER_PROMPT },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  });

  const json = (await res.json().catch(() => null)) as
    | { error?: { message?: string }; choices?: { message?: { content?: string } }[] }
    | null;

  if (!res.ok || !json) {
    console.error("[palm-vision] chat vision failed:", res.status, json?.error?.message ?? "");
    return null;
  }

  const text = json.choices?.[0]?.message?.content ?? "";
  return text ? parseFeatures(text, "groq-qwen") : null;
}

/**
 * Analyze a palm photo (data URL). Returns sanitized features, or null when
 * no vision provider is configured / enabled / able to read the image.
 */
export async function analyzePalmImage(imageDataUrl: string): Promise<PalmFeatures | null> {
  if (process.env.PALM_VISION_ENABLED === "0") return null;

  const match = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(imageDataUrl.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const data = match[2];
  if (data.length < 100) return null;

  try {
    return (await analyzeWithGemini(mimeType, data)) ?? (await analyzeWithChatVision(imageDataUrl.trim()));
  } catch (error) {
    console.error("[palm-vision] analyze failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

/**
 * Pro gate: run vision analysis only for readings that are (or are becoming)
 * Pro. Free readings return null without any paid API call.
 */
export async function analyzePalmImageForReading(
  imageDataUrl: string | null | undefined,
  isPro: boolean,
): Promise<PalmFeatures | null> {
  if (!isPro || !imageDataUrl) return null;
  return analyzePalmImage(imageDataUrl);
}
