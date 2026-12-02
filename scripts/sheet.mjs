import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: "new" });
const p = await b.newPage();
await p.setViewport({ width: 1400, height: 900, deviceScaleFactor: 1 });
await p.goto("file:///C:/Users/kk/Documents/Default%20Project/Verdant/shots/contact-sheet.html", { waitUntil: "networkidle0" });
await p.screenshot({ path: "shots/contact-sheet.png", fullPage: true });
await b.close();
console.log("shot done");
