/**
 * Clipboard helper.
 *
 * `navigator.clipboard.writeText` rejects with `NotAllowedError` in several
 * real-world cases: the tab is inside an in-app browser, the document lost
 * focus, the permission prompt was denied, or the page is not a secure
 * context. Awaiting it directly surfaced that rejection as a console error even
 * though the tap had no visible effect.
 *
 * This helper never throws. It checks the permission state first, falls back to
 * the legacy `execCommand("copy")` path, and reports whether the text actually
 * reached the clipboard so the caller can show a manual-copy fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    let denied = false;
    try {
      const status = await navigator.permissions?.query({
        name: "clipboard-write" as PermissionName,
      });
      denied = status?.state === "denied";
    } catch {
      // Firefox/Safari do not expose clipboard-write — try the API anyway.
    }

    if (!denied) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to the legacy path below.
      }
    }
  }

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
