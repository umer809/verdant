/*
 * Build-time configuration.
 *
 * Two ways to give the shipped app working identification:
 *
 * 1. PROXY_URL (recommended). Point it at your own Worker (server/worker.js).
 *    The API key lives on the server, never on the device. Nothing secret can
 *    be extracted from the APK, and the browser build works too.
 *
 * 2. DEFAULT_API_KEY. A key baked into the app. scripts/build-personal.ps1
 *    does not store it in plain text: it XOR-obfuscates the key with a random
 *    per-build salt, so a casual `strings` pass over the APK finds nothing
 *    readable. This is deterrence, not encryption — anyone running the app can
 *    still recover the key at runtime, which is true of every client-side key.
 *
 * A key typed into the app overrides both, and lives only in local storage.
 */

/* Legacy plaintext slot. Kept only so old personal builds still work; new
   builds inject an obfuscated blob instead. */
function decodeInjectedKey() {
  if (typeof globalThis === "undefined") return "";
  if (globalThis.__VERDANT_PLANTNET_KEY__) return globalThis.__VERDANT_PLANTNET_KEY__;

  const blob = globalThis.__VERDANT_KEY_BLOB__;
  if (!blob || !blob.d || !blob.k) return "";
  try {
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const data = bytes(blob.d);
    const salt = bytes(blob.k);
    if (!salt.length) return "";
    const out = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) out[i] = data[i] ^ salt[i % salt.length];
    const key = new TextDecoder().decode(out).trim();
    // A real key always looks like a short alphanumeric token.
    return /^[A-Za-z0-9_-]{8,64}$/.test(key) ? key : "";
  } catch {
    return "";
  }
}

export const DEFAULT_API_KEY = decodeInjectedKey();

/*
 * PROXY_URL — optional, and the right choice for anything public.
 *
 * With it set, every identification goes to your server, which holds the key
 * and forwards the request. The key never enters the APK or the JS bundle.
 * Injected at build time from .secrets/proxy.url.
 */
export const PROXY_URL =
  (typeof globalThis !== "undefined" && globalThis.__VERDANT_PROXY_URL__) || "";
