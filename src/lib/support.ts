import { PLAN_PRICES, type PaidPlan } from "./plans";

/**
 * Direct WhatsApp help for a dropped or stuck payment.
 *
 * The number is the owner's support line. Keep it in one place so both the
 * paywall and the return page send the same prefilled message.
 */
const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "919522333669").replace(/\D/g, "");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.hastrekhaai.online").replace(/\/$/, "");

export type SupportPlan = PaidPlan;

const PLAN_LABEL: Record<PaidPlan, string> = {
  pro: "Pro report",
  diwali: "Pro report + PDF (legacy plan)",
  bundle: "Pro report + Pro PDF + 47 Upay e-book (legacy bundle)",
  ultra: "Ultra Pro",
  membership: "30-day membership",
};

export interface PaymentHelpDetails {
  readingId?: string | null;
  plan?: SupportPlan | null;
  amount?: number | null;
  orderId?: string | null;
  phone?: string | null;
  /** What the visitor was doing when the payment failed. */
  issue?: "checkout_closed" | "not_unlocked" | "return_page" | "pending_back";
}

export function supportWhatsAppNumber() {
  return SUPPORT_WHATSAPP;
}

/** Used when a Pro reader has used all 20 included AI Panditji chat messages. */
export function chatQuotaHelpUrl() {
  const text = [
    "Namaste Hast Rekha AI team 🙏",
    "Mere Pro plan ke 20 AI Panditji chat messages poore ho gaye hain.",
    "Aage chat ke liye 10 coins per message lagte hain.",
    "Kripya batayein ki aur chat coins kaise le sakta hoon.",
  ].join("\n");
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function paymentHelpUrl(details: PaymentHelpDetails = {}) {
  const planLabel = details.plan
    ? `${PLAN_LABEL[details.plan]} (₹${PLAN_PRICES[details.plan]})`
    : "";
  const isPendingBack = details.issue === "pending_back";
  const issue = isPendingBack
    ? "Payment PhonePe page par pending chhod kar main wapas aa gaya hoon. Kripya status check karke report unlock karne me madad karein."
    : details.issue === "not_unlocked" || details.issue === "return_page"
      ? "Payment ke baad report unlock nahi hui."
      : "Payment checkout complete nahi hua / payment drop ho gaya.";

  const lines = [
    "Namaste Hast Rekha AI team 🙏",
    isPendingBack
      ? "Mera PhonePe payment abhi pending hai, meri premium kundali/report taiyar hai."
      : "Mera payment safaltapoorvak nahi ho paya, lekin meri premium kundali/report taiyar hai.",
    issue,
    planLabel ? `Plan: ${planLabel}` : "",
    typeof details.amount === "number" ? `Amount: ₹${details.amount}` : "",
    details.readingId ? `Reading: ${SITE_URL}/reading/${details.readingId}` : "",
    details.orderId ? `Order ID: ${details.orderId}` : "",
    details.phone ? `Mera WhatsApp number: ${details.phone}` : "",
    isPendingBack
      ? "Kripya mera payment check karein aur report unlock karne me madad karein."
      : "Kripya meri premium kundali/report unlock karne me madad karein. Main abhi pay karna chahta hoon.",
  ].filter(Boolean);

  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
}
