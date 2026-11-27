// Fetch today's rashifal for mesha from the live site and save clean UTF-8 JSON.
const res = await fetch("https://www.hastrekhaai.online/rashifal/mesha");
const html = await res.text();
let text = html
  .replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, "\n")
  .replace(/[ \t]+/g, " ")
  .replace(/\n{2,}/g, "\n");
// Today's block sits between the date heading and the share row.
const start = text.indexOf("Aries");
const todayIdx = text.indexOf("Daily Rashifal");
const shareIdx = text.indexOf("Copy link");
const endIdx = text.indexOf("16 नव", shareIdx);
const block = text.slice(
  shareIdx > 0 ? shareIdx : todayIdx + 1500,
  endIdx > shareIdx ? endIdx : shareIdx + 1500
);
await (await import("node:fs/promises")).writeFile(
  "rashifal-card.json",
  JSON.stringify({ block: block.slice(0, 1600) }, null, 2),
  "utf8"
);
console.log("saved", block.length, "chars");
