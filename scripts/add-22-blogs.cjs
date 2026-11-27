// Merges the 22 new blogs into src/content/blogs.json (idempotent).
const fs = require("fs");

const path = "src/content/blogs.json";
const batches = [1, 2, 3, 4, 5].map((n) =>
  require(`./blog-batch${n}.cjs`),
).flat();

const existing = JSON.parse(fs.readFileSync(path, "utf8"));
const newSlugs = new Set(batches.map((b) => b.slug));
// Re-running the script replaces its own previous output instead of doubling it.
const kept = existing.filter((b) => !newSlugs.has(b.slug));
const known = new Set(kept.map((b) => b.slug));

function valid(b) {
  return (
    b.slug && b.cat &&
    b.title?.en && b.title?.hi &&
    b.excerpt?.en && b.excerpt?.hi &&
    b.tags?.en?.length && b.tags?.hi?.length &&
    b.intro?.length >= 2 &&
    b.sections?.length >= 5 &&
    b.sections.every(
      (s) => s.h?.en && s.h?.hi && s.p?.length >= 2 &&
        s.p.every((p) => p.en && p.hi),
    ) &&
    b.tip?.en && b.tip?.hi
  );
}

for (const b of batches) {
  if (!valid(b)) throw new Error(`Invalid blog content: ${b.slug}`);
}

batches.sort((a, b) => b.date.localeCompare(a.date));
for (const b of batches) {
  if (known.has(b.slug)) throw new Error(`Duplicate slug: ${b.slug}`);
  known.add(b.slug);
}

const cats = new Set(["palm", "graha", "ratna", "upay", "rashi"]);
for (const b of batches) if (!cats.has(b.cat)) throw new Error(`Bad cat: ${b.slug}`);

const merged = [...batches, ...kept];
fs.writeFileSync(path, JSON.stringify(merged, null, 1));
console.log(`Merged ${batches.length} blogs. Total: ${merged.length}`);
