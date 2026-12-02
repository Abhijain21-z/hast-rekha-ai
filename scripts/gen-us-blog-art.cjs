// Generates title-matched hero + inline SVG art for the 22 US-audience blogs.
// Same visual system as gen-22-blog-art.cjs: deterministic, no external assets,
// no text baked into the artwork.
const fs = require("fs");
const path = require("path");

const OUT = "public/images/blog";
fs.mkdirSync(OUT, { recursive: true });

const GOLD = "#f5c242";
const SAND = "#f8d678";
const BLUE = "#8ecbff";
const ROSE = "#e07856";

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

const MOTIFS = {
  shapes: () =>
    `<rect x="-120" y="-120" width="92" height="92" rx="12" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.95"/>` +
    stroke("M20,-120 L112,-120 L66,-34 Z", 4, GOLD) +
    circle(66, 62, 50, SAND, 4) +
    stroke("M-120,40 C-80,-20 -40,100 0,40 S80,-20 120,40", 4, BLUE, 0.9) +
    dot(-74, -74, 5) + dot(66, -76, 5) + dot(66, 62, 5),

  sunline: () =>
    circle(0, -40, 58, SAND, 5) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30) * Math.PI / 180;
      return stroke(
        `M${(Math.cos(a) * 78).toFixed(1)},${(-40 + Math.sin(a) * 78).toFixed(1)} L${(Math.cos(a) * 106).toFixed(1)},${(-40 + Math.sin(a) * 106).toFixed(1)}`,
        3, GOLD, 0.8,
      );
    }).join("") +
    stroke("M0,40 L0,140", 6, GOLD) +
    stroke("M-70,80 C-30,60 30,60 70,80", 3, SAND, 0.6),

  mysticcross: () =>
    circle(0, 0, 132, GOLD, 2, 0.5) +
    stroke("M-96,-96 L96,96", 7, SAND) +
    stroke("M96,-96 L-96,96", 7, SAND) +
    circle(0, 0, 26, GOLD, 3) +
    dot(0, 0, 9, SAND) +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45 + 22.5) * Math.PI / 180;
      return dot(Math.cos(a) * 152, Math.sin(a) * 152, 4, GOLD, 0.7);
    }).join(""),

  girdle: () =>
    Array.from({ length: 7 }, (_, i) => {
      const x = -120 + i * 40;
      const y = Math.sin((i / 6) * Math.PI) * -34;
      return stroke(`M${x - 14},${y + 16} C${x - 14},${y - 12} ${x + 14},${y - 12} ${x + 14},${y + 16}`, 4, i % 2 ? GOLD : SAND);
    }).join("") +
    stroke("M-130,72 C-70,20 -20,110 30,50 S100,40 130,10", 4, ROSE, 0.85) +
    circle(0, -78, 58, GOLD, 2, 0.4),

  ring: () =>
    circle(0, 0, 86, SAND, 7) +
    circle(0, 0, 108, GOLD, 2, 0.5) +
    `<path d="M0,-118 L16,-84 L54,-84 L26,-60 L38,-24 L0,-46 L-38,-24 L-26,-60 L-54,-84 L-16,-84 Z" fill="none" stroke="${SAND}" stroke-width="4" stroke-linejoin="round" opacity="0.95"/>` +
    dot(0, 0, 8, GOLD) +
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * 36) * Math.PI / 180;
      return dot(Math.cos(a) * 132, Math.sin(a) * 132, 3.5, GOLD, 0.55);
    }).join(""),

  children: () =>
    stroke("M-130,-90 L130,-90", 4, GOLD, 0.55) +
    [-90, -45, 0, 45, 90].map((x, i) =>
      stroke(`M${x},-90 L${x},${-90 + [58, 78, 66, 48, 62][i]}`, 5, i % 2 ? SAND : GOLD) +
      circle(x, -90 + [58, 78, 66, 48, 62][i] + 20, 13, i % 2 ? GOLD : SAND, 3),
    ).join("") +
    stroke("M-120,96 C-70,50 -30,140 20,90 S100,80 130,50", 4, ROSE, 0.75),

  travel: () =>
    stroke("M-140,20 C-80,-40 60,-60 140,-10", 5, SAND) +
    stroke("M-40,-46 L10,-100 L40,-70 L-10,-20 Z", 4, GOLD) +
    circle(90, 70, 34, BLUE, 3, 0.85) +
    stroke("M110,45 A40,40 0 1 0 110,95", 4, BLUE, 0.6) +
    dot(-120, 80, 4) + dot(-90, 100, 3) + dot(-140, 110, 3),

  trianglemark: () =>
    stroke("M0,-118 L112,82 L-112,82 Z", 6, SAND) +
    stroke("M0,-58 L58,54 L-58,54 Z", 2, GOLD, 0.5) +
    dot(0, -12, 8, GOLD) +
    dot(-78, -108, 4) + dot(84, -100, 5) + dot(120, 116, 4) + dot(-122, 120, 3),

  island: () =>
    stroke("M-150,10 C-100,-30 -60,50 -10,10 S70,-30 150,10", 6, SAND) +
    `<ellipse cx="0" cy="10" rx="46" ry="24" fill="none" stroke="${ROSE}" stroke-width="5" opacity="0.9"/>` +
    circle(0, 10, 10, GOLD, 3) +
    stroke("M-150,-80 C-90,-110 -40,-60 0,-80 S90,-110 150,-80", 3, GOLD, 0.45) +
    dot(-110, 86, 4) + dot(100, 92, 3) + dot(140, -40, 4),

  refresh: () =>
    stroke("M-108,10 A108,108 0 1 1 -40,102", 6, SAND) +
    stroke("M-108,10 L-146,-34 M-108,10 L-62,-26", 6, GOLD) +
    stroke("M-70,-66 C-30,-104 30,-104 70,-66 S110,26 70,64", 3, GOLD, 0.45) +
    stroke("M-64,24 C-40,0 -16,44 8,20 S56,12 80,-8", 4, ROSE, 0.8) +
    dot(0, -4, 7, GOLD),

  itch: () =>
    stroke("M-70,120 L-70,-30 C-70,-60 -46,-70 -34,-50 L-10,10 L-10,-96 C-10,-124 20,-124 20,-96 L20,4 L34,-58 C38,-86 66,-80 62,-52 L56,10 L74,-20 C84,-46 110,-34 100,-6 L80,86 C74,110 54,124 30,124 L-30,124 C-50,124 -64,124 -70,120 Z", 4, SAND, 0.95) +
    stroke("M-96,-10 L-128,-10 M-94,26 L-130,26 M-90,62 L-120,62", 3, GOLD, 0.55) +
    circle(96, 96, 22, GOLD, 3) + dot(96, 96, 7, SAND),

  ascendant: () =>
    circle(0, 74, 118, GOLD, 3, 0.5) +
    stroke("M-140,74 L140,74", 6, SAND) +
    stroke("M-60,74 A60,60 0 0 1 60,74", 5, GOLD, 0.85) +
    Array.from({ length: 7 }, (_, i) => {
      const a = (i * 22.5 + 12) * Math.PI / 180;
      return stroke(
        `M${(Math.cos(a) * 78).toFixed(1)},${(74 - Math.sin(a) * 78).toFixed(1)} L${(Math.cos(a) * 104).toFixed(1)},${(74 - Math.sin(a) * 104).toFixed(1)}`,
        3, GOLD, 0.6,
      );
    }).join("") +
    stroke("M96,34 L96,-92 M96,-92 L72,-62 M96,-92 L120,-62", 4, BLUE, 0.9) +
    dot(0, 74, 7, SAND),

  moon: () =>
    `<path d="M20,-96 A100,100 0 1 0 20,96 A78,78 0 0 1 20,-96 Z" fill="none" stroke="${SAND}" stroke-width="6" stroke-linejoin="round"/>` +
    circle(0, 0, 138, GOLD, 2, 0.35) +
    dot(74, -62, 5) + dot(96, -18, 3.5) + dot(84, 34, 4.5) + dot(108, 76, 3) +
    stroke("M-112,116 C-70,86 -30,146 12,116", 3, GOLD, 0.45),

  compass: () =>
    circle(0, 0, 128, GOLD, 3) + circle(0, 0, 96, SAND, 1, 0.4) +
    stroke("M0,-118 L0,118 M-118,0 L118,0", 3, GOLD, 0.55) +
    `<path d="M0,-72 L22,0 L0,72 L-22,0 Z" fill="none" stroke="${SAND}" stroke-width="4"/>` +
    `<path d="M-72,0 L0,-22 L72,0 L0,22 Z" fill="none" stroke="${BLUE}" stroke-width="4" opacity="0.9"/>` +
    dot(0, 0, 8, GOLD),

  vedicwheel: () =>
    circle(0, 0, 140) + circle(0, 0, 104, SAND, 1, 0.45) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x = Math.cos(a) * 122, y = Math.sin(a) * 122;
      return dot(x, y, 5, SAND) + stroke(`M0,0 L${x.toFixed(1)},${y.toFixed(1)}`, 1.5, GOLD, 0.3);
    }).join("") +
    circle(0, 0, 34, SAND, 4),

  knots: () =>
    circle(-48, 0, 70, SAND, 5) + circle(48, 0, 70, BLUE, 5, 0.9) +
    circle(-48, 0, 44, GOLD, 2, 0.5) + circle(48, 0, 44, GOLD, 2, 0.5) +
    dot(0, 0, 12, GOLD) +
    stroke("M-140,-100 L140,100", 2, GOLD, 0.25),

  clock: () =>
    circle(0, 0, 124, SAND, 5) +
    circle(0, 0, 100, GOLD, 1, 0.4) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 - 90) * Math.PI / 180;
      return stroke(
        `M${(Math.cos(a) * 108).toFixed(1)},${(Math.sin(a) * 108).toFixed(1)} L${(Math.cos(a) * 92).toFixed(1)},${(Math.sin(a) * 92).toFixed(1)}`,
        3, GOLD, 0.7,
      );
    }).join("") +
    stroke("M0,0 L0,-66", 5, SAND) + stroke("M0,0 L48,28", 5, GOLD) +
    dot(0, 0, 8, SAND),

  planets: () =>
    circle(0, 0, 40, SAND, 5) +
    `<ellipse cx="0" cy="0" rx="120" ry="52" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.5"/>` +
    `<ellipse cx="0" cy="0" rx="70" ry="126" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.35" transform="rotate(24)"/>` +
    dot(120, 0, 11, SAND) + dot(-70, -104, 8, BLUE) + dot(-120, 20, 6, GOLD) +
    dot(44, 112, 5, ROSE) + dot(0, 0, 10, GOLD),

  crystals: () =>
    stroke("M-96,110 L-72,-56 L-30,110 Z", 4, SAND) +
    stroke("M-42,110 L-6,-108 L36,110 Z", 4, GOLD) +
    stroke("M32,110 L70,-34 L108,110 Z", 4, BLUE, 0.9) +
    stroke("M-120,110 L120,110", 5, GOLD, 0.7) +
    dot(-72, 18, 5) + dot(-6, -20, 6) + dot(70, 34, 5) +
    stroke("M-96,110 L-72,-56 M-42,110 L-6,-108 M32,110 L70,-34", 1.5, GOLD, 0.35),

  gem: () =>
    stroke("M-96,-52 L-48,-104 L48,-104 L96,-52 L0,110 Z", 5, SAND) +
    stroke("M-96,-52 L96,-52 M-48,-104 L0,-52 L48,-104 M0,-52 L0,110", 3, GOLD, 0.7) +
    circle(0, -52, 8, GOLD, 3) +
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 + 30) * Math.PI / 180;
      return dot(Math.cos(a) * 140, Math.sin(a) * 140, 4, GOLD, 0.6);
    }).join(""),

  moonstone: () =>
    `<path d="M-80,-96 L0,-122 L80,-96 L96,10 L0,118 L-96,10 Z" fill="none" stroke="${SAND}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M22,-74 A52,52 0 1 0 22,34 A40,40 0 0 1 22,-74 Z" fill="none" stroke="${BLUE}" stroke-width="4" opacity="0.95"/>` +
    stroke("M-80,-96 L-40,-40 M80,-96 L40,-40 M-96,10 L-40,10 M96,10 L40,10 M0,118 L0,50", 2, GOLD, 0.4) +
    dot(-40, 62, 5, GOLD) + dot(48, 76, 4, GOLD, 0.7),

  phases: () =>
    Array.from({ length: 8 }, (_, i) => {
      const x = -140 + i * 40;
      const y = -40 + Math.sin((i / 7) * Math.PI) * -36;
      const r = 17;
      if (i === 0) return circle(x, y, r, GOLD, 3, 0.9);
      if (i === 4) return circle(x, y, r, SAND, 3, 0.95) + dot(x, y, r - 2, SAND, 0.9);
      if (i === 7) return circle(x, y, r, GOLD, 3, 0.5);
      const w = (i / 7) * 2 - 1;
      return circle(x, y, r, GOLD, 3, 0.8) +
        `<path d="M${x},${y - r} A${r},${r} 0 0 1 ${x},${y + r} A${Math.abs(w) * r},${r} 0 0 ${w > 0 ? 1 : 0} ${x},${y - r} Z" fill="${SAND}" opacity="0.9"/>`;
    }).join("") +
    stroke("M-150,86 C-70,40 70,40 150,86", 3, GOLD, 0.4),
};

