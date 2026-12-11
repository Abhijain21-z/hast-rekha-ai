"use client";

import { useEffect } from "react";

const ADSENSE_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1067207431102415";

/**
 * AdSense is the heaviest third-party script on the site (~230 KB). It is
 * injected after the first paint — on idle, or on the first real interaction,
 * whichever comes first — so it never delays LCP, FCP or the reader's tap.
 * The ownership meta tag in <head> is served independently of this script.
 */
export default function AdSenseLoader() {
  useEffect(() => {
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      if (document.querySelector('script[src*="adsbygoogle"]')) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = ADSENSE_SRC;
      script.crossOrigin = "anonymous";
      document.body.appendChild(script);
    };

    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart", "scroll"];
    const onFirst = () => {
      detach();
      load();
    };
    const detach = () => events.forEach((event) => window.removeEventListener(event, onFirst));

    let idleId: number | undefined;
    let timerId: number | undefined;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(load, { timeout: 4000 });
    } else {
      timerId = window.setTimeout(load, 2500);
    }
    events.forEach((event) => window.addEventListener(event, onFirst, { passive: true }));

    return () => {
      detach();
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return null;
}
