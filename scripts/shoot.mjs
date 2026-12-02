/* Visual QA harness: headless Chrome screenshots of every screen. */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const OUT = path.resolve("shots");
fs.mkdirSync(OUT, { recursive: true });

const now = Date.now();
const iso = (d) => new Date(now - d * 86400000).toISOString();

const state = {
  version: 2, onboarded: true, pro: false,
  profile: { name: "Alex", experience: "Plant parent", interests: ["Houseplants", "Flowers"] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: true, reminderHour: 9 },
  garden: [
    { id: "p1", speciesId: "monstera", nickname: "Monty", photo: null, addedAt: iso(60), lastWatered: iso(8), waterEveryDays: 7, health: "Good", notes: [{ id: "n1", date: iso(3), text: "New leaf unfurling. Looks happy." }], careLog: [{ date: iso(8), type: "water" }, { date: iso(15), type: "water" }] },
    { id: "p2", speciesId: "snake-plant", nickname: "Sir Hiss", photo: null, addedAt: iso(40), lastWatered: iso(2), waterEveryDays: 14, health: "Good", notes: [], careLog: [{ date: iso(2), type: "water" }] },
    { id: "p3", speciesId: "pothos", nickname: "Brasil", photo: null, addedAt: iso(30), lastWatered: iso(10), waterEveryDays: 7, health: "Fair", notes: [], careLog: [{ date: iso(10), type: "water" }] },
    { id: "p4", speciesId: "fiddle-leaf", nickname: "Fiddy", photo: null, addedAt: iso(20), lastWatered: iso(3), waterEveryDays: 10, health: "Good", notes: [], careLog: [{ date: iso(3), type: "water" }] }
  ],
  scans: [
    { id: "s1", date: iso(1), name: "Monstera", sci: "Monstera deliciosa", score: 0.94, speciesId: "monstera", photo: null },
    { id: "s2", date: iso(4), name: "Snake Plant", sci: "Dracaena trifasciata", score: 0.88, speciesId: "snake-plant", photo: null },
    { id: "s3", date: iso(9), name: "Golden Pothos", sci: "Epipremnum aureum", score: 0.91, speciesId: "pothos", photo: null }
  ],
  streak: { count: 6, last: iso(1) },
  createdAt: iso(70)
};

const shots = [
  ["onboarding", "#/onboarding", "dark", { fresh: true }],
  ["auth", "#/auth", "dark", { fresh: true }],
  ["home", "#/home", "dark"],
  ["garden", "#/garden", "dark"],
  ["identify", "#/identify", "dark"],
  ["explore", "#/explore", "dark"],
  ["species-monstera", "#/species/monstera", "dark"],
  ["plant-monty", "#/plant/p1", "dark"],
  ["diagnose", "#/diagnose", "dark"],
  ["settings", "#/settings", "dark"],
  ["pro", "#/pro", "dark"],
  ["about", "#/about", "dark"],
  ["home-light", "#/home", "light"],
  ["garden-light", "#/garden", "light"],
  ["identify-light", "#/identify", "light"],
  ["settings-light", "#/settings", "light"],
  ["explore-light", "#/explore", "light"],
  ["auth-light", "#/auth", "light", { fresh: true }],
  ["pro-light", "#/pro", "light"]
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none"]
});

const problems = [];

for (const [name, hash, theme, opts = {}] of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
  page.on("console", (m) => { if (m.type() === "error") problems.push(`${name}: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`));
  await page.evaluateOnNewDocument((s, th, fresh) => {
    if (fresh) localStorage.removeItem("verdant.state.v2");
    else localStorage.setItem("verdant.state.v2", JSON.stringify({ ...s, settings: { ...s.settings, theme: th } }));
  }, state, theme, !!opts.fresh);
  await page.goto(`${BASE}/${hash}`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1100)); // let intro animations settle
  const height = await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, captureBeyondViewport: true });
  const metrics = await page.evaluate(() => ({
    route: location.hash,
    overflow: document.documentElement.scrollWidth - innerWidth,
    height: document.body.scrollHeight
  }));
  if (metrics.overflow > 1) problems.push(`${name}: horizontal overflow ${metrics.overflow}px`);
  console.log(`${name.padEnd(18)} ${String(height).padStart(5)}px  ${metrics.route}`);
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify({ problems }, null, 2));
console.log(problems.length ? `\nPROBLEMS:\n${problems.join("\n")}` : "\nNo console errors or horizontal overflow.");
