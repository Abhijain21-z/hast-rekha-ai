// Generates title-matched hero + inline SVG art for the 12-rashi New Year 2027
// rashifal series. Same deterministic, text-free visual system as
// gen-palm-signs-art.cjs / gen-us-blog-art.cjs: a cosmic gradient, gold line
// art for the rashi's own symbol, and no external assets.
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
  // Mesha (Aries) — paired ram horns curling inward.
  mesh: () => {
    const horn = (c) =>
      stroke("M8,42 C4,4 -18,-34 -52,-36 C-92,-38 -116,-4 -104,30 C-94,58 -58,64 -42,42 C-32,28 -40,8 -60,8", 7, c);
    return (
      horn(SAND) +
      `<g transform="scale(-1,1)">${horn(GOLD)}</g>` +
      dot(0, 36, 9, ROSE) +
      stroke("M-30,106 C-10,88 10,88 30,106", 4, GOLD, 0.7) +
      circle(0, 0, 148, GOLD, 1.4, 0.22)
    );
  },

  // Vrishabh (Taurus) — bull head with sweeping horns and a steady brow.
  vrishabh: () =>
    stroke("M-42,-6 C-70,-34 -106,-34 -128,0", 7, SAND) +
    stroke("M42,-6 C70,-34 106,-34 128,0", 7, GOLD) +
    stroke("M-24,-40 C-32,-68 -56,-82 -80,-68", 4, BLUE, 0.65) +
    stroke("M24,-40 C32,-68 56,-82 80,-68", 4, BLUE, 0.65) +
    circle(0, 22, 54, SAND, 6) +
    dot(-21, 16, 5, GOLD) +
    dot(21, 16, 5, GOLD) +
    stroke("M0,-30 L15,-6 L0,18 L-15,-6 Z", 3, GOLD, 0.75) +
    stroke("M-26,48 C-10,60 10,60 26,48", 3.5, GOLD, 0.6) +
    dot(0, 44, 5.5, ROSE) +
    circle(0, 0, 152, GOLD, 1.2, 0.2),

  // Mithuna (Gemini) — twin pillars joined at the top and base.
  mithun: () =>
    stroke("M-40,-108 C-40,-56 -40,56 -40,108", 7, SAND) +
    stroke("M40,-108 C40,-56 40,56 40,108", 7, GOLD) +
    stroke("M-78,-108 C-40,-84 40,-84 78,-108", 6, SAND) +
    stroke("M-78,108 C-40,84 40,84 78,108", 6, GOLD) +
    stroke("M-78,-108 C-96,-66 -96,66 -78,108", 3, BLUE, 0.5) +
    stroke("M78,-108 C96,-66 96,66 78,108", 3, ROSE, 0.5) +
    dot(-40, 0, 6, ROSE) +
    dot(40, 0, 6, ROSE) +
    stroke("M0,-130 L0,130", 1.8, GOLD, 0.3) +
    circle(0, 0, 150, GOLD, 1.2, 0.22),

  // Karka (Cancer) — crab shell held by two raised claws.
  kark: () => {
    const claw =
      stroke("M-28,-10 C-54,-22 -64,-48 -84,-60 C-108,-74 -130,-56 -122,-32 C-116,-14 -94,-12 -86,-28", 6, SAND) +
      stroke("M-84,-60 C-74,-78 -48,-74 -46,-52", 5, GOLD);
    const legs =
      stroke("M-44,28 C-80,32 -102,16 -116,-4", 4, GOLD, 0.65) +
      stroke("M-44,44 C-76,56 -98,50 -114,34", 4, GOLD, 0.6) +
      stroke("M-34,58 C-62,80 -86,82 -102,70", 4, GOLD, 0.55);
    return (
      circle(0, 16, 50, SAND, 6) +
      claw +
      `<g transform="scale(-1,1)">${claw}</g>` +
      legs +
      `<g transform="scale(-1,1)">${legs}</g>` +
      stroke("M-24,34 C-10,44 10,44 24,34", 3.5, GOLD, 0.65) +
      stroke("M-16,52 C-6,58 6,58 16,52", 3, BLUE, 0.5) +
      dot(0, 16, 7, ROSE) +
      circle(0, 0, 152, GOLD, 1.2, 0.2)
    );
  },

  // Simha (Leo) — sun-like lion mane around a steady centre.
  simha: () =>
    Array.from({ length: 14 }, (_, i) => {
      const a = ((i * 360) / 14) * (Math.PI / 180);
      const x1 = Math.cos(a) * 54;
      const y1 = Math.sin(a) * 54;
      const x2 = Math.cos(a) * 118;
      const y2 = Math.sin(a) * 118;
      const nx = Math.cos(a + 0.32) * 80;
      const ny = Math.sin(a + 0.32) * 80;
      return (
        stroke(`M${x1.toFixed(1)},${y1.toFixed(1)} Q${nx.toFixed(1)},${ny.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, 4.5, i % 2 ? GOLD : SAND, 0.9) +
        dot(x2, y2, 3.6, i % 2 ? ROSE : GOLD, 0.75)
      );
    }).join("") +
    circle(0, 0, 46, GOLD, 5) +
    circle(0, 0, 24, SAND, 3, 0.8) +
    dot(0, 0, 8, ROSE) +
    circle(0, 0, 150, GOLD, 1.2, 0.2),

  // Kanya (Virgo) — wheat stalk with paired leaves.
  kanya: () =>
    stroke("M0,124 C0,58 0,-10 0,-98", 6, GOLD) +
    Array.from({ length: 5 }, (_, i) => {
      const y = 76 - i * 34;
      const len = 54 - i * 6;
      return (
        stroke(`M0,${y - 12} C-${len * 0.55},${y - 26} -${len},${y - 10} -${len},${y + 8} C-${len * 0.6},${y + 12} -${len * 0.2},${y + 4} 0,${y + 8}`, 4.5, SAND, 0.85) +
        stroke(`M0,${y - 12} C${len * 0.55},${y - 26} ${len},${y - 10} ${len},${y + 8} C${len * 0.6},${y + 12} ${len * 0.2},${y + 4} 0,${y + 8}`, 4.5, GOLD, 0.85)
      );
    }).join("") +
    circle(0, -112, 9, SAND, 3) +
    dot(0, -112, 4, ROSE) +
    stroke("M-78,120 C-34,108 34,108 78,120", 2.5, GOLD, 0.4) +
    circle(0, 0, 150, GOLD, 1.2, 0.2),

  // Tula (Libra) — balance scales with two hanging pans.
  tula: () =>
    stroke("M0,118 L0,-98", 7, SAND) +
    stroke("M-94,-72 L94,-72", 6, GOLD) +
    circle(0, -98, 11, GOLD, 3) +
    dot(0, -98, 5, ROSE) +
    stroke("M-94,-72 L-128,-30 M-94,-72 L-60,-30", 3.2, SAND, 0.85) +
    stroke("M-128,-30 L-60,-30", 4, SAND) +
    stroke("M-128,-30 C-120,12 -68,12 -60,-30", 5.5, GOLD) +
    stroke("M94,-72 L128,-30 M94,-72 L60,-30", 3.2, SAND, 0.85) +
    stroke("M60,-30 L128,-30", 4, SAND) +
    stroke("M60,-30 C68,12 120,12 128,-30", 5.5, GOLD) +
    stroke("M-54,118 L54,118", 6, GOLD) +
    dot(-94, -72, 5, GOLD) +
    dot(94, -72, 5, GOLD) +
    circle(0, 0, 152, GOLD, 1.2, 0.22),

  // Vrishchika (Scorpio) — arched scorpion tail with a pointed stinger.
  vrishchik: () =>
    stroke("M-78,32 C-52,6 -18,-14 16,-22", 7, SAND) +
    circle(-84, 40, 24, GOLD, 5) +
    dot(-84, 40, 8, ROSE) +
    stroke("M-62,48 C-6,94 68,92 96,50 C118,16 100,-40 58,-56 C38,-64 20,-52 18,-34", 8, SAND) +
    dot(-28, 70, 5, GOLD, 0.8) +
    dot(18, 80, 5, GOLD, 0.8) +
    dot(62, 70, 5, GOLD, 0.8) +
    dot(92, 38, 5, GOLD, 0.8) +
    dot(94, -8, 5, GOLD, 0.8) +
    dot(72, -42, 5, GOLD, 0.8) +
    stroke("M18,-34 L2,-12 M18,-34 L42,-26 M18,-34 L10,-60", 5, GOLD) +
    stroke("M-52,30 C-78,52 -104,56 -122,44 M-36,18 C-62,34 -90,36 -110,22 M-20,8 C-44,20 -74,18 -94,4", 3.5, GOLD, 0.65) +
    circle(0, 0, 152, GOLD, 1.2, 0.2),

  // Dhanu (Sagittarius) — drawn bow with a rising arrow.
  dhanu: () =>
    stroke("M-54,-112 C78,-66 78,66 -54,112", 7, SAND) +
    stroke("M-54,-112 L-54,112", 2.5, GOLD, 0.6) +
    stroke("M-116,108 L108,-102", 7, GOLD) +
    stroke("M108,-102 L68,-100 M108,-102 L104,-62", 6, SAND) +
    stroke("M-96,92 L-120,112 M-100,100 L-114,82", 3.5, ROSE, 0.85) +
    dot(28, -20, 7, ROSE) +
    circle(0, 0, 150, GOLD, 1.2, 0.2),

  // Makara (Capricorn) — spiral sea-goat horn flowing into a fish tail.
  makar: () =>
    stroke("M-44,-40 C-82,-82 -132,-56 -128,-14 C-125,18 -88,28 -72,4 C-62,-12 -72,-30 -90,-26", 7, SAND) +
    stroke("M-44,-40 C-20,-60 6,-46 10,-18 C14,10 -8,28 -26,44 C-40,58 -38,82 -14,92", 7, GOLD) +
    stroke("M-14,92 C22,108 66,98 92,66 C108,46 108,18 126,6", 7, SAND) +
    stroke("M92,66 C112,74 132,64 138,44", 5, BLUE, 0.75) +
    stroke("M-10,64 C10,78 30,82 48,76", 3, GOLD, 0.65) +
    dot(0, -30, 6, ROSE) +
    stroke("M-82,112 C-40,98 26,96 82,112", 2.5, GOLD, 0.35) +
    circle(0, 0, 150, GOLD, 1.2, 0.2),

  // Kumbha (Aquarius) — water pot pouring two streams.
  kumbh: () =>
    `<path d="M-62,-20 L62,-20 L46,48 Q0,72 -46,48 Z" fill="none" stroke="${SAND}" stroke-width="6" stroke-linejoin="round"/>` +
    stroke("M-74,-20 L74,-20", 6, GOLD) +
    stroke("M-62,-6 C-104,-8 -108,40 -76,52", 5, GOLD, 0.85) +
    stroke("M62,-6 C104,-8 108,40 76,52", 5, GOLD, 0.85) +
    stroke("M-18,64 C-34,88 -6,102 -22,130", 5, BLUE, 0.85) +
    stroke("M18,64 C2,88 30,102 14,130", 6, SAND, 0.9) +
    dot(-36, 122, 4, BLUE, 0.8) +
    dot(-6, 112, 4, BLUE, 0.75) +
    dot(32, 124, 4, SAND, 0.8) +
    dot(2, 96, 4, BLUE, 0.6) +
    dot(0, -44, 5, ROSE) +
    dot(-26, -48, 3.5, GOLD) +
    dot(26, -48, 3.5, GOLD) +
    circle(0, 0, 152, GOLD, 1.2, 0.2),

  // Meena (Pisces) — two fish circling in opposite directions.
  meen: () => {
    const fish = (c) =>
      stroke("M-104,-8 C-62,-60 8,-66 60,-34 L98,-52 L86,-2 L100,42 L60,34 C8,50 -62,38 -104,-8 Z", 6, c) +
      dot(-74, -10, 4.5, ROSE) +
      stroke("M-54,-26 C-22,-40 16,-36 40,-22", 2.5, GOLD, 0.45);
    return (
      fish(SAND) +
      `<g transform="rotate(180)">${fish(GOLD)}</g>` +
      circle(0, 0, 16, GOLD, 2.5, 0.7) +
      dot(0, 0, 6, ROSE) +
      circle(0, 0, 150, GOLD, 1.2, 0.2)
    );
  },
};

const SLUG_MOTIF = {
  "mesh-rashi-new-year-2027-rashifal": "mesh",
  "vrishabh-rashi-new-year-2027-rashifal": "vrishabh",
  "mithun-rashi-new-year-2027-rashifal": "mithun",
  "kark-rashi-new-year-2027-rashifal": "kark",
  "simha-rashi-new-year-2027-rashifal": "simha",
  "kanya-rashi-new-year-2027-rashifal": "kanya",
  "tula-rashi-new-year-2027-rashifal": "tula",
  "vrishchik-rashi-new-year-2027-rashifal": "vrishchik",
  "dhanu-rashi-new-year-2027-rashifal": "dhanu",
  "makar-rashi-new-year-2027-rashifal": "makar",
  "kumbh-rashi-new-year-2027-rashifal": "kumbh",
  "meen-rashi-new-year-2027-rashifal": "meen",
};

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

const only = process.argv.slice(2);
const entries = Object.entries(SLUG_MOTIF).filter(([slug]) => !only.length || only.includes(slug));

// 12 zodiac ticks on the outer wheel ring of the hero illustration.
const wheel = (cx, cy, r) =>
  [`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="1" opacity="0.16" stroke-dasharray="4 10"/>`]
    .concat(
      Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 - 90) * (Math.PI / 180);
        const x1 = cx + Math.cos(a) * (r - 9);
        const y1 = cy + Math.sin(a) * (r - 9);
        const x2 = cx + Math.cos(a) * (r + 9);
        const y2 = cy + Math.sin(a) * (r + 9);
        return stroke(`M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`, 2, GOLD, 0.24);
      }),
    )
    .join("");

let n = 0;
const mapLines = [];
for (const [slug, motifName] of entries) {
  const motif = MOTIFS[motifName]();
  const seed = slug.length * 977 + motifName.length * 131;

  const hero =
    defs("h") +
    `<rect width="1200" height="675" fill="url(#h)"/>` +
    stars(90, 1200, 675, seed) +
    `<circle cx="600" cy="337" r="300" fill="url(#hh)"/>` +
    wheel(600, 337, 252) +
    `<g transform="translate(600,337) scale(1.3)">${motif}</g>`;
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(1200, 675, hero));

  const inline =
    defs("i") +
    `<rect width="640" height="420" fill="#0d0922"/>` +
    stars(40, 640, 420, seed + 7) +
    `<circle cx="320" cy="210" r="180" fill="url(#ih)"/>` +
    wheel(320, 210, 168) +
    `<g transform="translate(320,210) scale(0.78)">${motif}</g>`;
  fs.writeFileSync(path.join(OUT, `${slug}-inline.svg`), wrap(640, 420, inline));

  mapLines.push(`  "${slug}": { hero: "/images/blog/${slug}.svg", inline: "/images/blog/${slug}-inline.svg" },`);
  n++;
}

// Insert entries into the generated art map, skipping slugs already present so
// the script is safe to re-run.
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

console.log("Generated rashi 2027 art for", n, "blogs; added", missing.length, "map entries");
