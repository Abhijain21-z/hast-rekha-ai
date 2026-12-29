import { describe, expect, it } from "vitest";
import { computeChart, type ChartInput } from "@/lib/astrology";
import { buildPalmReport } from "@/lib/palm";
import { buildFree3 } from "@/lib/free3";

const BIRTH: ChartInput = {
  date: "1990-05-15",
  time: "10:30",
  latitude: 28.6139,
  longitude: 77.209,
  tzOffset: 5.5,
};

const NAMES = ["Aarav Sharma", "Meera Iyer", "Jata Shankar Lal", "Priya"];

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function build(name: string) {
  const report = buildPalmReport({
    fullName: name,
    birthDate: BIRTH.date,
    birthTime: BIRTH.time,
    result: computeChart(BIRTH),
    now: new Date("2026-01-01T00:00:00.000Z"),
  });
  return { report, content: buildFree3(name, report) };
}

describe("free3 preview", () => {
  it("keeps every paragraph inside its word budget and the whole preview under 380 words", () => {
    for (const name of NAMES) {
      const { content } = build(name);
      const [p1, p2, p3] = content.paragraphs;
      expect(words(p1)).toBeGreaterThanOrEqual(60);
      expect(words(p1)).toBeLessThanOrEqual(70);
      expect(words(p2)).toBeGreaterThanOrEqual(90);
      expect(words(p2)).toBeLessThanOrEqual(100);
      expect(words(p3)).toBeGreaterThanOrEqual(50);
      expect(words(p3)).toBeLessThanOrEqual(60);

      const lockedWords = words(content.lockedHeading) + content.bullets.reduce((sum, b) => sum + words(`${b.title} ${b.body}`), 0);
      expect(lockedWords).toBeGreaterThanOrEqual(80);
      expect(lockedWords).toBeLessThanOrEqual(90);
      expect(words(content.cta)).toBeGreaterThanOrEqual(50);
      expect(words(content.cta)).toBeLessThanOrEqual(60);

      const total =
        content.paragraphs.reduce((sum, p) => sum + words(p), 0) +
        lockedWords +
        words(content.twentyPercent) +
        words(content.cta);
      // The CTA button under the copy adds 6 words ("प्रो रिपोर्ट अनलॉक करें – ₹101"),
      // so the rendered free3 block must still stay under 380.
      expect(total + 6).toBeLessThan(380);
    }
  });

  it("keeps the required locked heading, bullets and closing tone", () => {
    const { content } = build("Aarav Sharma");

    expect(content.lockedHeading).toBe("आपकी पूरी रिपोर्ट तैयार हो चुकी है, जिसमें ये बड़े राज़ छिपे हैं:");
    expect(content.bullets.map((b) => b.title)).toEqual([
      "बाधा निवारण का सटीक उपाय",
      "धन योग की सटीक उम्र",
      "विवाह और जीवनसाथी",
    ]);
    expect(content.twentyPercent).toContain("केवल 20%");
    expect(content.twentyPercent).toContain("Pro में मिलेगा");
    expect(content.cta).toContain("हजारों लोग");
    expect(content.cta).toContain("आपने अब तक हज़ारों रुपये");
    expect(content.cta).toContain("हज़ारों नहीं, मात्र ₹101");
    expect(content.cta).toContain("पढ़कर आप खुद मानेंगे");
    expect(content.cta).toContain("₹101");
    expect(content.cta).toContain("गौ-सेवा और वृक्षारोपण");
  });

  it("personalises the preview with the reader's name and visible palm traits", () => {
    const { content } = build("Aarav Sharma");
    const [p1, p2, p3] = content.paragraphs;

    for (const paragraph of content.paragraphs) {
      expect(paragraph.startsWith("Aarav जी")).toBe(true);
    }
    expect(p1).toContain("हथेली");
    expect(p1).toContain("अंगूठा");
    expect(p1).toContain("मस्तिष्क रेखा");
    expect(p2).toContain("30–45 दिनों");
    expect(p2).toContain("राहु-रेखा");
    expect(p2).toContain("क्रॉस");
    expect(p3).toContain("हृदय रेखा");
    expect(p3).toContain("शुक्र पर्वत");
    expect(p3).toContain("शनि पर्वत");
  });

  it("shows the child study section (exam, memory cause, field, friendship, sports, early-love advice) only under 18", () => {
    const childReport = buildPalmReport({
      fullName: "Bal Sharma",
      birthDate: "2016-05-15",
      birthTime: BIRTH.time,
      result: computeChart({ ...BIRTH, date: "2016-05-15" }),
      now: new Date("2026-01-01T00:00:00.000Z"),
    });
    expect(childReport.age).toBeLessThan(18);
    const child = buildFree3("Bal Sharma", childReport);

    const titles = child.childPoints.map((p) => p.title);
    expect(titles).toContain("स्कूल एग्ज़ाम और पढ़ाई की तैयारी");
    expect(titles).toContain("याद रखने की शक्ति — और इसका कारण");
    expect(titles).toContain("ध्यान (Concentration) कैसे बढ़ाएँ");
    expect(titles).toContain("किस field में पढ़ाई ठीक रहेगी");
    expect(titles).toContain("दोस्ती और क्लास का स्वभाव");
    expect(titles).toContain("खेल-कूद और ऊर्जा");
    expect(titles.some((t) => t.includes("प्यार-मोहब्बत से दूरी"))).toBe(true);

    const byTitle = Object.fromEntries(child.childPoints.map((p) => [p.title, p.body]));
    // Memory point must name a cause, not just a verdict.
    expect(byTitle["याद रखने की शक्ति — और इसका कारण"]).toContain("कारण");
    // Field point must name concrete directions.
    expect(byTitle["किस field में पढ़ाई ठीक रहेगी"]).toContain("सबसे मेल खाती दिशा");
    expect(byTitle["किस field में पढ़ाई ठीक रहेगी"]).toContain("दूसरी अच्छी दिशा");
    // Early-love advice must redirect time toward study, without shaming.
    const lovePoint = child.childPoints.find((p) => p.title.includes("प्यार-मोहब्बत"))!;
    expect(lovePoint.body).toContain("पढ़ाई का समय");
    expect(lovePoint.body).toContain("सबके साथ बराबर");
    // No marriage-age content anywhere in the child-facing lines.
    expect(child.partnerLine).not.toContain("विवाह का संकेत");
    expect(child.partnerLine).toContain("ऊपर पढ़ाई");

    // Adults never get the child section.
    const { content: adult } = build("Aarav Sharma");
    expect(adult.childPoints).toEqual([]);
  });
});
