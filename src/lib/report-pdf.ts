/**
 * Server-side Pro report PDF.
 *
 * The website's "download" used to be `window.print()`, which opens a dialog
 * instead of downloading a file. This module builds a real, multi-page A4 PDF
 * from the same deterministic report data the page renders, so the payment
 * webhook can store a permanent link and send it on WhatsApp.
 *
 * pdf-lib + fontkit are used instead of a headless browser: the report is
 * generated inside a serverless function, where Chromium is too large and too
 * slow. The Devanagari font is bundled with the API routes (see next.config.ts).
 */
import "regenerator-runtime/runtime.js";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { ReadingDTO } from "./dto";

/** Server-side PDF input: the DTO plus the palm photo, which is never shipped to clients. */
type PdfReading = ReadingDTO & { palmImage?: string | null };
import { formatDate, formatTime12, tzLabel } from "./dto";
import type { Bi } from "./i18n";
import { buildPalmReport, AREAS, type PalmReport } from "./palm";
import { buildPremiumReport, type PremiumReport } from "./premium";
import { buildMantraReport, type MantraReport } from "./mantra";
import { buildProQA } from "./pro-qa";
import { nakshatraAt, rashiAt } from "./content";
import { DIWALI_PUJA_PDF_URL } from "./diwali-pdf-url";
import { BOOKS_LIBRARY_URL } from "./flags";
import type { AdvancedChart, Graha, PlanetPosition } from "./astro/types";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 44;
const CONTENT_W = PAGE_W - M * 2;
const TOP = PAGE_H - 58;
const BOTTOM = 54;

const GOLD = rgb(0.78, 0.58, 0.14);
const GOLD_DARK = rgb(0.55, 0.38, 0.07);
const GOLD_LIGHT = rgb(0.96, 0.82, 0.42);
const NAVY = rgb(0.07, 0.06, 0.13);
const INK = rgb(0.13, 0.15, 0.2);
const MUTED = rgb(0.42, 0.45, 0.5);
const LINE = rgb(0.88, 0.87, 0.84);
const WHITE = rgb(1, 1, 1);
const CREAM = rgb(0.985, 0.975, 0.95);

type Color = ReturnType<typeof rgb>;

const GRAHA_HI: Record<Graha, string> = {
  sun: "सूर्य",
  moon: "चंद्र",
  mars: "मंगल",
  mercury: "बुध",
  jupiter: "गुरु",
  venus: "शुक्र",
  saturn: "शनि",
  rahu: "राहु",
  ketu: "केतु",
};

const AREA_HI: Record<string, string> = {
  career: "करियर",
  love: "प्रेम",
  health: "स्वास्थ्य",
  wealth: "धन",
  family: "परिवार",
  spirituality: "आध्यात्म",
  travel: "यात्रा",
  fame: "प्रसिद्धि",
};

function hi(value: Bi | undefined | null): string {
  return value ? value.hi || value.en || "" : "";
}

/** Strip glyphs the embedded font does not cover and normalise punctuation. */
function clean(input: string): string {
  return (input ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/₹/g, "Rs. ")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[·•]/g, "|")
    .replace(/[✦✧★☆◆◇]/g, "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ReportFonts {
  hi: PDFFont;
  hiBold: PDFFont;
  latin: PDFFont;
  latinBold: PDFFont;
}

const DEVANAGARI = /[\u0900-\u097F\u200C\u200D]/;

function isDevanagari(ch: string): boolean {
  return DEVANAGARI.test(ch);
}

interface TextRun {
  text: string;
  dev: boolean;
}

/**
 * pdf-lib applies OpenType shaping only to the Devanagari font. Noto Sans
 * Devanagari has no Latin letters, while Mukta/Hind break the matras under
 * pdf-lib's shaper. Splitting a line into script runs lets each part use the
 * font that renders it correctly.
 */
function splitRuns(input: string): TextRun[] {
  const text = clean(input);
  const runs: TextRun[] = [];
  for (const ch of Array.from(text)) {
    if (/\s/.test(ch) && runs.length) {
      runs[runs.length - 1].text += ch;
      continue;
    }
    const dev = isDevanagari(ch);
    const last = runs[runs.length - 1];
    if (last && last.dev === dev) last.text += ch;
    else runs.push({ text: ch, dev });
  }
  return runs;
}

function runFont(run: TextRun, bold: boolean, fonts: ReportFonts): PDFFont {
  if (run.dev) return bold ? fonts.hiBold : fonts.hi;
  return bold ? fonts.latinBold : fonts.latin;
}

/**
 * Width measurements are cached by text/size/weight. Measuring Devanagari
 * text runs the full OpenType shaping pipeline in fontkit, which costs
 * milliseconds per call; the report measures the same labels and words many
 * times, and without this cache a single PDF took ~60 seconds to build.
 */
const widthCache = new Map<string, number>();
const WIDTH_CACHE_LIMIT = 20_000;

function measureRich(input: string, size: number, bold: boolean, fonts: ReportFonts): number {
  const key = `${bold ? 1 : 0}|${size}|${input}`;
  const cached = widthCache.get(key);
  if (cached !== undefined) return cached;

  const width = splitRuns(input).reduce(
    (sum, run) => sum + runFont(run, bold, fonts).widthOfTextAtSize(run.text, size),
    0,
  );
  // The cache is process-wide; clear it wholesale if a long-lived serverless
  // instance ever fills it, rather than growing without bound.
  if (widthCache.size >= WIDTH_CACHE_LIMIT) widthCache.clear();
  widthCache.set(key, width);
  return width;
}

/**
 * Cheap approximation of a line's width for wrapping decisions only.
 *
 * Exact measurement runs fontkit's full OpenType shaping, which costs about a
 * millisecond per word. Line breaks only need a close estimate, so Devanagari
 * runs are measured as the sum of their code-point advances instead. That is
 * 3-8% wider than the shaped width (never narrower), so text wraps a touch
 * early but can never overflow. Drawing still uses exact widths, so runs stay
 * flush against each other.
 */
interface FontkitFont {
  unitsPerEm: number;
  glyphForCodePoint(cp: number): { advanceWidth: number };
}

const advanceCache = new Map<string, number>();

function fontkitFont(font: PDFFont): FontkitFont | null {
  const embedder = (font as unknown as { embedder?: { font?: FontkitFont } }).embedder;
  return embedder?.font ?? null;
}

