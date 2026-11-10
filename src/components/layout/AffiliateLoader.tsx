"use client";

import { useEffect } from "react";

const SRC = "https://tp-em.com/NTk4NDY4.js?t=598468";

/**
 * Third-party ad-network loader.
 *
 * It used to be an inline `<script>` inside `<head>`. That script rewrites the
 * head at parse time (adds its own attributes and injects another script), so
 * React saw a DOM tree that did not match the server HTML and reported a
 * hydration mismatch on every route. It also produced a "config is not valid"
 * console error on localhost, where the network blocks the request and the
 * loader cannot resolve its config.
 *
 * Loading it from a client effect keeps it off the hydration pass entirely and
 * keeps local development quiet. The tag is skipped on localhost/127.0.0.1 so
 * local console stays clean; production still loads it once per page.
 */
export default function AffiliateLoader() {
  useEffect(() => {
    const host = window.location.hostname;
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local")
    ) {
      return;
    }

    // React StrictMode runs effects twice in dev; guard against duplicates.
    if (document.querySelector('script[data-tp-loader="1"]')) return;

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-tp-loader", "1");
    script.setAttribute("data-cmp-ab", "2");
    script.src = SRC;
    document.head.appendChild(script);
  }, []);

  return null;
}
