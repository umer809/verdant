import { SPECIES, GENERIC, demoIdentify } from "./data/species.js";
import { DEFAULT_API_KEY, PROXY_URL } from "./config.js";

const ENDPOINT = "https://my-api.plantnet.org/v2/identify/all";

// Stable seed from the image itself, so the same photo always yields the same
// demo result instead of a new random plant on every tap.
function seedFrom(dataUrl = "") {
  let h = 2166136261;
  for (let i = 0; i < dataUrl.length; i += 61) {
    h ^= dataUrl.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function resolveKey(apiKey) {
  return (apiKey || DEFAULT_API_KEY || "").trim();
}

export function fileToImage(file, max = 1000, quality = 0.74) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file"));
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, w, h);
        const data = canvas.toDataURL("image/jpeg", quality);
        URL.revokeObjectURL(url);
        resolve(data);
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image")); };
    img.src = url;
  });
}

function dataUrlToBlob(dataUrl) {
  const [head, body] = dataUrl.split(",");
  const mime = (head.match(/:(.*?);/) || [, "image/jpeg"])[1];
  const bin = atob(body);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function normalize(text = "") {
  return text.toLowerCase().replace(/[^a-z ]/g, "").trim();
}

export function matchSpecies(scientific = "", common = "") {
  const sci = normalize(scientific);
  const genus = sci.split(" ")[0];
  const exact = SPECIES.find((s) => normalize(s.sci) === sci);
  if (exact) return exact;
  const genusMatch = SPECIES.find((s) => normalize(s.sci).split(" ")[0] === genus);
  if (genusMatch) return genusMatch;
  const commonMatch = SPECIES.find((s) => common && normalize(s.name) === normalize(common));
  return commonMatch || null;
}

export function genericSpecies(name, sci, family = "") {
  return {
    ...GENERIC,
    name: name || "Unidentified plant",
    sci: sci || "Species pending review",
    family: family || "—"
  };
}

function mapPlantNet(json) {
  const results = json.results || [];
  const first = results[0];
  if (!first) throw new Error("No match found. Try a closer, brighter photo of a leaf or flower.");
  const sci = first.species?.scientificNameWithoutAuthor || json.bestMatch || "";
  const common = first.species?.commonNames?.[0] || sci.split(" ")[0];
  const local = matchSpecies(sci, common);
  return {
    demo: false,
    provider: "Verdant Vision",
    bestMatch: local ? local.name : common,
    scientific: sci,
    family: first.species?.family?.scientificNameWithoutAuthor || local?.family || "—",
    score: first.score || 0,
    speciesId: local ? local.id : null,
    species: local || genericSpecies(common, sci, first.species?.family?.scientificNameWithoutAuthor),
    image: first.images?.[0]?.url?.m || null,
    alternatives: results.slice(1, 4).map((r) => ({
      name: r.species?.commonNames?.[0] || r.species?.scientificNameWithoutAuthor || "Unknown",
      scientific: r.species?.scientificNameWithoutAuthor || "",
      score: r.score || 0
    }))
  };
}

function nativeHttp() {
  const c = globalThis.Capacitor;
  if (!c || typeof c.isNativePlatform !== "function" || !c.isNativePlatform()) return null;
  return c.Plugins?.CapacitorHttp || null;
}

function httpError(status, message) {
  if (status === 401) return new Error("That access key wasn't recognised. Check it and try again.");
  if (status === 403) {
    return new Error(
      /cors/i.test(message || "")
        ? "Identification is blocked in this build. Try again in the Android app."
        : "Identification was refused. Check your connection and try again."
    );
  }
  if (status === 429) {
    return new Error(message || "Daily identification limit reached. Try again tomorrow.");
  }
  if (status === 413) return new Error("That photo is too large. Try a smaller one.");
  return new Error(message || "Identification failed. Try a sharper photo.");
}

async function requestNative(http, url, { data, dataType, headers, method = "POST" } = {}) {
  try {
    return await http.request({
      url, method, headers, data, dataType,
      connectTimeout: 30000,
      readTimeout: 60000
    });
  } catch (e) {
    throw new Error("Network error. Check your connection, or try the offline demo.");
  }
}

/* Native upload: sends a hand-built multipart body through Capacitor's native HTTP
   bridge. Native requests carry no browser Origin, so Pl@ntNet accepts them, and
   Capacitor 6's broken FormData handling is bypassed entirely. */
async function identifyNative(http, url, dataUrl, organ) {
  const base64 = (dataUrl.split(",")[1] || "").trim();
  if (!base64) throw new Error("Could not read that image. Try another photo.");
  const boundary = "----VerdantBoundary" + Math.random().toString(36).slice(2, 12);
  const entries = [
    { type: "base64File", key: "images", value: base64, fileName: "plant.jpg", contentType: "image/jpeg" }
  ];
  if (organ && organ !== "auto") entries.push({ type: "string", key: "organs", value: organ });

  const res = await requestNative(http, url, {
    data: entries,
    dataType: "formData",
    headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` }
  });
  const json = typeof res.data === "string" ? JSON.parse(res.data || "{}") : (res.data || {});
  if (res.status < 200 || res.status >= 300) throw httpError(res.status, json.message);
  return json;
}

async function identifyWeb(url, dataUrl, organ) {
  const blob = dataUrlToBlob(dataUrl);
  const form = new FormData();
  form.append("images", blob, "plant.jpg");
  if (organ !== "auto") form.append("organs", organ);
  let res;
  try {
    res = await fetch(url, { method: "POST", body: form });
  } catch (e) {
    throw new Error("Network error. Check your connection, or try the offline demo.");
  }
  if (!res.ok) {
    let msg = "";
    try { const j = await res.json(); msg = j.message || ""; } catch {}
    throw httpError(res.status, msg);
  }
  return res.json();
}

export async function identifyPlant(dataUrl, { apiKey, organ = "auto" } = {}) {
  const key = resolveKey(apiKey);
  const target = PROXY_URL || (key ? uploadUrl(key) : "");
  if (!target) {
    await new Promise((r) => setTimeout(r, 1200));
    return demoIdentify(seedFrom(dataUrl));
  }
  const http = nativeHttp();
  const json = http
    ? await identifyNative(http, target, dataUrl, organ)
    : await identifyWeb(target, dataUrl, organ);
  return mapPlantNet(json);
}

function uploadUrl(key) {
  return `${ENDPOINT}?api-key=${encodeURIComponent(key)}&include-related-images=false&nb-results=4&lang=en&type=all`;
}

export async function testKey(apiKey) {
  if (PROXY_URL) return { ok: true, message: "Secure connection active — no key needed" };
  if (!apiKey) return { ok: false, message: "Enter a key first" };
  const url = `${ENDPOINT}?api-key=${encodeURIComponent(apiKey)}`;
  try {
    const http = nativeHttp();
    if (http) {
      const res = await requestNative(http, url, {});
      const status = res.status;
      if (status === 401) return { ok: false, message: "That key wasn't recognised" };
      if (status === 429) return { ok: true, message: "Key valid — daily limit currently reached" };
      if (status === 400 || status === 415 || status === 422 || (status >= 200 && status < 300)) {
        return { ok: true, message: "Key looks valid" };
      }
      return { ok: false, message: `Unexpected response (${status})` };
    }
    const res = await fetch(url, { method: "POST" });
    if (res.status === 401) return { ok: false, message: "That key wasn't recognised" };
    if (res.status === 400 || res.status === 415 || res.status === 422 || res.ok) return { ok: true, message: "Key looks valid" };
    if (res.status === 429) return { ok: true, message: "Key valid — daily limit currently reached" };
    if (res.status === 403) return { ok: false, message: "Blocked in the browser build — test in the Android app" };
    return { ok: false, message: `Unexpected response (${res.status})` };
  } catch {
    return { ok: false, message: "Couldn't reach the identification service" };
  }
}
