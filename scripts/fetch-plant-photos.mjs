/*
 * Downloads real plant photography for the species library from Wikimedia.
 *
 * Why this exists: the Explore tab used procedural SVG art. Users asked for
 * real, high-quality photographs. Each image is a freely licensed Wikimedia
 * Commons file (usually the species' Wikipedia lead photo) and keeps its
 * author + licence so the app can credit it — CC BY / CC BY-SA require that.
 *
 * Usage: node scripts\fetch-plant-photos.mjs
 * Writes: www/assets/plants/<species-id>.jpg
 *         www/js/data/photos.js
 *         www/assets/plants/CREDITS.md
 */
import fs from "node:fs";
import path from "node:path";

const UA = "Verdant/1.0 (plant identification app; contact: verdant@example.com)";
const OUT = path.resolve("www/assets/plants");
const MANIFEST = path.resolve("www/js/data/photos.js");
const CREDITS = path.join(OUT, "CREDITS.md");
const WANT = 1100;

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (!/CREDITS\.md$/i.test(f)) fs.unlinkSync(path.join(OUT, f));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s = "") => s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/* Article used to find the lead photo, unless OVERRIDES names a file directly. */
const PAGES = {
  "monstera": "Monstera deliciosa",
  "snake-plant": "Dracaena trifasciata",
  "pothos": "Epipremnum aureum",
  "zz-plant": "Zamioculcas",
  "peace-lily": "Spathiphyllum wallisii",
  "fiddle-leaf": "Ficus lyrata",
  "rubber-plant": "Ficus elastica",
  "spider-plant": "Chlorophytum comosum",
  "calathea": "Goeppertia orbifolia",
  "philodendron-brasil": "Philodendron hederaceum",
  "aloe-vera": "Aloe vera",
  "jade-plant": "Crassula ovata",
  "rose": "Garden roses",
  "lavender": "Lavandula angustifolia",
  "sunflower": "Helianthus annuus",
  "hydrangea": "Hydrangea macrophylla",
  "tulip": "Tulipa gesneriana",
  "orchid": "Phalaenopsis",
  "anthurium": "Anthurium andraeanum",
  "begonia": "Begonia rex",
  "geranium": "Pelargonium",
  "peony": "Paeonia lactiflora",
  "camellia": "Camellia japonica",
  "bougainvillea": "Bougainvillea glabra",
  "basil": "Ocimum basilicum",
  "mint": "Mentha spicata",
  "rosemary": "Salvia rosmarinus",
  "thyme": "Thymus vulgaris",
  "tomato": "Solanum lycopersicum",
  "strawberry": "Fragaria × ananassa",
  "japanese-maple": "Acer palmatum",
  "oak": "Quercus robur",
  "birch": "Betula pendula",
  "eucalyptus": "Eucalyptus cinerea",
  "bamboo": "Fargesia nitida",
  "ginkgo": "Ginkgo biloba"
};

/* Curated Commons files where the article lead photo was wrong or unhelpful. */
const OVERRIDES = {
  "spider-plant": "Chlorophytum comosum flos.jpg",
  "begonia": "Begoniaceae Begonia rex 1.jpg",
  "aloe-vera": "Aloe vera Lanzarote.jpg",
  "geranium": "Magenta garden geranium (Pelargonium × hortorum) against a blue sky, Lisbon, Portugal (approx. GPS location) julesvernex2.jpg",
  "philodendron-brasil": "Philodendron hederaceum var. Lemon Lime.jpg",
  "jade-plant": "Crassula ovata 2012.jpg",
  "lavender": "Lavandula angustifolia june.jpg",
  "orchid": "Phalaenopsis Cultivar White 01.jpg",
  "camellia": "Camellia japonica NBG.jpg",
  "thyme": "Thymus Vulgaris5321.jpg",
  "japanese-maple": "Japanse esdoorn (Acer palmatum) 03-04-2023 (d.j.b.).jpg",
  "oak": "Quercus robur RF.jpg",
  "eucalyptus": "Eucalyptus cinerea Silver Dollar in Parc de la Tete d'Or (3).jpg"
};

