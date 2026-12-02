# Verdant — Google Play listing copy (v1.1.0, build 2)

Use this for the closed test. Everything below is written to match the **actual** build: real Pl@ntNet identification, local-only sign-in, ads with Google test IDs, and a local Pro preview (billing is not connected).

## Basics

| Field | Value |
| --- | --- |
| App name | Verdant: Plant Identifier |
| Default language | English (United States) |
| Category | Education > Books & Reference (or Lifestyle > House & Home) |
| Tags | plant, identifier, care, garden |
| Free / paid | Free |
| Privacy policy | Public URL (see `docs/BUILD_AND_RELEASE.md`, section 5) |
| Contact email | your Play developer contact |

## Short description (≤80 chars)

```
Identify any plant, learn its care, and keep your garden thriving.
```

## Full description

```
Know every leaf.

Verdant identifies plants from a photo, then tells you exactly how to keep them alive.

IDENTIFY WITH REAL AI
• Photograph a leaf, flower, fruit or bark — or choose a photo from your gallery
• Powered by Pl@ntNet: 87,000+ species, with confidence scores
• Results are clearly labelled; a 36-species care library works offline

CARE THAT FITS YOUR HOME
• Light, water, soil, humidity and temperature guidance for every plant
• Watering reminders and a care streak that keeps you consistent
• A garden of nicknamed plants with notes and a full care history

DIAGNOSE PROBLEMS
• Pick the symptoms you can see and get likely causes with fixes
• Transparent reasoning, not a made-up health score

DESIGNED TO BE USED
• Dark and light themes
• Fast, private, and offline-first
• Optional sign-in stays on your device — no Verdant cloud account
• The free app is supported by ads; an ad-free Pro preview is available locally

GOOD TO KNOW
• Plant identification is a guide, not a guarantee. Never eat a wild plant based on an app.
• Photos are sent to Pl@ntNet only when you ask for an identification.
• This test build uses Google's public test ad units and does not earn revenue.
```

## App content declarations

| Question | Answer |
| --- | --- |
| Privacy policy URL | your hosted `privacy.html` |
| Does your app contain ads? | **Yes** — Google AdMob banner + occasional interstitial |
| Target audience | 13+; not directed at children |
| Content rating | Complete IARC: no violence, sex, horror, gambling, tobacco/drugs, or unmoderated user interaction. Expect **Everyone**. |
| News app | No |
| Government app | No |
| Financial features | None (billing preview is not connected) |
| Health app | No — general horticultural information only |

## Data safety

- **Collects/shares data? Yes.**
- **Photos:** Shared, optional, App functionality, ephemeral, encrypted in transit, recipient Pl@ntNet (`my-api.plantnet.org`).
- **Name/email:** Not collected by Verdant; the local sign-in stays on-device.
- **Identifiers:** Declared through the **Google AdMob** SDK, not collected by Verdant. Select “Advertising SDK” / “Ads” where prompted. Non-personalised requests + Google consent form where required.
- **Data sold:** No. **Verdant analytics SDK:** No.
- **Deletion:** In-app via Settings → Reset Verdant; support email from the listing.

## Screenshots

Use `shots/home.png`, `shots/identify.png`, `shots/explore.png`, `shots/garden.png`, `shots/diagnose.png`, `shots/settings.png` (regenerate with `node scripts/shoot.mjs`). Feature graphic: `assets/feature-graphic.png`.

## Release notes (what's new)

```
1.1.0
• Real camera capture and separate gallery picker
• High-quality plant photography throughout Explore
• Local account sign-in with salted password hashing
• Banner ads and occasional interstitials after scan results
• Polished light and dark themes
```

## Before production (not needed for closed testing)

1. Replace test ad IDs: copy `docs/admob.example.json` to `.secrets/admob.json`, add your real App ID / banner / interstitial IDs, rebuild.
2. Deploy `server/worker.js` and set `.secrets/proxy.url` so the Pl@ntNet key is not recoverable from the APK. Rotate the key that was pasted in chat.
3. Connect Google Play Billing before advertising paid Pro plans, or remove the pricing from the paywall/listing.
