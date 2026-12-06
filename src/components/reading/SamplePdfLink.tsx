"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/components/ui";

/**
 * "See sample Pro PDF" link. Sits next to every locked ₹101 CTA on the free
 * reading so a hesitant reader can inspect the real report before paying.
 * Opens in a new tab so the reading is never lost.
 */
export default function SamplePdfLink({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { L } = useLang();
  return (
    <Link
      href="/sample-pro-pdf"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium text-gold-200/90 underline decoration-gold-400/40 underline-offset-4 transition hover:text-gold-100 hover:decoration-gold-300",
        compact && "text-[11px]",
        className,
      )}
    >
      <FileText className="h-3.5 w-3.5 shrink-0" />
      {compact
        ? L({ en: "Sample Report", hi: "सैंपल रिपोर्ट" })
        : L({ en: "See sample Vedic Report", hi: "सैंपल वैदिक रिपोर्ट देखें" })}
    </Link>
  );
}
