// Hero + inline SVG art for the "light through closed fingers" blog.
// Same visual system as the other blog illustrations: cosmic background,
// gold line-art, no baked-in text.
const fs = require("fs");
const path = require("path");

const OUT = "public/images/blog";
fs.mkdirSync(OUT, { recursive: true });

const GOLD = "#f5c242";
const SAND = "#f8d678";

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
    <stop offset="0%" stop-color="${GOLD}" stop-opacity="0.20"/><stop offset="70%" stop-color="${GOLD}" stop-opacity="0.04"/><stop offset="100%" stop-color="${GOLD}" stop-opacity="0"/>
  </radialGradient>
</defs>`;
}

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

function motif(glowId) {
  const parts = [];
  const baseY = 70;

  // Sun glow behind the hand.
  parts.push(`<circle cx="0" cy="-150" r="210" fill="url(#${glowId})"/>`);
  parts.push(`<circle cx="0" cy="-248" r="46" fill="${GOLD}" opacity="0.30"/>`);
  parts.push(`<circle cx="0" cy="-248" r="62" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity="0.35"/>`);

  // Palm.
  parts.push(
    `<path d="M-134,50 C-134,158 -92,212 0,212 C92,212 134,158 134,50 Z" fill="#0d0922" stroke="${GOLD}" stroke-width="5" opacity="0.96" stroke-linejoin="round"/>`
  );
  // Thumb.
  parts.push(
    `<path d="M-134,86 C-190,70 -212,126 -172,158 C-152,174 -136,176 -126,166" fill="#0d0922" stroke="${SAND}" stroke-width="5" opacity="0.92" stroke-linecap="round"/>`
  );

  // Four fingers, pressed together, with narrow gaps between them.
  const fingers = [
    { x: -108, h: 172, w: 36 },
    { x: -36, h: 236, w: 38 },
    { x: 36, h: 220, w: 38 },
    { x: 108, h: 160, w: 36 },
  ];
  for (const f of fingers) {
    const y = baseY - f.h;
    parts.push(
      `<rect x="${f.x - f.w / 2}" y="${y}" width="${f.w}" height="${f.h + 50}" rx="${f.w / 2}" fill="#0d0922" stroke="${f.x < 0 ? SAND : GOLD}" stroke-width="4" opacity="0.96"/>`
    );
  }

  // Light rays escaping through the three gaps.
  for (const gx of [-72, 0, 72]) {
    const rays = [
      { dx: -12, len: 330, w: 2, o: 0.45 },
      { dx: 0, len: 380, w: 3.4, o: 0.85 },
      { dx: 12, len: 330, w: 2, o: 0.45 },
    ];
    for (const r of rays) {
      parts.push(
        `<path d="M${gx},${baseY - 30} L${gx + r.dx},${baseY - 30 - r.len}" stroke="${SAND}" stroke-width="${r.w}" opacity="${r.o}" stroke-linecap="round"/>`
      );
    }
    parts.push(`<circle cx="${gx}" cy="${baseY - 360}" r="4" fill="${SAND}" opacity="0.85"/>`);
    parts.push(`<circle cx="${gx}" cy="${baseY - 360}" r="9" fill="none" stroke="${GOLD}" stroke-width="1" opacity="0.5"/>`);
  }

  // Small sparkles around the palm.
  parts.push(`<circle cx="-168" cy="-52" r="3" fill="${GOLD}" opacity="0.7"/>`);
  parts.push(`<circle cx="170" cy="-24" r="3" fill="${GOLD}" opacity="0.7"/>`);
  parts.push(`<circle cx="150" cy="-110" r="2.2" fill="${SAND}" opacity="0.6"/>`);

  return parts.join("");
}

const slug = "ungliyon-se-roshni-dhan-hani";
const seed = 20261127;

const hero =
  defs("h") +
  `<rect width="1200" height="675" fill="url(#h)"/>` +
  stars(95, 1200, 675, seed) +
  `<circle cx="600" cy="337" r="300" fill="url(#hh)"/>` +
  `<circle cx="600" cy="337" r="255" fill="none" stroke="${GOLD}" stroke-width="1" opacity="0.16" stroke-dasharray="4 10"/>` +
  `<g transform="translate(600,337) scale(0.92)">${motif("hh")}</g>`;

fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(1200, 675, hero));

const inline =
  defs("i") +
  `<rect width="640" height="420" fill="#0d0922"/>` +
  stars(45, 640, 420, seed + 7) +
  `<circle cx="320" cy="210" r="190" fill="url(#ih)"/>` +
  `<g transform="translate(320,210) scale(0.58)">${motif("ih")}</g>`;

fs.writeFileSync(path.join(OUT, `${slug}-inline.svg`), wrap(640, 420, inline));

console.log("Generated art for", slug);

