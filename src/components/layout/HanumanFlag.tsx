"use client";

/**
 * Small "Jai Shri Ram" badge fixed at top-right corner.
 * No image — text only so nothing breaks and no other text is covered.
 */
export default function HanumanFlag() {
  return (
    <div className="fixed top-4 right-4 z-[50] pointer-events-none select-none">
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-yellow-400/30 bg-yellow-500/10 text-xs font-bold text-yellow-200 shadow-lg shadow-yellow-900/30 backdrop-blur-sm">
        <span className="text-yellow-300">✦</span>
        <span>जय श्री राम</span>
      </div>
    </div>
  );
}
