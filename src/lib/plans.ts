/**
 * The paid plan catalogue. Client-safe: prices and limits only, no database.
 *
 * Every plan is a one-time payment for a digital product. The membership is a
 * 30-day pass, not an auto-renewing subscription, so there is nothing to
 * cancel — access simply ends on the expiry date.
 */
import {
  BUNDLE_PRICE,
  BOOK_PRICE,
  DIWALI_PRICE,
  MEMBERSHIP_PRICE,
  PDF_PRICE,
  ULTRA_PRICE,
} from "./flags";

export {
  FREE_PROFILE_LIMIT,
  MEMBERSHIP_DAYS,
  MEMBERSHIP_PROFILE_LIMIT,
  MEMBERSHIP_REPORT_LIMIT,
} from "./flags";

export type PaidPlan = "pro" | "diwali" | "bundle" | "ultra" | "membership" | "book";
export type ReportPlan = Exclude<PaidPlan, "membership" | "book">;
/** Report plans a new visitor can buy. `diwali` is legacy-only. */
export type PurchasableReportPlan = Exclude<ReportPlan, "diwali">;

export const PLAN_PRICES: Record<PaidPlan, number> = {
  pro: PDF_PRICE,
  // Legacy price for old Diwali orders; the plan itself is no longer sold.
  diwali: DIWALI_PRICE,
  bundle: BUNDLE_PRICE,
  ultra: ULTRA_PRICE,
  membership: MEMBERSHIP_PRICE,
  // Legacy standalone book plan. It can no longer be ordered; the price stays
  // so old book payments still verify and deliver.
  book: BOOK_PRICE,
};

export const REPORT_PLANS: readonly ReportPlan[] = ["pro", "bundle", "ultra"];

export function isPaidPlan(value: unknown): value is PaidPlan {
  return typeof value === "string" && value in PLAN_PRICES;
}

export function isReportPlan(value: unknown): value is ReportPlan {
  return typeof value === "string" && (REPORT_PLANS as readonly string[]).includes(value);
}

/** Plans that unlock the full Pro report (the membership unlocks it per new reading). */
export function includesProReport(plan: PaidPlan): boolean {
  return plan !== "membership";
}

/**
 * Plans that unlock the book entitlement (Dhandayak + OmniRush Granth library).
 * Pro now ships with the books too — the ₹101 report carries both free books
 * (Hast Rekha guide ₹500 value + Dhandayak + library), so there is no longer
 * a reason to gate them behind the bundle.
 */
export function includesBook(plan: PaidPlan): boolean {
  return plan === "pro" || plan === "bundle" || plan === "ultra";
}

/**
 * Legacy Diwali PDF entitlement. Fulfilment gates this by payment date so only
 * pre-campaign payments (and old add-on orders) keep it; new orders do not.
 */
export function includesDiwaliPdf(plan: PaidPlan): boolean {
  return plan !== "membership";
}
