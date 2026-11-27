import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Only machine endpoints are disallowed. Every private HTML page
      // (/dashboard, /admin, /login, /register, /reading/<id>, /payment/return)
      // is crawlable and carries `robots: noindex` instead. Blocking HTML in
      // robots.txt made Search Console report it as "Blocked by robots.txt"
      // and hid the noindex signal, so those paths are intentionally absent.
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
