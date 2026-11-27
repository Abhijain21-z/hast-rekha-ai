/**
 * Feature flags.
 *
 * BOOK_PROMO gates the "धनदायक तांत्रिक प्रयोग" affiliate book recommendation
 * (reading-page card, /upay page + navbar "उपाय" link, and the promo section
 * inside every blog).
 *
 * PDF_PAID gates the ₹101 "Download Complete PDF" flow (the button under every
 * prediction section, the paywall popup, and the gated print/PDF route).
 * Free visitors keep the whole on-screen reading; only the PDF download is paid.
 *
 * BOOK_PROMO is OFF for the AdSense review: the /upay hard-sell page, its navbar
 * link, sitemap entry and the reading/blog promos stay hidden until the review
 * is over. Flip it back to `true` to restore the promo everywhere.
 */
export const BOOK_PROMO = false;
export const PDF_PAID = true;

/**
 * Value anchor: the Pro report is presented as a ₹901 value, available for
 * ₹101. The anchor is display-only; the payable amount is always ₹101.
 */
export const PDF_PRICE_ANCHOR = 901;

/**
 * Display-only value of the "Hast Rekha Complete Guide" PDF that now ships
 * free with every Pro purchase. The payable amount is unchanged (₹101).
 */
export const PRO_GUIDE_ANCHOR = 500;

/** Fixed one-time price of the complete Pro report, in INR. */
export const PDF_PRICE = 101;

/**
 * How the ₹101 Pro gate collects payment.
 *
 * - `"upi"` — shows the UPI QR + UPI ID with a one-tap confirm unlock for the
 *   ₹101 Pro report (no UTR), and the reference-number (UTR) form for the ₹351
 *   Ultra Pro plan so the book link is only issued against a payment reference.
 * - `"coming-soon"` — the paywall shows the full offer (anchor price, perks,
 *   close button) but the pay button only reports that payment options are
 *   being set up. Nothing is charged and nothing unlocks.
 *
 * UPI is live. When a payment gateway (e.g. Cashfree) goes live, swap the pay
 * panel for a gateway panel and retire this flag branch.
 */
export const PRO_PAY_MODE: "coming-soon" | "upi" = "upi";

/**
 * Direct UPI checkout — the current Pro payment path.
 *
 * One tap opens the payee's UPI app with the exact amount. The paywall then
 * waits ~40 seconds and unlocks the report, treating the hand-off as success
 * (the owner's instruction while no gateway is available). The payee VPA is
 * added by the server, so it is not rendered in the page.
 *
 * Set `NEXT_PUBLIC_UPI_DIRECT_ENABLED=0` to fall back to the gateway branch
 * below once Cashfree (or another gateway) is live again.
 */
export const UPI_DIRECT_ENABLED = process.env.NEXT_PUBLIC_UPI_DIRECT_ENABLED !== "0";

/**
 * Cashfree payment gateway — dormant while direct UPI is the active checkout.
 * The code stays for an easy switch back when a gateway account is available.
 *
 * `NEXT_PUBLIC_*` because the paywall renders the gateway button on the client;
 * the server keys (CASHFREE_APP_ID / CASHFREE_SECRET_KEY) stay server-only.
 */
export const CASHFREE_ENABLED =
  !UPI_DIRECT_ENABLED && process.env.NEXT_PUBLIC_CASHFREE_ENABLED === "1";
export const CASHFREE_MODE: "production" | "sandbox" =
  process.env.NEXT_PUBLIC_CASHFREE_MODE === "sandbox" ? "sandbox" : "production";

/**
 * PayU hosted checkout — the gateway branch that replaces direct UPI once the
 * merchant key and salt are configured.
 *
 * Turn it on with:
 *   NEXT_PUBLIC_UPI_DIRECT_ENABLED=0
 *   NEXT_PUBLIC_PAYU_ENABLED=1
 *   PAYU_MERCHANT_KEY=...   (server-only)
 *   PAYU_SALT=...           (server-only)
 *   PAYU_MODE=live          (or "test" for the PayU sandbox)
 *
 * The salt never reaches the browser; only the signed checkout fields do.
 */
