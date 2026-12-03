/* Generates the 1024x500 Google Play feature graphic from the Verdant brand
   and a real plant photograph from www/assets/plants. */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = path.resolve(".");
const font = (name) =>
  `data:font/woff2;base64,${fs.readFileSync(path.join(root, "www/assets/fonts", name)).toString("base64")}`;
const photo =
  "data:image/jpeg;base64," +
  fs.readFileSync(path.join(root, "www/assets/plants/monstera.jpg")).toString("base64");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Fraunces; src: url("${font("fraunces.woff2")}"); font-weight: 400 900; }
@font-face { font-family: Inter; src: url("${font("inter.woff2")}"); }
* { box-sizing: border-box; }
html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; }
body {
  font-family: Inter, sans-serif; color: #f4fff2;
  background: linear-gradient(125deg, #06150e 0%, #0b2b1b 52%, #06150e 100%);
  position: relative;
}
.bg { position: absolute; inset: 0;
  background:
    radial-gradient(70% 90% at 12% 10%, rgba(184,240,74,.18), transparent 60%),
    radial-gradient(80% 120% at 88% 100%, rgba(42,154,128,.25), transparent 62%);
}
.photo {
  position: absolute; right: 0; top: 0; width: 545px; height: 500px;
  background-image: url("${photo}");
  background-size: cover; background-position: 50% 43%;
}
.fade {
  position: absolute; inset: 0 0 0 390px;
  background: linear-gradient(90deg,
    #06150e 0%, rgba(6,21,14,.97) 14%, rgba(6,21,14,.68) 38%,
    rgba(6,21,14,.14) 70%, rgba(6,21,14,.22) 100%);
}
.shade { position: absolute; inset: 0;
  background: linear-gradient(0deg, rgba(3,12,7,.42), transparent 38%); }
.left { position: absolute; left: 64px; top: 50%; transform: translateY(-51%); width: 520px; }
.bar { width: 44px; height: 4px; border-radius: 4px; background: #b8f04a; margin-bottom: 20px; }
.eyebrow { font-size: 14px; font-weight: 700; letter-spacing: .32em; text-transform: uppercase; color: #b8f04a; }
h1 { font-family: Fraunces, Georgia, serif; font-size: 102px; line-height: .92; margin: 14px 0 10px;
     letter-spacing: -.045em; font-weight: 660; text-shadow: 0 8px 40px rgba(0,0,0,.35); }
h1 span { color: #b8f04a; }
.tag { font-size: 27px; color: #dcebdd; margin: 0 0 24px; font-weight: 500; }
.pills { display: flex; gap: 10px; }
.pill { padding: 9px 17px; border-radius: 99px; border: 1px solid rgba(214,255,226,.26);
        background: rgba(255,255,255,.07); font-size: 14px; font-weight: 600; letter-spacing: .01em; }
.card {
  position: absolute; right: 40px; bottom: 36px; display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; border-radius: 15px;
  background: rgba(4,19,11,.82); border: 1px solid rgba(184,240,74,.38);
  box-shadow: 0 18px 44px rgba(0,0,0,.38); backdrop-filter: blur(9px);
}
.card .ico { width: 32px; height: 32px; border-radius: 50%; background: #b8f04a;
  display: grid; place-items: center; color: #06150e; font-size: 18px; font-weight: 800; }
.card .name { font-size: 15px; font-weight: 700; line-height: 1.15; }
.card .sub { font-size: 11px; color: #a9c7b1; letter-spacing: .08em; text-transform: uppercase; margin-top: 3px; }
.card .pct { font-size: 22px; font-weight: 800; color: #b8f04a; margin-left: 10px; }
</style></head><body>
<div class="bg"></div>
<div class="photo"></div>
<div class="fade"></div>
<div class="shade"></div>
<div class="left">
  <div class="bar"></div>
  <div class="eyebrow">Plant ID &nbsp;•&nbsp; Care &nbsp;•&nbsp; Diagnosis</div>
  <h1>Ver<span>dant</span></h1>
  <p class="tag">Know every leaf.</p>
  <div class="pills"><span class="pill">Snap a photo</span><span class="pill">Identify instantly</span><span class="pill">Grow with confidence</span></div>
</div>
<div class="card">
  <div class="ico">✓</div>
  <div><div class="name">Monstera deliciosa</div><div class="sub">Identified in seconds</div></div>
  <div class="pct">98%</div>
</div>
</body></html>`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--hide-scrollbars", "--force-color-profile=srgb"]
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, "assets/feature-graphic.png");
  await page.screenshot({ path: out });
  console.log(`Wrote ${out}`);
} finally {
  await browser.close();
}
