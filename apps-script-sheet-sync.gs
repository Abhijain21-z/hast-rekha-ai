/**
 * Hast Rekha AI — Google Sheet sync (Apps Script)
 *
 * Site se aane wale webhook calls is Sheet me likhta hai.
 * Format matches src/lib/google-sheets.ts:
 *   POST body: { secret, sheetName, headers, rows, syncedAt }
 *
 * SETUP (sirf ek baar):
 * 1. sheets.new kholo → naam do "Hast Rekha AI Users"
 * 2. Extensions → Apps Script
 * 3. Is poore file ka content Code.gs me paste karo
 * 4. Deploy → New deployment → type: "Web app"
 *      - Execute as: Me
 *      - Who has access: Anyone        ← zaroori hai
 *    Deploy → Authorize karo
 * 5. Jo "Web app URL" mile (…/exec se khatam) — wo chat me paste karo
 */

const SECRET = "fb67507880e113e67290aa026cb9af9ea63393b6d7d54ba8";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) {
      return json_({ ok: false, error: "bad secret" });
    }
    const sheetName = body.sheetName || "Sheet1";
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    // Clear + rewrite: retries kabhi duplicate rows nahi banate.
    sheet.clear();
    if (Array.isArray(body.headers) && body.headers.length) {
      sheet.appendRow(body.headers);
    }
    const rows = Array.isArray(body.rows) ? body.rows : [];
    if (rows.length) {
      sheet
        .getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length)
        .setValues(rows);
    }
    return json_({ ok: true, count: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Browser/redirect-safe JSON response. */
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
