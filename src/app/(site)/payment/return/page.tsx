import type { Metadata } from "next";
import PaymentReturnClient from "./PaymentReturnClient";

export const metadata: Metadata = {
  title: "Payment status | Hastrekha AI",
  // Never index a per-order status page.
  robots: { index: false, follow: false },
};

/**
 * PhonePe, PayU and Cashfree return the visitor here with `?order_id=...` after
 * checkout. The client component verifies the order server-side and unlocks the
 * reading only when the gateway confirms it is paid.
 */
export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string; merchantOrderId?: string }>;
}) {
  const params = await searchParams;
  const raw = params.order_id ?? params.merchantOrderId;
  const orderId = typeof raw === "string" ? raw : "";
  return <PaymentReturnClient orderId={orderId} />;
}
