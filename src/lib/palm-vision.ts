/**
 * Palm photo analysis via Gemini vision.
 *
 * Sends the downscaled palm data-URL to Gemini with a strict "visible features
 * only" prompt and returns sanitized PalmFeatures (see ./palm-features.ts).
 * Never throws: any outage, missing key, timeout or malformed reply returns
 * null, and the report engine falls back to its deterministic seeded stream.
 *
 * Set PALM_VISION_ENABLED=0 to switch the analysis off without a deploy.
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

/**
 * Analyze a palm photo (data URL). Returns sanitized features, or null when
 * Gemini is not configured / disabled / unable to read the image.
 */
export async function analyzePalmImage(imageDataUrl: string): Promise<PalmFeatures | null> {
  if (process.env.PALM_VISION_ENABLED === "0") return null;
  const config = getGeminiConfig();
  if (!config.configured) return null;

  const match = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(imageDataUrl.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const data = match[2];
  if (data.length < 100) return null;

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

  try {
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

    if (!res.ok) {
      console.error("[palm-vision] gemini failed:", res.status, json?.error?.message ?? "");
      return null;
    }

    const text = extractGeminiText(json);
    if (!text) return null;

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
    return {
      ...features,
      engine: "gemini",
      analyzedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("[palm-vision] analyze failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
