/**
 * Which free-report layout the reading page renders.
 *
 * `free3` is the production default: the 380-word personalised preview with the
 * free2 conversion stack below it. `free1` and `free2` stay available for
 * previews and quick rollback.
 *
 * Override the default with `NEXT_PUBLIC_FREE_PATTERN=free1` (or `free2`) in the
 * environment. A `?pattern=free1` / `?pattern=free2` / `?pattern=free3` query
 * parameter previews that layout on any host without changing the default.
 */
export type ReportPattern = "free1" | "free2" | "free3";

const configured = process.env.NEXT_PUBLIC_FREE_PATTERN;

export const DEFAULT_REPORT_PATTERN: ReportPattern =
  configured === "free1" ? "free1" : configured === "free2" ? "free2" : "free3";

export function resolveReportPattern(value?: string | string[] | null): ReportPattern {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate === "free1" || candidate === "free2" || candidate === "free3") return candidate;
  return DEFAULT_REPORT_PATTERN;
}
