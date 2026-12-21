import { buildSrcDoc } from "@/lib/sandboxRuntime";

export const DEFAULT_TIMEOUT_MS = 5000;

function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return window.btoa(bin);
}

function makeToken() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Runs user code inside an isolated iframe + worker (see sandboxRuntime.js).
 *
 * onMessage receives:
 *   { type: "log", level, text } | { type: "clear" }
 *   { type: "error", name, message, line }
 *   { type: "timeout", settled, ms }
 *   { type: "finished", ms }          (always sent exactly once)
 *
 * Returns a cancel() function that tears the sandbox down immediately.
 */
export function runInSandbox(code, { onMessage, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const token = makeToken();
  const iframe = document.createElement("iframe");
  let cleaned = false;
  let safety = null;

  // The sandbox attribute must be set before the document loads.
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("title", "Code sandbox");
  iframe.tabIndex = -1;
  iframe.style.cssText =
    "position:absolute;width:0;height:0;border:0;visibility:hidden;pointer-events:none";

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener("message", onWindowMessage);
    clearTimeout(safety);
    iframe.remove();
  }

  function onWindowMessage(event) {
    // Only trust messages from our own iframe, carrying this run's token.
    if (event.source !== iframe.contentWindow) return;
    const data = event.data;
    if (!data || typeof data !== "object" || data.token !== token) return;
    const { token: _ignored, ...message } = data;
    onMessage(message);
    if (message.type === "finished") cleanup();
  }

  window.addEventListener("message", onWindowMessage);
  iframe.srcdoc = buildSrcDoc({ token, codeBase64: toBase64(code), timeoutMs });
  document.body.appendChild(iframe);

  // Last-resort guard in case the iframe itself never reports back.
  safety = setTimeout(() => {
    if (cleaned) return;
    onMessage({ type: "timeout", settled: false, ms: timeoutMs });
    onMessage({ type: "finished", ms: timeoutMs });
    cleanup();
  }, timeoutMs + 2000);

  return cleanup;
}
