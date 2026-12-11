/**
 * Which free-report layout the reading page renders.
 *
 * `free1` is the original layout and stays the production default.
 * `free2` is the conversion-focused layout being previewed on localhost.
 *
 * Switch the default with `NEXT_PUBLIC_FREE_PATTERN=free2` in `.env.local`.
 * A `?pattern=free2` query parameter previews the new layout on any host
 * without changing the default for everyone else.
 */
export type ReportPattern = "free1" | "free2";

export const DEFAULT_REPORT_PATTERN: ReportPattern =
  process.env.NEXT_PUBLIC_FREE_PATTERN === "free2" ? "free2" : "free1";

export function resolveReportPattern(value?: string | string[] | null): ReportPattern {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate === "free1" || candidate === "free2") return candidate;
  return DEFAULT_REPORT_PATTERN;
}
