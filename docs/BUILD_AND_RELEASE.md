# Build, Sign and Publish Verdant

Everything needed to go from this folder to a live Google Play listing, in order. Commands are PowerShell and assume you are in the project root.

---

## 0. Prerequisites checklist

| Tool | Version used here | Notes |
| --- | --- | --- |
| Node.js | 18+ | only for Capacitor CLI and QA scripts |
| JDK | **17** (Temurin 17.0.21) | Capacitor 6 / AGP 8.x will not build on JDK 21+ reliably |
| Android SDK | platform **36**, build-tools 35+ | platform 36 is mandatory for Play as of 31 Aug 2026 |
| Chrome | any recent | `puppeteer-core` uses your installed Chrome |
| Google Play account | $25 one-time | identity verification required |

```powershell
$env:JAVA_HOME = "C:\Users\kk\AppData\Local\Programs\jdk17"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
```

`android/local.properties` must exist and point at your SDK:

```properties
sdk.dir=C:/Users/kk/AppData/Local/Android/Sdk
```

---

## 1. Versioning

Edit `android/app/build.gradle` before every upload:

```gradle
versionCode 2        // integer, must increase every upload
versionName "1.1.0"  // shown to users
```

Play rejects a bundle whose `versionCode` was already used.

---

## 2. Sync the web app into the Android project

```powershell
npx cap sync android
```

Run this after **any** change under `www/`. It copies `www/` into `android/app/src/main/assets/public` and regenerates plugin config. Forgetting it is the #1 cause of "my fix isn't in the APK".

### Bundling your own key (private phone only)

Plain `cap sync` ships demo mode. The build script now requires a deployed proxy by default. To bake a key straight into a private build anyway:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-personal.ps1 -AllowEmbeddedKey
```

That reads `.secrets/plantnet.key`, XOR-obfuscates it with a random per-build salt, and injects the blob into the **generated Android assets only**. A plain `strings` pass finds nothing readable, but anyone running the app can still recover it at runtime — never distribute such an APK.

The same script also injects AdMob configuration. By default it uses Google's public test IDs (safe for closed testing, **no revenue**). For launch, copy `docs/admob.example.json` to `.secrets/admob.json`, replace the IDs with your own, and rebuild. Banner ads appear on ordinary screens; interstitials only appear after a scan result (max 2/session, 1 per 2 minutes); Pro and onboarding/auth/paywall screens are ad-free.

### Shipping with a server-side key (the default, and the only public-safe option)

1. Deploy the Worker in `server/` to Cloudflare Workers (free tier is fine):
   ```powershell
   cd server
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put PLANTNET_KEY        # paste the key; Cloudflare stores it encrypted
   npx wrangler secret put ALLOWED_ORIGINS     # optional: comma-separated allowed web origins
   ```
2. Save the Worker URL:
   ```powershell
   Set-Content .secrets\proxy.url "https://verdant-id.YOUR-SUBDOMAIN.workers.dev" -NoNewline
   ```
3. Rebuild with `scripts\build-personal.ps1`. The generated `key.injected.js` then contains only `__VERDANT_PROXY_URL__`, so **no key exists in the APK**, and the browser build starts working as well. The build aborts if any key material sneaks in.

The Worker rejects non-POST requests, caps uploads at 8 MB, throttles each IP to 12 identifications per minute (`server/wrangler.toml`), adds the CORS headers Pl@ntNet omits, and forwards `images` + `organs` unchanged.

---

## 3. Build

```powershell
cd android
.\gradlew.bat assembleDebug assembleRelease bundleRelease --no-daemon --console=plain
```

Outputs:

```
android/app/build/outputs/apk/debug/app-debug.apk
android/app/build/outputs/apk/release/app-release.apk      (installable, signed with upload key)
android/app/build/outputs/bundle/release/app-release.aab   (upload this to Play)
```

### Verify the signature

```powershell
& "C:\Users\kk\AppData\Local\Android\Sdk\build-tools\36.1.0\apksigner.bat" verify --print-certs `
  app\build\outputs\apk\release\app-release.apk
```

