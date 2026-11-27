// Generates title-matched hero + inline SVG art for the 22 new blogs.
// Deterministic, no external assets, no text baked into the artwork.
const fs = require("fs");
const path = require("path");

const OUT = "public/images/blog";
fs.mkdirSync(OUT, { recursive: true });

const GOLD = "#f5c242";
const SAND = "#f8d678";
const GLOW = "rgba(0,0,0,0)";

function stars(n, w, h, seed) {
  let s = "";
  let r = seed;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const x = (rnd() * w).toFixed(1);
    const y = (rnd() * h).toFixed(1);
    const rad = (rnd() * 1.7 + 0.4).toFixed(2);
    const o = (rnd() * 0.65 + 0.2).toFixed(2);
    s += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${GOLD}" opacity="${o}"/>`;
  }
  return s;
}

function defs(id) {
  return `<defs>
  <radialGradient id="${id}" cx="50%" cy="40%" r="78%">
    <stop offset="0%" stop-color="#221246"/><stop offset="55%" stop-color="#100727"/><stop offset="100%" stop-color="#050210"/>
  </radialGradient>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${SAND}"/><stop offset="55%" stop-color="${GOLD}"/><stop offset="100%" stop-color="#a97610"/>
  </linearGradient>
  <radialGradient id="${id}h" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${GOLD}" stop-opacity="0.16"/><stop offset="70%" stop-color="${GOLD}" stop-opacity="0.03"/><stop offset="100%" stop-color="${GOLD}" stop-opacity="0"/>
  </radialGradient>
</defs>`;
}

