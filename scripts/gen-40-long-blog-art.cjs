// Generates hero, inline and three section illustrations for the 40 long-form
// blog batch. Deterministic, text-free SVG artwork in the same visual system as
// gen-long-blog-art.cjs and gen-us-blog-art.cjs.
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
  <radialGradient id="${id}h" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${GOLD}" stop-opacity="0.16"/><stop offset="70%" stop-color="${GOLD}" stop-opacity="0.03"/><stop offset="100%" stop-color="${GOLD}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${SAND}"/><stop offset="55%" stop-color="${GOLD}"/><stop offset="100%" stop-color="#a97610"/>
  </linearGradient>
</defs>`;
}

const stroke = (d, w = 5, c = GOLD, o = 0.95) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const circle = (x, y, r, c = GOLD, w = 3, o = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const dot = (x, y, r, c = GOLD, o = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;

const HAND =
  "M-104,120 L-104,-18 C-104,-46 -82,-56 -70,-36 L-46,16 L-46,-86 C-46,-114 -16,-114 -16,-86 L-16,8 L-2,-52 C2,-80 30,-74 26,-46 L20,18 L38,-12 C48,-38 74,-26 64,2 L44,84 C38,108 18,122 -6,122 L-52,122 C-78,122 -96,124 -104,120 Z";

const palm = () => stroke(HAND, 4, SAND, 0.95);
const heart = () =>
  stroke("M0,72 C-84,12 -82,-38 -44,-58 C-16,-72 0,-46 0,-30 C0,-46 16,-72 44,-58 C82,-38 84,12 0,72 Z", 5, ROSE, 0.9) +
  stroke("M-58,4 L58,4", 4, GOLD, 0.9) +
  circle(0, 4, 92, GOLD, 1.5, 0.3);

const gem = (color = BLUE) =>
  `<path d="M-92,-46 L-54,-92 L54,-92 L92,-46 L0,104 Z" fill="none" stroke="${color}" stroke-width="4" opacity="0.95"/>` +
  stroke("M-54,-92 L0,-46 L54,-92 M-92,-46 L0,-46 L92,-46 M0,-46 L0,104", 3, GOLD, 0.65) +
  dot(0, -66, 6, SAND) +
  circle(0, 0, 130, GOLD, 1.5, 0.25);

const MOTIFS = {
  hand: () =>
    palm() +
    stroke("M-72,0 C-40,18 12,14 48,-4 M-62,-46 C-22,-28 28,-30 58,-48 M-54,52 C-18,68 26,62 50,48", 4, GOLD, 0.85) +
    dot(-92, -54, 5) + circle(0, 0, 158, GOLD, 1.5, 0.25),

  mounts: () =>
    palm() +
    dot(-70, 36, 26, GOLD, 0.18) + dot(-6, 48, 24, BLUE, 0.2) +
    dot(54, 30, 22, ROSE, 0.2) + dot(34, -44, 18, SAND, 0.18) +
    dot(-78, -40, 18, GOLD, 0.2) +
    circle(0, 0, 158, GOLD, 1.5, 0.25),

  twohands: () =>
    `<g transform="translate(-92,0) scale(0.62) rotate(8)">${palm()}</g>` +
    `<g transform="translate(92,0) scale(0.62) rotate(-8)">${palm()}</g>` +
    stroke("M0,-118 L0,124", 3, GOLD, 0.35) +
    circle(0, 0, 168, GOLD, 1.5, 0.25),

  scan: () =>
    palm() +
    `<rect x="34" y="-124" width="104" height="184" rx="16" fill="none" stroke="${BLUE}" stroke-width="4" opacity="0.95"/>` +
    stroke("M56,-104 L56,-116 L44,-116 M116,-104 L116,-116 L128,-116 M56,44 L56,56 L44,56 M116,44 L116,56 L128,56", 3, GOLD, 0.9) +
    stroke("M62,24 C80,-8 98,32 116,4", 3, GOLD, 0.8) +
    dot(86, -10, 5) + circle(0, 0, 160, GOLD, 1.5, 0.25),

  heart: () => heart(),

  business: () =>
    `<rect x="-120" y="24" width="44" height="80" rx="6" fill="none" stroke="${SAND}" stroke-width="4"/>` +
    `<rect x="-54" y="-12" width="44" height="116" rx="6" fill="none" stroke="${GOLD}" stroke-width="4"/>` +
    `<rect x="12" y="-66" width="44" height="170" rx="6" fill="none" stroke="${BLUE}" stroke-width="4"/>` +
    stroke("M-112,76 L-74,44 L-32,58 L16,4 L58,-38 L100,-72", 5, SAND, 0.9) +
    stroke("M78,-72 L100,-72 L100,-50", 4, SAND) +
    circle(0, 0, 158, GOLD, 1.5, 0.22),

  fingers: () =>
    [-96, -50, -4, 42, 88].map((x, i) =>
      `<rect x="${x - 15}" y="${-120 + i * 8}" width="30" height="${210 - i * 14}" rx="15" fill="none" stroke="${i === 2 ? SAND : GOLD}" stroke-width="4" opacity="0.9"/>`,
    ).join("") +
    stroke("M-116,110 L116,110", 4, BLUE, 0.7) +
    circle(0, 0, 160, GOLD, 1.5, 0.22),

  nails: () =>
    [-96, -50, -4, 42, 88].map((x, i) =>
      `<rect x="${x - 18}" y="${-86 + Math.abs(i - 2) * 18}" width="36" height="58" rx="18" fill="none" stroke="${GOLD}" stroke-width="4" opacity="0.9"/>` +
      stroke(`M${x - 8},${-72 + Math.abs(i - 2) * 18} Q${x},${-86 + Math.abs(i - 2) * 18} ${x + 8},${-72 + Math.abs(i - 2) * 18}`, 3, SAND, 0.8),
    ).join("") +
    stroke("M-86,82 Q0,122 86,82", 4, BLUE, 0.75) +
    circle(0, 0, 158, GOLD, 1.5, 0.22),

  water: () =>
    stroke("M0,-112 C34,-58 70,-18 70,24 C70,68 38,98 0,98 C-38,98 -70,68 -70,24 C-70,-18 -34,-58 0,-112 Z", 5, BLUE, 0.95) +
    stroke("M-118,40 Q-80,10 -42,40 T34,40 T110,40", 3, SAND, 0.75) +
    dot(0, 34, 10, GOLD) + circle(0, 0, 156, GOLD, 1.5, 0.22),

  shield: () =>
    `<path d="M0,-122 L96,-82 L84,38 C76,92 38,124 0,142 C-38,124 -76,92 -84,38 L-96,-82 Z" fill="none" stroke="${GOLD}" stroke-width="5" opacity="0.95"/>` +
    stroke("M-42,4 L-8,42 L52,-32", 6, SAND) +
    dot(0, -42, 7) + circle(0, 0, 162, GOLD, 1.5, 0.22),

  report: () =>
    `<rect x="-112" y="-128" width="150" height="242" rx="14" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.95"/>` +
    `<rect x="-72" y="-92" width="150" height="242" rx="14" fill="#0d0922" stroke="${GOLD}" stroke-width="3" opacity="0.95"/>` +
    stroke("M-44,-58 L34,-58 M-44,-28 L52,-28 M-44,2 L52,2 M-44,32 L22,32", 3, GOLD, 0.65) +
    circle(46, 108, 26, GOLD, 4) + stroke("M34,108 L43,118 L60,98", 4, SAND) +
    circle(0, 0, 168, GOLD, 1.5, 0.25),

  knot: () =>
    circle(-34, 0, 74, GOLD, 5) + circle(34, 0, 74, SAND, 5) +
    stroke("M-34,-74 L34,74", 3, BLUE, 0.55) +
    dot(0, 0, 6, ROSE) + circle(0, 0, 164, GOLD, 1.5, 0.22),

  future: () =>
    `<ellipse cx="0" cy="0" rx="132" ry="72" fill="none" stroke="${SAND}" stroke-width="5" opacity="0.95"/>` +
    circle(0, 0, 42, GOLD, 5) + dot(0, 0, 16, BLUE, 0.85) +
    stroke("M-158,0 L-116,0 M158,0 L116,0", 4, GOLD, 0.7) +
    circle(0, 0, 168, GOLD, 1.5, 0.2),

  moon: () =>
    stroke("M18,-104 C-58,-78 -76,32 -8,84 C-72,76 -118,8 -86,-58 C-70,-88 -36,-108 18,-104 Z", 5, SAND) +
    dot(-26, 10, 8, GOLD) + dot(36, -52, 5) + dot(58, 44, 4, BLUE) +
    circle(0, 0, 158, GOLD, 1.5, 0.25),

  planet: () =>
    circle(0, 0, 66, GOLD, 5) +
    `<ellipse cx="0" cy="0" rx="132" ry="34" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.85" transform="rotate(-18)"/>` +
    dot(-106, 34, 8, BLUE) + dot(104, -24, 6, ROSE) +
    circle(0, 0, 160, GOLD, 1.5, 0.22),

  saturn: () =>
    circle(0, 0, 62, SAND, 5) +
    `<ellipse cx="0" cy="0" rx="118" ry="28" fill="none" stroke="${GOLD}" stroke-width="4" opacity="0.9" transform="rotate(16)"/>` +
    `<ellipse cx="0" cy="0" rx="142" ry="38" fill="none" stroke="${BLUE}" stroke-width="2" opacity="0.5" transform="rotate(16)"/>` +
    dot(104, 34, 7, GOLD) + circle(0, 0, 166, GOLD, 1.5, 0.22),

  nodes: () =>
    `<ellipse cx="0" cy="0" rx="122" ry="82" fill="none" stroke="${GOLD}" stroke-width="3" opacity="0.55" transform="rotate(-22)"/>` +
    dot(-104, -34, 26, SAND, 0.9) + dot(104, 34, 26, BLUE, 0.9) +
    stroke("M-66,44 C-24,80 24,80 66,44", 4, ROSE, 0.7) +
    circle(0, 0, 166, GOLD, 1.5, 0.22),

  mercury: () =>
    `<path d="M-8,-116 C86,-116 86,-10 -8,-10 C-96,-10 -96,96 -8,96 C66,96 88,22 38,-20" fill="none" stroke="${SAND}" stroke-width="5" stroke-linecap="round" opacity="0.95"/>` +
    stroke("M26,-42 L44,-14 L12,-2", 4, GOLD) +
    dot(0, 0, 6, ROSE) + circle(0, 0, 164, GOLD, 1.5, 0.22),

  venus: () =>
    circle(0, -48, 54, SAND, 5) +
    stroke("M0,6 L0,118 M-46,70 L0,114 L46,70", 6, GOLD) +
    stroke("M-74,-48 C-74,-96 74,-96 74,-48", 3, ROSE, 0.7) +
    circle(0, 0, 162, GOLD, 1.5, 0.22),

  clock: () =>
    circle(0, 0, 116, GOLD, 5) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return stroke(`M${Math.cos(a) * 88},${Math.sin(a) * 88} L${Math.cos(a) * 102},${Math.sin(a) * 102}`, 3, SAND, 0.7);
    }).join("") +
    stroke("M0,0 L0,-66 M0,0 L48,30", 5, SAND) +
    dot(0, 0, 7, ROSE) + circle(0, 0, 160, GOLD, 1.5, 0.22),

  layers: () =>
    [0, 1, 2, 3].map((i) =>
      `<rect x="${-112 + i * 12}" y="${-100 + i * 48}" width="${224 - i * 24}" height="28" rx="14" fill="none" stroke="${i % 2 ? BLUE : GOLD}" stroke-width="4" opacity="${0.9 - i * 0.12}"/>`,
    ).join("") +
    dot(104, -86, 6, ROSE) + circle(0, 0, 160, GOLD, 1.5, 0.2),

  scales: () =>
    stroke("M0,-122 L0,88", 6, SAND) +
    stroke("M-124,-78 L124,-78", 5, GOLD) +
    stroke("M-124,-78 L-152,-6 M-124,-78 L-96,-6 M124,-78 L96,-6 M124,-78 L152,-6", 3, GOLD, 0.7) +
    `<path d="M-166,-6 L-82,-6 L-98,42 L-150,42 Z" fill="none" stroke="${SAND}" stroke-width="3" opacity="0.9"/>` +
    `<path d="M82,-6 L166,-6 L150,42 L98,42 Z" fill="none" stroke="${BLUE}" stroke-width="3" opacity="0.9"/>` +
    stroke("M-24,88 L24,88", 5, GOLD, 0.8) + dot(0, -122, 8) +
    circle(0, 0, 174, GOLD, 1.5, 0.2),

  pada: () =>
    `<rect x="-112" y="-112" width="224" height="224" rx="10" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.95"/>` +
    stroke("M0,-112 L0,112 M-112,0 L112,0", 4, GOLD, 0.8) +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45 * Math.PI) / 180;
      return dot(Math.cos(a) * 60, Math.sin(a) * 60, i % 2 ? 4 : 6, i % 2 ? BLUE : GOLD, 0.8);
    }).join("") +
    circle(0, 0, 164, GOLD, 1.5, 0.22),

  birthchart: () =>
    `<rect x="-114" y="-114" width="228" height="228" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.95"/>` +
    stroke("M-114,-114 L114,114 M114,-114 L-114,114 M0,-114 L0,114 M-114,0 L114,0", 3, GOLD, 0.55) +
    dot(-58, -58, 6, ROSE) + dot(58, -58, 5, BLUE) + dot(-58, 58, 5, BLUE) + dot(58, 58, 6, GOLD) +
    circle(0, 0, 164, GOLD, 1.5, 0.22),

  threecircles: () =>
    circle(-52, -18, 76, GOLD, 4) + circle(52, -18, 76, SAND, 4) + circle(0, 62, 76, BLUE, 4) +
    dot(0, 6, 8, ROSE) + circle(0, 0, 166, GOLD, 1.5, 0.22),

  compat: () =>
    circle(-38, 0, 76, GOLD, 5) + circle(38, 0, 76, SAND, 5) +
    stroke("M0,-114 L0,114", 2, BLUE, 0.4) +
    dot(0, 0, 7, ROSE) + circle(0, 0, 164, GOLD, 1.5, 0.22),

  wheel: () =>
    circle(0, 0, 116, GOLD, 5) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return stroke(`M0,0 L${Math.cos(a) * 102},${Math.sin(a) * 102}`, 2, SAND, 0.55);
    }).join("") +
    stroke("M0,-102 A102,102 0 0 1 88,50", 5, BLUE, 0.8) +
    circle(0, 0, 24, SAND, 4) + dot(0, 0, 7) +
    circle(0, 0, 160, GOLD, 1.5, 0.22),

  sapphire: () => gem(BLUE),
  yellowsapphire: () => gem(SAND),
  gomed: () => gem(ROSE),
  pearl: () =>
    circle(0, 0, 78, SAND, 5) + circle(0, 0, 108, GOLD, 1.5, 0.4) +
    stroke("M-138,26 C-100,66 -58,66 -20,26 C18,-14 60,-14 98,26 C118,46 136,46 152,34", 4, BLUE, 0.7) +
    dot(-52, -38, 6, GOLD) + circle(0, 0, 162, GOLD, 1.5, 0.22),
  catseye: () =>
    `<path d="M-92,-30 C-36,-96 36,-96 92,-30 C36,36 -36,36 -92,-30 Z" fill="none" stroke="${SAND}" stroke-width="4" opacity="0.95"/>` +
    stroke("M0,-88 L0,94", 5, GOLD, 0.9) +
    circle(0, 0, 160, GOLD, 1.5, 0.22),

  warning: () =>
    `<path d="M0,-118 L118,94 L-118,94 Z" fill="none" stroke="${ROSE}" stroke-width="5" opacity="0.95"/>` +
    stroke("M0,-52 L0,30", 6, SAND) + dot(0, 58, 9, SAND) +
    circle(0, 0, 166, GOLD, 1.5, 0.22),

  coins: () =>
    [0, 1, 2].map((i) =>
      `<ellipse cx="0" cy="${24 + i * 30}" rx="88" ry="24" fill="none" stroke="${i === 2 ? SAND : GOLD}" stroke-width="4" opacity="${0.9 - i * 0.15}"/>`,
    ).join("") +
    stroke("M-54,-26 C-34,-96 38,-104 58,-44", 4, BLUE, 0.7) +
    dot(0, -64, 8, GOLD) + circle(0, 0, 166, GOLD, 1.5, 0.2),

  mars: () =>
    stroke("M-92,96 L30,-30 M30,-30 L82,-84 M30,-30 L-22,-82", 6, ROSE) +
    circle(-62, 64, 38, GOLD, 4) +
    stroke("M-12,-92 C28,-122 78,-96 62,-52", 4, SAND, 0.8) +
    circle(0, 0, 160, GOLD, 1.5, 0.22),

  guru: () =>
    [0, 1, 2, 3].map((i) =>
      `<ellipse cx="0" cy="${-58 + i * 34}" rx="${96 - i * 16}" ry="22" fill="none" stroke="${i % 2 ? SAND : GOLD}" stroke-width="4" opacity="${0.9 - i * 0.12}"/>`,
    ).join("") +
    stroke("M0,88 L0,132", 5, GOLD) + dot(0, -58, 9, SAND) +
    circle(0, 0, 160, GOLD, 1.5, 0.2),

  shukra: () =>
    circle(0, -54, 34, SAND, 4) +
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 * Math.PI) / 180;
      return `<ellipse cx="${Math.cos(a) * 56}" cy="${-54 + Math.sin(a) * 56}" rx="30" ry="18" fill="none" stroke="${ROSE}" stroke-width="3" opacity="0.65" transform="rotate(${i * 60} ${Math.cos(a) * 56} ${-54 + Math.sin(a) * 56})"/>`;
    }).join("") +
    stroke("M0,10 L0,104 M-44,62 L0,102 L44,62", 5, GOLD) +
    circle(0, 0, 164, GOLD, 1.5, 0.2),

  shani: () =>
    `<path d="M-86,-100 L86,-100 L10,-10 L10,10 L86,100 L-86,100 L-10,10 L-10,-10 Z" fill="none" stroke="${SAND}" stroke-width="5" opacity="0.95"/>` +
    stroke("M-70,-72 L70,-72 M-70,72 L70,72", 3, GOLD, 0.55) +
    dot(0, 0, 8) + circle(0, 0, 166, GOLD, 1.5, 0.2),

  breath: () =>
    circle(0, 0, 34, SAND, 4) + circle(0, 0, 68, GOLD, 3, 0.75) + circle(0, 0, 102, BLUE, 2, 0.55) + circle(0, 0, 136, GOLD, 1.5, 0.35) +
    stroke("M-150,44 L-102,44 M102,44 L150,44", 3, SAND, 0.6) +
    dot(0, 0, 7, ROSE) + circle(0, 0, 170, GOLD, 1.5, 0.18),
};

