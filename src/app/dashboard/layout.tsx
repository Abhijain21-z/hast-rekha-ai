import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

// The dashboard is behind a login and must never appear in search results.
// It is crawlable (not blocked in robots.txt) so Google can read this noindex
// and drop the URL cleanly instead of reporting "Blocked by robots.txt".
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  return <DashboardShell user={{ name: user.name, email: user.email, preferredLang: user.preferredLang }}>{children}</DashboardShell>;
}
