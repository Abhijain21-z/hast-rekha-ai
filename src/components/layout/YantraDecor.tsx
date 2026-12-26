/**
 * Small traditional yantra motifs + Kleem beej mantra ticker.
 * Decorative SVG geometry only — no efficacy claims are made for them.
 */

const YANTRAS: { label: string; svg: React.ReactNode }[] = [
  {
    label: "व्यापार वृद्धि यंत्र",
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <circle cx="50" cy="50" r="44" />
        <circle cx="50" cy="50" r="34" />
        <polygon points="50,16 84,50 50,84 16,50" />
        <polygon points="50,30 66,62 34,62" />
        <circle cx="50" cy="50" r="3" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "धन आकर्षण यंत्र",
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <circle cx="50" cy="50" r="44" strokeDasharray="3 4" />
        <polygon points="50,16 80,70 20,70" />
        <polygon points="50,84 80,30 20,30" />
        <circle cx="50" cy="50" r="13" />
        <circle cx="50" cy="50" r="3" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "जगत मोहिनी यंत्र",
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <circle cx="50" cy="50" r="44" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M50 48 C43 36 43 24 50 12 C57 24 57 36 50 48" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="9" />
        <circle cx="50" cy="50" r="2.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "वशीकरण यंत्र",
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <circle cx="50" cy="50" r="44" />
        <polygon points="50,14 82,70 18,70" />
        <polygon points="50,86 82,30 18,30" />
        <circle cx="50" cy="50" r="16" />
        <circle cx="50" cy="50" r="3" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export function YantraStrip() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <p className="pt-10 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-300/80">
        शुभ यंत्र प्रतीक
      </p>
      <div className="mt-4 flex flex-wrap items-start justify-center gap-5 sm:gap-8">
        {YANTRAS.map((y) => (
          <figure key={y.label} className="flex w-24 flex-col items-center gap-1.5 text-gold-300/90">
            {y.svg}
            <figcaption className="text-center text-[11px] leading-tight text-slate-400">{y.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function KleemTicker() {
  const line = "ॐ क्लीं क्लीं क्लीं ॐ क्लीं नमः ॥ ".repeat(6);
  return (
    <div aria-hidden="true" className="overflow-hidden border-b border-white/5 bg-black/40 py-1">
      <style>
        {`@keyframes kleem-scroll{from{transform:translateX(-50%)}to{transform:translateX(0)}} .kleem-track{display:flex;width:max-content;animation:kleem-scroll 30s linear infinite}`}
      </style>
      <div className="kleem-track text-[10px] tracking-widest text-gold-400/60">
        <span className="whitespace-nowrap">{line}</span>
        <span className="whitespace-nowrap">{line}</span>
      </div>
    </div>
  );
}