const ENTRIES = [
  ["palm-reading-career-switch", "palm", "business"],
  ["palm-reading-exam-focus", "palm", "report"],
  ["palm-money-line-no-growth", "palm", "coins"],
  ["palm-heart-line-trust", "palm", "heart"],
  ["palm-career-after-marriage", "palm", "twohands"],
  ["palm-entrepreneur-vs-employee", "palm", "business"],
  ["palm-finger-gaps-meaning", "palm", "fingers"],
  ["palm-nail-shape-caution", "palm", "nails"],
  ["palm-sweaty-palms-lines", "palm", "water"],
  ["palm-fake-reader-checklist", "palm", "shield"],
  ["palm-free-vs-paid-report", "palm", "report"],
  ["palm-reading-kundli-milan", "palm", "knot"],
  ["palmistry-2027-reality", "palm", "future"],
  ["palm-moon-mount-intuition", "palm", "moon"],
  ["guru-gochar-career-money", "graha", "planet"],
  ["shani-gochar-reality-check", "graha", "saturn"],
  ["rahu-ketu-axis-guide", "graha", "nodes"],
  ["mercury-retrograde-practical-guide", "graha", "mercury"],
  ["venus-transit-love-money", "graha", "venus"],
  ["dasha-sandhi-transition-guide", "graha", "clock"],
  ["antardasha-beginners-guide", "graha", "layers"],
  ["gochar-vs-dasha-guide", "graha", "scales"],
  ["nakshatra-pada-guide", "rashi", "pada"],
  ["birth-time-unknown-kundli", "rashi", "birthchart"],
  ["lagna-rashi-moon-sign-difference", "rashi", "threecircles"],
  ["nakshatra-compatibility-beyond-guna", "rashi", "compat"],
  ["rashi-career-temperament-guide", "rashi", "wheel"],
  ["neelam-blue-sapphire-guide", "ratna", "sapphire"],
  ["pukhraj-yellow-sapphire-guide", "ratna", "yellowsapphire"],
  ["moti-pearl-guide", "ratna", "pearl"],
  ["gomed-hessonite-guide", "ratna", "gomed"],
  ["lahsuniya-cats-eye-guide", "ratna", "catseye"],
  ["gemstone-wearing-mistakes", "ratna", "warning"],
  ["gemstone-budget-alternatives", "ratna", "coins"],
  ["mangal-var-upay-guide", "upay", "mars"],
  ["guru-var-upay-guide", "upay", "guru"],
  ["shukra-var-upay-guide", "upay", "shukra"],
  ["shani-var-upay-guide", "upay", "shani"],
  ["rahu-ketu-simple-upay", "upay", "nodes"],
  ["palm-breath-focus-practice", "upay", "breath"],
];

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

