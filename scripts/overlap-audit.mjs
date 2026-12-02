/* Detect interactive controls that are still trapped under the floating bottom nav
   after being scrolled into view. A control merely passing under the nav while
   scrolling is normal; a control that cannot be tapped even when centred is a bug. */
import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const now = Date.now();
const iso = (d) => new Date(now - d * 86400000).toISOString();
const state = {
  version: 2, onboarded: true, pro: false,
  profile: { name: "Alex", experience: "Plant parent", interests: [] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: false, reminderHour: 9 },
  garden: [{ id: "p1", speciesId: "monstera", nickname: "Monty", photo: null, addedAt: iso(60), lastWatered: iso(8), waterEveryDays: 7, health: "Good", notes: [], careLog: [] }],
  scans: [{ id: "s1", date: iso(1), name: "Monstera", sci: "Monstera deliciosa", score: 0.94, speciesId: "monstera", photo: null }],
  streak: { count: 6, last: iso(1) }, createdAt: iso(70)
};
const routes = ["#/home", "#/identify", "#/garden", "#/diagnose", "#/species/monstera", "#/plant/p1", "#/settings", "#/about"];
const heights = [932, 844, 780, 700];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
const found = [];

async function gotoWithRetry(page, url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 700));
    }
  }
}

for (const height of heights) {
  for (const route of routes) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument((s) => localStorage.setItem("verdant.state.v2", JSON.stringify(s)), state);
    await gotoWithRetry(page, `${BASE}/${route}`);
    await new Promise((r) => setTimeout(r, 1400)); // splash fully gone

    const issues = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const nav = document.querySelector(".nav");
      if (!nav) return [];
      const out = [];
      for (const el of document.querySelectorAll("button, a.btn, .nav__item, .icon-btn")) {
        if (el.closest(".nav") || el.classList.contains("sr-only")) continue;
        const n = el.getBoundingClientRect();
        if (n.width < 20 || n.height < 20) continue;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        await sleep(30);
        const b = el.getBoundingClientRect();
        if (b.bottom <= 0 || b.top >= innerHeight) continue;
        // clamp the probe point into the viewport
        const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 1);
        const y = Math.min(Math.max(b.top + b.height / 2, 1), innerHeight - 1);
        const top = document.elementFromPoint(x, y);
        if (top && nav.contains(top)) {
          out.push(`${(el.id || el.className || el.tagName).toString().trim().slice(0, 34)} ${Math.round(b.top)}-${Math.round(b.bottom)}`);
        }
      }
      return [...new Set(out)];
    });

    if (issues.length) found.push(`${route} @${height}: ${issues.join(" | ")}`);
    await page.close();
  }
}
await browser.close();
console.log(found.length ? found.join("\n") : "No controls trapped under the nav after scrolling.");