const NAMES = {
  "monstera": "Monstera", "snake-plant": "Snake Plant", "pothos": "Golden Pothos",
  "zz-plant": "ZZ Plant", "peace-lily": "Peace Lily", "fiddle-leaf": "Fiddle Leaf Fig",
  "rubber-plant": "Rubber Plant", "spider-plant": "Spider Plant", "calathea": "Calathea",
  "philodendron-brasil": "Philodendron Brasil", "aloe-vera": "Aloe Vera", "jade-plant": "Jade Plant",
  "rose": "Garden Rose", "lavender": "Lavender", "sunflower": "Sunflower", "hydrangea": "Hydrangea",
  "tulip": "Tulip", "orchid": "Moth Orchid", "anthurium": "Anthurium", "begonia": "Begonia",
  "geranium": "Geranium", "peony": "Peony", "camellia": "Camellia", "bougainvillea": "Bougainvillea",
  "basil": "Sweet Basil", "mint": "Spearmint", "rosemary": "Rosemary", "thyme": "Thyme",
  "tomato": "Tomato", "strawberry": "Strawberry", "japanese-maple": "Japanese Maple",
  "oak": "English Oak", "birch": "Silver Birch", "eucalyptus": "Silver Dollar Eucalyptus",
  "bamboo": "Fargesia Bamboo", "ginkgo": "Ginkgo"
};

async function api(params, tries = 5) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({ format: "json", ...params }).toString();
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) return res.json();
    } catch { /* retry */ }
    await sleep(900 * (i + 1));
  }
  throw new Error("API failed");
}

async function leadFile(title) {
  const json = await api({
    action: "query",
    titles: title,
    redirects: "1",
    prop: "pageimages",
    piprop: "name"
  });
  const p = Object.values(json?.query?.pages || {})[0];
  if (!p || p.missing !== undefined) return null;
  if (!p.pageimage || /\.svg$/i.test(p.pageimage)) return null;
  return p.pageimage;
}

async function fileInfo(file) {
  for (let i = 0; i < 5; i++) {
    try {
      const json = await api({
        action: "query",
        titles: `File:${file}`,
        prop: "imageinfo",
        iiprop: "url|size|extmetadata",
        iiurlwidth: String(WANT)
      }, 2);
      const p = Object.values(json?.query?.pages || {})[0];
      const inf = p?.imageinfo?.[0];
      if (inf?.thumburl) {
        const m = inf.extmetadata || {};
        return {
          thumb: inf.thumburl,
          license: strip(m.LicenseShortName?.value) || "Wikimedia Commons",
          artist: strip(m.Artist?.value) || strip(m.Credit?.value) || "Wikimedia Commons contributor",
          descUrl: inf.descriptionurl || `https://commons.wikimedia.org/wiki/File:${file}`
        };
      }
    } catch { /* retry */ }
    await sleep(900 * (i + 1));
  }
  return null;
}

async function download(url, tries = 6) {
  const clean = url.split("?")[0];
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(clean, { headers: { "User-Agent": UA, Referer: "https://en.wikipedia.org/" } });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch { /* retry */ }
    await sleep(1200 * (i + 1));
  }
  throw new Error("download failed");
}

const manifest = {};
const credits = ["# Plant photo credits", "", "All photographs from Wikimedia Commons. Licences as noted.", ""];

for (const [id, title] of Object.entries(PAGES)) {
  const tag = id.padEnd(22);
  try {
    const file = OVERRIDES[id] || (await leadFile(title));
    if (!file) { console.log(`${tag} -- no image (${title})`); continue; }
    const info = await fileInfo(file);
    if (!info) { console.log(`${tag} -- no imageinfo (${file})`); continue; }
    const buf = await download(info.thumb);
    const magic = buf[0].toString(16) + buf[1].toString(16);
    if (magic !== "ffd8" && !(buf[0] === 0x89 && buf[1] === 0x50)) throw new Error(`not an image (${magic})`);
    const ext = magic === "ffd8" ? "jpg" : "png";
    fs.writeFileSync(path.join(OUT, `${id}.${ext}`), buf);
    manifest[id] = {
      src: `assets/plants/${id}.${ext}`,
      alt: NAMES[id] || title,
      credit: info.artist,
      license: info.license,
      source: info.descUrl
    };
    credits.push(`- **${NAMES[id] || title}** — ${info.artist}, ${info.license} — ${info.descUrl}`);
    console.log(`${tag} ok  ${(buf.length / 1024).toFixed(0).padStart(5)} KB  ${info.license}  ${file}`);
    await sleep(1100);
  } catch (e) {
    console.log(`${tag} FAIL ${e.message}`);
  }
}

fs.writeFileSync(
  MANIFEST,
  `/* Generated by scripts/fetch-plant-photos.mjs — real photographs from Wikimedia Commons.\n   Do not edit by hand; re-run the script instead. */\nexport const PHOTOS = ${JSON.stringify(manifest, null, 2)};\n\nexport const photoFor = (id) => PHOTOS[id] || null;\n`,
  "utf8"
);
fs.writeFileSync(CREDITS, credits.join("\n") + "\n", "utf8");

console.log(`\n${Object.keys(manifest).length}/${Object.keys(PAGES).length} photos`);