const stroke = (d, w = 5, c = GOLD, o = 0.95) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const circle = (x, y, r, c = GOLD, w = 3, o = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const dot = (x, y, r, c = GOLD, o = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
const box = (x, y, w, h, c = GOLD, o = 0.8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${c}" stroke-width="3" opacity="${o}"/>`;

const MOTIFS = {
  heartline: () =>
    circle(0, 0, 150) + circle(0, 0, 128, SAND, 1, 0.35) +
    stroke("M-105,30 C-60,-55 -20,-60 0,-15 C20,-60 60,-55 105,30 C60,90 -60,90 -105,30 Z", 5, SAND) +
    stroke("M-130,72 C-70,40 -30,100 20,60 S100,70 130,44", 4, "#e07856", 0.9) +
    dot(0, -14, 7, SAND),
  snake: () =>
    stroke("M-130,60 C-90,-20 -40,120 0,30 S90,-60 130,20", 8, SAND) +
    stroke("M-130,-50 C-90,30 -40,-110 0,-20 S90,70 130,-10", 8, "#8ecbff", 0.9) +
    circle(130, 20, 20, SAND, 4) + circle(-130, -50, 20, "#8ecbff", 4) +
    dot(130, 20, 5, SAND) + dot(-130, -50, 5, "#8ecbff"),
  baby: () =>
    circle(0, -30, 46, SAND, 4) +
    stroke("M-70,90 C-50,30 -20,20 0,20 C20,20 50,30 70,90", 5, GOLD) +
    [-70, -35, 0, 35, 70].map((x) => stroke(`M${x},120 L${x},70`, 3, GOLD, 0.55)).join("") +
    dot(-16, -34, 3) + dot(16, -34, 3),
  business: () =>
    stroke("M-120,90 L0,-100 L120,90 Z", 5, SAND) +
    stroke("M-60,40 L60,40", 4, GOLD, 0.8) +
    [0, 1, 2].map((i) => circle(-i * 60, 110 - i * 12, 20, GOLD, 3, 0.7)).join("") +
    dot(0, -30, 8, SAND),
  wheel: () =>
    circle(0, 0, 140) + circle(0, 0, 104, SAND, 1, 0.45) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x = Math.cos(a) * 122, y = Math.sin(a) * 122;
      return dot(x, y, 5, SAND) + stroke(`M0,0 L${x.toFixed(1)},${y.toFixed(1)}`, 1.5, GOLD, 0.3);
    }).join("") +
    circle(0, 0, 34, SAND, 4),
  ancestor: () =>
    circle(0, -20, 56, SAND, 4) +
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5) * Math.PI / 180;
      return stroke(`M${(Math.cos(a) * 76).toFixed(1)},${(-20 + Math.sin(a) * 76).toFixed(1)} L${(Math.cos(a) * 102).toFixed(1)},${(-20 + Math.sin(a) * 102).toFixed(1)}`, 3, GOLD, 0.7);
    }).join("") +
    stroke("M-100,105 L100,105", 5, SAND) + stroke("M-70,105 L-70,60 M70,105 L70,60", 4, GOLD) +
    stroke("M-40,60 L40,60", 3, GOLD, 0.6),
  travel: () =>
    stroke("M-140,20 C-80,-40 60,-60 140,-10", 5, SAND) +
    stroke("M-40,-46 L10,-100 L40,-70 L-10,-20 Z", 4, GOLD) +
    circle(90, 70, 34, "#8ecbff", 3, 0.85) +
    stroke("M110,45 A40,40 0 1 0 110,95", 4, "#8ecbff", 0.6) +
    dot(-120, 80, 4) + dot(-90, 100, 3) + dot(-140, 110, 3),
  crown: () =>
    stroke("M-120,70 L-90,-50 L-30,20 L0,-80 L30,20 L90,-50 L120,70 Z", 5, SAND) +
    stroke("M-120,70 L120,70", 5, GOLD) +
    [-90, 0, 90].map((x) => dot(x, x === 0 ? -92 : -62, 6, GOLD)).join(""),
  book: () =>
    stroke("M0,-70 C-50,-105 -110,-95 -130,-70 L-130,80 C-100,55 -45,55 0,85 C45,55 100,55 130,80 L130,-70 C110,-95 50,-105 0,-70 Z", 5, SAND) +
    stroke("M0,-70 L0,85", 4, GOLD, 0.8) +
    [-95, -60, 60, 95].map((x) => stroke(`M${x},-30 L${x},45`, 3, GOLD, 0.4)).join(""),
  eclipse: () =>
    circle(0, 0, 110, SAND, 5) +
    `<circle cx="38" cy="-18" r="104" fill="#0b0620" opacity="1"/>` +
    circle(38, -18, 104, "#8ecbff", 2, 0.75) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30) * Math.PI / 180;
      return stroke(`M${(Math.cos(a) * 140).toFixed(1)},${(Math.sin(a) * 140).toFixed(1)} L${(Math.cos(a) * 160).toFixed(1)},${(Math.sin(a) * 160).toFixed(1)}`, 3, GOLD, 0.6);
    }).join(""),
  pulse: () =>
    stroke("M-140,10 L-80,10 L-55,-55 L-20,80 L15,-35 L45,10 L140,10", 5, "#e07856") +
    stroke("M-110,-70 C-70,-120 -25,-120 0,-75 C25,-120 70,-120 110,-70 C70,-35 25,-35 0,-75 C-25,-35 -70,-35 -110,-70 Z", 4, SAND, 0.9) +
    circle(0, -75, 8, GOLD, 3),
  starsgrid: () =>
    Array.from({ length: 27 }, (_, i) => {
      const row = Math.floor(i / 9), col = i % 9;
      return dot((col - 4) * 32, (row - 1) * 62, i % 3 === 0 ? 5 : 3, SAND, i % 4 === 0 ? 0.95 : 0.55);
    }).join("") +
    stroke("M-140,90 C-60,-10 60,-10 140,90", 3, GOLD, 0.5) +
    circle(0, -10, 90, GOLD, 2, 0.35),
  brokenline: () =>
    stroke("M-140,40 C-90,-10 -60,70 -20,20", 6, SAND) +
    stroke("M20,-20 C60,-70 90,10 140,-40", 6, SAND) +
    circle(0, 0, 18, "#e07856", 3) +
    dot(-20, 20, 5) + dot(20, -20, 5) +
    [-95, 95].map((x) => circle(x, x < 0 ? 25 : -15, 10, GOLD, 2, 0.6)).join(""),
  horizon: () =>
    circle(0, 90, 130, GOLD, 3, 0.5) +
    stroke("M-140,90 L140,90", 5, SAND) +
    circle(0, 90, 70, SAND, 4) +
    Array.from({ length: 9 }, (_, i) => {
      const a = (i * 22.5 + 10) * Math.PI / 180;
      return stroke(`M${(Math.cos(a) * 92).toFixed(1)},${(90 - Math.sin(a) * 92).toFixed(1)} L${(Math.cos(a) * 118).toFixed(1)},${(90 - Math.sin(a) * 118).toFixed(1)}`, 3, GOLD, 0.7);
    }).join(""),
  mounts: () =>
    stroke("M-140,90 C-120,20 -80,10 -60,90 C-40,0 10,0 30,90 C50,20 100,20 140,90", 5, SAND) +
    [-100, -15, 85].map((x, i) => dot(x, i === 1 ? 15 : 45, 9, GOLD, 0.8)).join("") +
    stroke("M-140,100 L140,100", 2, GOLD, 0.4),
  knots: () =>
    circle(-48, 0, 70, SAND, 5) + circle(48, 0, 70, "#8ecbff", 5, 0.9) +
    circle(-48, 0, 44, GOLD, 2, 0.5) + circle(48, 0, 44, GOLD, 2, 0.5) +
    dot(0, 0, 12, GOLD) +
    stroke("M-140,-100 L140,100", 2, GOLD, 0.25),
  fingers: () =>
    [-90, -30, 30, 90].map((x, i) => {
      const h = [120, 150, 140, 100][i];
      return `<rect x="${x - 14}" y="${-h / 2}" width="28" height="${h}" rx="14" fill="none" stroke="${i === 1 || i === 2 ? SAND : GOLD}" stroke-width="4" opacity="0.9"/>`;
    }).join("") +
    stroke("M-120,100 C-70,60 70,60 120,100", 4, GOLD, 0.6) +
    stroke("M-150,-20 C-190,-30 -190,30 -150,40", 6, SAND),
  houses: () =>
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x = Math.cos(a) * 120, y = Math.sin(a) * 120;
      return box(x - 18, y - 18, 36, 36, i % 3 === 0 ? SAND : GOLD, i % 3 === 0 ? 0.95 : 0.6);
    }).join("") +
    circle(0, 0, 60, GOLD, 3) + dot(0, 0, 12, SAND),
  swastik: () =>
    stroke("M0,-120 L0,120 M-120,0 L120,0", 10, SAND) +
    stroke("M0,-70 L-50,-70 L-50,-20 M0,70 L50,70 L50,20 M-70,0 L-70,50 M70,0 L70,-50", 8, GOLD) +
    circle(0, 0, 150, GOLD, 2, 0.4) +
    stroke("M-150,-150 L150,150 M150,-150 L-150,150", 1.5, GOLD, 0.2),
  beads: () =>
    Array.from({ length: 9 }, (_, i) => {
      const a = (i * 22 - 90) * Math.PI / 180;
      const x = Math.cos(a) * 120, y = Math.sin(a) * 120;
      return dot(x, y, 16, i % 3 === 0 ? SAND : GOLD, 0.9) + circle(x, y, 16, "#a97610", 2, 0.7);
    }).join("") +
    stroke("M-120,-120 C0,0 0,0 120,120", 3, GOLD, 0.45) +
    circle(0, 0, 30, SAND, 4),
  coin: () =>
    circle(0, 0, 120, SAND, 6) + circle(0, 0, 96, GOLD, 2, 0.7) +
    stroke("M-55,30 L55,30 M-40,-20 L40,-20 M0,-70 L0,70", 5, GOLD, 0.85) +
    [-130, 130].map((x) => circle(x, 80, 18, GOLD, 3, 0.65)).join("") +
    dot(0, -100, 6),
  eye: () =>
    stroke("M-150,0 C-90,-80 90,-80 150,0 C90,80 -90,80 -150,0 Z", 5, SAND) +
    circle(0, 0, 46, GOLD, 4) + dot(0, 0, 18, SAND) +
    Array.from({ length: 9 }, (_, i) => {
      const a = (i * 22.5 + 10) * Math.PI / 180;
      return stroke(`M${(Math.cos(a) * 165).toFixed(1)},${(Math.sin(a) * 100).toFixed(1)} L${(Math.cos(a) * 190).toFixed(1)},${(Math.sin(a) * 120).toFixed(1)}`, 2.5, "#e07856", 0.8);
    }).join(""),
};

