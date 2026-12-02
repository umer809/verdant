/* Generates the 1024x500 Google Play feature graphic from the Verdant brand. */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const root = path.resolve(".");
const font = (name) =>
  `data:font/woff2;base64,${fs.readFileSync(path.join(root, "www/assets/fonts", name)).toString("base64")}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Fraunces; src: url("${font("fraunces.woff2")}"); font-weight: 400 900; }
@font-face { font-family: Inter; src: url("${font("inter.woff2")}"); }
* { box-sizing: border-box; }
html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; }
body {
  font-family: Inter, sans-serif; color: #f3ffe9;
  background:
    radial-gradient(90% 120% at 8% 8%, rgba(184,240,74,.32), transparent 55%),
    radial-gradient(70% 100% at 92% 100%, rgba(54,164,142,.42), transparent 60%),
    linear-gradient(135deg, #07150f 0%, #0d2a1b 52%, #07150f 100%);
  position: relative;
}
body::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.045) 50%, transparent 60%);
}
.glow { position: absolute; border-radius: 50%; filter: blur(44px); opacity: .5; }
.g1 { width: 310px; height: 310px; left: -70px; top: -100px; background: #b8f04a; }
.g2 { width: 360px; height: 360px; right: -110px; bottom: -190px; background: #36a48e; }
.mark { position: absolute; left: 70px; top: 50%; transform: translateY(-50%); width: 236px; height: 236px; filter: drop-shadow(0 24px 42px rgba(0,0,0,.45)); }
.copy { position: absolute; left: 350px; top: 50%; transform: translateY(-50%); }
.eyebrow { font-size: 15px; font-weight: 700; letter-spacing: .34em; text-transform: uppercase; color: #b8f04a; }
h1 { font-family: Fraunces, Georgia, serif; font-size: 96px; line-height: .94; margin: 14px 0 12px; letter-spacing: -.04em; font-weight: 680; }
h1 em { font-style: italic; color: #b8f04a; }
.tag { font-size: 25px; color: #cfe3d3; margin: 0 0 26px; }
.pills { display: flex; gap: 10px; }
.pill { padding: 9px 16px; border-radius: 99px; border: 1px solid rgba(214,255,226,.22); background: rgba(255,255,255,.055); font-size: 15px; font-weight: 600; }
</style></head><body>
<div class="glow g1"></div><div class="glow g2"></div>
<svg class="mark" viewBox="0 0 1024 1024" aria-hidden="true">
  <defs>
    <radialGradient id="bg" cx="24%" cy="12%" r="110%">
      <stop offset="0%" stop-color="#e6ff9b"/><stop offset="42%" stop-color="#a9ea55"/>
      <stop offset="78%" stop-color="#4f9f45"/><stop offset="100%" stop-color="#1d5c3c"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" rx="232" fill="url(#bg)"/>
  <g transform="translate(512 512)">
    <path d="M-128 196 C-268 54 -244 -150 -58 -262 C-8 -174 2 -72 -22 22 C-42 104 -80 162 -128 196 Z" fill="#0a1d12" opacity=".93"/>
    <path d="M34 214 C118 120 146 4 124 -112 C40 -62 -18 24 -34 122 C-44 176 -12 204 34 214 Z" fill="#0a1d12" opacity=".6"/>
    <path d="M-128 196 C-96 92 -72 -26 -58 -262" fill="none" stroke="#b8f04a" stroke-width="10" stroke-linecap="round" opacity=".35"/>
  </g>
</svg>
<div class="copy">
  <div class="eyebrow">Plant identification</div>
  <h1>Verdant</h1>
  <p class="tag">Know every leaf.</p>
  <div class="pills"><span class="pill">Identify</span><span class="pill">Care</span><span class="pill">Diagnose</span></div>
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
  await page.screenshot({ path: path.join(root, "assets/feature-graphic.png") });
  console.log("Wrote assets/feature-graphic.png");
} finally {
  await browser.close();
}
