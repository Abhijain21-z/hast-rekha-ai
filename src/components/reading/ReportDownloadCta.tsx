"use client";

import { Download } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";

/**
 * Small repeated Pro CTA used between free points. It keeps the ₹101 offer one
 * tap away without turning the whole page into a wall of gold buttons.
 */
export default function ReportDownloadCta({
  onUnlock,
  className,
}: {
  onUnlock: () => void;
  className?: string;
}) {
  const { L } = useLang();

  return (
    <div className={cn("text-center", className)}>
      <button
        type="button"
        onClick={onUnlock}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/50 bg-gold-400/10 px-5 py-2.5 text-sm font-semibold text-gold-100 transition hover:border-gold-300/80 hover:bg-gold-400/20"
      >
        <Download className="h-4 w-4" />
        {L({ en: "Download your full report", hi: "अपनी पूरी रिपोर्ट डाउनलोड करें" })}
      </button>
    </div>
  );
}
