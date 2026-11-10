import type { Metadata } from "next";
import { isAdminKey } from "@/lib/admin-auth";
import LiveInbox from "./LiveInbox";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "WhatsApp Inbox — Hast Rekha AI",
  robots: { index: false, follow: false },
};

/**
 * Owner-only live inbox.
 *
 *   /admin/inbox?key=<REVIEWS_ADMIN_KEY or OUTREACH_ADMIN_KEY>
 *
 * The key is passed to the client once; every API request then sends it in the
 * x-admin-key header instead of putting it in more URLs.
 */
export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const params = await searchParams;
  const key = Array.isArray(params.key) ? params.key[0] : params.key;

  if (!isAdminKey(key)) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl text-gold-200">Not found</h1>
        <p className="mt-3 text-sm text-slate-400">
          यह पेज निजी है। सही लिंक से खोलें।
        </p>
      </main>
    );
  }

  return <LiveInbox adminKey={key ?? ""} />;
}
