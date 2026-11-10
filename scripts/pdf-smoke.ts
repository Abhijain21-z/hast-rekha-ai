import fs from "node:fs";
import { PDFDocument } from "pdf-lib";
import { buildSampleReading } from "../src/lib/sample-reading";
import { generateReportPdf } from "../src/lib/report-pdf";

async function main() {
  const reading = buildSampleReading();
  const pdf = await generateReportPdf(reading);
  fs.writeFileSync("scripts/sample-report.pdf", pdf);
  const doc = await PDFDocument.load(pdf);
  console.log("pages", doc.getPageCount(), "bytes", pdf.length);
}

void main();
