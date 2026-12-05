// Generates title-matched hero + inline SVG art for the 20 palm-sign blogs
// (blogs-us-07 .. blogs-us-10). Same visual system as gen-us-blog-art.cjs:
// deterministic, no external assets, no text baked into the artwork.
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
  star: () =>
    [0, 45, 90, 135].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = Math.cos(a) * 132;
      const y = Math.sin(a) * 132;
      return stroke(`M${(-x).toFixed(1)},${(-y).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, 6, deg % 90 ? SAND : GOLD);
    }).join("") +
    [22.5, 67.5, 112.5, 157.5].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = Math.cos(a) * 96;
      const y = Math.sin(a) * 96;
      return stroke(`M${(-x).toFixed(1)},${(-y).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, 2, GOLD, 0.45);
    }).join("") +
    circle(0, 0, 24, SAND, 3) + dot(0, 0, 8, GOLD) +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45) * Math.PI / 180;
      return dot(Math.cos(a) * 156, Math.sin(a) * 156, 3.5, GOLD, 0.6);
    }).join(""),

  cross: () =>
    stroke("M-104,-104 L104,104", 7, SAND) +
    stroke("M104,-104 L-104,104", 7, GOLD) +
    stroke("M0,-118 L0,118", 4, GOLD, 0.7) +
    stroke("M-118,0 L118,0", 4, GOLD, 0.7) +
    circle(0, 0, 20, SAND, 3) + dot(0, 0, 7, ROSE) +
    Array.from({ length: 4 }, (_, i) => {
      const a = (i * 90 + 45) * Math.PI / 180;
      return circle(Math.cos(a) * 140, Math.sin(a) * 140, 9, GOLD, 2, 0.55);
    }).join(""),

  square: () =>
    `<rect x="-96" y="-96" width="192" height="192" rx="8" fill="none" stroke="${SAND}" stroke-width="6" opacity="0.95"/>` +
    `<rect x="-56" y="-56" width="112" height="112" rx="5" fill="none" stroke="${GOLD}" stroke-width="3" opacity="0.75"/>` +
    stroke("M-132,-132 L-96,-96 M132,-132 L96,-96 M-132,132 L-96,96 M132,132 L96,96", 3, GOLD, 0.5) +
    dot(-96, -96, 6) + dot(96, -96, 6) + dot(-96, 96, 6) + dot(96, 96, 6) +
    dot(0, 0, 7, ROSE) +
    circle(0, 0, 150, GOLD, 1.5, 0.22),

  circle: () =>
    circle(0, 0, 116, SAND, 6) +
    circle(0, 0, 84, GOLD, 2, 0.55) +
    circle(0, 0, 44, SAND, 3, 0.75) +
    dot(0, 0, 10, ROSE) +
    stroke("M-150,0 L150,0", 1.5, GOLD, 0.28) +
    stroke("M0,-150 L0,150", 1.5, GOLD, 0.28) +
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * 36 + 18) * Math.PI / 180;
      return dot(Math.cos(a) * 138, Math.sin(a) * 138, 4, GOLD, 0.65);
    }).join(""),

  dot: () =>
    dot(0, 0, 46, SAND, 0.95) +
    circle(0, 0, 74, GOLD, 3, 0.7) +
    circle(0, 0, 108, GOLD, 1.5, 0.35) +
    circle(0, 0, 142, GOLD, 1, 0.2) +
    stroke("M-150,-64 C-70,-104 70,-24 152,-72", 3, BLUE, 0.5) +
    stroke("M-150,64 C-70,104 70,24 152,72", 3, ROSE, 0.45) +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45 + 22) * Math.PI / 180;
      return dot(Math.cos(a) * 126, Math.sin(a) * 126, 4, GOLD, 0.6);
    }).join(""),

  grille: () =>
    Array.from({ length: 5 }, (_, i) => {
      const y = -80 + i * 40;
      return stroke(`M-118,${y - 18} C-40,${y + 22} 40,${y - 22} 118,${y + 18}`, 3.5, i % 2 ? GOLD : SAND, 0.85);
    }).join("") +
    Array.from({ length: 4 }, (_, i) => {
      const x = -84 + i * 56;
      return stroke(`M${x - 16},-112 C${x + 20},-40 ${x - 20},40 ${x + 16},112`, 3.5, i % 2 ? BLUE : GOLD, 0.75);
    }).join("") +
    circle(0, 0, 142, GOLD, 1.5, 0.22) +
    dot(-118, -80, 4) + dot(118, 80, 4),

  fork: () =>
    stroke("M0,138 L0,-16", 7, SAND) +
    stroke("M0,-16 C-20,-58 -72,-84 -112,-116", 6, GOLD) +
    stroke("M0,-16 C0,-66 0,-96 0,-132", 6, SAND) +
    stroke("M0,-16 C20,-58 72,-84 112,-116", 6, GOLD) +
    circle(-112, -116, 10, SAND, 3) + circle(0, -132, 10, GOLD, 3) + circle(112, -116, 10, SAND, 3) +
    dot(0, -16, 7, ROSE) +
    stroke("M-132,64 C-70,96 70,96 132,64", 2, GOLD, 0.35),

  tassel: () =>
    stroke("M0,140 C-10,80 10,20 0,-24", 7, SAND) +
    Array.from({ length: 7 }, (_, i) => {
      const x = -84 + i * 28;
      const y = -118 + Math.abs(i - 3) * 9;
      return stroke(`M0,-24 C${x * 0.42},-58 ${x * 0.78},-88 ${x},${y}`, 3, i % 2 ? GOLD : SAND, 0.9) +
        dot(x, y, 4.5, i % 2 ? SAND : GOLD, 0.85);
    }).join("") +
    stroke("M-120,-24 L-40,-24", 2, GOLD, 0.3) +
    stroke("M40,-24 L120,-24", 2, GOLD, 0.3),

  ladder: () =>
    stroke("M-72,138 L-48,-132", 6, SAND) +
    stroke("M72,138 L48,-132", 6, GOLD) +
    Array.from({ length: 7 }, (_, i) => {
      const y = -108 + i * 38;
      const x1 = -48 + (y / 138) * -24;
      const x2 = 48 + (y / 138) * 24;
      return stroke(`M${x1.toFixed(1)},${y} L${x2.toFixed(1)},${y}`, 4, i % 2 ? BLUE : SAND, 0.8);
    }).join("") +
    dot(-48, -132, 6) + dot(48, -132, 6) +
    stroke("M-140,138 L140,138", 2, GOLD, 0.28),

  chain: () =>
    Array.from({ length: 5 }, (_, i) => {
      const x = -104 + i * 52;
      const y = 54 - i * 27;
      return `<ellipse cx="${x}" cy="${y}" rx="42" ry="26" fill="none" stroke="${i % 2 ? GOLD : SAND}" stroke-width="5" opacity="0.92" transform="rotate(-28 ${x} ${y})"/>`;
    }).join("") +
    dot(-136, 82, 6, ROSE) + dot(136, -82, 6, ROSE) +
    circle(0, 0, 150, GOLD, 1.5, 0.22),

  om: () =>
    stroke("M-86,-18 C-104,-62 -58,-92 -28,-70 C0,-50 -12,-14 -46,-6 C-16,4 -12,44 -46,58 C-76,70 -104,44 -92,12", 7, SAND) +
    stroke("M-46,-6 C-4,-16 28,-34 52,-64", 6, GOLD) +
    stroke("M-46,-6 C-6,10 30,26 58,52", 6, GOLD) +
    stroke("M-86,92 C-30,116 42,108 84,74", 6, SAND) +
    `<path d="M26,-104 A26,26 0 1 0 26,-52 A20,20 0 0 1 26,-104 Z" fill="none" stroke="${BLUE}" stroke-width="3" opacity="0.8"/>` +
    dot(62, -126, 9, ROSE) +
    circle(0, 0, 152, GOLD, 1.5, 0.2),

  conch: () =>
    stroke("M-96,104 C-132,44 -104,-30 -48,-54 C4,-76 62,-52 74,-8 C84,30 54,62 18,58 C-14,54 -30,28 -18,4 C-8,-16 18,-18 28,0", 6, SAND) +
    stroke("M-48,-54 C-24,-92 26,-104 62,-78", 4, GOLD, 0.7) +
    stroke("M-96,104 C-52,128 24,126 74,88", 4, GOLD, 0.6) +
    stroke("M-62,32 C-28,12 12,14 40,38", 2.5, GOLD, 0.45) +
    dot(76, 96, 6, ROSE) +
    circle(0, 0, 150, GOLD, 1.5, 0.2),

  chakra: () =>
    circle(0, 0, 124, SAND, 5) +
    circle(0, 0, 92, GOLD, 2, 0.55) +
    circle(0, 0, 30, SAND, 4) +
    dot(0, 0, 9, ROSE) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30) * Math.PI / 180;
      return stroke(
        `M${(Math.cos(a) * 32).toFixed(1)},${(Math.sin(a) * 32).toFixed(1)} L${(Math.cos(a) * 122).toFixed(1)},${(Math.sin(a) * 122).toFixed(1)}`,
        3, i % 2 ? GOLD : SAND, 0.8,
      );
    }).join("") +
    circle(0, 0, 148, GOLD, 1, 0.22),

  flag: () =>
    stroke("M-40,138 L-40,-128", 7, SAND) +
    `<path d="M-40,-118 L96,-84 L-40,-42 Z" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round" opacity="0.95"/>` +
    `<path d="M-40,-84 L62,-62 L-40,-32 Z" fill="none" stroke="${BLUE}" stroke-width="3" opacity="0.7"/>` +
    stroke("M-104,42 C-70,18 -38,66 0,42 S72,18 108,42", 3, ROSE, 0.6) +
    dot(-40, -118, 6) + dot(96, -84, 5) + dot(-40, -42, 5) +
    circle(0, 0, 150, GOLD, 1.5, 0.2),

  umbrella: () =>
    stroke("M-126,6 C-112,-84 -50,-132 0,-132 C50,-132 112,-84 126,6", 6, SAND) +
    stroke("M-126,6 L126,6", 5, GOLD) +
    Array.from({ length: 4 }, (_, i) => {
      const x = -84 + i * 56;
      return stroke(`M0,-132 C${x * 0.4},-86 ${x * 0.8},-40 ${x},6`, 2.5, GOLD, 0.55);
    }).join("") +
    stroke("M0,6 L0,110 C0,136 -34,136 -34,112", 6, SAND) +
    dot(0, -132, 8, ROSE) +
    stroke("M-120,140 L120,140", 2, GOLD, 0.28),

  snake: () =>
    stroke("M-102,122 C-38,92 -128,42 -64,4 C0,-34 -24,-92 44,-104 C92,-112 112,-78 96,-52", 8, SAND) +
    stroke("M-102,122 C-38,92 -128,42 -64,4 C0,-34 -24,-92 44,-104 C92,-112 112,-78 96,-52", 2, GOLD, 0.5) +
    circle(96, -52, 17, GOLD, 4) +
    dot(103, -58, 4, ROSE) +
    stroke("M110,-42 L132,-30 M110,-46 L138,-46", 3, ROSE, 0.85) +
    Array.from({ length: 6 }, (_, i) => {
      const x = -74 + i * 30;
      const y = 66 - i * 26;
      return dot(x, y, 3.5, GOLD, 0.5);
    }).join("") +
    circle(0, 0, 152, GOLD, 1.2, 0.18),

  crescent: () =>
    `<path d="M34,-112 A124,124 0 1 0 34,112 A98,98 0 0 1 34,-112 Z" fill="none" stroke="${SAND}" stroke-width="7" stroke-linejoin="round"/>` +
    circle(0, 0, 146, GOLD, 1.5, 0.3) +
    dot(-92,-56,5) + dot(-116,10,3.5) + dot(-88,72,4.5) + dot(74,-78,4) + dot(112,-20,3) +
    stroke("M-128,126 C-88,98 -44,148 -4,122", 2.5, GOLD, 0.35),

  diamond: () =>
    stroke("M0,-130 L112,0 L0,130 L-112,0 Z", 7, SAND) +
    stroke("M0,-130 L0,130 M-112,0 L112,0", 3, GOLD, 0.55) +
    stroke("M0,-130 L-48,0 L0,130 M0,-130 L48,0 L0,130", 2, GOLD, 0.4) +
    circle(0, 0, 24, GOLD, 3) + dot(0, 0, 8, ROSE) +
    dot(0, -130, 6) + dot(112, 0, 6) + dot(0, 130, 6) + dot(-112, 0, 6) +
    circle(0, 0, 154, GOLD, 1, 0.2),

  letterV: () =>
    stroke("M-108,-118 L0,124 L108,-118", 9, SAND) +
    stroke("M-108,-118 L108,-118", 3, GOLD, 0.4) +
    stroke("M-62,-30 L8,124", 2, GOLD, 0.3) +
    stroke("M62,-30 L-8,124", 2, GOLD, 0.3) +
    dot(-108, -118, 6) + dot(108, -118, 6) + dot(0, 124, 7, ROSE) +
    circle(0, 6, 148, GOLD, 1.5, 0.22),

  eye: () =>
    stroke("M-132,0 C-82,-72 82,-72 132,0 C82,72 -82,72 -132,0 Z", 6, SAND) +
    circle(0, 0, 42, GOLD, 5) +
    dot(0, 0, 16, ROSE) +
    dot(10, -12, 5, SAND) +
    Array.from({ length: 9 }, (_, i) => {
      const a = (-160 + i * 20) * Math.PI / 180;
      return stroke(
        `M${(Math.cos(a) * 120).toFixed(1)},${(Math.sin(a) * 66).toFixed(1)} L${(Math.cos(a) * 146).toFixed(1)},${(Math.sin(a) * 86).toFixed(1)}`,
        2.5, GOLD, 0.4,
      );
    }).join("") +
    circle(0, 0, 152, GOLD, 1, 0.18),
};