function approximateWidth(font: PDFFont, text: string, size: number): number {
  const fk = fontkitFont(font);
  if (!fk) return font.widthOfTextAtSize(text, size);
  let total = 0;
  for (const ch of text) {
    const key = `${font.name}|${ch}`;
    let advance = advanceCache.get(key);
    if (advance === undefined) {
      advance = fk.glyphForCodePoint(ch.codePointAt(0)!).advanceWidth;
      if (advanceCache.size >= WIDTH_CACHE_LIMIT) advanceCache.clear();
      advanceCache.set(key, advance);
    }
    total += advance;
  }
  return (total / fk.unitsPerEm) * size;
}

function measureRichFast(
  input: string,
  size: number,
  bold: boolean,
  fonts: ReportFonts,
): number {
  // clean() trims, so a whitespace-only string would measure as zero. Wrapping
  // adds this width between words, and a zero there lets lines run off the page.
  if (!input.trim()) {
    return runFont({ text: " ", dev: false }, bold, fonts).widthOfTextAtSize(" ", size);
  }
  return splitRuns(input).reduce(
    (sum, run) =>
      sum +
      (run.dev
        ? approximateWidth(runFont(run, bold, fonts), run.text, size)
        : runFont(run, bold, fonts).widthOfTextAtSize(run.text, size)),
    0,
  );
}

