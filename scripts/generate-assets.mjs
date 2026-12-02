// Generates the Verdant brand assets (icons + splash) with sharp.
// Run: node scripts/generate-assets.mjs
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = (p) => path.join(root, p);

const leafMark = (size = 1024) => `
  <g transform="translate(${size / 2} ${size / 2})">
    <path d="M-128 196 C-268 54 -244 -150 -58 -262 C-8 -174 2 -72 -22 22 C-42 104 -80 162 -128 196 Z" fill="#0a1d12" opacity="0.93"/>
    <path d="M34 214 C118 120 146 4 124 -112 C40 -62 -18 24 -34 122 C-44 176 -12 204 34 214 Z" fill="#0a1d12" opacity="0.6"/>
    <path d="M-128 196 C-96 92 -72 -26 -58 -262" fill="none" stroke="#b8f04a" stroke-width="10" stroke-linecap="round" opacity="0.35"/>
  </g>`;

const bgGradient = `
  <defs>
    <radialGradient id="bg" cx="24%" cy="12%" r="110%">
      <stop offset="0%" stop-color="#e6ff9b"/>
      <stop offset="42%" stop-color="#a9ea55"/>
      <stop offset="78%" stop-color="#4f9f45"/>
      <stop offset="100%" stop-color="#1d5c3c"/>
    </radialGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

const fullIcon = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bgGradient}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="250" cy="160" r="280" fill="url(#shine)"/>
  ${leafMark(1024)}
</svg>`;

const roundedIcon = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bgGradient}
  <rect width="1024" height="1024" rx="232" fill="url(#bg)"/>
  ${leafMark(1024)}
</svg>`;

const foreground = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(512 512) scale(0.72) translate(-512 -512)">
    ${leafMark(1024)}
  </g>
</svg>`;

const background = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bgGradient}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="250" cy="160" r="280" fill="url(#shine)"/>
</svg>`;

const splash = (size = 2732) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="halo" cx="50%" cy="46%" r="40%">
      <stop offset="0%" stop-color="#b8f04a" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="#5fe3a1" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#07110d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg2" cx="50%" cy="42%" r="70%">
      <stop offset="0%" stop-color="#0d2118"/>
      <stop offset="100%" stop-color="#07110d"/>
    </radialGradient>
    <radialGradient id="tile" cx="24%" cy="12%" r="110%">
      <stop offset="0%" stop-color="#e6ff9b"/>
      <stop offset="42%" stop-color="#a9ea55"/>
      <stop offset="78%" stop-color="#4f9f45"/>
      <stop offset="100%" stop-color="#1d5c3c"/>
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="38"/>
    </filter>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#bg2)"/>
  <circle cx="${size / 2}" cy="${size * 0.46}" r="${size * 0.3}" fill="url(#halo)"/>
  <rect x="${size / 2 - 330}" y="${size * 0.46 - 330}" width="660" height="660" rx="210" fill="#b8f04a" opacity="0.35" filter="url(#soft)"/>
  <rect x="${size / 2 - 310}" y="${size * 0.46 - 310}" width="620" height="620" rx="190" fill="url(#tile)"/>
  <g transform="translate(${size / 2} ${size * 0.46}) scale(0.56) translate(-512 -512)">
    ${leafMark(1024)}
  </g>
</svg>`;

async function png(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(out(file));
}

await mkdir(out("www/assets"), { recursive: true });
await mkdir(out("assets"), { recursive: true });

await writeFile(out("www/assets/icon.svg"), roundedIcon.trim());
await writeFile(out("assets/icon.svg"), roundedIcon.trim());
await writeFile(out("assets/icon-foreground.svg"), foreground.trim());
await writeFile(out("assets/icon-background.svg"), background.trim());

await png(fullIcon, "assets/icon-only.png", 1024);
await png(foreground, "assets/icon-foreground.png", 1024);
await png(background, "assets/icon-background.png", 1024);
await png(roundedIcon, "www/assets/icon-192.png", 192);
await png(roundedIcon, "www/assets/icon-512.png", 512);
await png(roundedIcon, "www/assets/icon-1024.png", 1024);
await png(roundedIcon, "www/assets/apple-touch-icon.png", 180);

const splashSvg = splash(2732);
await writeFile(out("assets/splash.svg"), splashSvg.trim());
await writeFile(out("assets/splash-dark.svg"), splashSvg.trim());
await sharp(Buffer.from(splashSvg)).png().toFile(out("assets/splash.png"));
await sharp(Buffer.from(splashSvg)).png().toFile(out("assets/splash-dark.png"));

console.log("Brand assets generated.");