const SLUG_MOTIF = {
  "love-marriage-signs-palm": "heartline",
  "kaal-sarp-dosh-guide": "snake",
  "santan-yog-palm": "baby",
  "business-yog-palm": "business",
  "rashifal-2027-all-signs": "wheel",
  "pitra-dosh-guide": "ancestor",
  "videsh-yatra-yog-palm": "travel",
  "raj-yog-kundli": "crown",
  "education-line-palm": "book",
  "grahan-dosh-kundli": "eclipse",
  "health-line-palm": "pulse",
  "27-nakshatra-guide": "starsgrid",
  "broken-lines-palm-meaning": "brokenline",
  "lagna-kundli-guide": "horizon",
  "palm-mounts-guide": "mounts",
  "nakshatra-compatibility-marriage": "knots",
  "finger-length-personality": "fingers",
  "12-bhav-kundli-guide": "houses",
  "swastik-temple-signs-palm": "swastik",
  "rudraksha-guide": "beads",
  "kuber-mantra-wealth": "coin",
  "nazar-dosh-upay": "eye",
};

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

let n = 0;
for (const [slug, motifName] of Object.entries(SLUG_MOTIF)) {
  const motif = MOTIFS[motifName]();
  const seed = slug.length * 977 + motifName.length * 131;

  const hero = defs("h") +
    `<rect width="1200" height="675" fill="url(#h)"/>` +
    stars(90, 1200, 675, seed) +
    `<circle cx="600" cy="337" r="300" fill="url(#hh)"/>` +
    `<circle cx="600" cy="337" r="245" fill="none" stroke="${GOLD}" stroke-width="1" opacity="0.16" stroke-dasharray="4 10"/>` +
    `<g transform="translate(600,337)">${motif}</g>`;
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(1200, 675, hero));

  const inline = defs("i") +
    `<rect width="640" height="420" fill="#0d0922"/>` +
    stars(40, 640, 420, seed + 7) +
    `<circle cx="320" cy="210" r="180" fill="url(#ih)"/>` +
    `<g transform="translate(320,210) scale(0.62)">${motif}</g>`;
  fs.writeFileSync(path.join(OUT, `${slug}-inline.svg`), wrap(640, 420, inline));
  n++;
}
console.log("Generated art for", n, "blogs");
