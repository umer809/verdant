/* Live Pl@ntNet test using the key in .secrets/plantnet.key.
   Proves the exact client code path: CORS + multipart upload + response mapping.
   Prints no key material. */
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const key = fs.readFileSync(".secrets/plantnet.key", "utf8").trim();
const image = process.env.TEST_IMAGE || "www/assets/icon-192.png";

const now = Date.now();
const state = {
  version: 2, onboarded: true, pro: false,
  profile: { name: "Alex", experience: "Plant parent", interests: [] },
  settings: { apiKey: key, theme: "dark", units: "metric", notifications: false, reminderHour: 9 },
  garden: [], scans: [], streak: { count: 0, last: null }, createdAt: new Date(now).toISOString()
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 932 });
const net = [];
page.on("response", (r) => {
  if (r.url().includes("plantnet.org")) net.push(`${r.status()} ${r.url().split("?")[0]}`);
});
page.on("pageerror", (e) => net.push(`pageerror: ${e.message}`));
await page.evaluateOnNewDocument((s) => localStorage.setItem("verdant.state.v2", JSON.stringify(s)), state);
await page.goto(`${BASE}/#/identify`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
console.log("mode:", await page.evaluate(() => document.getElementById("id-go")?.innerText));
await (await page.$("#id-file")).uploadFile(image);
await new Promise((r) => setTimeout(r, 900));
await page.click("#id-go");
await new Promise((r) => setTimeout(r, 9000));
const out = await page.evaluate(() => ({
  hash: location.hash,
  sheet: document.querySelector(".sheet h2")?.innerText || null,
  sheetBody: document.querySelector(".sheet__sub")?.innerText || null,
  badge: document.querySelector(".result-hero__top .badge")?.innerText || null,
  title: document.querySelector(".result-hero__body h1")?.innerText || null,
  sci: document.querySelector(".result-hero__body .sci")?.innerText || null,
  note: document.querySelector(".card--flat p")?.innerText || null
}));
console.log(JSON.stringify({ net, out }, null, 2));
await browser.close();
