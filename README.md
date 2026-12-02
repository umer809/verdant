# Verdant — *Know every leaf.*

A premium, offline-first plant identification, care and diagnosis app for Android (and any modern browser).

Built as a Capacitor 6 Android app with a hand-written, dependency-free web UI: no React, no framework, no build step for the front end.

```
www/                 the entire app (HTML/CSS/ES modules)
  js/screens/        one module per screen
  js/data/           species library, disease knowledge base, photo manifest
  js/art.js          procedural SVG fallbacks (used where no photo exists)
  assets/plants/     real plant photography (Wikimedia Commons, credited)
  styles/            design system + screen styles
android/             Capacitor Android project
scripts/             asset generation, screenshots, automated UI checks
docs/                market analysis and release guide
```

---

## What it does

| Area | Detail |
| --- | --- |
| **Identify** | Real identification through a botanical identification API (87k+ species). Two free demo scans per install, always labelled. |
| **Care** | 36-species offline library with light, water, soil, humidity, temperature and toxicity guidance. |
| **Garden** | Personal plant collection, watering schedules, streak tracking, journal notes and per-plant care logs. |
| **Diagnose** | Offline expert system over 20+ symptom patterns and 30+ conditions. No fake "AI health score". |
| **Explore** | Browsable species catalogue illustrated with real, licensed plant photography (Wikimedia Commons), bundled offline with per-photo credits. |
| **Identify** | Take a photo in-app with the camera, or pick one from the gallery — two explicit paths, no ambiguous picker. |
| **Account** | Local sign-up / sign-in with a salted PBKDF2-SHA256 password hash. Accounts stay on the device; nothing is uploaded. |
| **Pro** | Paywall UI and entitlement plumbing. In this build Pro is a **local preview unlock**; real billing is documented but not wired. |
| **Privacy** | Everything is local by default. Photos leave the device only when you explicitly request an identification. |

Everything below is included: onboarding, sign-up, dark/light themes, watering reminders via local notifications, JSON export, full reset, privacy policy, and a responsive layout down to 700 px-tall screens.

---

## Quick start (browser)

```powershell
npm install
npx serve www -l 4173
# open http://127.0.0.1:4173
```

Or use any static server pointed at `www/`. There is no bundler and no compile step.

### Free demos and real identification

A fresh install gets **two demo scans**. They are generated on-device, deterministic per photo, and labelled **DEMO — NOT A REAL ID** everywhere they appear. The counter lives in a separate storage key (`verdant.usage.v1`) so “Reset Verdant” cannot refill it. Reinstalling the app does reset it — a client-side counter cannot be made tamper-proof.

Real identification is enabled at build time, not by pasting a key in the UI:

1. **Personal build:** put the key in `.secrets/plantnet.key` (gitignored) and run `scripts/build-personal.ps1`. It is XOR-obfuscated with a random per-build salt and injected into the Android assets only.
2. **Public build (recommended):** deploy `server/worker.js`, set `.secrets/proxy.url`, rebuild. The key stays server-side and never ships in the APK.

The app no longer shows a key field in Settings, and never shows a remaining-quota number.

> **Demo mode:** with no engine configured, Verdant runs a clearly-labelled on-device demo. Demo results are intentionally not a real identification. Real species names only ever come from the identification service.

> **Transport detail:** Pl@ntNet rejects requests that carry a browser `Origin` header, so a normal `fetch` from the WebView is blocked with `403 CORS error: Origin not allowed` even with a valid key. Verdant therefore uploads through Capacitor's native HTTP bridge (`CapacitorHttp.request`) with a hand-built multipart body. That bypasses browser CORS entirely and also avoids Capacitor 6's broken `FormData` handling. The `CapacitorHttp.enabled` fetch patch is still **not** enabled — only the native plugin call is used. The plain web build cannot call Pl@ntNet directly; it needs a server proxy.

### Key security

- The key lives in `.secrets/plantnet.key`, which is gitignored.
- `scripts/build-personal.ps1` XOR-obfuscates it with a fresh 16-byte random salt and base64-encodes the result into `window.__VERDANT_KEY_BLOB__`. It is written to the **generated Android assets only**; the tracked `www/js/key.injected.js` stays empty.
- A plain `strings` pass over the APK finds nothing readable. A determined reverse engineer can still recover it at runtime — that is true of every client-side key.
- **Reality check:** for a public release, keep the key server-side behind the Worker proxy and never ship it. For your own phone, the obfuscated personal build is fine.

### Recommended for public builds: the proxy

