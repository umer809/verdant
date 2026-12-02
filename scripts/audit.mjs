/* Layout/accessibility audit across routes. */
import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const now = Date.now();
const iso = (d) => new Date(now - d * 86400000).toISOString();
const state = {
  version: 2, onboarded: true, pro: false,
  profile: { name: "Alex", experience: "Plant parent", interests: ["Houseplants"] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: true, reminderHour: 9 },
  garden: [
    { id: "p1", speciesId: "monstera", nickname: "Monty", photo: null, addedAt: iso(60), lastWatered: iso(8), waterEveryDays: 7, health: "Good", notes: [], careLog: [] },
    { id: "p2", speciesId: "snake-plant", nickname: "Sir Hiss", photo: null, addedAt: iso(40), lastWatered: iso(2), waterEveryDays: 14, health: "Good", notes: [], careLog: [] }
  ],
  scans: [{ id: "s1", date: iso(1), name: "Monstera", sci: "Monstera deliciosa", score: 0.94, speciesId: "monstera", photo: null }],
  streak: { count: 6, last: iso(1) }, createdAt: iso(70)
};
const routes = ["#/home", "#/garden", "#/identify", "#/explore", "#/species/monstera", "#/plant/p1", "#/diagnose", "#/settings", "#/pro", "#/about"];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--hide-scrollbars"] });
const rows = [];
for (const route of routes) {
  for (const theme of ["dark", "light"]) {
    const page = await browser.newPage();
    await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument((s, th) => localStorage.setItem("verdant.state.v2", JSON.stringify({ ...s, settings: { ...s.settings, theme: th } })), state, theme);
    await page.goto(`${BASE}/${route}`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 700));
    const issues = await page.evaluate(() => {
      const out = [];
      const label = (el) => `${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ").filter(Boolean).slice(0, 2).join(".")}`;
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        // clipped text
        const clipsX = cs.overflowX === "hidden" || cs.overflowX === "clip";
        if (clipsX && el.scrollWidth > el.clientWidth + 2 && el.children.length === 0 && el.textContent.trim()) {
          out.push(`clip-x ${label(el)} ${el.clientWidth}->${el.scrollWidth} "${el.textContent.trim().slice(0, 40)}"`);
        }
        // content pushed off the right edge
        if (r.right > innerWidth + 1 && !el.closest(".chips, .scan-strip, .tips, .nav")) {
          out.push(`offscreen ${label(el)} right=${Math.round(r.right)}`);
        }
        // tiny tap targets
        if ((el.tagName === "BUTTON" || el.tagName === "A") && (r.width < 34 || r.height < 34) && el.textContent.trim()) {
          out.push(`tap ${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      }
      return [...new Set(out)].slice(0, 14);
    });
    if (issues.length) rows.push({ route, theme, issues });
    await page.close();
  }
}
await browser.close();
if (!rows.length) console.log("No clipping, offscreen content or small tap targets found.");
else for (const r of rows) console.log(`\n${r.route} [${r.theme}]\n  ${r.issues.join("\n  ")}`);