const SLUG_MOTIF = {
  "palm-shapes-earth-air-fire-water": "shapes",
  "sun-line-apollo-meaning": "sunline",
  "mystic-cross-palm-meaning": "mysticcross",
  "girdle-of-venus-meaning": "girdle",
  "ring-of-solomon-meaning": "ring",
  "children-lines-palm-meaning": "children",
  "travel-lines-palm-meaning": "travel",
  "triangle-marks-palm-meaning": "trianglemark",
  "island-marks-palm-meaning": "island",
  "palm-lines-change-over-time": "refresh",
  "itchy-palm-meaning": "itch",
  "rising-sign-vs-sun-sign": "ascendant",
  "moon-sign-meaning-vedic": "moon",
  "vedic-vs-western-astrology": "compass",
  "what-is-vedic-astrology": "vedicwheel",
  "zodiac-compatibility-beyond-sun-signs": "knots",
  "vimshottari-dasha-guide": "clock",
  "planet-rulers-zodiac-signs": "planets",
  "crystals-for-beginners-guide": "crystals",
  "birthstone-vs-vedic-gemstone": "gem",
  "moonstone-meaning-guide": "moonstone",
  "moon-phase-manifestation-guide": "phases",
};

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

const only = process.argv.slice(2);
const entries = Object.entries(SLUG_MOTIF).filter(([slug]) => !only.length || only.includes(slug));

let n = 0;
const mapLines = [];
for (const [slug, motifName] of entries) {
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

  mapLines.push(`  "${slug}": { hero: "/images/blog/${slug}.svg", inline: "/images/blog/${slug}-inline.svg" },`);
  n++;
}
console.log("Generated art for", n, "blogs");
console.log(mapLines.join("\n"));
