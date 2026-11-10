import "regenerator-runtime/runtime.js";
import fs from "node:fs";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

const doc = await PDFDocument.create();
doc.registerFontkit(fontkit);
const bytes = fs.readFileSync("src/assets/fonts/NotoSansDevanagari-Regular.ttf");
const font = await doc.embedFont(bytes, { subset: true });
const page = doc.addPage([595.28, 841.89]);
page.drawText("हस्त रेखा AI — वैदिक ज्योतिष रिपोर्ट", {
  x: 50,
  y: 780,
  size: 22,
  font,
  color: rgb(0.1, 0.1, 0.15),
});
page.drawText("नाम: अमुक  |  जन्म: 06/08/2012  |  समय: 2:00 PM", {
  x: 50,
  y: 740,
  size: 14,
  font,
  color: rgb(0.2, 0.2, 0.25),
});
page.drawText("Career / करियर — आपकी मेहनत का फल जल्द मिलेगा।", {
  x: 50,
  y: 700,
  size: 12,
  font,
  color: rgb(0.2, 0.2, 0.25),
});
const pdf = await doc.save();
fs.writeFileSync("scripts/test-pdf.pdf", pdf);
console.log("ok", pdf.length);
