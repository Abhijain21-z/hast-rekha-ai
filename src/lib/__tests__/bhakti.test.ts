import { describe, expect, it } from "vitest";
import { inferBhakti } from "@/lib/bhakti";

describe("bhakti inference", () => {
  it("detects Jain naming with a pratikraman practice line", () => {
    const h = inferBhakti("Abhishek Jain", "Indore, Madhya Pradesh, India");
    expect(h.body).toContain("तीर्थंकरों");
    expect(h.body).toContain("प्रतिक्रमण");
    expect(h.body).toContain("रेखाएँ बताती हैं");
    expect(h.body).not.toContain("जन्म-स्थान");
    expect(h.body).not.toContain("नाम के संकेतों");
  });

  it("detects Muslim naming with namaz practice", () => {
    const h = inferBhakti("Mohammed Khan", "Delhi, India");
    expect(h.body).toContain("अल्लाह");
    expect(h.body).toContain("नमाज़");
  });

  it("detects Christian naming with prayer practice", () => {
    const h = inferBhakti("Maria D'Souza", "Mumbai, Maharashtra, India");
    expect(h.body).toContain("यीशु मसीह");
    expect(h.body).toContain("प्रार्थना");
  });

  it("uses birthplace tradition for Maharashtra with Ganesh practice", () => {
    const h = inferBhakti("Rahul Verma", "Pune, Maharashtra, India", null);
    expect(h.body).toContain("श्री गणेश");
    expect(h.body).toContain("दूर्वा");
    expect(h.body).not.toContain("जन्म-स्थान");
  });

  it("uses birthplace tradition for West Bengal with Durga practice", () => {
    const h = inferBhakti("Priya Sharma", "Kolkata, West Bengal, India", null);
    expect(h.body).toContain("काली");
    expect(h.body).toContain("दुर्गा सप्तशती");
  });

  it("uses nakshatra lord when name and place are generic", () => {
    const h = inferBhakti("Aarav Sharma", "Delhi, India", 18); // Mula (Ketu)
    expect(h.body).toContain("श्री गणेश");
    expect(h.body).toContain("ॐ गं");
    expect(h.body).not.toContain("जन्म-नक्षत्र के संकेतों");
  });

  it("falls back to the Hanuman/Shiv/Devi distribution with practice", () => {
    const h = inferBhakti("Someone Generic");
    expect(["हनुमान जी", "शिव जी", "देवी माँ"].some((d) => h.body.includes(d))).toBe(true);
    expect(h.body).toContain("रेखाएँ बताती हैं");
    expect(h.body).not.toContain("संभावना है");
  });
});