function wrapRich(
  input: string,
  size: number,
  maxWidth: number,
  bold: boolean,
  fonts: ReportFonts,
): string[] {
  const words = clean(input).split(" ").filter(Boolean);
  const lines: string[] = [];
  const spaceWidth = measureRichFast(" ", size, bold, fonts);
  let line = "";
  let lineWidth = 0;
  for (const word of words) {
    const wordWidth = measureRichFast(word, size, bold, fonts);
    const candidateWidth = line ? lineWidth + spaceWidth + wordWidth : wordWidth;
    if (candidateWidth <= maxWidth) {
      line = line ? `${line} ${word}` : word;
      lineWidth = candidateWidth;
      continue;
    }
    if (line) lines.push(line);
    if (wordWidth > maxWidth) {
      let rest = word;
      while (rest.length) {
        let cut = rest.length;
        while (cut > 1 && measureRichFast(rest.slice(0, cut), size, bold, fonts) > maxWidth) cut -= 1;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = "";
      lineWidth = 0;
    } else {
      line = word;
      lineWidth = wordWidth;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function drawRich(
  page: PDFPage,
  input: string,
  x: number,
  y: number,
  size: number,
  color: Color,
  bold: boolean,
  fonts: ReportFonts,
): void {
  let cursor = x;
  for (const run of splitRuns(input)) {
    const font = runFont(run, bold, fonts);
    page.drawText(run.text, { x: cursor, y, size, font, color });
    cursor += font.widthOfTextAtSize(run.text, size);
  }
}

function fmtDate(value: string | null | undefined): string {
  if (!value) return "-";
  const iso = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return value;
  return formatDate(iso, "hi");
}

function fmtDateTime(value: string | null | undefined): string {
  if (!value) return "-";
  return value.replace("T", " ").replace(/\.\d+Z?$/, "").replace("Z", "");
}

function fontDir(): string {
  // `process.cwd()` is the project root locally and `/var/task` on Vercel.
  // next.config.ts traces src/assets/fonts into every /api route.
  return path.join(process.cwd(), "src", "assets", "fonts");
}

let fontCache: { regular: Buffer; bold: Buffer } | null = null;
function loadFonts(): { regular: Buffer; bold: Buffer } {
  if (fontCache) return fontCache;
  const dir = fontDir();
  fontCache = {
    // Noto Sans Devanagari is the only tested font that pdf-lib shapes
    // correctly for Hindi. Latin runs are drawn with Helvetica instead.
    regular: fs.readFileSync(path.join(dir, "NotoSansDevanagari-Regular.ttf")),
    bold: fs.readFileSync(path.join(dir, "NotoSansDevanagari-Bold.ttf")),
  };
  return fontCache;
}

class Writer {
  readonly doc: PDFDocument;
  readonly fonts: ReportFonts;
  page: PDFPage;
  y: number;
  pageNo = 0;

  constructor(doc: PDFDocument, fonts: ReportFonts) {
    this.doc = doc;
    this.fonts = fonts;
    this.page = doc.addPage([PAGE_W, PAGE_H]);
    this.y = TOP;
    this.pageNo = 1;
    this.basePage();
  }

  text(input: string, x: number, y: number, size: number, color: Color, bold = false) {
    drawRich(this.page, input, x, y, size, color, bold, this.fonts);
  }

  measure(input: string, size: number, bold = false) {
    return measureRich(input, size, bold, this.fonts);
  }

  wrap(input: string, size: number, maxWidth: number, bold = false) {
    return wrapRich(input, size, maxWidth, bold, this.fonts);
  }

  private basePage() {
    this.page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: WHITE });
    this.page.drawLine({
      start: { x: M, y: PAGE_H - 30 },
      end: { x: PAGE_W - M, y: PAGE_H - 30 },
      thickness: 0.5,
      color: LINE,
    });
    this.footer();
  }

  private footer() {
    this.text("हस्त रेखा AI · hastrekhaai.online", M, 28, 7.5, MUTED);
    const label = String(this.pageNo);
    const w = this.measure(label, 8, true);
    this.text(label, PAGE_W - M - w, 28, 8, GOLD_DARK, true);
  }

  newPage() {
    this.page = this.doc.addPage([PAGE_W, PAGE_H]);
    this.pageNo += 1;
    this.y = TOP;
    this.basePage();
  }

  ensure(height: number) {
    if (this.y - height < BOTTOM) this.newPage();
  }

  heading(text: string, kicker?: string) {
    this.ensure(76);
    this.y -= 6;
    if (kicker) {
      this.text(kicker.toUpperCase(), M, this.y, 7.5, GOLD, true);
      this.y -= 12;
    }
    this.page.drawRectangle({ x: M, y: this.y - 3, width: 3, height: 18, color: GOLD });
    this.text(text, M + 12, this.y, 16, NAVY, true);
    this.y -= 25;
    this.page.drawLine({
      start: { x: M, y: this.y + 5 },
      end: { x: PAGE_W - M, y: this.y + 5 },
      thickness: 0.7,
      color: GOLD,
    });
    this.y -= 9;
  }

  subheading(text: string, color: Color = GOLD_DARK) {
    this.ensure(42);
    this.y -= 4;
    this.text(text, M, this.y, 12.5, color, true);
    this.y -= 18;
  }

  paragraph(
    text: string,
    opts: { size?: number; color?: Color; indent?: number; gap?: number; bold?: boolean } = {},
  ) {
    const size = opts.size ?? 10.5;
    const color = opts.color ?? INK;
    const indent = opts.indent ?? 0;
    const gap = opts.gap ?? 8;
    const lineHeight = size * 1.55;
    const lines = this.wrap(text, size, CONTENT_W - indent, opts.bold);
    for (const line of lines) {
      this.ensure(lineHeight);
      this.text(line, M + indent, this.y, size, color, opts.bold);
      this.y -= lineHeight;
    }
    this.y -= gap;
  }

  bullet(text: string, opts: { size?: number; color?: Color } = {}) {
    const size = opts.size ?? 10.5;
    const color = opts.color ?? INK;
    const lineHeight = size * 1.5;
    const lines = this.wrap(text, size, CONTENT_W - 16);
    this.ensure(lines.length * lineHeight + 8);
    this.page.drawCircle({ x: M + 3.5, y: this.y + 3, size: 1.8, color: GOLD });
    lines.forEach((line, i) => {
      this.text(line, M + 13, this.y - i * lineHeight, size, color);
    });
    this.y -= lines.length * lineHeight + 6;
  }

  keyValue(label: string, value: string) {
    const labelW = 122;
    const valueW = CONTENT_W - labelW;
    const lines = this.wrap(value || "-", 10.5, valueW);
    const h = Math.max(20, lines.length * 15.5 + 5);
    this.ensure(h + 2);
    this.text(label, M, this.y, 9.5, GOLD_DARK, true);
    lines.forEach((line, i) => {
      this.text(line, M + labelW, this.y - i * 15.5, 10.5, INK);
    });
    this.y -= h;
    this.page.drawLine({
      start: { x: M, y: this.y + 7 },
      end: { x: PAGE_W - M, y: this.y + 7 },
      thickness: 0.35,
      color: LINE,
    });
  }

  table(headers: string[], rows: string[][], widths?: number[], fontSize = 8.4) {
    const cols = headers.length;
    if (!cols || !rows.length) return;
    const fractions = widths?.length === cols ? widths : Array(cols).fill(1 / cols);
    const colW = fractions.map((f) => f * CONTENT_W);
    const pad = 4;
    const lh = fontSize * 1.35;
    const headerH = lh + pad * 2;

    const drawHeader = () => {
      this.ensure(headerH + 24);
      this.page.drawRectangle({ x: M, y: this.y - headerH, width: CONTENT_W, height: headerH, color: rgb(0.965, 0.935, 0.86) });
      let x = M;
      headers.forEach((hdr, i) => {
        this.text(hdr, x + pad, this.y - headerH + pad + 1.5, fontSize, NAVY, true);
        x += colW[i];
      });
      this.y -= headerH;
    };

    drawHeader();
    rows.forEach((row, ri) => {
      const cellLines = row.map((cell, i) => this.wrap(cell, fontSize, colW[i] - pad * 2));
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowH = maxLines * lh + pad * 2;
      if (this.y - rowH < BOTTOM) {
        this.newPage();
        drawHeader();
      }
      if (ri % 2 === 1) {
        this.page.drawRectangle({ x: M, y: this.y - rowH, width: CONTENT_W, height: rowH, color: rgb(0.985, 0.978, 0.955) });
      }
      let x = M;
      cellLines.forEach((lines, i) => {
        lines.forEach((line, j) => {
          this.text(line, x + pad, this.y - pad - fontSize - j * lh, fontSize, INK);
        });
        x += colW[i];
      });
      this.page.drawLine({
        start: { x: M, y: this.y - rowH },
        end: { x: PAGE_W - M, y: this.y - rowH },
        thickness: 0.35,
        color: LINE,
      });
      this.y -= rowH;
    });
    this.y -= 9;
  }

  chart(points: { age: number; value: number }[], luckyAges: number[], turning: { age: number; label: string }[], currentAge: number) {
    const chartH = 178;
    this.ensure(chartH + 20);
    const x0 = M + 30;
    const y0 = this.y - chartH + 18;
    const w = CONTENT_W - 40;
    const h = chartH - 36;

    for (let i = 0; i <= 4; i++) {
      const v = i * 25;
      const yy = y0 + (v / 100) * h;
      this.page.drawLine({ start: { x: x0, y: yy }, end: { x: x0 + w, y: yy }, thickness: 0.3, color: LINE });
      this.text(String(v), M, yy - 2.5, 6.5, MUTED);
    }
    for (let age = 0; age <= 90; age += 15) {
      const xx = x0 + (age / 90) * w;
      this.page.drawLine({ start: { x: xx, y: y0 }, end: { x: xx, y: y0 + h }, thickness: 0.25, color: rgb(0.93, 0.93, 0.9) });
      const label = String(age);
      const lw = this.measure(label, 6.5);
      this.text(label, xx - lw / 2, y0 - 12, 6.5, MUTED);
    }

    const plotted = points
      .filter((p) => p.age >= 0 && p.age <= 90)
      .map((p) => ({
        x: x0 + (p.age / 90) * w,
        y: y0 + (Math.max(0, Math.min(100, p.value)) / 100) * h,
      }));
    for (let i = 1; i < plotted.length; i++) {
      this.page.drawLine({ start: plotted[i - 1], end: plotted[i], thickness: 1.6, color: GOLD });
    }
    for (const age of luckyAges) {
      if (age < 0 || age > 90) continue;
      const xx = x0 + (age / 90) * w;
      const point = points.find((p) => p.age === age);
      if (!point) continue;
      const yy = y0 + (Math.max(0, Math.min(100, point.value)) / 100) * h;
      this.page.drawCircle({ x: xx, y: yy, size: 3, color: GOLD_LIGHT });
    }
    for (const tp of turning) {
      if (tp.age < 0 || tp.age > 90) continue;
      const xx = x0 + (tp.age / 90) * w;
      const point = points.find((p) => p.age === tp.age);
      if (!point) continue;
      const yy = y0 + (Math.max(0, Math.min(100, point.value)) / 100) * h;
      this.page.drawLine({ start: { x: xx, y: y0 }, end: { x: xx, y: y0 + h }, thickness: 0.6, color: rgb(0.55, 0.4, 0.8) });
    }
    if (currentAge >= 0 && currentAge <= 90) {
      const xx = x0 + (currentAge / 90) * w;
      this.page.drawLine({ start: { x: xx, y: y0 }, end: { x: xx, y: y0 + h }, thickness: 0.8, color: rgb(0.15, 0.6, 0.45) });
      const label = `अब ${currentAge}`;
      this.text(label, xx + 3, y0 + h - 10, 7, rgb(0.15, 0.5, 0.38), true);
    }
    this.page.drawRectangle({ x: x0, y: y0, width: w, height: h, borderColor: LINE, borderWidth: 0.5 });
    this.y -= chartH + 12;
  }
}

function drawCover(doc: PDFDocument, fonts: ReportFonts, reading: PdfReading) {
  const page = doc.addPage([PAGE_W, PAGE_H]);
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: NAVY });
  page.drawCircle({ x: PAGE_W - 70, y: PAGE_H - 90, size: 180, color: rgb(0.24, 0.16, 0.42), opacity: 0.35 });
  page.drawCircle({ x: 90, y: 110, size: 150, color: rgb(0.5, 0.35, 0.08), opacity: 0.22 });
  page.drawRectangle({
    x: 26,
    y: 26,
    width: PAGE_W - 52,
    height: PAGE_H - 52,
    borderColor: GOLD,
    borderWidth: 1.2,
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: PAGE_W - 68,
    height: PAGE_H - 68,
    borderColor: rgb(0.45, 0.34, 0.12),
    borderWidth: 0.4,
  });

  drawRich(page, "HAST REKHA AI", 58, PAGE_H - 86, 10, GOLD_LIGHT, true, fonts);
  drawRich(page, "वैदिक ज्योतिष · हस्तरेखा · अंक ज्योतिष", 58, PAGE_H - 108, 10, rgb(0.85, 0.83, 0.9), false, fonts);
  drawRich(page, "PRO", 58, PAGE_H - 190, 13, GOLD, true, fonts);
  drawRich(page, "पूरी वैदिक रिपोर्ट", 58, PAGE_H - 236, 30, WHITE, true, fonts);
  drawRich(page, "Complete Vedic & Palm Report", 58, PAGE_H - 262, 12, rgb(0.78, 0.75, 0.85), false, fonts);

  page.drawLine({ start: { x: 58, y: PAGE_H - 288 }, end: { x: PAGE_W - 58, y: PAGE_H - 288 }, thickness: 0.8, color: GOLD });

  const nameLines = wrapRich(reading.fullName || "अमुक", 26, PAGE_W - 116, true, fonts);
  nameLines.slice(0, 2).forEach((line, i) => {
    drawRich(page, line, 58, PAGE_H - 340 - i * 32, 26, GOLD_LIGHT, true, fonts);
  });

  const details = [
    ["जन्म तिथि", formatDate(reading.birthDate, "hi")],
    ["जन्म समय", `${formatTime12(reading.birthTime)} (${tzLabel(reading.tzOffset)})`],
    ["जन्म स्थान", reading.placeName],
    ["राशि", hi(rashiAt(reading.result.moonRashi).name)],
    ["नक्षत्र", `${hi(nakshatraAt(reading.result.nakshatra).name)} · पद ${reading.result.pada}`],
    ["लग्न", hi(rashiAt(reading.result.lagna).name)],
  ];
  let dy = PAGE_H - 410;
  for (const [label, value] of details) {
    drawRich(page, label, 58, dy, 9.5, GOLD, true, fonts);
    drawRich(page, value, 170, dy, 10.5, WHITE, false, fonts);
    dy -= 24;
  }

  page.drawRectangle({ x: 58, y: 148, width: PAGE_W - 116, height: 82, color: rgb(0.12, 0.1, 0.2), opacity: 0.85, borderColor: rgb(0.35, 0.28, 0.12), borderWidth: 0.5 });
  const inside = [
    "इस रिपोर्ट में: राशि · नक्षत्र · लग्न · अतीत · जीवन यात्रा ग्राफ · 12 जीवन क्षेत्र · हस्तरेखा",
    "कुंडली · पंचांग · दशा · गोचर · सोलह वर्ग · शुभ अंक · उपाय · 5 वर्षीय रोडमैप",
  ];
  inside.forEach((line, i) => {
    drawRich(page, line, 72, 202 - i * 18, 8.2, rgb(0.88, 0.86, 0.9), false, fonts);
  });

  drawRich(page, `Report ID: ${reading.id.slice(0, 8).toUpperCase()}`, 58, 104, 8, rgb(0.7, 0.68, 0.75), false, fonts);
  drawRich(page, `तैयार: ${formatDate(new Date().toISOString().slice(0, 10), "hi")}`, 58, 88, 8, rgb(0.7, 0.68, 0.75), false, fonts);
  drawRich(page, "निजी और गोपनीय · केवल आपके लिए", PAGE_W - 240, 88, 8, GOLD_LIGHT, false, fonts);
}

