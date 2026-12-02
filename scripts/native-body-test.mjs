/*
 * Proves the exact multipart body that Capacitor's native HTTP bridge builds is
 * accepted by Pl@ntNet, without needing a phone.
 *
 * It mirrors CapacitorHttpUrlConnection.writeFormDataRequestBody() byte for byte:
 * same boundary parsing, same Content-Disposition layout, same base64 decode.
 * Native requests carry no browser Origin header, which is why this works.
 *
 * Run: node scripts/native-body-test.mjs [image.jpg]
 */
import fs from "node:fs";

const key = fs.readFileSync(".secrets/plantnet.key", "utf8").trim();
const image = process.argv[2] || ".secrets/plant1.jpg";

function buildCapacitorFormData(entries, contentType) {
  const boundary = contentType.split(";")[1].split("=")[1];
  const lineEnd = "\r\n";
  const twoHyphens = "--";
  const chunks = [];
  for (const entry of entries) {
    if (entry.type === "string") {
      chunks.push(Buffer.from(twoHyphens + boundary + lineEnd, "utf8"));
      chunks.push(Buffer.from(`Content-Disposition: form-data; name="${entry.key}"` + lineEnd + lineEnd, "utf8"));
      chunks.push(Buffer.from(entry.value, "utf8"));
      chunks.push(Buffer.from(lineEnd, "utf8"));
    } else if (entry.type === "base64File") {
      chunks.push(Buffer.from(twoHyphens + boundary + lineEnd, "utf8"));
      chunks.push(Buffer.from(
        `Content-Disposition: form-data; name="${entry.key}"; filename="${entry.fileName}"` + lineEnd, "utf8"));
      chunks.push(Buffer.from("Content-Type: " + entry.contentType + lineEnd, "utf8"));
      chunks.push(Buffer.from("Content-Transfer-Encoding: binary" + lineEnd, "utf8"));
      chunks.push(Buffer.from(lineEnd, "utf8"));
      chunks.push(Buffer.from(entry.value, "base64"));
      chunks.push(Buffer.from(lineEnd, "utf8"));
    }
  }
  chunks.push(Buffer.from(twoHyphens + boundary + twoHyphens + lineEnd, "utf8"));
  return Buffer.concat(chunks);
}

const boundary = "----VerdantBoundary" + Math.random().toString(36).slice(2, 12);
const contentType = `multipart/form-data; boundary=${boundary}`;
const entries = [{
  type: "base64File",
  key: "images",
  value: fs.readFileSync(image).toString("base64"),
  fileName: "plant.jpg",
  contentType: "image/jpeg"
}];

const body = buildCapacitorFormData(entries, contentType);
const url = `https://my-api.plantnet.org/v2/identify/all?api-key=${encodeURIComponent(key)}`
  + "&include-related-images=false&nb-results=4&lang=en&type=all";

const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": contentType },
  body
});
const text = await res.text();
let json = {};
try { json = JSON.parse(text); } catch { json = { raw: text.slice(0, 300) }; }

console.log("image:", image, "bytes:", fs.statSync(image).size, "body bytes:", body.length);
console.log("HTTP", res.status);
if (Array.isArray(json.results) && json.results.length) {
  for (const r of json.results.slice(0, 4)) {
    const pct = Math.round((r.score || 0) * 100);
    const common = (r.species?.commonNames || []).slice(0, 2).join(", ");
    console.log(`  ${pct}%  ${r.species?.scientificNameWithoutAuthor}  ${common ? "(" + common + ")" : ""}`);
  }
  console.log("remaining today:", json.remainingIdentificationRequests);
} else {
  console.log(JSON.stringify(json, null, 2));
}
