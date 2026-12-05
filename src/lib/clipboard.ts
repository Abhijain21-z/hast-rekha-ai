/**
 * Clipboard helper.
 *
 * `navigator.clipboard.writeText` rejects with `NotAllowedError` in several
 * real-world cases: the tab is inside an in-app browser, the document lost
 * focus, the permission prompt was denied, or the page is not a secure
 * context. Awaiting it directly surfaced that rejection as a console error even
 * though the tap had no visible effect — and Chrome logged the raw
 * "Failed to execute 'writeText' on 'Clipboard': Write permission denied."
 * in the dev overlay.
 *
 * This helper never throws. It only calls the async Clipboard API when the
 * browser already reports write permission as granted, otherwise it uses the
 * legacy `execCommand("copy")` path inside the same user gesture. It reports
 * whether the text actually reached the clipboard so the caller can show a
 * manual-copy fallback.
 */

/** Synchronous copy that keeps the click's user activation; never throws. */
function legacyCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.left = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;

  // Only use the async API when permission is already granted. Calling
  // writeText while the state is "prompt" is what throws NotAllowedError
  // inside embedded browsers.
  let state: PermissionState | "unknown" = "unknown";
  if (clipboard?.writeText) {
    try {
      state = (await navigator.permissions?.query({ name: "clipboard-write" as PermissionName }))?.state ?? "unknown";
    } catch {
      // Firefox/Safari do not expose clipboard-write — keep it unknown.
    }
  }

  if (state === "granted" && clipboard?.writeText) {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path below.
    }
  }

  if (legacyCopy(text)) return true;

  // Safari/Firefox do not expose clipboard-write in the Permissions API but
  // still allow writeText inside a click. One guarded last attempt.
  if (state === "unknown" && clipboard?.writeText) {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or document not focused — report failure.
    }
  }

  return false;
}
