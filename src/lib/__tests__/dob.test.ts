import { describe, expect, it } from "vitest";
import { formatIsoAsDdMmYyyy, maskDobInput, parseDdMmYyyyToIso } from "../dob";
import { formatDate } from "../dto";

describe("date-of-birth helpers", () => {
  it("formats ISO dates as dd/mm/yyyy", () => {
    expect(formatIsoAsDdMmYyyy("1992-11-14")).toBe("14/11/1992");
    expect(formatIsoAsDdMmYyyy("2026-01-05T10:00:00.000Z")).toBe("05/01/2026");
    expect(formatIsoAsDdMmYyyy("")).toBe("");
    expect(formatIsoAsDdMmYyyy("not-a-date")).toBe("");
  });

  it("formats displayed dates as dd/mm/yyyy regardless of language", () => {
    expect(formatDate("1992-11-14")).toBe("14/11/1992");
    expect(formatDate("1992-11-04", "hi")).toBe("04/11/1992");
    expect(formatDate("2026-01-05T10:00:00.000Z")).toBe("05/01/2026");
  });

  it("parses dd/mm/yyyy into ISO and rejects impossible dates", () => {
    expect(parseDdMmYyyyToIso("14/11/1992")).toBe("1992-11-14");
    expect(parseDdMmYyyyToIso("29/02/2000")).toBe("2000-02-29");
    expect(parseDdMmYyyyToIso("31/12/2100")).toBe("2100-12-31");
    expect(parseDdMmYyyyToIso("18/01/1800")).toBe("1800-01-18");

    expect(parseDdMmYyyyToIso("29/02/1900")).toBe("");
    expect(parseDdMmYyyyToIso("31/02/2000")).toBe("");
    expect(parseDdMmYyyyToIso("14/13/1992")).toBe("");
    expect(parseDdMmYyyyToIso("14/11/1799")).toBe("");
    expect(parseDdMmYyyyToIso("14/11/2101")).toBe("");
    expect(parseDdMmYyyyToIso("1992-11-14")).toBe("");
    expect(parseDdMmYyyyToIso("14/11/92")).toBe("");
    expect(parseDdMmYyyyToIso("14/11")).toBe("");
    expect(parseDdMmYyyyToIso("")).toBe("");
  });

  it("masks typed digits into dd/mm/yyyy", () => {
    expect(maskDobInput("1")).toBe("1");
    expect(maskDobInput("14")).toBe("14");
    expect(maskDobInput("141")).toBe("14/1");
    expect(maskDobInput("1411")).toBe("14/11");
    expect(maskDobInput("14111")).toBe("14/11/1");
    expect(maskDobInput("14111992")).toBe("14/11/1992");
    expect(maskDobInput("14/11/1992")).toBe("14/11/1992");
    expect(maskDobInput("14/11/199299")).toBe("14/11/1992");
    expect(maskDobInput("abc")).toBe("");
  });
});