function render(w, h, motif, seed, scale, accent = GOLD) {
  return defs("h") +
    `<rect width="${w}" height="${h}" fill="url(#h)"/>` +
    stars(Math.round((w * h) / 9000), w, h, seed) +
    `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.44}" fill="url(#hh)"/>` +
    `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.36}" fill="none" stroke="${accent}" stroke-width="1" opacity="0.18" stroke-dasharray="4 10"/>` +
    `<g transform="translate(${w / 2},${h / 2}) scale(${scale})">${motif}</g>`;
}

const only = process.argv.slice(2);
const entries = ENTRIES.filter(([slug]) => !only.length || only.includes(slug));
const mapLines = [];
let n = 0;

for (const [slug, cat, motifName] of entries) {
  const draw = MOTIFS[motifName];
  if (!draw) throw new Error(`Unknown motif ${motifName} for ${slug}`);
  const seed = slug.length * 977 + motifName.length * 131 + cat.length * 53;

  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(1200, 675, render(1200, 675, draw(), seed, 1.12)));
  fs.writeFileSync(path.join(OUT, `${slug}-inline.svg`), wrap(640, 420, render(640, 420, draw(), seed + 7, 0.62)));
  fs.writeFileSync(path.join(OUT, `${slug}-fig-1.svg`), wrap(800, 450, render(800, 450, draw(), seed + 13, 0.78, SAND)));
  fs.writeFileSync(path.join(OUT, `${slug}-fig-2.svg`), wrap(800, 450, render(800, 450, draw(), seed + 29, 0.7, BLUE)));
  fs.writeFileSync(path.join(OUT, `${slug}-fig-3.svg`), wrap(800, 450, render(800, 450, draw(), seed + 41, 0.64, ROSE)));

  mapLines.push(`  "${slug}": { hero: "/images/blog/${slug}.svg", inline: "/images/blog/${slug}-inline.svg" },`);
  n += 5;
}

console.log(`Generated ${n} images for ${entries.length} long-form blogs`);
console.log(mapLines.join("\n"));
