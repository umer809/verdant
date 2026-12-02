/* Measures the theme segmented control and checks that real photos load. */
import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const now = Date.now();
const state = {
  version: 2, onboarded: true, pro: false,
  account: { signedIn: true, email: "alex@example.com", name: "Alex", createdAt: new Date(now).toISOString(), passHash: "", passSalt: "" },
  profile: { name: "Alex", experience: "Plant parent", interests: [] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: true, reminderHour: 9 },
  garden: [], scans: [], streak: { count: 0, last: null }, createdAt: new Date(now).toISOString()
};

const b = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument((s) => localStorage.setItem("verdant.state.v2", JSON.stringify(s)), state);

await p.goto(`${BASE}/#/settings`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
const seg = await p.evaluate(() => {
  const box = document.querySelector("#theme-seg") || document.querySelector(".segmented");
  if (!box) return { error: "no segmented control" };
  return {
    id: box.id,
    btns: [...box.querySelectorAll("button")].map((btn) => {
      const svg = btn.querySelector("svg");
      const s = svg.getBoundingClientRect();
      const r = btn.getBoundingClientRect();
      return { text: btn.innerText.trim(), svg: `${s.width.toFixed(1)}x${s.height.toFixed(1)}`, btn: `${r.width.toFixed(0)}x${r.height.toFixed(0)}`, spills: s.width > r.height };
    })
  };
});
console.log("SEG " + JSON.stringify(seg));

await p.goto(`${BASE}/#/explore`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1600));
const ex = await p.evaluate(() => {
  const a = [...document.querySelectorAll(".species-card__art img")];
  return { cards: document.querySelectorAll(".species-card").length, imgs: a.length, loaded: a.filter((i) => i.naturalWidth > 0).length, first: a[0]?.getAttribute("src") };
});
console.log("EXPLORE " + JSON.stringify(ex));

await p.goto(`${BASE}/#/species/monstera`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1200));
const hero = await p.evaluate(() => {
  const i = document.querySelector(".species-hero img");
  const c = document.querySelector(".species-hero__credit");
  return { img: !!i, w: i?.naturalWidth || 0, credit: c?.innerText || null, creditFits: c ? c.getBoundingClientRect().top < document.querySelector(".species-hero").getBoundingClientRect().bottom : null };
});
console.log("HERO " + JSON.stringify(hero));

await p.goto(`${BASE}/#/home`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1400));
const home = await p.evaluate(() => {
  const imgs = [...document.querySelectorAll("img")].filter((i) => /assets\/plants/.test(i.getAttribute("src") || ""));
  return { photos: imgs.length, loaded: imgs.filter((i) => i.naturalWidth > 0).length, pod: document.querySelector(".plant-of-day__art img")?.naturalWidth || 0 };
});
console.log("HOME " + JSON.stringify(home));

await b.close();