const SLUG_MOTIF = {
  "star-mark-on-palm-meaning": "star",
  "cross-mark-on-palm-meaning": "cross",
  "square-mark-on-palm-meaning": "square",
  "circle-mark-on-palm-meaning": "circle",
  "dot-mark-on-palm-meaning": "dot",
  "grille-mark-on-palm-meaning": "grille",
  "fork-mark-on-palm-meaning": "fork",
  "tassel-mark-on-palm-meaning": "tassel",
  "ladder-mark-on-palm-meaning": "ladder",
  "chain-mark-on-palm-meaning": "chain",
  "om-symbol-on-palm-meaning": "om",
  "conch-mark-on-palm-meaning": "conch",
  "chakra-mark-on-palm-meaning": "chakra",
  "flag-mark-on-palm-meaning": "flag",
  "umbrella-mark-on-palm-meaning": "umbrella",
  "snake-mark-on-palm-meaning": "snake",
  "crescent-moon-mark-on-palm-meaning": "crescent",
  "diamond-mark-on-palm-meaning": "diamond",
  "letter-v-on-palm-meaning": "letterV",
  "eye-mark-on-palm-meaning": "eye",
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

// Insert the new entries into the generated art map, skipping slugs that are
// already present so the script is safe to re-run.
const artFile = "src/lib/blog-art.ts";
let art = fs.readFileSync(artFile, "utf8");
const missing = mapLines.filter((line) => {
  const slug = line.match(/"([^"]+)"/)[1];
  return !art.includes(`"${slug}":`);
});
if (missing.length) {
  const close = art.lastIndexOf("};");
  if (close === -1) throw new Error("Could not find the end of BLOG_ART");
  art = art.slice(0, close) + missing.join("\n") + "\n" + art.slice(close);
  fs.writeFileSync(artFile, art);
}

console.log("Generated art for", n, "blogs; added", missing.length, "map entries");
