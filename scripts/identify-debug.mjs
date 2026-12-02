import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const now = Date.now();
const state = {
  version: 2, onboarded: true, pro: false,
  profile: { name: "Alex", experience: "", interests: [] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: false, reminderHour: 9 },
  garden: [], scans: [], streak: { count: 0, last: null }, createdAt: new Date(now).toISOString()
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 932 });
page.on("console", (m) => console.log("console", m.type(), m.text()));
page.on("pageerror", (e) => console.log("pageerror", e.message));
await page.evaluateOnNewDocument((s) => localStorage.setItem("verdant.state.v2", JSON.stringify(s)), state);
await page.goto(`${BASE}/#/identify`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
await page.evaluate(() => {
  window.__clicks = [];
  document.addEventListener("click", (e) => window.__clicks.push(e.target.id || e.target.className), true);
});
await (await page.$("#id-file")).uploadFile("www/assets/icon-192.png");
for (let i = 0; i < 6; i++) {
  await new Promise((r) => setTimeout(r, 400));
  console.log(i, await page.evaluate(() => ({ hash: location.hash, filled: !!document.querySelector(".uploader--filled"), go: document.getElementById("id-go")?.innerText, disabled: document.getElementById("id-go")?.disabled, toast: document.querySelector(".toast")?.innerText })));
}
await page.click("#id-go");
for (let i = 0; i < 8; i++) {
  await new Promise((r) => setTimeout(r, 500));
  console.log("after", i, await page.evaluate(() => ({ hash: location.hash, go: document.getElementById("id-go")?.innerText, sheet: document.querySelector(".sheet h2")?.innerText, clicks: window.__clicks, h1: document.querySelector("h1")?.innerText })));
}
await browser.close();
