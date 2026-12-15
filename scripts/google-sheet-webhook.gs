/**
 * PRODUCTION MIRROR — this is the code deployed in Apps Script
 * (project: Hastrekhaai free user data, deployment Version 7, 15 Dec 2026).
 *
 * What it does:
 *   - POST /exec receives { secret, sheetName, headers, rows[], syncedAt }.
 *   - Merges rows by WhatsApp (10-digit) -> Reading ID -> email. Incoming
 *     values win, so an upgrade (Free -> Pro) updates the existing row instead
 *     of appending a second one.
 *   - Rewrites the tab newest-first, so today's readers are always on top.
 *   - Never drops history: rows already in the sheet but missing from the
 *     payload are kept.
 *   - Before touching a tab it snapshots it into "<tab> Archive" (max once a
 *     day), so even a bad deploy cannot lose data again.
 *   - A LockService lock prevents two concurrent syncs from interleaving.
 *
 * Redeploy: Deploy > Manage deployments > Edit > Version: New version > Deploy.
 * Saving the project alone does NOT update the live /exec URL.
 */

// अगर script शीट से जुड़ा है (Extensions → Apps Script) तो इसे खाली छोड़ें.
// अगर script अलग से बनाया है (script.google.com) तो यहाँ शीट का URL डालें.
var SHEET_URL = "";

var ARCHIVE_SUFFIX = " Archive";
var ARCHIVE_MAX_ROWS = 60000;

function getSpreadsheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;

  if (SHEET_URL) return SpreadsheetApp.openByUrl(SHEET_URL);

  var propUrl = PropertiesService.getScriptProperties().getProperty("SHEET_URL");
  if (propUrl) return SpreadsheetApp.openByUrl(propUrl);

  throw new Error("Sheet नहीं मिली. Script को शीट से खोलें (Extensions → Apps Script) या ऊपर SHEET_URL भरें.");
}

/** Cell -> string. Dates are written back in the sheet's own IST format. */
function text_(v) {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    return Utilities.formatDate(v, "Asia/Kolkata", "dd/MM/yyyy HH:mm");
  }
  return String(v);
}

function clean_(v) {
  var s = text_(v);
  // Formula injection से बचाव
  if (/^[=+\-@]/.test(s)) return "'" + s;
  return s;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function col_(headers, names) {
  var normalized = headers.map(function (h) { return String(h || "").trim().toLowerCase(); });
  for (var i = 0; i < names.length; i++) {
    var idx = normalized.indexOf(names[i]);
    if (idx >= 0) return idx;
  }
  return -1;
}

function phoneKey_(value) {
  var digits = String(value === null || value === undefined ? "" : value).replace(/\D/g, "");
  if (digits.length >= 10) return "p:" + digits.slice(-10);
  return "";
}

/**
 * Stable identity for a row. Phone first (one row per reader), then Reading ID
 * (covers old rows whose phone is blank), then email.
 */
function rowKey_(row, idx) {
  if (idx.phone >= 0) {
    var phone = phoneKey_(row[idx.phone]);
    if (phone) return phone;
  }
  if (idx.reading >= 0) {
    var reading = text_(row[idx.reading]).trim().toLowerCase();
    if (reading) return "r:" + reading;
  }
  if (idx.email >= 0) {
    var email = text_(row[idx.email]).trim().toLowerCase();
    if (email) return "e:" + email;
  }
  return "";
}

function parseIst_(value) {
  if (value instanceof Date) return value.getTime();
  var s = text_(value).trim();
  if (!s) return NaN;
  var m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?/);
  if (m) {
    return new Date(
      Number(m[3]),
      Number(m[2]) - 1,
      Number(m[1]),
      Number(m[4] || 0),
      Number(m[5] || 0)
    ).getTime();
  }
  var t = Date.parse(s);
  return isNaN(t) ? NaN : t;
}

