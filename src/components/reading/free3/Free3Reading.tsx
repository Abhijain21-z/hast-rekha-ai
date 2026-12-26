"use client";

import type { ReadingDTO } from "@/lib/dto";
import type { PalmReport } from "@/lib/palm";
import Free2Reading from "../free2/Free2Reading";
import Free3Preview from "./Free3Preview";

/**
 * free3 keeps the free2 promo + sample + PDF stack below the report and swaps
 * only the free-reading block at the top: the 380-word personalised summary
 * from `buildFree3`.
 */
export default function Free3Reading({
  reading,
  report,
  focus,
  onUnlock,
}: {
  reading: ReadingDTO;
  report: PalmReport;
  focus: string | null;
  onUnlock: (plan?: "pro" | "bundle", coupon?: string) => void;
}) {
  return (
    <Free2Reading
      reading={reading}
      report={report}
      focus={focus}
      onUnlock={onUnlock}
      top={
        <Free3Preview
          reading={reading}
          report={report}
          onUnlock={(plan, coupon) => onUnlock(plan, coupon)}
        />
      }
    />
  );
}