export const PAYU_ENABLED = !UPI_DIRECT_ENABLED && process.env.NEXT_PUBLIC_PAYU_ENABLED === "1";

/** Any hosted gateway that can take UPI / card / net-banking payments. */
export const GATEWAY_ENABLED = PAYU_ENABLED || CASHFREE_ENABLED;

/**
 * The old manual UPI QR + UTR panel. It is off whenever direct UPI or a gateway
 * is active, so a hand-made "I have paid" request can never unlock a report.
 */
export const MANUAL_UPI_ENABLED = !UPI_DIRECT_ENABLED && !GATEWAY_ENABLED;

/**
 * One-time price of the Ultra Pro plan, in INR: everything in Pro plus the
 * "धनदायक तांत्रिक प्रयोग" book.
 *
 * The book link itself never sits in the client bundle — it lives in the
 * server-only `ULTRA_BOOK_URL` environment variable and is handed out by
 * /api/readings/[id]/book only when that reading is Ultra-unlocked.
 */
export const ULTRA_PRICE = 351;

/**
 * Legacy ₹99 Diwali add-on price. The plan is no longer sold; the price stays
 * in the catalogue so old orders and support messages still resolve.
 */
export const DIWALI_PRICE = 99;

/**
 * Payments created before this instant keep the legacy Diwali PDF entitlement
 * during fulfilment repairs. New payments never grant it.
 */
export const DIWALI_ENTITLEMENT_CUTOFF = new Date("2026-11-09T00:00:00+05:30");

/**
 * ₹201 bundle: Pro report + complete Pro PDF + the OmniRush Granth library
 * (300+ rare tantra-mantra-sadhana books, read-only online at BOOKS_LIBRARY_URL).
 */
export const BUNDLE_PRICE = 201;

/** 900/300-granth library added with the bundle. Public read-only website. */
export const BOOKS_LIBRARY_URL = "https://granthalay-one.vercel.app/";

/**
 * Show the ₹201 bundle instead of the ₹351 Ultra Pro card. The two offers
 * overlap, so only one is shown at a time; existing Ultra buyers keep access.
 *
 * BUNDLE_TEST is the original A/B switch and stays as-is. BUNDLE_ENABLED is the
 * current offer switch: it is OFF until the 47 Upay e-book is actually ready,
 * so we never sell an undelivered digital product (AdSense trust review).
 */
export const BUNDLE_TEST = true;
export const BUNDLE_ENABLED = false;

/** ₹1,000 membership: a 30-day pass, not an auto-renewing subscription. */
export const MEMBERSHIP_PRICE = 1000;
export const MEMBERSHIP_DAYS = 30;

/** Standalone Dhandayak book price, in INR. */
export const BOOK_PRICE = 21;

/** Google Drive link for the Dhandayak Tantrik Prayog book PDF (opens in browser). */
export const BOOK_DRIVE_URL =
  "https://drive.google.com/file/d/1f-my-moINIwEWjCszL8KdjNPdZ-S1pIt/view?usp=sharing";

/** Direct Google Drive download URL for the book PDF. */
export const BOOK_DOWNLOAD_URL =
  "https://drive.google.com/uc?export=download&id=1f-my-moINIwEWjCszL8KdjNPdZ-S1pIt";

/** Google Drive thumbnail for the book cover (clickable in the promo card). */
export const BOOK_COVER_URL =
  "https://drive.google.com/thumbnail?id=1f-my-moINIwEWjCszL8KdjNPdZ-S1pIt&sz=w1000";
/** Fair use: at most this many Pro reports in a rolling 30-day window. */
export const MEMBERSHIP_REPORT_LIMIT = 30;
/** Saved profiles: self + four consented family members. */
export const MEMBERSHIP_PROFILE_LIMIT = 5;
/** Free accounts can keep a small family list; membership raises the cap. */
export const FREE_PROFILE_LIMIT = 2;
