import fs from "node:fs";

const env = {};
for (const line of fs.readFileSync(
  "C:\\Users\\abhij\\OneDrive\\Desktop\\my Claudcode project\\hast-rekha-extract\\.env.local",
  "utf8",
).split(/\r?\n/)) {
  const m = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const pg = (await import("pg")).default;
const client = new pg.Client({
  connectionString: process.argv[2] || env.DATABASE_URL,
  ssl: /localhost|127\.0.0\.1/.test(process.argv[2] || env.DATABASE_URL || "")
    ? false
    : { rejectUnauthorized: false },
});
await client.connect();
const r = await client.query(
  "SELECT phone, messages, updated_at FROM whatsapp_chat_history WHERE phone = $1",
  ["919522333669"],
);
console.log("HISTORY_ROWS", r.rowCount);
for (const row of r.rows) {
  console.log("HISTORY", JSON.stringify(row));
}
await client.end();