function planetName(p: PlanetPosition): string {
  return hi(p.name) || GRAHA_HI[p.key];
}

function addBasicDetails(w: Writer, reading: PdfReading, report: PalmReport) {
  const r = reading.result;
  const rashi = rashiAt(r.moonRashi);
  const nak = nakshatraAt(r.nakshatra);
  const lagna = rashiAt(r.lagna);
  const adv = r.advanced;

  w.heading("मूल जानकारी", "आपकी जन्म कुंडली");
  w.keyValue("नाम", reading.fullName || "अमुक");
  w.keyValue("जन्म तिथि", formatDate(reading.birthDate, "hi"));
  w.keyValue("जन्म समय", `${formatTime12(reading.birthTime)} · ${tzLabel(reading.tzOffset)}`);
  w.keyValue("जन्म स्थान", reading.placeName);
  w.keyValue("लिंग / वैवाहिक स्थिति", `${reading.gender || "-"} · ${reading.married ? "विवाहित" : reading.married === false ? "अविवाहित" : "-"}`);
  w.keyValue("चंद्र राशि", `${hi(rashi.name)} (${hi(rashi.short)}) · स्वामी ${hi(rashi.lord)}`);
  w.keyValue("जन्म नक्षत्र", `${hi(nak.name)} · पद ${r.pada} · स्वामी ${hi(nak.lord)} · देवता ${hi(nak.deity)}`);
  w.keyValue("लग्न", `${hi(lagna.name)} · ${r.lagnaDegree.toFixed(2)}°`);
  w.keyValue("सूर्य राशि (वैदिक)", hi(rashiAt(r.sunSignVedic).name));
  w.keyValue("सूर्य राशि (पाश्चात्य)", hi(rashiAt(r.sunSignWestern).name));
  w.keyValue("अयनांश", `${r.ayanamsa.toFixed(4)}° (लाहिरी)`);
  w.keyValue("तिथि / पक्ष", `${hi(adv?.panchang.tithiName) || "-"} · ${adv?.panchang.paksha === "shukla" ? "शुक्ल" : "कृष्ण"}`);
  w.keyValue("योग / वार", `${hi(adv?.panchang.yogaName) || "-"} · ${hi(adv?.panchang.varaName) || "-"}`);
  w.keyValue("चंद्र कला", `${Math.round((adv?.panchang.moonPhase ?? r.moonPhase) * 100)}%`);
  w.keyValue("चंद्र मास / संवत", `${hi(adv?.panchang.lunarMonth) || "-"} · ${adv?.panchang.samvat ?? "-"}`);
  w.keyValue("ऋतु", hi(adv?.panchang.ritu) || "-");
  w.keyValue("सूर्योदय / सूर्यास्त", `${adv?.panchang.sunrise ?? "-"} / ${adv?.panchang.sunset ?? "-"}`);

  w.paragraph(
    "यह रिपोर्ट आपकी जन्म तिथि, समय और स्थान से बनी वैदिक कुंडली तथा हस्तरेखा के नियमों पर आधारित है। इसमें आपके स्वभाव, अतीत, वर्तमान और आने वाले समय की दिशा दी गई है।",
    { color: MUTED, size: 10, gap: 4 },
  );
}

