"use client";

import { useState } from "react";

interface CheckResult {
  accepted: boolean;
  httpStatus: number;
  message: string;
  locationHost?: string;
  pageBytes?: number;
  errorReason?: string;
}

interface ApiResult {
  ok?: boolean;
  accepted?: boolean;
  live?: CheckResult;
  test?: CheckResult | null;
  keyLength?: number;
  saltLength?: number;
  fingerprints?: { key: string; salt: string };
  error?: string;
}

export default function PayuTestForm({ token }: { token: string }) {
  const [key, setKey] = useState("");
  const [salt, setSalt] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/payu-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-payu-test-token": token,
        },
        body: JSON.stringify({ key, salt }),
      });
      const data = (await res.json().catch(() => ({}))) as ApiResult;
      setResult(data);
    } catch {
      setResult({ ok: false, error: "Network error — dobara try karein." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm text-slate-300">Merchant Key</span>
        <input
          value={key}
          onChange={(e) => setKey(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-gold-400/60"
        />
      </label>
      <label className="block">
        <span className="text-sm text-slate-300">Salt</span>
        <input
          value={salt}
          onChange={(e) => setSalt(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-gold-400/60"
        />
      </label>

      <button
        type="submit"
        disabled={busy || key.trim().length < 4 || salt.trim().length < 8}
        className="rounded-lg bg-gold-500 px-5 py-2 font-medium text-slate-900 disabled:opacity-50"
      >
        {busy ? "जाँच हो रही है…" : "जाँचें"}
      </button>

      {result?.ok === false && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {result.error ?? "जाँच नहीं हो सकी।"}
        </p>
      )}

      {result?.ok && result.live && (
        <div className="space-y-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm">
          <p className={result.accepted ? "text-emerald-300" : "text-red-300"}>
            {result.accepted ? "✅ सही जोड़ी — PayU ने accept किया" : "❌ यह जोड़ी काम नहीं कर रही"}
          </p>
          <p className="text-slate-300">Live: {result.live.message}</p>
          {result.test && <p className="text-slate-300">Test: {result.test.message}</p>}
          <p className="text-xs text-slate-500">
            key {result.keyLength} chars · salt {result.saltLength} chars · fingerprint{" "}
            {result.fingerprints?.key} / {result.fingerprints?.salt}
            {result.live.locationHost ? ` · redirect ${result.live.locationHost}` : ""}
            {typeof result.live.pageBytes === "number" ? ` · ${result.live.pageBytes} bytes` : ""}
          </p>
        </div>
      )}
    </form>
  );
}
