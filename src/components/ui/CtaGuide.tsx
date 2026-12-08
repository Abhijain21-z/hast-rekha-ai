"use client";

import { useEffect, useRef, useState } from "react";

const DISMISS_KEY = "hr-cta-guide-off";

type GuidePoint = { x: number; y: number; flip: boolean };

/**
 * A small floating hand that follows the scroll and points at the nearest
 * "start your reading" button (`[data-cta-guide]`).
 *
 * - Desktop only (lg+); phones get the highlighted buttons but no floating hand.
 * - Skips itself for `prefers-reduced-motion` and after the reader has clicked
 *   a CTA once, so it never becomes an annoyance.
 * - Hides while a dialog (free-reading popup, paywall) is open.
 * - Purely decorative: `pointer-events-none`, `aria-hidden`.
 */
export default function CtaGuide() {
  const [point, setPoint] = useState<GuidePoint | null>(null);
  const [armed, setArmed] = useState(false);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 1023px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.sessionStorage.getItem(DISMISS_KEY) === "1") return;

    // Let the page settle before the hand appears — pointing at a button the
    // reader has not read yet feels pushy.
    const timer = window.setTimeout(() => setArmed(true), 1800);

    const apply = (next: GuidePoint | null) =>
      setPoint((prev) => {
        if (!next || !prev) return next;
        if (prev.x === next.x && prev.y === next.y && prev.flip === next.flip) return prev;
        return next;
      });

    const update = () => {
      frame.current = null;
      // A dialog covers the page: pointing at a button behind it is misleading.
      if (document.querySelector('[aria-modal="true"]')) {
        apply(null);
        return;
      }

      const buttons = Array.from(document.querySelectorAll<HTMLElement>("[data-cta-guide]"));
      const vh = window.innerHeight;
      let best: DOMRect | null = null;
      let bestScore = Number.POSITIVE_INFINITY;

      for (const el of buttons) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const onScreen = r.bottom > 90 && r.top < vh - 24;
        if (!onScreen) continue;
        // Prefer the CTA closest to the lower-middle of the viewport: that is
        // where the reader's eyes are while scrolling.
        const score = Math.abs(r.top + r.height / 2 - vh * 0.62);
        if (score < bestScore) {
          bestScore = score;
          best = r;
        }
      }

      if (!best) {
        apply(null);
        return;
      }

      const flip = vh - best.bottom < 86 && best.top > 96;
      apply({
        x: Math.min(Math.max(best.left + best.width / 2, 44), window.innerWidth - 44),
        y: flip ? best.top - 54 : best.bottom + 10,
        flip,
      });
    };

    const schedule = () => {
      if (frame.current !== null) return;
      frame.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // The free-reading popup opens from a timer, not a scroll: poll cheaply so
    // the hand disappears as soon as a dialog mounts.
    const poll = window.setInterval(update, 900);

    const dismiss = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-cta-guide]")) {
        window.sessionStorage.setItem(DISMISS_KEY, "1");
        setArmed(false);
        setPoint(null);
      }
    };
    document.addEventListener("click", dismiss, true);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("click", dismiss, true);
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  if (!armed || !point) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block"
      style={{
        transform: `translate3d(${point.x}px, ${point.y}px, 0)`,
        transition: "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      <div className={`cta-hand relative -translate-x-1/2 ${point.flip ? "rotate-180" : ""}`}>
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-400/60 bg-cosmic-950/90 text-[22px] leading-none shadow-[0_10px_30px_-8px_rgba(245,194,66,0.65)] backdrop-blur">
          👆
        </span>
        <span className="cta-hand-ring" />
      </div>
    </div>
  );
}
