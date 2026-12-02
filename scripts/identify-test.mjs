/* End-to-end test of the identify + demo-limit + auth flows.
   1. No engine: the primary CTA runs a real, labelled demo and spends one use.
   2. Two uses max: a third attempt opens the out-of-demos upsell, not a result.
   3. The demo is deterministic: same photo, same species.
   4. A bad access key shows a clear error sheet (and no fake result).
   5. Sign-up creates a local account and lands on home. */
import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.VERDANT_URL || "http://127.0.0.1:4173";
const now = Date.now();
const state = {
  version: 2, onboarded: true, pro: false,
  account: { signedIn: false, email: "", name: "", createdAt: null, passHash: "", passSalt: "" },
  profile: { name: "Alex", experience: "Plant parent", interests: [] },
  settings: { apiKey: "", theme: "dark", units: "metric", notifications: false, reminderHour: 9 },
  garden: [], scans: [], streak: { count: 0, last: null }, createdAt: new Date(now).toISOString()
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--hide-scrollbars"] });
const log = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageWith({ key = "", used = 0, route = "#/identify" } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
  page.on("console", (m) => { if (m.type() === "error") log.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
  await page.evaluateOnNewDocument((s, k, u) => {
    localStorage.setItem("verdant.state.v2", JSON.stringify({ ...s, settings: { ...s.settings, apiKey: k } }));
    localStorage.setItem("verdant.usage.v1", JSON.stringify({ demoUsed: u }));
  }, state, key, used);
  await page.goto(`${BASE}/${route}`, { waitUntil: "networkidle0" });
  await sleep(800);
  if (route === "#/identify") {
    const input = await page.$("#id-gallery");
    await input.uploadFile("www/assets/icon-192.png");
    await sleep(900);
  }
  const ready = await page.evaluate(() => ({
    filled: !!document.querySelector(".uploader--filled"),
    goText: document.getElementById("id-go")?.innerText?.trim(),
    body: document.body.innerText.slice(0, 160)
  }));
  return { page, ready };
}

const usage = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("verdant.usage.v1") || "{}").demoUsed);

// 1. Demo runs and spends exactly one use.
{
  const { page, ready } = await pageWith({ used: 0 });
  await page.click("#id-go");
  await sleep(3200);
  const out = await page.evaluate(() => ({
    hash: location.hash,
    title: document.querySelector(".result-hero__body h1")?.innerText,
    badge: document.querySelector(".result-hero__top .badge")?.innerText,
    notice: [...document.querySelectorAll(".notice")].map((n) => n.innerText).join(" | "),
    photo: !!document.querySelector(".result-hero img")
  }));
  log.push({ test: "demo-spends-one-use", ready, out, used: await usage(page) });
  await page.close();
}

// 2. Third demo is blocked by the out-of-demos sheet.
{
  const { page, ready } = await pageWith({ used: 2 });
  await page.click("#id-go");
  await sleep(900);
  const out = await page.evaluate(() => ({
    sheet: document.querySelector(".sheet h2")?.innerText || null,
    body: document.querySelector(".sheet__sub")?.innerText || null,
    goPro: !!document.getElementById("go-pro-sheet"),
    haveKey: !!document.getElementById("have-key"),
    hash: location.hash
  }));
  log.push({ test: "demo-limit-two", ready, out, used: await usage(page) });
  await page.close();
}

// 3. Same photo -> same demo species.
{
  const first = await pageWith({ used: 0 });
  await first.page.click("#id-go");
  await sleep(3000);
  const a = await first.page.evaluate(() => document.querySelector(".result-hero__body h1")?.innerText);
  await first.page.close();

  const second = await pageWith({ used: 0 });
  await second.page.click("#id-go");
  await sleep(3000);
  const b = await second.page.evaluate(() => document.querySelector(".result-hero__body h1")?.innerText);
  await second.page.close();
  log.push({ test: "demo-deterministic", first: a, second: b, stable: a === b });
}

// 4. Bad key -> error sheet, no fake result, key sheet reachable.
{
  const { page, ready } = await pageWith({ key: "invalid-key-for-test", used: 0 });
  await page.click("#id-go");
  await sleep(6000);
  const out = await page.evaluate(() => ({
    hash: location.hash,
    sheet: document.querySelector(".sheet h2")?.innerText || null,
    sheetBody: document.querySelector(".sheet__sub")?.innerText || null,
    haveKey: !!document.getElementById("have-key")
  }));
  if (out.haveKey) {
    await page.click("#have-key");
    await sleep(700);
  }
  const after = await page.evaluate(() => ({
    keySheet: document.querySelector(".sheet h2")?.innerText || null,
    keyInput: !!document.getElementById("ak-key")
  }));
  log.push({ test: "invalid-key-error", ready, out, after, used: await usage(page) });
  await page.close();
}

// 5. Sign-up stores a local account and lands on home.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
  await page.evaluateOnNewDocument((s) => {
    localStorage.setItem("verdant.state.v2", JSON.stringify({ ...s, onboarded: false }));
  }, state);
  await page.goto(`${BASE}/#/auth`, { waitUntil: "networkidle0" });
  await sleep(700);
  const form = await page.evaluate(() => ({
    hash: location.hash,
    tab: document.querySelector(".auth__tabs .on")?.innerText,
    hasName: !!document.getElementById("au-name"),
    hasTerms: !!document.getElementById("au-terms")
  }));
  await page.type("#au-name", "Riley");
  await page.type("#au-email", "riley@example.com");
  await page.type("#au-pass", "leafy123");
  await page.click("#au-terms");
  await page.click("#au-submit");
  await sleep(1200);
  const after = await page.evaluate(() => ({
    hash: location.hash,
    signedIn: JSON.parse(localStorage.getItem("verdant.state.v2")).account.signedIn,
    email: JSON.parse(localStorage.getItem("verdant.state.v2")).account.email,
    onboarded: JSON.parse(localStorage.getItem("verdant.state.v2")).onboarded
  }));
  log.push({ test: "auth-signup", form, after });
  await page.close();
}

