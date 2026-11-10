import { describe, expect, it } from "vitest";
import { extractGeminiText } from "@/lib/gemini";
import { isStartMessage, normalizeWaId, phoneFromWaId } from "@/lib/whatsapp";
import {
  extractMessageText,
  metaTimestamp,
  parseWhatsAppWebhook,
} from "@/lib/whatsapp-webhook";

describe("WhatsApp inbox number helpers", () => {
  it("normalizes Indian and international wa_ids", () => {
    expect(normalizeWaId("9876543210")).toBe("919876543210");
    expect(normalizeWaId("+91 98765 43210")).toBe("919876543210");
    expect(normalizeWaId("09876543210")).toBe("919876543210");
    expect(normalizeWaId("919876543210")).toBe("919876543210");
    expect(normalizeWaId("14155552671")).toBe("14155552671");
    expect(normalizeWaId("12345")).toBeNull();
    expect(normalizeWaId("")).toBeNull();
    expect(normalizeWaId(null)).toBeNull();
  });

  it("extracts the 10-digit Indian phone from a wa_id", () => {
    expect(phoneFromWaId("919876543210")).toBe("9876543210");
    expect(phoneFromWaId("9876543210")).toBe("9876543210");
    expect(phoneFromWaId("14155552671")).toBeNull();
    expect(phoneFromWaId("not-a-number")).toBeNull();
  });

  it("recognizes START in Hindi, Hinglish and English", () => {
    expect(isStartMessage("START")).toBe(true);
    expect(isStartMessage("start.")).toBe(true);
    expect(isStartMessage("Shuru")).toBe(true);
    expect(isStartMessage("शुरू")).toBe(true);
    expect(isStartMessage("Hi")).toBe(false);
    expect(isStartMessage(null)).toBe(false);
  });
});

describe("Meta WhatsApp webhook parser", () => {
  const payload = {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "waba-123",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: {
                display_phone_number: "919000000000",
                phone_number_id: "phone-123",
              },
              contacts: [
                {
                  profile: { name: "Rahul Sharma" },
                  wa_id: "919876543210",
                },
              ],
              messages: [
                {
                  from: "919876543210",
                  id: "wamid.inbound-1",
                  timestamp: "1762500000",
                  type: "text",
                  text: { body: "Namaste, meri report kab aayegi?" },
                },
              ],
              statuses: [
                {
                  id: "wamid.outbound-1",
                  recipient_id: "919876543210",
                  status: "delivered",
                  timestamp: "1762500005",
                },
              ],
            },
          },
        ],
      },
    ],
  };

  it("parses inbound text messages and delivery statuses", () => {
    const parsed = parseWhatsAppWebhook(payload);

    expect(parsed.messages).toHaveLength(1);
    expect(parsed.messages[0]).toMatchObject({
      waId: "919876543210",
      providerMessageId: "wamid.inbound-1",
      type: "text",
      text: "Namaste, meri report kab aayegi?",
      textLike: true,
      name: "Rahul Sharma",
    });
    expect(Math.floor(parsed.messages[0].timestamp.getTime() / 1000)).toBe(1762500000);

    expect(parsed.statuses).toHaveLength(1);
    expect(parsed.statuses[0]).toMatchObject({
      providerMessageId: "wamid.outbound-1",
      recipientWaId: "919876543210",
      status: "delivered",
      error: null,
    });
  });

  it("ignores malformed and unknown entries", () => {
    expect(parseWhatsAppWebhook(null)).toEqual({ messages: [], statuses: [] });
    expect(parseWhatsAppWebhook({ entry: [{ changes: [{ value: {} }] }] })).toEqual({
      messages: [],
      statuses: [],
    });
  });

  it("turns many message types into a display string", () => {
    expect(extractMessageText({ type: "text", text: { body: "Hello" } })).toEqual({
      text: "Hello",
      textLike: true,
    });
    expect(extractMessageText({ type: "button", button: { text: "Yes" } })).toEqual({
      text: "Yes",
      textLike: true,
    });
    expect(
      extractMessageText({
        type: "interactive",
        interactive: { button_reply: { title: "Pro plan" } },
      }),
    ).toEqual({ text: "Pro plan", textLike: true });
    expect(
      extractMessageText({
        type: "interactive",
        interactive: { list_reply: { title: "Report" } },
      }),
    ).toEqual({ text: "Report", textLike: true });
    expect(
      extractMessageText({ type: "image", image: { caption: "Meri kundli" } }),
    ).toEqual({ text: "Meri kundli", textLike: true });
    expect(extractMessageText({ type: "image", image: {} })).toEqual({
      text: "[image]",
      textLike: false,
    });
    expect(extractMessageText({ type: "audio", audio: {} })).toEqual({
      text: "[audio]",
      textLike: false,
    });
    expect(extractMessageText({ type: "reaction", reaction: { emoji: "❤️" } })).toEqual({
      text: "[reaction ❤️]",
      textLike: false,
    });
  });

  it("handles Meta second and millisecond timestamps", () => {
    expect(Math.floor(metaTimestamp("1762500000").getTime() / 1000)).toBe(1762500000);
    expect(Math.floor(metaTimestamp(1762500000000).getTime() / 1000)).toBe(1762500000);
    expect(Number.isNaN(metaTimestamp("garbage").getTime())).toBe(false);
  });
});

describe("Gemini response extraction", () => {
  it("joins text parts and skips thinking parts", () => {
    expect(
      extractGeminiText({
        candidates: [
          {
            content: {
              parts: [
                { text: "Namaste " },
                { text: "internal thought", thought: true },
                { text: "ji 🙏" },
              ],
            },
          },
        ],
      }),
    ).toBe("Namaste ji 🙏");
  });

  it("returns an empty string for blocked or empty responses", () => {
    expect(extractGeminiText(null)).toBe("");
    expect(extractGeminiText({})).toBe("");
    expect(extractGeminiText({ candidates: [{ content: { parts: [] } }] })).toBe("");
    expect(
      extractGeminiText({ candidates: [{ content: { parts: [{ thought: true, text: "x" }] } }] }),
    ).toBe("");
  });
});