function addPast(w: Writer, report: PalmReport) {
  w.heading("अतीत जो आपने जिया", "आपकी रिपोर्ट का पहला हिस्सा");
  w.paragraph(
    "इन संकेतों को अपने बीते वर्षों से मिलाइए। जो बातें सही लगें, उन्हीं को आगे की भविष्यवाणी का आधार मानिए।",
    { color: MUTED, size: 10 },
  );
  report.past.forEach((item) => w.bullet(hi({ en: item.en, hi: item.hi })));
}

function addLifeGraph(w: Writer, report: PalmReport) {
  w.heading("आपकी जीवन यात्रा का ग्राफ", "उम्र के साथ ऊर्जा और अवसर");
  w.paragraph(
    "नीचे दिया ग्राफ 0 से 90 वर्ष तक की जीवन-ऊर्जा दिखाता है। सुनहरे बिंदु शुभ वर्ष हैं, बैंगनी रेखाएँ बड़े मोड़ हैं और हरी रेखा आपकी वर्तमान उम्र है।",
    { color: MUTED, size: 10 },
  );
  w.chart(
    report.graph,
    report.timing.luckyAges,
    report.timing.turning.map((t) => ({ age: t.age, label: hi(t.label) })),
    report.age,
  );

  // Colorful circular bar graph of life-area energy
  w.subheading("जीवन क्षेत्रों का रंगीन ग्राफ");
  w.paragraph(
    "हर रंग का चाप एक जीवन क्षेत्र है; चाप की लंबाई उस क्षेत्र की ऊर्जा/स्कोर दर्शाती है।",
    { color: MUTED, size: 9 },
  );
  const chartH = 200;
  w.ensure(chartH + 24);
  const cx = M + CONTENT_W / 2;
  const cy = w.y - chartH / 2;
  const maxR = Math.min(CONTENT_W, chartH) / 2 - 26;
  const segColors = [
    rgb(0.86, 0.35, 0.33), // red - career
    rgb(0.95, 0.55, 0.20), // orange - love
    rgb(0.34, 0.65, 0.45), // green - health
    rgb(0.95, 0.74, 0.25), // gold - wealth
    rgb(0.30, 0.52, 0.78), // blue - family
    rgb(0.61, 0.42, 0.78), // purple - spirituality
    rgb(0.36, 0.70, 0.74), // teal - travel
    rgb(0.78, 0.45, 0.62), // pink - fame
  ];
  const n = AREAS.length;
  AREAS.forEach((area, i) => {
    const score = Math.max(8, Math.min(100, report.scores[area] ?? 60));
    const r = maxR * (score / 100);
    const startAngle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const endAngle = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const segPath = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    w.page.drawSvgPath(segPath, { color: segColors[i % segColors.length], borderColor: WHITE, borderWidth: 0.5 });
  });
  AREAS.forEach((area, i) => {
    const mid = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const lx = cx + (maxR + 13) * Math.cos(mid);
    const ly = cy + (maxR + 13) * Math.sin(mid);
    const label = AREA_HI[area] ?? area;
    const lw = w.measure(label, 7, true);
    w.text(label, lx - lw / 2, ly - 2.5, 7, INK, true);
  });
  w.y -= chartH + 16;

  w.subheading("समय के मुख्य संकेत");
  w.keyValue("धन संचय की शुरुआत", `${report.timing.moneyStart[0]}–${report.timing.moneyStart[1]} वर्ष`);
  w.keyValue("पहला शिखर", `${report.timing.peak1[0]}–${report.timing.peak1[1]} वर्ष`);
  w.keyValue("दूसरा शिखर", `${report.timing.peak2[0]}–${report.timing.peak2[1]} वर्ष`);
  w.keyValue("विवाह / साथी का समय", `${report.timing.marriage[0]}–${report.timing.marriage[1]} वर्ष`);
  w.keyValue("यात्रा के शुभ वर्ष", report.timing.travelAges.join(", ") || "-");
  w.keyValue("शुभ वर्ष", report.timing.luckyAges.map((a) => `${report.birthYear + a} (${a})`).join(", "));
  w.keyValue(
    "जीवन के बड़े मोड़",
    report.timing.turning.map((t) => `${report.birthYear + t.age} · ${hi(t.label)}`).join(" | "),
  );
}

function addDetailedSections(w: Writer, report: PalmReport, reading: PdfReading) {
  const rashi = rashiAt(reading.result.moonRashi);
  const rashiKey: Record<string, "career" | "love" | "health" | "finance"> = {
    career: "career",
    love: "love",
    health: "health",
    wealth: "finance",
  };
  w.heading("विस्तृत जीवन भविष्यवाणी", "12 जीवन क्षेत्र");
  w.paragraph(
    "हर क्षेत्र के लिए हस्तरेखा और कुंडली दोनों के संकेत दिए गए हैं। पहले अपने स्वभाव और मुख्य प्रवृत्ति को पढ़ें, फिर उस क्षेत्र की सलाह पर ध्यान दें।",
    { color: MUTED, size: 10 },
  );

  for (const { def, paragraphs } of report.sections) {
    w.subheading(hi(def.title));
    const key = rashiKey[def.key];
    if (key && rashi.predictions[key]) {
      w.paragraph(`आपकी राशि के अनुसार: ${hi(rashi.predictions[key])}`, {
        size: 9.8,
        color: GOLD_DARK,
        gap: 5,
      });
    }
    paragraphs.forEach((p) => w.paragraph(hi(p)));
    if (def.area) {
      w.keyValue("इस क्षेत्र का स्कोर", `${report.scores[def.area]}/100`);
    }
  }

  w.subheading("आपके जीवन क्षेत्रों का स्कोर");
  w.table(
    ["क्षेत्र", "स्कोर", "संकेत"],
    AREAS.map((a) => [
      AREA_HI[a] ?? a,
      `${report.scores[a]}/100`,
      report.scores[a] >= 70 ? "मजबूत" : report.scores[a] >= 45 ? "संतुलित" : "मेहनत से बेहतर",
    ]),
    [0.45, 0.18, 0.37],
    9,
  );
}