`server/worker.js` is a Cloudflare Worker that holds the key and forwards requests to Pl@ntNet. Deploying it means **the key never exists in the APK or the JS bundle**, the web/PWA build works too, and you can rate-limit per device.

```powershell
npm i -g wrangler
wrangler login
wrangler deploy server/worker.js --name verdant-id
wrangler secret put PLANTNET_KEY      # paste the key; it is stored encrypted by Cloudflare
$url = "https://verdant-id.<your-subdomain>.workers.dev"
Set-Content .secrets\proxy.url $url -NoNewline
powershell -ExecutionPolicy Bypass -File scripts\build-personal.ps1
```

With `.secrets/proxy.url` present, the app routes every identification through the Worker (`PROXY_URL` in `www/js/config.js`) and no key is embedded. Set `ALLOWED_ORIGIN` as a Worker secret to lock the proxy to your own domain.

---

## Build the Android app

Requirements: JDK 17, Android SDK (platform 36 + build-tools 35+), Node 18+. Android 16 / API 36 is required by Google Play for new apps and updates from 31 Aug 2026.

```powershell
$env:JAVA_HOME = "C:\Users\kk\AppData\Local\Programs\jdk17"
npx cap sync android

cd android
.\gradlew.bat assembleRelease bundleRelease   # signed APK + AAB for Play
```

Artifacts:

- `Verdant.apk` — signed release APK, ready to sideload
- `Verdant.aab` — signed release bundle, upload this to Play
- `android/app/build/outputs/apk/debug/app-debug.apk` — debug build

Signing is read from `../.secrets/keystore.properties` (path relative to `android/app`). If that file is missing, release builds fall back to the debug signing config — fine for local testing, **not** for Play.

Full walkthrough, including GitHub upload, Play Console setup, the 12-tester rule, data-safety answers and keystore backup: **[`docs/BUILD_AND_RELEASE.md`](docs/BUILD_AND_RELEASE.md)**.

---

## Automated checks

The repo ships with headless-browser QA scripts (they use your installed Chrome via `puppeteer-core`, so no Chromium download).

```powershell
npx serve www -l 4173            # in one terminal, then:

node scripts/shoot.mjs           # screenshots of every screen -> shots/
node scripts/audit.mjs           # tap-target / overflow / contrast checks
node scripts/identify-test.mjs   # E2E: 2-demo limit, demo labelling, bad key, sign-up
node scripts/overlap-audit.mjs   # finds controls trapped under the floating nav
node scripts/sticky-check.mjs    # verifies the identify CTA stays above the nav
node scripts/native-body-test.mjs .secrets/plant3.jpg   # live Pl@ntNet call using the exact bytes the Android bridge sends
```

`native-body-test.mjs` is the important one: it reproduces `CapacitorHttpUrlConnection.writeFormDataRequestBody()` byte for byte, then POSTs to Pl@ntNet with no `Origin` header. A `200` with species names proves the Android transport is correct without needing a phone. Last run: `200`, *Aloe aristata* 49% / *Alocasia cucullata* 37%.

`identify-test.mjs` and friends seed `localStorage` with a deterministic state, so they are safe to run against a clean profile. Point them at another origin with `VERDANT_URL`.

---

## Market context

The category is legitimate and monetises well, but it is crowded and clone-heavy. Verdant's wedge is honesty (no fake AI scores, no dark-pattern paywall), a genuinely premium UI, and zero server costs.

Read the full sourced report: **[`docs/MARKET_ANALYSIS.md`](docs/MARKET_ANALYSIS.md)** — market size, real revenue benchmarks by tier, the clone playbook, realistic solo-operator earnings, and whether the category is a scam.

For the app-specific version — legitimacy, billing, API terms, security, originals vs clones — see **[`docs/APP_REPORT.md`](docs/APP_REPORT.md)**.

---

## Status and honest caveats

- **Identification works** end-to-end with a configured engine, and falls back to a clearly-labelled demo. Bad keys surface a clear error sheet.
- **The free tier is two demo scans per install**, then the Pro upsell.
- **Billing is not live.** The paywall grants a local Pro flag. Shipping real subscriptions requires Google Play Billing (or RevenueCat) plus server-side receipt validation.
- **The species library is 36 curated species**, not a botanical database. Unknown species fall back to a generic care template rather than inventing facts.
- **The diagnosis engine is an expert system**, not a trained model. It is transparent about this in the UI.
- **Revenue figures in the market report are third-party estimates**, not promises.

---

## License / attribution

App code and original artwork: © 2026, all rights reserved. Fonts: Fraunces (SIL OFL), Inter (SIL OFL). Pl@ntNet identification is subject to Pl@ntNet's terms and quota.
