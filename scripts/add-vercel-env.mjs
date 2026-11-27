// Push env vars from a dotenv-style file into the linked Vercel project.
// Usage: node scripts/add-vercel-env.mjs <env-file> [environment]
// Values are piped to `vercel env add` via stdin and never printed.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [file, environment = "production"] = process.argv.slice(2);
if (!file) {
  console.error("usage: node scripts/add-vercel-env.mjs <env-file> [environment]");
  process.exit(1);
}

const lines = readFileSync(file, "utf8")
  .split(/\r?\n/)
  .filter((l) => /^[A-Z0-9_]+=/.test(l));

let ok = 0;
let fail = 0;
let skipped = 0;
for (const line of lines) {
  const eq = line.indexOf("=");
  const key = line.slice(0, eq);
  const value = line.slice(eq + 1).replace(/^"|"$/g, "");
  if (value.includes("<<<") || !value.trim()) {
    skipped++;
    console.log(`skip (placeholder/empty): ${key}`);
    continue;
  }
  const res = spawnSync("npx", ["vercel", "env", "add", key, environment, "--yes"], {
    input: value + "\n",
    encoding: "utf8",
    shell: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  const out = `${res.stdout ?? ""}${res.stderr ?? ""}`;
  if (res.status === 0 && !/error/i.test(out.slice(-200))) {
    ok++;
    console.log(`added: ${key}`);
  } else if (/already exists/i.test(out)) {
    ok++;
    console.log(`updated existing: ${key}`);
  } else {
    fail++;
    console.log(`FAILED: ${key} (details suppressed)`);
  }
}
console.log(`\ndone: ${ok} added, ${fail} failed, ${skipped} skipped (placeholders)`);
