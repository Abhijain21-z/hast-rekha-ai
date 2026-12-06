import type { Metadata } from "next";
import doc from "@/content/data-protection.json";
import LegalPage, { type LegalDoc } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Data Protection Policy — Hast Rekha AI | डेटा संरक्षण नीति",
  description:
    "How Hast Rekha AI protects personal data under India's DPDP Act 2023 and GDPR — what we collect, where it is stored, who we share it with, retention, security and your rights.",
  alternates: { canonical: "/data-protection" },
};

export default function DataProtectionPage() {
  return <LegalPage doc={doc as LegalDoc} eyebrow="DPDP Act 2023 · GDPR" />;
}
