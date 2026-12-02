/*
 * Verdant identification proxy — Cloudflare Worker.
 *
 * The Pl@ntNet key lives only in a Worker secret, never in the app bundle.
 * A phone (or a decompiled APK) has nothing to extract: every request goes
 * to this Worker, which adds the key server-side.
 *
 * Deploy (free plan is enough):
 *   1. cd server
 *   2. npx wrangler login
 *   3. npx wrangler deploy
 *   4. npx wrangler secret put PLANTNET_KEY     # paste the key when prompted
 *   5. Put the printed https://...workers.dev URL in .secrets/proxy.url
 *   6. Rebuild: scripts\build-personal.ps1
 *
 * Optional hardening:
 *   npx wrangler secret put ALLOWED_ORIGINS   # comma-separated, e.g.
 *   https://localhost,capacitor://localhost,https://yourdomain.com
 *
 * Requests are rate limited per IP (see wrangler.toml) so one script cannot
 * drain the shared 500/day Pl@ntNet quota in a minute.
 */

const PLANTNET = "https://my-api.plantnet.org/v2/identify/all";
const MAX_BYTES = 8 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 25000;

export default {
  async fetch(request, env) {
    const allowlist = (env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const reqOrigin = request.headers.get("Origin") || "";

    // Native Capacitor requests send no Origin. A browser request must match
    // the allowlist when one is configured.
    if (reqOrigin && allowlist.length && !allowlist.includes(reqOrigin)) {
      return json({ message: "Origin not allowed" }, 403, {});
    }
    const allowedOrigin = allowlist.length ? (reqOrigin || allowlist[0]) : "*";

    const cors = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin"
    };

    const fail = (message, status, extra = {}) =>
      json({ message }, status, { ...cors, ...extra });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return fail("Use POST", 405);
    if (!env.PLANTNET_KEY) return fail("Server is missing PLANTNET_KEY", 500);

    // Per-IP throttle. If the binding is missing the proxy still works.
    if (env.IDENT_LIMITER) {
      try {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const { success } = await env.IDENT_LIMITER.limit({ key: ip });
        if (!success) {
          return fail("Too many identifications. Try again in a minute.", 429, {
            "Retry-After": "60"
          });
        }
      } catch {
        // A limiter outage must not take identification down.
      }
    }

    let inbound;
    try {
      inbound = await request.formData();
    } catch {
      return fail("Expected multipart/form-data with an `images` field", 400);
    }

    const image = inbound.get("images");
    if (!image || typeof image === "string") return fail("No image uploaded", 400);

    let bytes;
    try {
      bytes = await image.arrayBuffer();
    } catch {
      return fail("Could not read the uploaded image", 400);
    }
    if (bytes.byteLength === 0) return fail("Empty image", 400);
    if (bytes.byteLength > MAX_BYTES) return fail("Image too large (max 8 MB)", 413);

    const outbound = new FormData();
    const isPng = (image.type || "").includes("png");
    outbound.append(
      "images",
      new Blob([bytes], { type: isPng ? "image/png" : "image/jpeg" }),
      isPng ? "plant.png" : "plant.jpg"
    );
    const organ = inbound.get("organs");
    if (organ && typeof organ === "string") outbound.append("organs", organ);

    const url = new URL(PLANTNET);
    url.searchParams.set("api-key", env.PLANTNET_KEY);
    url.searchParams.set("include-related-images", "false");
    url.searchParams.set("nb-results", "4");
    url.searchParams.set("lang", "en");
    url.searchParams.set("type", "all");

    let upstream;
    try {
      upstream = await fetch(url.toString(), {
        method: "POST",
        body: outbound,
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
      });
    } catch {
      return fail("Could not reach Pl@ntNet. Try again.", 502);
    }

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        ...cors,
        "Content-Type": upstream.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store"
      }
    });
  }
};

function json(body, status, extra) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extra }
  });
}
