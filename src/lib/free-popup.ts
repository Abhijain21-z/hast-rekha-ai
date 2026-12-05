"use client";

/** Fired when a CTA wants the free-reading popup opened on the current page. */
export const FREE_POPUP_EVENT = "hr:open-free-popup";

export function openFreeReadingPopup() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FREE_POPUP_EVENT));
}