async function addPalm(w: Writer, reading: PdfReading, report: PalmReport) {
  w.heading("हस्तरेखा — क्या बता रही है", "हथेली का पूरा विश्लेषण");
  w.keyValue("हाथ का आकार", `${hi(report.shape.name)} · ${hi(report.shape.text)}`);

  if (reading.palmImage?.startsWith("data:image/")) {
    try {
      const base64 = reading.palmImage.split(",")[1] ?? "";
      const isPng = reading.palmImage.startsWith("data:image/png");
      const img = isPng ? await w.doc.embedPng(base64) : await w.doc.embedJpg(base64);
      const width = 120;
      const height = (img.height / img.width) * width;
      if (w.y - height < BOTTOM) w.newPage();
      w.page.drawImage(img, { x: M, y: w.y - height, width, height });
      w.text("आपकी भेजी हुई हथेली", M, w.y + 5, 7.5, GOLD_DARK, true);
      w.y -= height + 16;
    } catch {
      // A corrupt upload must never block the rest of the PDF.
    }
  }

  w.subheading("मुख्य रेखाएँ");
  for (const line of report.lines) {
    w.subheading(`${hi(line.def.name)} · ${Math.round(line.strength)}%`, NAVY);
    w.paragraph(hi(line.variant.text), { gap: 4 });
  }

  w.subheading("पर्वत (Mounts)");
  for (const mount of [...report.mounts].sort((a, b) => b.strength - a.strength).slice(0, 7)) {
    w.keyValue(hi(mount.def.name), `${hi(mount.variant.text)} (${Math.round(mount.strength)}%)`);
  }

  if (report.signs.length) {
    w.subheading("हथेली के शुभ चिह्न");
    report.signs.forEach((s) => w.bullet(`${hi(s.name)}: ${hi(s.text)}`));
  }

  if (report.cautions.length) {
    w.subheading("ध्यान देने योग्य बातें");
    report.cautions.forEach((c) => {
      w.paragraph(`${hi(c.name)}: ${hi(c.text)}`, { size: 10 });
      w.paragraph(`उपाय: ${hi(c.remedy)}`, { size: 9.8, color: GOLD_DARK, indent: 12, gap: 4 });
    });
  }

  if (report.details.minorLines.length) {
    w.subheading("छोटी रेखाएँ");
    report.details.minorLines.slice(0, 6).forEach((m) => w.bullet(`${hi(m.def.name)}: ${hi(m.variant.text)}`));
  }
  if (report.details.fingers.length) {
    w.subheading("उँगलियों के संकेत");
    report.details.fingers.slice(0, 5).forEach((f) => w.bullet(`${hi(f.def.name)}: ${hi(f.variant.text)}`));
  }
  w.keyValue("त्वचा", hi(report.details.skin.text));
  w.keyValue("नाखून", hi(report.details.nails.text));
}

