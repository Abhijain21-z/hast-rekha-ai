import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzePalmImage, analyzePalmImageForReading } from "@/lib/palm-vision";

const IMAGE = "data:image/jpeg;base64," + "A".repeat(200);

function geminiReply(payload: unknown) {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("palm vision analysis", () => {
  it("returns null without calling the API when Gemini is not configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await analyzePalmImage(IMAGE)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns null when disabled by env flag", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "0");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await analyzePalmImage(IMAGE)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the image inline and sanitizes the model reply", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    vi.stubEnv("GEMINI_MODEL", "gemini-2.5-flash");
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      expect(body.generationConfig.responseMimeType).toBe("application/json");
      expect(body.contents[0].parts[1].inlineData.mimeType).toBe("image/jpeg");
      expect(body.contents[0].parts[1].inlineData.data).toBe("A".repeat(200));
      return geminiReply({
        hand: "right",
        fingers: "long",
        thumb: "balanced",
        joined: false,
        lines: {
          heart: { clarity: "clear", length: "long", breaks: 0, fork: true },
          head: { clarity: "moderate", length: "medium", breaks: 1, fork: false },
        },
        mounts: { venus: "full", moon: "flat" },
        signs: ["star"],
        cautions: ["break"],
        quality: "good",
        confidence: 0.8,
        summary: "हृदय रेखा स्पष्ट है",
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const features = await analyzePalmImage(IMAGE);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(features).not.toBeNull();
    expect(features!.engine).toBe("gemini");
    expect(features!.hand).toBe("right");
    expect(features!.joined).toBe(false);
    expect(features!.lines.heart?.fork).toBe(true);
    expect(features!.mounts.venus).toBe("full");
    expect(features!.signs).toEqual(["star"]);
    expect(features!.confidence).toBe(0.8);
  });

  it("returns null on API errors and malformed replies instead of throwing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { message: "quota" } }), { status: 429 })),
    );
    expect(await analyzePalmImage(IMAGE)).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "not json" }] } }] }), { status: 200 })),
    );
    expect(await analyzePalmImage(IMAGE)).toBeNull();

    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network down"); }));
    expect(await analyzePalmImage(IMAGE)).toBeNull();
  });

  it("returns null for non-image data or too-short data", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await analyzePalmImage("https://example.com/palm.jpg")).toBeNull();
    expect(await analyzePalmImage("data:image/jpeg;base64,abc")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to the Groq vision model when Gemini is not configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    vi.stubEnv("PALM_VISION_MODEL", "");
    vi.stubEnv("AI_CHAT_API_KEY", "groq-key");
    vi.stubEnv("AI_CHAT_BASE_URL", "https://api.groq.com/openai/v1");
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
      const body = JSON.parse(String(init?.body));
      expect(body.model).toBe("qwen/qwen3.8-27b");
      expect(body.messages[1].content[1].image_url.url).toMatch(/^data:image\/jpeg;base64,/);
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  "```json\n" +
                  JSON.stringify({
                    hand: "left",
                    joined: true,
                    lines: { heart: { clarity: "clear", length: "long", breaks: 0, fork: false } },
                    mounts: { venus: "full" },
                    signs: ["star"],
                    cautions: [],
                    quality: "good",
                    confidence: 0.75,
                    summary: "हृदय रेखा स्पष्ट है",
                  }) +
                  "\n```",
              },
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const features = await analyzePalmImage(IMAGE);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(features).not.toBeNull();
    expect(features!.engine).toBe("groq-qwen");
    expect(features!.hand).toBe("left");
    expect(features!.joined).toBe(true);
    expect(features!.lines.heart?.clarity).toBe("clear");
    expect(features!.mounts.venus).toBe("full");
    expect(features!.signs).toEqual(["star"]);
  });

  it("never calls the vision API for free readings (Pro-only gate)", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await analyzePalmImageForReading(IMAGE, false)).toBeNull();
    expect(await analyzePalmImageForReading(null, true)).toBeNull();
    expect(await analyzePalmImageForReading(undefined, false)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("runs the analysis for Pro readings through the gate", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("PALM_VISION_ENABLED", "");
    vi.stubEnv("GEMINI_MODEL", "gemini-2.5-flash");
    const fetchMock = vi.fn(async () =>
      geminiReply({
        hand: "right",
        lines: { heart: { clarity: "clear", length: "long", breaks: 0, fork: false } },
        mounts: {},
        signs: [],
        cautions: [],
        quality: "good",
        confidence: 0.7,
        summary: "हृदय रेखा स्पष्ट है",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const features = await analyzePalmImageForReading(IMAGE, true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(features?.lines.heart?.clarity).toBe("clear");
  });
});
