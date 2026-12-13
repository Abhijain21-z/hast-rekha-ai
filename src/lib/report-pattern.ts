/**
 * Which free-report layout the reading page renders.
 *
 * `free1` is the original layout and stays the production default.
 * `free2` is the conversion-focused layout being previewed on localhost.
 * `free3` is the 380-word personalised preview with the same free2 stack below.
 *
 * Switch the default with `NEXT_PUBLIC_FREE_PATTERN=free2` (or `free3`) in
 * `.env.local`. A `?pattern=free2` / `?pattern=free3` query parameter previews
 * that layout on any host without changing the default for everyone else.
 */
export type ReportPattern = "free1" | "free2" | "free3";

const configured = process.env.NEXT_PUBLIC_FREE_PATTERN;

export const DEFAULT_REPORT_PATTERN: ReportPattern =
  configured === "free3" ? "free3" : configured === "free2" ? "free2" : "free1";

export function resolveReportPattern(value?: string | string[] | null): ReportPattern {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate === "free1" || candidate === "free2" || candidate === "free3") return candidate;
  return DEFAULT_REPORT_PATTERN;
}
