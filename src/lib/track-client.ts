"use client";

/**
 * First-party funnel tracking.
 *
 * Events are beaconed to /api/track and stored in the `funnel_events` table
 * in our own database — no third-party analytics, no cookies. Every call is
 * fire-and-forget: tracking must never break a payment or a form submit.
 */
export type FunnelEvent =
  | "form_submit"
  | "reading_view"
  | "paywall_open"
  | "paywall_dismiss"
  | "checkout_click"
  | "offer_shown"
  | "offer_dismiss"
  | "offer_claim"
  | "exit_poll"
  | "faq_query";

export function trackEvent(
  event: FunnelEvent,
  readingId?: string | null,
  props?: Record<string, string | number | boolean | null | undefined>,
): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({
      event,
      readingId: readingId ?? undefined,
      path: window.location.pathname,
      props: props ?? {},
    });
    if (navigator.sendBeacon) {
      const sent = navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      if (sent) return;
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore — analytics must never break the flow.
  }
}