function addKundli(w: Writer, reading: PdfReading) {
  const adv: AdvancedChart | undefined = reading.result.advanced;
  w.heading("कुंडली और ग्रह गणना", "विस्तृत वैदिक गणना");
  if (!adv) {
    w.paragraph(
      "इस रिपोर्ट में विस्तृत कुंडली गणना उपलब्ध नहीं है। मूल राशि, नक्षत्र और लग्न की जानकारी ऊपर दी गई है।",
      { color: MUTED },
    );
    return;
  }

  w.keyValue("अयनांश", `${adv.ayanamsa.toFixed(4)}°`);
  w.keyValue("लग्न", `${hi(rashiAt(adv.lagna.sign).name)} · ${adv.lagna.degreeInSign.toFixed(2)}° · ${hi(nakshatraAt(adv.lagna.nakshatra).name)} पद ${adv.lagna.pada}`);

  w.subheading("ग्रह स्थिति");
  w.table(
    ["ग्रह", "राशि", "अंश", "नक्षत्र/पद", "भाव", "स्थिति", "विशेष"],
    adv.planets.map((p) => [
      planetName(p),
      hi(rashiAt(p.sign).name),
      `${p.degreeInSign.toFixed(2)}°`,
      `${hi(nakshatraAt(p.nakshatra).name)}/${p.pada}`,
      String(p.house),
      hi(p.dignityLabel),
      [p.retrograde ? "वक्री" : "", p.combust ? "अस्त" : "", p.vargottama ? "वर्गोत्तम" : "", p.gandanta ? "गंडांत" : ""]
        .filter(Boolean)
        .join(", ") || "-",
    ]),
    [0.1, 0.12, 0.08, 0.2, 0.07, 0.15, 0.28],
    7.6,
  );

  w.subheading("भाव और राशि");
  w.table(
    ["भाव", "राशि", "स्वामी", "ग्रह", "बल"],
    adv.houses.map((h) => [
      String(h.house),
      hi(rashiAt(h.sign).name),
      GRAHA_HI[h.lord],
      h.occupants.length ? h.occupants.map((g) => GRAHA_HI[g]).join(", ") : "-",
      `${h.strength}/100`,
    ]),
    [0.1, 0.24, 0.16, 0.34, 0.16],
    8,
  );

  w.subheading("पंचांग");
  const p = adv.panchang;
  w.table(
    ["तिथि", "पक्ष", "नक्षत्र", "योग", "करण", "वार", "होरा"],
    [[
      hi(p.tithiName),
      p.paksha === "shukla" ? "शुक्ल" : "कृष्ण",
      hi(p.nakshatraName),
      hi(p.yogaName),
      hi(p.karanaName),
      hi(p.varaName),
      hi(p.horaName),
    ]],
    [0.16, 0.1, 0.2, 0.16, 0.14, 0.12, 0.12],
    8,
  );
  w.keyValue("सूर्योदय / सूर्यास्त", `${p.sunrise ?? "-"} / ${p.sunset ?? "-"}`);
  w.keyValue("चंद्र कला", `${Math.round(p.moonPhase * 100)}%`);
  w.keyValue("चंद्र मास / संवत / ऋतु", `${hi(p.lunarMonth)} · ${p.samvat} · ${hi(p.ritu)}`);

  w.subheading("सोलह वर्ग कुंडली (Shodashvarga)");
  w.table(
    ["वर्ग", "लग्न", "सूर्य", "चंद्र", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    adv.vargas.map((v) => [
      hi(v.name),
      hi(rashiAt(v.lagna).short),
      hi(rashiAt(v.planets.sun).short),
      hi(rashiAt(v.planets.moon).short),
      hi(rashiAt(v.planets.mars).short),
      hi(rashiAt(v.planets.mercury).short),
      hi(rashiAt(v.planets.jupiter).short),
      hi(rashiAt(v.planets.venus).short),
      hi(rashiAt(v.planets.saturn).short),
    ]),
    [0.22, 0.1, 0.09, 0.09, 0.09, 0.09, 0.09, 0.09, 0.09],
    7.4,
  );

  w.subheading("विंशोत्तरी दशा");
  w.table(
    ["महादशा", "प्रारंभ", "समाप्ति", "वर्ष", "स्थिति"],
    adv.dasha.mahadashas.map((d) => [
      hi(d.lordName),
      fmtDate(d.start),
      fmtDate(d.end),
      d.years.toFixed(1),
      d.current ? "वर्तमान" : "",
    ]),
    [0.22, 0.22, 0.22, 0.12, 0.22],
    8,
  );
  if (adv.dasha.current) {
    w.keyValue(
      "वर्तमान दशा",
      `${hi(adv.dasha.current.maha.lordName)} महादशा · ${hi(adv.dasha.current.antar.lordName)} अंतर्दशा · ${hi(adv.dasha.current.pratyantar.lordName)} प्रत्यंतर`,
    );
  }
  if (adv.dasha.upcoming.length) {
    w.keyValue(
      "आने वाली दशाएँ",
      adv.dasha.upcoming.slice(0, 4).map((d) => `${hi(d.lordName)} (${fmtDate(d.start)} – ${fmtDate(d.end)})`).join(" | "),
    );
  }

  w.subheading("गोचर (Transits)");
  w.keyValue("गोचर तिथि", fmtDate(adv.transits.asOf));
  w.table(
    ["ग्रह", "राशि", "चंद्र से भाव", "लग्न से भाव", "फल", "संकेत"],
    adv.transits.planets.map((t) => [
      hi(t.name),
      hi(t.signName),
      String(t.houseFromMoon),
      String(t.houseFromLagna),
      t.favorable ? "शुभ" : "ध्यान",
      hi(t.note),
    ]),
    [0.12, 0.14, 0.12, 0.12, 0.1, 0.4],
    7.8,
  );
  w.keyValue("शनि साढ़े साती", adv.transits.sadeSati.active ? `सक्रिय · ${adv.transits.sadeSati.phase}` : "सक्रिय नहीं");
  w.keyValue("साढ़े साती संकेत", hi(adv.transits.sadeSati.note));
  if (adv.transits.highlights.length) {
    w.subheading("गोचर के मुख्य संकेत");
    adv.transits.highlights.forEach((h) => w.bullet(hi(h)));
  }

  if (adv.yogas.length) {
    w.subheading("आपकी कुंडली के योग");
    for (const y of adv.yogas) {
      w.subheading(`${hi(y.name)} · ${y.type === "benefic" ? "शुभ" : "चुनौतीपूर्ण"} · ${y.strength}%`, NAVY);
      w.paragraph(hi(y.description), { size: 9.8, gap: 4 });
    }
  }

  w.subheading("ग्रह बल");
  w.table(
    ["ग्रह", "स्कोर", "ग्रेड", "कारक संकेत"],
    adv.strengths.map((s) => [hi(s.name), `${s.score}/100`, hi(s.grade), hi(s.houseNote)]),
    [0.14, 0.1, 0.14, 0.62],
    8,
  );

  const n = adv.numerology;
  w.subheading("अंक ज्योतिष");
  w.keyValue("मूलांक / भाग्यांक / नामांक", `${n.mulank} / ${n.bhagyank} / ${n.namank}`);
  w.keyValue("मूलांक स्वामी", hi(n.mulankLord));
  w.keyValue("भाग्यांक स्वामी", hi(n.bhagyankLord));
  w.keyValue("शुभ अंक", n.luckyNumbers.join(", "));
  w.keyValue("शुभ रंग", n.luckyColors.map(hi).join(", "));
  w.keyValue("शुभ दिन", n.luckyDays.map(hi).join(", "));
  w.keyValue("अनुपस्थित अंक", n.missing.join(", ") || "-");
  w.paragraph(hi(n.note), { size: 9.8, color: MUTED, gap: 4 });
}

function addRoadmap(w: Writer, premium: PremiumReport) {
  w.heading("अगले 5 वर्ष का रोडमैप", "वर्ष-दर-वर्ष मार्गदर्शन");
  w.paragraph(
    "यह हिस्सा आने वाले पाँच वर्षों के लिए है। हर वर्ष के साथ मुख्य विषय, संभावित घटनाएँ, बचने योग्य गलतियाँ और उपाय दिए गए हैं।",
    { color: MUTED, size: 10 },
  );
  for (const y of premium.years) {
    w.subheading(`${y.calendarYear} · आयु ${y.ageRange[0]}–${y.ageRange[1]}`);
    w.keyValue("मुख्य विषय", hi(y.theme));
    w.keyValue("संभावित घटनाएँ", hi(y.events));
    w.keyValue("बचने योग्य गलतियाँ", hi(y.mistakes));
    w.keyValue("उपाय", hi(y.upay));
    w.keyValue("स्तोत्र", hi(y.stotra));
    if (y.dashaNote) w.keyValue("दशा संकेत", hi(y.dashaNote));
  }
  w.keyValue("क्षेत्र संकेत", hi(premium.fieldNote));
  w.keyValue("रत्न संकेत", hi(premium.gemNote));
  w.paragraph(hi(premium.closing), { size: 10, color: GOLD_DARK, gap: 4 });
}

function addUpay(w: Writer, report: PalmReport, mantra: MantraReport) {
  w.heading("उपाय और मंत्र", "आपके लिए व्यक्तिगत साधना");
  w.paragraph(
    "उपाय किसी डर के लिए नहीं, अपने मन और ऊर्जा को दिशा देने के लिए हैं। इन्हें श्रद्धा और नियमितता से करें।",
    { color: MUTED, size: 10 },
  );
  w.subheading("आपके राशि-नक्षत्र के मंत्र");
  w.keyValue("राशि / स्वामी", `${hi(mantra.rashiName)} · ${hi(mantra.rashiLord)}`);
  w.keyValue("नक्षत्र / पद", `${hi(mantra.nakshatraName)} · पद ${mantra.pada}`);
  w.keyValue("बीज मंत्र", mantra.beej);
  w.keyValue("बीज अर्थ", hi(mantra.beejMeaning));
  w.keyValue("धन बीज मंत्र", mantra.dhanBeej);
  w.keyValue("धन बीज अर्थ", hi(mantra.dhanMeaning));
  w.keyValue("संकल्प", hi(mantra.sankalp));
  w.keyValue("प्रारंभ दिन", hi(mantra.startDay));
  w.keyValue("दिशा", hi(mantra.direction));
  w.keyValue("रंग", hi(mantra.colour));
  w.keyValue("अर्पण", hi(mantra.offering));
  w.keyValue("दान", hi(mantra.daan));
  w.keyValue("जाप संख्या", hi(mantra.count));
  w.keyValue("अभ्यास", `${mantra.practiceDays} दिन`);
  if (mantra.seedChips.length) w.keyValue("मंत्र बीज", mantra.seedChips.join(" · "));
  w.subheading("अभ्यास के चरण");
  mantra.steps.forEach((s, i) => w.bullet(`${i + 1}. ${hi(s)}`));

  w.subheading("जीवन के लिए सुझाव");
  report.suggestions.forEach((s) => w.bullet(hi(s)));
  if (report.cautions.length) {
    w.subheading("सावधानी और उपाय");
    report.cautions.forEach((c) => w.bullet(`${hi(c.name)}: ${hi(c.remedy)}`));
  }
  w.paragraph(hi(mantra.disclaimer), { size: 8.8, color: MUTED, gap: 4 });
}

function addClosing(w: Writer, diwaliPdf: boolean) {
  w.heading("एक अंतिम बात", "धन्यवाद");
  w.paragraph(
    "ज्योतिष भविष्य को बाँधता नहीं, उसकी दिशा दिखाता है। आपकी मेहनत, आपके निर्णय और आपका संयम ही सबसे बड़ा उपाय हैं। इस रिपोर्ट को एक मार्गदर्शक की तरह पढ़ें, डर की तरह नहीं।",
    { size: 11 },
  );
  w.paragraph(
    "यह रिपोर्ट आपकी जन्म जानकारी और हस्तरेखा के आधार पर तैयार की गई है। इसे किसी पेशेवर चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प न मानें।",
    { size: 9, color: MUTED },
  );
  w.paragraph("हस्त रेखा AI · hastrekhaai.online", { size: 9, color: GOLD_DARK });

  // OmniRush Granth library ships with every Pro report, so its link belongs
  // inside the report itself and not only on the unlocked web page.
  w.subheading("ओमनीरश ग्रंथालय");
  w.paragraph("Pro रिपोर्ट के साथ शामिल: दुर्लभ तंत्र-मंत्र ग्रंथ ऑनलाइन पढ़ें", {
    size: 9,
    color: MUTED,
    gap: 4,
  });
  w.ensure(64);
  w.y -= 8;
  w.page.drawRectangle({
    x: M,
    y: w.y - 44,
    width: CONTENT_W,
    height: 44,
    color: rgb(0.96, 0.92, 0.78),
    borderColor: GOLD,
    borderWidth: 0.8,
  });
  w.text("OmniRush Granth Library", M + 12, w.y - 30, 10, NAVY, true);
  w.text(BOOKS_LIBRARY_URL, M + 12, w.y - 16, 7.5, GOLD_DARK, true);
  w.y -= 54;

  if (diwaliPdf) {
    // Diwali special PDF link (clickable) for Pro holders
    w.subheading("दीवाली विशेष PDF");
    w.paragraph("आपके Pro पैक में शामिल", { size: 9, color: MUTED, gap: 4 });
    w.ensure(64);
    w.y -= 8;
    w.page.drawRectangle({
      x: M,
      y: w.y - 44,
      width: CONTENT_W,
      height: 44,
      color: rgb(0.96, 0.92, 0.78),
      borderColor: GOLD,
      borderWidth: 0.8,
    });
    w.text("Diwali 2026 पूजा रिपोर्ट", M + 12, w.y - 30, 10, NAVY, true);
    w.text(DIWALI_PUJA_PDF_URL, M + 12, w.y - 16, 7.5, GOLD_DARK, true);
    w.y -= 54;
  }
}

function addProQA(w: Writer, report: PalmReport, reading: PdfReading) {
  const qa = buildProQA(report, reading.result?.advanced ?? null);
  w.newPage();
  w.heading("आपके 115 प्रश्नों के विस्तृत उत्तर", "Pro Report · प्रश्नोत्तरी");
  w.paragraph(
    "ये उत्तर आपकी हथेली की रेखाओं, पर्वतों, चिह्नों और कुंडली के योगों व दशाओं के संकेतों से बने हैं। संकेत झुकाव बताते हैं — कोई निश्चित भविष्यवाणी या गारंटी नहीं; अंतिम निर्णय आपका अपना है।",
    { gap: 12 },
  );
  for (const cat of qa) {
    w.subheading(`${cat.title} (${cat.items[0]?.n}–${cat.items[cat.items.length - 1]?.n})`);
    for (const item of cat.items) {
      w.ensure(64);
      w.paragraph(`${item.n}. ${item.q}`, { bold: true, color: NAVY, gap: 2 });
      w.paragraph(item.a, { gap: 10 });
    }
  }
}

export async function generateReportPdf(reading: PdfReading): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const source = loadFonts();
  const fonts: ReportFonts = {
    hi: await doc.embedFont(source.regular, { subset: true }),
    hiBold: await doc.embedFont(source.bold, { subset: true }),
    latin: await doc.embedFont(StandardFonts.Helvetica),
    latinBold: await doc.embedFont(StandardFonts.HelveticaBold),
  };

  const report = buildPalmReport({
    fullName: reading.fullName,
    birthDate: reading.birthDate,
    birthTime: reading.birthTime,
    palmImage: reading.palmImage,
    palmFeatures: reading.palmFeatures,
    result: reading.result,
  });
  const premium = buildPremiumReport({
    result: reading.result,
    seed: report.seed,
    fullName: reading.fullName,
    birthYear: report.birthYear,
  });
  const mantra = buildMantraReport({ fullName: reading.fullName, result: reading.result });

  drawCover(doc, fonts, reading);

  const w = new Writer(doc, fonts);
  addBasicDetails(w, reading, report);
  addProQA(w, report, reading);
  addPast(w, report);
  addLifeGraph(w, report);
  addDetailedSections(w, report, reading);
  await addPalm(w, reading, report);
  addKundli(w, reading);
  addRoadmap(w, premium);
  addUpay(w, report, mantra);
  addClosing(w, reading.diwaliPdf);

  doc.setTitle(clean(`${reading.fullName} · Complete Vedic Report`));
  doc.setAuthor("Hast Rekha AI");
  doc.setSubject(clean("व्यक्तिगत वैदिक ज्योतिष और हस्तरेखा रिपोर्ट"));
  doc.setCreator("Hast Rekha AI");
  doc.setProducer("Hast Rekha AI");

  return doc.save();
}
