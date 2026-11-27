/**
 * Client-side helper for PayU Hosted Checkout.
 *
 * The server returns the signed field set; this module only posts it to PayU.
 * Nothing secret (salt, hash string) is ever built in the browser.
 */
export interface PayuCheckoutPayload {
  action: string;
  fields: Record<string, string>;
}

/**
 * Submit the signed form to PayU. A normal top-level POST is used instead of
 * `fetch` because PayU answers with its own checkout page (and later a POST
 * back to our callback), which must replace the current document.
 */
export function submitPayuCheckout(action: string, fields: Record<string, string>): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = action;
  form.acceptCharset = "UTF-8";
  form.style.display = "none";

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

/** Route a PayU order id to the right status endpoint. */
export function isPayuOrderId(orderId: string | null | undefined): boolean {
  return typeof orderId === "string" && orderId.startsWith("hrp_");
}
