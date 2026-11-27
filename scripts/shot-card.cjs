// Screenshot the Instagram card at exactly 1080x1080 with Playwright.
const path = require("path");
const { chromium } = require(path.join(process.env.PLAYWRIGHT_SKILL_DIR || "playwright-skill", "node_modules", "playwright") ?? {});

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto("http://localhost:8787/instagram-card.html");
  await page.waitForTimeout(500);
  const card = page.locator("#card");
  await card.screenshot({ path: "instagram-post-mesha-2026-11-15.png" });
  await browser.close();
  console.log("done");
})();