// 6. Finishing onboarding lands on sign-up, not straight on home.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
  await page.evaluateOnNewDocument(() => {
    localStorage.removeItem("verdant.state.v2");
    localStorage.removeItem("verdant.usage.v1");
  });
  await page.goto(`${BASE}/#/onboarding`, { waitUntil: "networkidle0" });
  await sleep(800);
  for (let i = 0; i < 3; i++) {
    await page.click("[data-next]");
    await sleep(500);
  }
  const after = await page.evaluate(() => ({
    hash: location.hash,
    onboarded: JSON.parse(localStorage.getItem("verdant.state.v2")).onboarded,
    signupTab: document.querySelector(".auth__tabs .on")?.innerText || null
  }));
  log.push({ test: "onboarding-to-signup", after });
  await page.close();
}

// 7. Both camera and gallery paths exist and are distinct.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
  await page.evaluateOnNewDocument((s) => {
    localStorage.setItem("verdant.state.v2", JSON.stringify(s));
    localStorage.setItem("verdant.usage.v1", JSON.stringify({ demoUsed: 0 }));
  }, state);
  await page.goto(`${BASE}/#/identify`, { waitUntil: "networkidle0" });
  await sleep(700);
  const out = await page.evaluate(() => {
    const cam = document.getElementById("id-camera");
    const gal = document.getElementById("id-gallery");
    return {
      cameraCapture: cam?.getAttribute("capture"),
      cameraAccept: cam?.getAttribute("accept"),
      galleryCapture: gal?.hasAttribute("capture") || false,
      galleryAccept: gal?.getAttribute("accept"),
      takeBtn: !!document.getElementById("id-take"),
      pickBtn: !!document.getElementById("id-pick")
    };
  });
  log.push({ test: "camera-and-gallery", out });
  await page.close();
}

// 8. Sign-in rejects a wrong password and accepts the right one.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
  await page.evaluateOnNewDocument((s) => {
    localStorage.setItem("verdant.state.v2", JSON.stringify(s));
  }, state);
  await page.goto(`${BASE}/#/auth`, { waitUntil: "networkidle0" });
  await sleep(700);
  await page.type("#au-name", "Riley");
  await page.type("#au-email", "riley@example.com");
  await page.type("#au-pass", "leafy123");
  await page.click("#au-terms");
  await page.click("#au-submit");
  await sleep(1600);

  const stored = await page.evaluate(() => {
    const a = JSON.parse(localStorage.getItem("verdant.state.v2")).account;
    return { hasHash: !!a.passHash, hasSalt: !!a.passSalt, storesPlain: JSON.stringify(a).includes("leafy123") };
  });

  // Sign out, then attempt sign-in with the wrong password.
  await page.evaluate(() => localStorage.setItem("verdant.state.v2", JSON.stringify({
    ...JSON.parse(localStorage.getItem("verdant.state.v2")),
    account: { ...JSON.parse(localStorage.getItem("verdant.state.v2")).account, signedIn: false }
  })));
  await page.goto(`${BASE}/#/auth`, { waitUntil: "networkidle0" });
  await sleep(800);
  const tab = await page.evaluate(() => document.querySelector(".auth__tabs .on")?.innerText);
  await page.click("#au-email", { clickCount: 3 });
  await page.type("#au-email", "riley@example.com");
  await page.click("#au-pass", { clickCount: 3 });
  await page.type("#au-pass", "wrongpass");
  await page.click("#au-submit");
  await sleep(1400);
  const rejected = await page.evaluate(() => ({
    hash: location.hash,
    error: document.getElementById("au-error")?.innerText || null
  }));

  await page.click("#au-pass", { clickCount: 3 });
  await page.type("#au-pass", "leafy123");
  await page.click("#au-submit");
  await sleep(1600);
  const accepted = await page.evaluate(() => ({
    hash: location.hash,
    signedIn: JSON.parse(localStorage.getItem("verdant.state.v2")).account.signedIn
  }));

  log.push({ test: "auth-signin", stored, tab, rejected, accepted });
  await page.close();
}

await browser.close();
console.log(JSON.stringify(log, null, 2));
