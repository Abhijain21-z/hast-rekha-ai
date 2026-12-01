import type { Metadata } from "next";
import PayuTestForm from "./PayuTestForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PayU key and salt check",
  robots: { index: false, follow: false },
};

/**
 * Owner-only PayU credential tester.
 *
 *   /admin/payu-test?t=<PAYU_TEST_TOKEN>
 *
 * The page exists so the owner can confirm a key/salt pair straight from the
 * PayU dashboard before touching Vercel. Nothing is saved.
 */
export default async function PayuTestPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = Array.isArray(params.t) ? params.t[0] : params.t;
  const expected = process.env.PAYU_TEST_TOKEN ?? "";

  if (!expected || !token || token !== expected) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl text-gold-200">Not found</h1>
        <p className="mt-3 text-sm text-slate-400">
          यह पेज निजी है। सही लिंक से खोलें।
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-xl px-6 py-16">
      <h1 className="font-display text-2xl text-gold-200">PayU key और salt जाँच</h1>
      <p className="mt-3 text-sm text-slate-400">
        PayU dashboard से <strong className="text-slate-200">Live Mode</strong> में जाकर
        Developers → API Keys से Key और Salt copy करके नीचे paste करें। ये values
        कहीं save नहीं होतीं — बस एक बार PayU पर जाँची जाती हैं।
      </p>
      <PayuTestForm token={token} />
    </main>
  );
}
