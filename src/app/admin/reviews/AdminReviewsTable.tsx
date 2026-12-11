"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Eye, EyeOff, Loader2, Star, Trash2 } from "lucide-react";
import { cn } from "@/components/ui";

export interface AdminReviewRow {
  id: string;
  name: string;
  rating: number;
  text: string;
  verifiedPro: boolean;
  hidden: boolean;
  isNegative: boolean;
  createdAt: string;
  archived?: boolean;
}

export default function AdminReviewsTable({
  adminKey,
  rows,
}: {
  adminKey: string;
  rows: AdminReviewRow[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(id: string, action: "hide" | "unhide" | "delete") {
    if (action === "delete" && !window.confirm("इस रिव्यू को हमेशा के लिए डिलीट करें?")) return;
    setBusy(`${id}:${action}`);
    setError("");
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ id, action }),
      });
      if (!res.ok) throw new Error("failed");
      router.refresh();
    } catch {
      setError("Action नहीं हो पाया — थोड़ी देर बाद फिर कोशिश करें।");
    } finally {
      setBusy(null);
    }
  }

  if (!rows.length) {
    return (
      <p className="glass mt-6 rounded-2xl px-5 py-8 text-center text-sm text-slate-400">
        अभी कोई रिव्यू नहीं है।
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {error && (
        <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
          {error}
        </p>
      )}
      {rows.map((row) => (
        <article
          key={row.id}
          className={cn(
            "glass rounded-2xl p-4 sm:p-5",
            row.hidden && "border-rose-400/30 opacity-70",
            row.archived && "border-white/10",
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={cn("h-3.5 w-3.5", n <= row.rating ? "fill-gold-400 text-gold-400" : "text-slate-600")}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-white">{row.name}</span>
            {row.verifiedPro && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-gold-400/10 px-2 py-0.5 text-[10px] font-semibold text-gold-200">
                <BadgeCheck className="h-3 w-3" /> Verified Pro
              </span>
            )}
            {row.hidden && (
              <span className="rounded-full border border-rose-400/40 bg-rose-400/10 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                Hidden
              </span>
            )}
            {row.archived && (
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                Archived
              </span>
            )}
            <span className="ml-auto text-[11px] text-slate-500">
              {new Date(row.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{row.text}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!row.archived && (
              <button
                type="button"
                onClick={() => void act(row.id, row.hidden ? "unhide" : "hide")}
                disabled={busy !== null}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100 disabled:opacity-50"
              >
                {busy === `${row.id}:${row.hidden ? "unhide" : "hide"}` ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : row.hidden ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                {row.hidden ? "दिखाएँ" : "छिपाएँ"}
              </button>
            )}
            <button
              type="button"
              onClick={() => void act(row.id, "delete")}
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-50"
            >
              {busy === `${row.id}:delete` ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              डिलीट
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
