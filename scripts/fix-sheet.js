// Fix Google Sheets - add Pro Users headers and functions
const fs = require('fs');
let path = 'src/lib/google-sheets.ts';
let content = fs.readFileSync(path, 'utf8');

// 1. Add PRO_USERS_SHEET_HEADERS after FREE_USERS_SHEET_HEADERS closing
const target1 = '] as const;\\n\\nexport const FREE_USERS_SHEET_NAME = "Free Users";';
const replacement1 = target1 + '\\n\\nexport const PRO_USERS_SHEET_HEADERS = [' + '\\n' + '  "Synced (IST)",' + '\\n' + '  "Created (IST)",' + '\\n' + '  "Name",' + '\\n' + '  "WhatsApp (10-digit)",' + '\\n' + '  "Email",' + '\\n' + '  "Birth Date",' + '\\n' + '  "Birth Time",' + '\\n' + '  "Place",' + '\\n' + '  "Gender",' + '\\n' + '  "Married",' + '\\n' + '  "Rashi",' + '\\n' + '  "Nakshatra",' + '\\n' + '  "Plan",' + '\\n' + '  "Report Download Link",' + '\\n' + '] as const;';

if (content.includes(target1) && !content.includes('PRO_USERS_SHEET_HEADERS')) {
    content = content.replace(target1, replacement1);
    console.log('Step 1: PRO_USERS_SHEET_HEADERS added');
} else {
    console.log('Step 1: Already exists or target not found');
}

// 2. Add buildProUsersSheetData and syncProUsersToSheet at the end of the file
// Find the last line and add new functions
const lastLineMarker = 'export async function getLastSheetSync()';
if (content.includes(lastLineMarker)) {
    // Add new functions before getLastSheetSync
    const newFunctions = '\\n\\n/**\\n * Build the Pro Users sheet data.\\n * One row per Pro/Ultra buyer with report download link.\\n */\\nexport async function buildProUsersSheetData(): Promise<{headers: string[], rows: string[][], totalReadings: number, skippedPaid: number}> {\\n' + '  const [premiumRows, ultraRows] = await Promise.all([\\n' + '    db.select({ phone: readings.whatsappPhone, premium: readings.premium, ultra: readings.ultra, fullName: readings.fullName }).from(readings).where(eq(readings.premium, true)),\\n' + '    db.select({ phone: readings.whatsappPhone, premium: readings.premium, ultra: readings.ultra }).from(readings).where(eq(readings.ultra, true)),\\n' + '  ]);\\n' + '\\n' + '  const rows = [];\\n' + '  const seen = new Set();\\n' + '  let skippedPaid = 0;\\n' + '\\n' + '  for (const row of premiumRows) {\\n' + '    const phone = toIndiaTenDigits(row.phone);\\n' + '    if (!phone || seen.has(phone)) continue;\\n' + '    seen.add(phone);\\n' + '    const downloadToken = await generateReportPdfToken(row.fullName);\\n' + '    rows.push([\\n' + '      ist(new Date()),\\n' + '      ist(row.birthDate),\\n' + '      sheetSafe(row.fullName),\\n' + '      phone ?? "",\\n' + '      sheetSafe(""),\\n' + '      row.birthDate ?? "",\\n' + '      row.birthTime ?? "",\\n' + '      sheetSafe(row.placeName ?? ""),\\n' + '      row.gender ?? "",\\n' + '      row.married === true ? "Yes" : row.married === false ? "No" : "",\\n' + '      rashiLabel(row.result?.moonRashi),\\n' + '      nakshatraLabel(row.result?.nakshatra),\\n' + '      row.premium ? "Pro" : "Ultra",\\n' + '      downloadToken || "-"\\n' + '    ]);\\n' + '  }\\n' + '  for (const row of ultraRows) {\\n' + '    if (seen.has(row.phone)) continue;\\n' + '    seen.add(row.phone);\\n' + '    rows.push([\\n' + '      ist(new Date()),\\n' + '      ist(row.birthDate),\\n' + '      sheetSafe(row.fullName),\\n' + '      toIndiaTenDigits(row.phone) ?? "",\\n' + '      sheetSafe(""),\\n' + '      row.birthDate ?? "",\\n' + '      row.birthTime ?? "",\\n' + '      sheetSafe(row.placeName ?? ""),\\n' + '      row.gender ?? "",\\n' + '      row.married === true ? "Yes" : row.married === false ? "No" : "",\\n' + '      rashiLabel(row.result?.moonRashi),\\n' + '      nakshatraLabel(row.result?.nakshatra),\\n' + '      "Ultra",\\n' + '      "-"\\n' + '    ]);\\n' + '  }\\n' + '  return { headers: PRO_USERS_SHEET_HEADERS, rows, totalReadings: premiumRows.length + ultraRows.length, skippedPaid };\\n' + '}';

    if (!content.includes('buildProUsersSheetData')) {
        content = content.replace lastLineMarker, newFunctions + lastLineMarker;
        console.log('Step 2: buildProUsersSheetData added');
    } else {
        console.log('Step 2: buildProUsersSheetData already exists');
    }
} else {
    console.log('Could not find getLastSheetSync marker');
}

