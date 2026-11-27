"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, Lock, Sparkles } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Input } from "@/components/ui";
import { BOOK_COVER_URL, BOOK_DOWNLOAD_URL, BOOK_DRIVE_URL, GATEWAY_ENABLED, PAYU_ENABLED } from "@/lib/flags";
import { submitPayuCheckout } from "@/lib/payu-client";
/**
 * BookPromo — promotes the ₹21 "Dhandayak Tantrik Prayog" book anywhere on the
 * site. Clicking the cover or the download button opens Cashfree checkout for
 * ₹21. After a successful payment, the book PDF auto-downloads from Google Drive
 * and the Drive link opens in a new tab.
 *
 * Pure UI — no calculation engine changes. The order API resolves the ₹21 price
 * server-side; the client only passes the phone number.
 */
export default function BookPromo({ className }: { className?: string }) {
  const { t, L } = useLang();
  const book = t.book as {
    title: string;
    sub: string;
    price: string;
    buyBtn: string;
    buying: string;
    downloadBtn: string;
    downloading: string;
    coverAlt: string;
    successTitle: string;
    successMsg: string;
    alreadyPaid: string;
    phoneHint: string;
  };

  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [err, setErr] = useState("");
  const orderRef = useRef<string | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem("hr_book_paid") === "1") setPaid(true);
  }, []);

  async function createOrder() {
    setErr("");
    setBusy(true);
    try {
      const res = await fetch(PAYU_ENABLED ? "/api/payments/payu/order" : "/api/payments/cashfree/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "book", phone }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        paymentSessionId?: string;
        action?: string;
        fields?: Record<string, string>;
        orderId?: string;
        error?: string;
      };
      if (PAYU_ENABLED) {
        if (!res.ok || !data.action || !data.fields || !data.orderId) {
          setErr(data.error || "Could not start payment. Please try again.");
          return;
        }
        orderRef.current = data.orderId;
        submitPayuCheckout(data.action, data.fields);
        return; // The browser is heading to PayU; the return page verifies.
      }
      if (!res.ok || !data.paymentSessionId || !data.orderId) {
        setErr(data.error || "Could not start payment. Please try again.");
        return;
      }
      orderRef.current = data.orderId;
      const { getCashfree } = await import("@/lib/cashfree-client");
      const mode = process.env.NEXT_PUBLIC_CASHFREE_MODE === "sandbox" ? "sandbox" : "production";
      const cashfree = await getCashfree(mode);
      const result = await cashfree.checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });
      if (result.redirect) return;
      if (result.error) return;
      if (result.paymentDetails) {
        await verifyAndFulfil(data.orderId);
      }
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyAndFulfil(orderId: string) {
    try {
      const res = await fetch(`/api/payments/cashfree/verify?order_id=${encodeURIComponent(orderId)}`);
      const data = await res.json().catch(() => ({}));
      if (data.status === "PAID") {
        setPaid(true);
        sessionStorage.setItem("hr_book_paid", "1");
        downloadBook();
        window.open(BOOK_DRIVE_URL, "_blank");
      } else {
        setErr("Payment not confirmed yet. Please try again or contact support.");
      }
    } catch {
      setErr("Could not verify payment. Please contact support.");
    }
  }

  function downloadBook() {
    const a = document.createElement("a");
    a.href = BOOK_DOWNLOAD_URL;
    a.download = "dhandayak-tantrik-prayog-book.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <section className={className}>
      <div className="relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gold-400/10 p-6 sm:p-8 shadow-2xl">
        <div
          className="relative mb-6 cursor-pointer group"
          onClick={() => {
            if (GATEWAY_ENABLED) void createOrder();
          }}
          role="button"
          tabIndex={0}
          aria-label={book.buyBtn}
        >
          <img
            src={BOOK_COVER_URL}
            alt={book.coverAlt}
            className="w-full max-w-md mx-auto rounded-2xl shadow-xl transition-transform group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center rounded-2xl">
            <Lock className="h-10 w-10 text-gold-300" />
            <span className="ml-2 font-display text-xl font-bold text-white">{book.price}</span>
          </div>
        </div>

        <h2 className="text-center font-display text-2xl text-white sm:text-3xl">{book.title}</h2>
        <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-slate-300">{book.sub}</p>

        {!GATEWAY_ENABLED ? (
          <div className="mt-6 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-300">
              {L({
                en: "The ₹21 standalone checkout is paused. This book is included free with the ₹101 Pro report.",
                hi: "₹21 का अलग चेकआउट अभी बंद है। यह पुस्तक ₹101 की प्रो रिपोर्ट में मुफ़्त शामिल है।",
              })}
            </p>
            <Link
              href="/pricing"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-200 underline decoration-gold-400/40 underline-offset-4 transition hover:text-gold-100"
            >
              {L({ en: "See the ₹101 Pro report", hi: "₹101 की प्रो रिपोर्ट देखें" })}
            </Link>
          </div>
        ) : !paid ? (
          <>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3">
              <span className="text-xs text-slate-400">{book.phoneHint}</span>
              <Input
                id="book-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                maxLength={10}
                className="w-full sm:w-64 text-center"
              />
              <Button
                onClick={createOrder}
                disabled={busy || phone.length !== 10}
                loading={busy}
                className="w-full sm:w-auto btn-gold"
              >
                {busy ? book.buying : book.buyBtn}
              </Button>
            </div>
            {err && (
              <p className="mt-3 text-center text-xs text-rose-300">{err}</p>
            )}
          </>
        ) : (
          <>
            <div className="mt-6 flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-center text-xs font-semibold text-emerald-100">
                <Sparkles className="h-4 w-4 text-emerald-300" />
                <span>{book.successTitle}</span>
              </div>
              <p className="text-center text-sm text-slate-300">{book.successMsg}</p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3">
              <Button
                onClick={downloadBook}
                className="w-full sm:w-auto btn-gold flex items-center justify-center gap-2"
              >
                <Download className="h-4 w-4" /> {book.downloadBtn}
              </Button>
              <a
                href={BOOK_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-100"
              >
                <ExternalLink className="h-4 w-4" /> खोलें ऑनलाइन
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
