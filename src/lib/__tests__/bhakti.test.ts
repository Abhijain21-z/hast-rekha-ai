import { describe, expect, it } from "vitest";
import { inferBhakti } from "@/lib/bhakti";

describe("bhakti inference", () => {
  it("detects Jain naming", () => {
    const h = inferBhakti("Abhishek Jain", "Indore, Madhya Pradesh, India");
    expect(h.body).toContain("तीर्थंकरों");
  });

  it("detects Muslim naming", () => {
    const h = inferBhakti("Mohammed Khan", "Delhi, India");
    expect(h.body).toContain("अल्लाह");
  });

  it("detects Christian naming", () => {
    const h = inferBhakti("Maria D'Souza", "Mumbai, Maharashtra, India");
    expect(h.body).toContain("यीशु मसीह");
  });

  it("uses birthplace tradition for Maharashtra", () => {
    const h = inferBhakti("Rahul Verma", "Pune, Maharashtra, India", null);
    expect(h.body).toContain("श्री गणेश");
    expect(h.body).toContain("महाराष्ट्र की गणेश परंपरा");
  });

  it("uses birthplace tradition for West Bengal", () => {
    const h = inferBhakti("Priya Sharma", "Kolkata, West Bengal, India", null);
    expect(h.body).toContain("काली");
  });

  it("uses nakshatra lord when name and place are generic", () => {
    const h = inferBhakti("Aarav Sharma", "Delhi, India", 18); // Mula (Ketu)
    expect(h.body).toContain("श्री गणेश");
    expect(h.body).toContain("जन्म-नक्षत्र");
  });

  it("falls back to the Hanuman/Shiv/Devi distribution", () => {
    const h = inferBhakti("Someone Generic");
    expect(["हनुमान जी", "शिव जी", "देवी माँ"].some((d) => h.body.includes(d))).toBe(true);
    expect(h.body).toContain("संभावना है");
  });
});