// 3. Add syncProUsersToSheet function (similar pattern to syncFreeUsersToSheet)
const syncMarker = 'export async function syncFreeUsersToSheet(';
if (content.includes(syncMarker)) {
    const newSync = '\\n\\nexport async function syncProUsersToSheet(options = {}) {\\n' + '  const config = getGoogleSheetsConfig();\\n' + '  const dryRun = options.dryRun === true;\\n' + '\\n' + '  let data: {headers: string[], rows: string[][], totalReadings: number, skippedPaid: number};\\n' + '  try {\\n' + '    data = await buildProUsersSheetData();\\n' + '  } catch (error) {\\n' + '    return {\\n' + '      ok: false,\\n' + '      configured: config.configured,\\n' + '      dryRun,\\n' + '      rowCount: 0,\\n' + '      totalReadings: 0,\\n' + '      skippedPaid: 0,\\n' + '      syncedAt,\\n' + '      sheetUrl: config.sheetUrl,\\n' + '      error: `database: ${error instanceof Error ? error.message : String(error)}`\\n' + '    };\\n' + '  }\\n' + '\\n' + '  const base: Omit<SheetSyncResult, "ok" | "error"> = {\\n' + '    configured: config.configured,\\n' + '    dryRun,\\n' + '    rowCount: data.rows.length,\\n' + '    totalReadings: data.totalReadings,\\n' + '    skippedPaid: data.skippedPaid,\\n' + '    syncedAt,\\n' + '    sheetUrl: config.sheetUrl,\\n' + '  };\\n' + '\\n' + '  if (dryRun) {\\n' + '    return { ...base, ok: true };\\n' + '  }\\n' + '\\n' + '  if (!config.configured) {\\n' + '    return {\\n' + '      ...base,\\n' + '      ok: false,\\n' + '      error: "GOOGLE_SHEETS_WEBHOOK_URL / GOOGLE_SHEETS_WEBHOOK_SECRET is not set"\\n' + '    };\\n' + '  }\\n' + '\\n' + '  let runId: string | null = null;\\n' + '  try {\\n' + '    await ensureOutreachTables();\\n' + '    const inserted = await pool.query`INSERT INTO outreach_sync_runs (status) VALUES (running) RETURNING id`;\\n' + '    runId = inserted.rows[0]?.id ?? null;\\n' + '  } catch (error) {\\n' + '    console.error("[google-sheets] could not start sync log:", error instanceof Error ? error.message : error),\\n' + '  }\\n' + '\\n' + '  try {\\n' + '    const res = await fetch(config.webhookUrl, {\\n' + '      method: "POST",\\n' + '      headers: { "Content-Type": "application/json" },\\n' + '      body: JSON.stringify({\\n' + '        secret: config.secret,\\n' + '        sheetName: PRO_USERS_SHEET_NAME,\\n' + '        headers: data.headers,\\n' + '        rows: data.rows,\\n' + '        syncedAt,\\n' + '      }),\\) + '    };\\n' + '    const json = (await res.json().catch(() => null)) as\\n' + '      | { ok?: boolean; count?: number; error?: string }\\n' + '      | null;\\n' + '\\n' + '    if (!res.ok || !json?.ok) {\\n' + '      throw new Error(json?.error || `Google Sheet webhook returned ${res.status}`);\\n' + '    }\\n' + '\\n' + '    if (runId) {\\n' + '      await pool.query`UPDATE outreach_sync_runs SET status=success, row_count=$1, finished_at=now() WHERE id=$2`, [data.rows.length, runId];\\n' + '    } catch (error) {\\n' + '    }\\n' + '    return { ...base, ok: true };\\n' + '  } catch (error) {\\n' + '    const message = error instanceof Error ? error.message : String(error);\\n' + '    if (runId) {\\n' + '      await pool.query`UPDATE outreach_sync_runs SET status=error, row_count=$1, error=$2, finished_at=now() WHERE id=$3`, [data.rows.length, message.slice(0, 1000), runId];\\n' + '    }\\n' + '    return { ...base, ok: false, error: message };\\n' + '  }\\n' + '}');

    if (!content.includes('syncProUsersToSheet')) {
        content = content.replace(syncMarker, newSync + syncMarker);
        console.log('Step 3: syncProUsersToSheet added');
    } else {
        console.log('Step 3: syncProUsersToSheet already exists');
    }
} else {
    console.log('Could not find syncMarker');
}

fs.writeFileSync(path, content);
console.log('All steps complete');