You should see `CN=Verdant` (or your key's DN), `Signed`, and `Verified using v1/v2 scheme: true`.

### Install on a connected phone

```powershell
& "C:\Users\kk\AppData\Local\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\release\app-release.apk
```

Or share the signed `Verdant.apk` from the project root — Android will ask the user to allow installs from unknown sources.

---

## 4. Signing keys

The release config reads `../.secrets/keystore.properties` (relative to `android/app`):

```properties
storeFile=../../.secrets/verdant-upload.jks
storePassword=********
keyAlias=verdant
keyPassword=********
```

If the file is missing, Gradle silently falls back to debug signing. That produces an installable APK but **Play will reject it** (debug certificates are not accepted for production).

### Create a fresh upload key (only if you need to)

```powershell
& "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -v `
  -keystore .secrets\verdant-upload.jks -alias verdant `
  -keyalg RSA -keysize 4096 -validity 10000 `
  -dname "CN=Verdant, OU=Mobile, O=Verdant, L=, ST=, C=US"
```

### Back it up — this is the single most important file

- Copy `.secrets/` to two offline locations (encrypted USB + password manager attachment).
- Losing the upload key is recoverable through Play App Signing support, but it is slow and painful.
- **Never commit `.secrets/`, `*.jks`, or `keystore.properties`.** `.gitignore` already excludes them.
- If the key ever leaks, request an upload-key reset in Play Console immediately.

---

## 5. Put the code on GitHub

There is no authenticated GitHub session on this machine yet, so this part is manual.

### Option A — GitHub CLI (easiest)

```powershell
winget install GitHub.cli
gh auth login            # choose HTTPS, login with browser
gh repo create verdant --private --source . --remote origin --push
```

### Option B — plain git + Personal Access Token

1. Create an empty **private** repo at <https://github.com/new> (no README, no .gitignore).
2. Create a fine-grained token with *Contents: read/write* for that repo.
3. Then:

```powershell
git init
git add .
git commit -m "Verdant 1.1.0 - plant identification, ads and final polish"
git branch -M main
git remote add origin https://github.com/<you>/verdant.git
git push -u origin main
```

When prompted for a password, paste the **token**, not your GitHub password.

### Sanity check before the first push

```powershell
git status --short
git check-ignore -v .secrets/keystore.properties   # must print a match
```

`node_modules/`, `android/app/build/`, `android/.gradle/`, `.secrets/`, `shots/` and `*.apk/*.aab` are ignored. If any of those show up in `git status`, stop and fix `.gitignore` first.

### Optional: host the privacy policy on GitHub Pages

Play requires a **publicly reachable** privacy policy URL.

1. Copy `www/privacy.html` to `docs/privacy.html`.
2. Repo **Settings → Pages → Source: Deploy from a branch → main / docs**.
3. Use `https://<you>.github.io/verdant/privacy.html` in the Play listing.

The page is self-contained (own CSS), so it renders correctly there.

---

## 6. Google Play Console setup

### 6.1 Account

1. <https://play.google.com/console> → create developer account → pay **$25** (one time).
2. Complete identity verification (government ID + address). Personal accounts: this can take 1–3 days.
3. Choose account type carefully. **Organisation** accounts need a D-U-N-S number; **personal** accounts are simpler but carry the 12-tester rule below.

### 6.2 Create the app

- App name: **Verdant — Plant Identifier**
- Default language: English (US)
- App or game: **App**
- Free or paid: **Free**
- Declarations: not a news app, no COVID-19 tracing, complies with Play policies.

### 6.3 Store listing assets

| Asset | Spec | Status |
| --- | --- | --- |
| App icon | 512×512 PNG, 32-bit, no alpha | use `www/assets/icon-512.png` |
| Feature graphic | 1024×500 PNG/JPEG | `assets/feature-graphic.png` (generate with `node scripts/feature-graphic.mjs`) |
| Phone screenshots | 2–8, 16:9 or 9:16, 320–3840 px | generate with `node scripts/shoot.mjs`, then pick Home, Identify, Result, Garden, Diagnose, Paywall |
| Tablet screenshots | optional but improves ranking | optional |
| Short description | ≤80 chars | `Identify any plant, learn its care, and keep your garden thriving.` |
| Full description | ≤4000 chars | see template below |

Screenshot capture:

```powershell
npx serve www -l 4173
node scripts/shoot.mjs          # writes shots/*.png
```

Screenshots must show the **real app**, no device frames that imply features you don't have, and no other apps' UI.

### 6.4 Full description template

```
Know every leaf.

Verdant identifies plants from a photo, then tells you exactly how to keep them alive.

IDENTIFY WITH REAL AI
• Photograph a leaf, flower, fruit or bark
• Powered by Pl@ntNet: 87,000+ species, with confidence scores
• Take a photo with the camera or choose one from your gallery
• Results are labelled clearly, and a 36-species care library works offline

CARE THAT FITS YOUR HOME
• Light, water, soil, humidity and temperature guidance for every plant
• A 36-species library that works with no connection
• Watering reminders and a care streak that keeps you consistent

A GARDEN, NOT A LIST
• Add plants, nickname them, and track watering and health
• Journal notes and a full care history per plant
• Export everything as JSON whenever you want

DIAGNOSE PROBLEMS
• Pick the symptoms you can see and get likely causes with fixes
• Transparent reasoning, not a made-up health score

DESIGNED TO BE USED
• Dark and light themes
• Fast, private, and offline-first
• Optional sign-in stays on your device; ads support the free app

GOOD TO KNOW
• Plant identification is a guide, not a guarantee. Never eat a wild plant based on an app.
• The free app is supported by Google AdMob ads. An ad-free Pro preview is available in the app; purchases are not enabled in this build.
• This review build uses Google's public test ad units, so no real ads or revenue are served yet.
```

This copy is deliberately honest about ads and the local-only Pro preview. Play rejects listings that promise paid features that are not actually purchasable. Use `docs/PLAY_STORE_LISTING.md` for the ready-to-paste version.

### 6.5 App content declarations

| Section | What to declare |
| --- | --- |
| Privacy policy | your GitHub Pages (or hosted) URL |
| Ads | **Yes** — Google AdMob banner + occasional interstitial |
| Content rating | complete the IARC questionnaire → expect **Everyone / 3+** |
| Target audience | 13+ (do not target children; simplifies COPPA/GDPR-K) |
| News app | No |
| Data safety | see below |
| Government app | No |
| Financial features | None |
| Health | Not a medical app |

#### Data safety form — accurate answers for this build

- **Does your app collect or share any of the required user data types?** → **Yes** (photo upload for identification, plus AdMob ad identifiers handled by Google).
- **Photos** → *Collected*: No. *Shared*: **Yes**, optional, purpose **App functionality**, processed ephemerally, encrypted in transit. Shared with **Pl@ntNet** (`my-api.plantnet.org`).
- **Personal info → Name/email** → not collected by Verdant (stored only on-device, never transmitted).
- **App activity / other user-generated content** → not collected by Verdant; journals stay local.
- **Ads / identifiers** → answer **Yes** to "Does your app use advertising SDKs?" and declare **Google AdMob**. AdMob may collect a device identifier, IP address and ad interactions under Google's own policy. Verdant itself does not collect or sell those identifiers; this build requests non-personalised ads and shows Google's consent form where required.
- **Data deletion** → users can delete everything in-app via **Settings → Reset Verdant**; also state the support email.
- **No data sold. No Verdant analytics SDK.**

If you later add analytics, crash reporting or Play Billing with server validation, you must update this form before shipping that build.

### 6.6 The 12-tester rule (personal accounts created after 13 Nov 2023)

Before you can apply for **production** access you must run a **closed test** with:

- **at least 12 testers** who have **opted in**,
- **continuously for 14 days**,
- with the app actually available on that track for the whole period.

Practical version:

1. **Testing → Closed testing → Create track.**
2. Upload the `app-release.aab`.
3. Add testers by email list or Google Group (12 real addresses, not aliases you control — Google checks for genuine engagement).
4. Send them the opt-in link; each must open it and install.
5. Wait 14 full days. Do not remove/re-add testers to game it.
6. **Production → Apply for access** → answer the short questionnaire about your testing.
7. Approval typically takes a few days.

Organisation accounts are exempt from the 12-tester gate but still need the closed test before production.

### 6.7 Upload and release

1. **Testing → Internal testing** first. Upload the AAB, add yourself, install from the opt-in link, and smoke-test the real device build (camera/photo picker, notifications, identify, back button, rotation).
2. Promote the same build to **Closed testing** for the 14-day clock.
3. After approval: **Production → Create new release** → upload the AAB (or promote) → write release notes → **Start rollout to production**.
4. First review usually takes **1–7 days**; expect questions about the demo mode and the Pl@ntNet key.

### 6.8 Play App Signing

Keep it **enabled** (default). Google holds the app signing key; you keep the upload key in `.secrets/`. This means a lost upload key can be reset without losing the app.

---

## 7. Release checklist

- [ ] `versionCode` incremented
- [ ] `npx cap sync android` run after the last web change
- [ ] `assembleDebug` and `bundleRelease` succeed on JDK 17
- [ ] `apksigner verify` passes on the release APK
- [ ] `targetSdkVersion = 36`, `compileSdkVersion = 36`
- [ ] installed and smoke-tested on a physical device
- [ ] `.secrets/` backed up offline and still git-ignored
- [ ] screenshots regenerated from the final build
- [ ] privacy policy URL live and reachable logged-out
- [ ] data safety answers match what the build actually does
- [ ] store listing has no unverifiable medical/identification claims
- [ ] 14-day closed test completed (personal accounts)

---

## 8. Known gaps before a real launch

These are honest blockers, not polish:

1. **Billing is not live.** The paywall sets a local Pro flag. Shipping subscriptions needs Google Play Billing (`@capacitor-community/google-play-billing` or RevenueCat) plus server-side purchase verification. You cannot validate receipts safely in a WebView alone.
2. **A public app cannot call Pl@ntNet directly from the WebView.** Pl@ntNet rejects browser `Origin` headers (`403 CORS error: Origin not allowed`). The Android build works around this with the native HTTP bridge, but a browser/PWA build needs a small server proxy. That proxy is also where the key belongs: it keeps the key out of the APK, enforces per-device rate limits, and lets you cache results. Free-plan limits (€0, 500 IDs/day) are fine for you and a handful of testers; a real audience needs Pro (€1,000/year, 200,000 IDs) or the proxy + per-user keys.
3. **Only 36 species have rich care data.** Identification can return any of 87k species; unknown ones fall back to a generic template. Expanding the library (or fetching care data) is the main content task.
4. **No crash reporting/analytics.** Deliberate for privacy, but you will fly blind on quality until you add something privacy-respecting.
5. **`minSdkVersion 22`** is broad but untested on very old devices. Realistically test API 26+.
