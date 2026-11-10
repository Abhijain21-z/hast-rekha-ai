import type { Metadata } from "next";
import ProUsers from "@/components/pro-users/ProUsers";
import { listProUsersForShowcase } from "@/lib/pro-users";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pro Users — Hast Rekha AI | प्रो यूज़र",
  description:
    "प्रो रिपोर्ट खरीदने वाले पाठकों के रिकॉर्ड और उनकी समीक्षाएँ — नाम गोपनीयता के लिए आंशिक रूप से छिपाए गए हैं।",
  alternates: { canonical: `${SITE_URL}/pro-users` },
};

export default async function ProUsersPage() {
  const users = await listProUsersForShowcase();
  return <ProUsers users={users} />;
}