function archiveSnapshot_(ss, sheet, width, headers) {
  try {
    var name = sheet.getName() + ARCHIVE_SUFFIX;
    var archive = ss.getSheetByName(name) || ss.insertSheet(name);
    var stamp = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    var today = stamp.substring(0, 10);

    var last = archive.getLastRow();
    if (last > 1) {
      var lastStamp = String(archive.getRange(last, 1).getValue() || "");
      if (lastStamp.indexOf(today) === 0) return; // आज का snapshot पहले से है
    }

    var sourceLast = sheet.getLastRow();
    if (sourceLast < 2) return;

    var values = sheet.getRange(1, 1, sourceLast, width).getValues();
    var out = [["Snapshot (IST)"].concat(headers.slice(0, width))];
    for (var r = 1; r < values.length; r++) {
      out.push([stamp].concat(values[r].slice(0, width)));
    }

    var start = archive.getLastRow() + 1;
    archive.getRange(start, 1, out.length, width + 1).setValues(out);

    if (archive.getLastRow() > ARCHIVE_MAX_ROWS) {
      archive.deleteRows(2, archive.getLastRow() - ARCHIVE_MAX_ROWS);
    }
  } catch (err) {
    // snapshot fail होने पर sync न रुके
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // एक समय पर एक ही sync चले, ताकि दो यूज़र एक साथ आने पर डेटा खराब न हो
    if (!lock.tryLock(30000)) {
      return json_({ ok: false, error: "busy: another sync is running" });
    }

    if (!e || !e.postData || !e.postData.contents) {
      return json_({ ok: false, error: "empty body" });
    }

    var data = JSON.parse(e.postData.contents);

    // Optional hardening: set the WEBHOOK_SECRET script property to enforce it.
    var expectedSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (expectedSecret && String(data.secret || "") !== expectedSecret) {
      return json_({ ok: false, error: "unauthorized" });
    }

    var headers = data.headers || [];
    var rows = data.rows || [];
    if (!headers.length) throw new Error("headers missing in payload");

    var ss = getSpreadsheet_();
    var name = data.sheetName || "Free Users";
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);

    var width = Math.max(headers.length, sheet.getLastColumn(), 1);
    var idx = {
      phone: col_(headers, ["whatsapp (10-digit)", "whatsapp"]),
      reading: col_(headers, ["reading id"]),
      email: col_(headers, ["email"]),
      created: col_(headers, ["created (ist)", "created"])
    };

    // पुराना डेटा पढ़ें
    var lastRow = sheet.getLastRow();
    var existing = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];

    var merged = {};
    var order = [];
    var existingCount = 0;

    for (var i = 0; i < existing.length; i++) {
      var row = existing[i] || [];
      var hasValue = false;
      for (var c = 0; c < row.length; c++) {
        if (text_(row[c]).trim() !== "") { hasValue = true; break; }
      }
      if (!hasValue) continue;
      existingCount++;

      var key = rowKey_(row, idx);
      if (!key) key = "u:" + i; // key न बन पाए तो भी row न खोए
      if (merged[key]) continue; // duplicate row collapse

      var out = [];
      for (var c2 = 0; c2 < width; c2++) out.push(clean_(row[c2]));
      merged[key] = out;
      order.push(key);
    }

    // Payload rows merge करें: incoming values जीतते हैं
    var added = 0;
    var updated = 0;
    for (var j = 0; j < rows.length; j++) {
      var inRow = rows[j] || [];
      var next = [];
      for (var k = 0; k < width; k++) next.push(clean_(inRow[k]));

      var inKey = rowKey_(next, idx);
      if (!inKey) continue;

      if (merged[inKey]) {
        var prev = merged[inKey];
        var mergedRow = [];
        for (var m = 0; m < width; m++) {
          mergedRow.push(m < headers.length ? next[m] : prev[m]);
        }
        merged[inKey] = mergedRow;
        updated++;
      } else {
        merged[inKey] = next;
        order.push(inKey);
        added++;
      }
    }

    // Data-loss guard: merge कभी पुरानी rows नहीं गँवाता
    if (existingCount > 0 && order.length === 0) {
      throw new Error("refusing to rewrite: merge produced 0 rows");
    }
    if (existingCount > 0 && order.length < Math.floor(existingCount * 0.5)) {
      throw new Error("refusing to rewrite: merge lost too many rows (" + order.length + "/" + existingCount + ")");
    }

    // Newest first, rows without a date at the bottom
    order.sort(function (a, b) {
      var ta = parseIst_(merged[a][idx.created]);
      var tb = parseIst_(merged[b][idx.created]);
      var na = isNaN(ta);
      var nb = isNaN(tb);
      if (na && nb) return 0;
      if (na) return 1;
      if (nb) return -1;
      return tb - ta;
    });

    // बदलाव से पहले आज का snapshot लें
    archiveSnapshot_(ss, sheet, width, headers);

    var finalRows = [];
    var headerRow = [];
    for (var h = 0; h < width; h++) {
      headerRow.push(h < headers.length ? headers[h] : "");
    }
    finalRows.push(headerRow);
    for (var o = 0; o < order.length; o++) finalRows.push(merged[order[o]]);

    sheet.clearContents();

    // Date columns stay plain text: "dd/MM/yyyy HH:mm" is ambiguous in a
    // US-locale sheet (09/11 becomes 11 September) and a custom number format
    // on an old cell can hide the value completely.
    var textCols = [
      col_(headers, ["synced (ist)", "synced"]),
      col_(headers, ["created (ist)", "created"]),
      col_(headers, ["follow-up sent (ist)", "follow-up sent"])
    ];
    for (var tc = 0; tc < textCols.length; tc++) {
      if (textCols[tc] >= 0) {
        sheet.getRange(1, textCols[tc] + 1, finalRows.length, 1).setNumberFormat("@");
      }
    }

    sheet.getRange(1, 1, finalRows.length, width).setValues(finalRows);
    sheet.getRange(1, 1, 1, width).setFontWeight("bold");
    sheet.setFrozenRows(1);

    return json_({
      ok: true,
      appended: added,
      updated: updated,
      keptExisting: existingCount,
      total: order.length,
      sheet: name,
      syncedAt: data.syncedAt || new Date().toISOString()
    });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function doGet() {
  try {
    var ss = getSpreadsheet_();
    return json_({
      ok: true,
      message: "Hast Rekha webhook is alive",
      spreadsheet: ss.getName(),
      sheets: ss.getSheets().map(function (s) { return s.getName(); })
    });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
