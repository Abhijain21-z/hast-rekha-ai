/**
 * Small, dependency-free helpers for search-result copy.
 *
 * Google shows roughly 60 characters of a title and 155–160 of a
 * description. Sending longer strings gets them cut mid-word, which is
 * exactly how a page at position 6 ends up with 0% CTR.
 */

/** Cut on a word boundary and add an ellipsis only when text is trimmed. */
export function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max - 1).trimEnd()}…`;
}

/**
 * Append the brand only when the title still fits the SERP width.
 * A long title keeps its own words and drops the brand — the domain line
 * already carries the brand.
 */
export function seoTitle(text: string, brand: string, max = 62): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const withBrand = `${clean} | ${brand}`;
  if (withBrand.length <= max) return withBrand;
  if (clean.length <= max) return clean;
  return clampText(clean, max);
}
