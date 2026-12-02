# Verdant — Product, Legitimacy & Competition Report

**Prepared:** November 2026
**App:** Verdant (`com.verdant.plantid`) — plant identification, care and diagnosis
**Companion doc:** `docs/MARKET_ANALYSIS.md` (market sizing, revenue benchmarks, sources)

> **Read this first.** Revenue figures are third-party estimates, not audited accounts. Nothing here is legal advice. Where a claim affects shipping to Google Play, verify the current policy and the API provider's current terms yourself before you publish.

---

## 1. The short answer

| Question | Answer |
|---|---|
| Is the category legit? | **Yes.** Plant identification is a real, large consumer market (~$21M/month in plant-ID spend, ~$27M/month across identifier apps). |
| Do people actually earn? | **Yes, but it is winner-take-most.** PictureThis does eight figures a month. A small second tier does well. **59.3% of subscription apps make under $1,000 in total.** |
| Is competition getting high? | **Yes in volume, no in quality.** Over 1,300 identifier apps exist; AI caused a 7× jump in launches since 2022. The top is consolidated, the middle is crowded, the bottom is clone spam. |
| Is *this app* legit? | **The product idea and the identification are real. The current build is a strong prototype, not yet a publishable commercial product.** Three things must change before Play: real store billing, verified API/commercial terms, and honest claims everywhere. Details in §3. |
| Can it earn? | A solo, well-executed launch realistically lands at **$500–$5,000/month**. $20K+/month needs paid acquisition, localisation and years of retention work. |

---

## 2. What "legit" means in this category

There are two different questions people mix together:

1. **Is the business model legitimate?** Subscriptions for a useful utility are legitimate, and several companies have built real businesses on them.
2. **Is a specific app honest?** Many apps in this category are not. The category's bad reputation comes from a repeatable playbook, not from the model itself.

### The legitimate pattern

- A real result is shown **before** asking for money, or a genuinely useful free tier exists.
- The price, billing period and renewal terms are visible **before** purchase.
- Cancelling is as easy as subscribing.
- Identification shows confidence and alternatives, not a fake "99% accurate".
- The privacy policy matches what the app actually does.
- Refunds are honoured without a fight.

### The dark pattern the clones use

- Paywall **before** any identification result.
- "$2.99" shown large, "per week" shown small — an annualised **$150–$400/year**.
- Trial that converts silently, no reminder, hard-to-find cancel.
- Fake urgency timers that reset on every launch.
- Stock-photo "botanists", invented accuracy figures.
- The same app re-uploaded under a new name after removal.

### Where Verdant sits

**Honest by design, with two things to fix before launch:**

- ✅ Real results when an engine is configured; demo results are clearly labelled **DEMO — NOT A REAL ID**.
- ✅ Diagnosis is described as a curated expert system, not AI guesswork.
- ✅ No fake countdowns, no fake scarcity, no hidden weekly pricing.
- ✅ Data stays on the device; accounts are explicitly labelled local-only.
- ⚠️ **Billing is currently a local "Pro preview" unlock.** It is not Google Play Billing. Shipping it as a paid feature without wiring Play Billing would breach Play policy and is trivially bypassed.
- ⚠️ **The identification provider's commercial terms must be verified in writing.** The app currently calls a third-party botanical API on a free tier. "Free" and "commercial use allowed" are different things; confirm the current plan and attribution requirements before charging money.
- ⚠️ **"Verdant Vision" branding.** Presenting a third-party engine as your own can be a trademark/attribution problem and, if done carelessly, a consumer-protection problem. The safe pattern is "Powered by a botanical identification service" in About and the privacy policy — which this build already does — while the product name stays Verdant.

**Verdict:** the app is not a scam. It is an unusually well-built prototype with a real engine path. The gap between "prototype" and "legit commercial product" is billing, terms and a small amount of copy/claims discipline — not the idea.

---

## 3. Pre-launch legitimacy checklist

| Item | Status | What to do |
|---|---|---|
| Real identification works | ✅ Proven against the live API (native transport, HTTP 200) | Keep the native path; test on a physical device |
| Demo is labelled | ✅ Badge + warning notice + result copy | Keep it; never let demo results pass as real |
| Free tier | ✅ 2 demo scans per install, counter survives reset | Consider 3–5 for better conversion; 2 is aggressive |
| Pricing displayed | ✅ $29.99/yr, $4.99/mo, $59.99 lifetime | Show renewal + cancellation text on the paywall |
| Store billing | ❌ Local unlock only | Integrate Google Play Billing before charging |
| Privacy policy | ✅ Updated for ads, local accounts and photo upload | Host it at a public URL before Play upload |
| Data safety form | ✅ Prepared in `docs/PLAY_STORE_LISTING.md` | Declare photo sharing + AdMob; no Verdant analytics |
| Account deletion | ⚠️ Local sign-out only | Play requires in-app deletion for apps with accounts; local-only may qualify, document it |
| API commercial terms | ⚠️ Assumed | Get written confirmation; keep a fallback engine |
| Attribution | ⚠️ Generic in About | Follow the provider's attribution clause exactly |
| Claims | ⚠️ "87,000+ species" | Only claim what the engine actually covers; add "results vary" |
| API key security | ⚠️ Client-side key is obfuscated only | Ship public builds through the Worker proxy (§4) |
| Target API level | ✅ Current build targets 36 | Re-check Play's current requirement at submission |
| Closed testing | ❌ Not started | Personal accounts created after 13 Nov 2023 need 12 testers opted in for 14 continuous days |

---

## 4. Security: what "secure the API" can and cannot mean

There are only three honest options for a client-side key:

| Approach | Who can extract it | Verdict |
|---|---|---|
| Key in JS/APK in plain text | Anyone with the APK + `strings` | Never ship |
| Obfuscated/encrypted in the APK | Anyone who runs the app and reads memory | Deterrence only — what this build does |
| Key on your server (Worker proxy) | Nobody with the APK | **The only real answer for public builds** |

This build now uses the third option by default: the key lives in a Cloudflare Worker secret (`server/worker.js`), and the APK contains only the Worker URL. Embedded-key builds are still possible for a private phone via `-AllowEmbeddedKey`, but the build script refuses to do it silently. For a Play release:

1. Deploy the Worker with the key as a secret.
2. Set `PROXY_URL` in `.secrets/proxy.url` and rebuild.
3. Add rate limiting and an app attestation check to the Worker.
4. Rotate the key that was pasted into chat.

The obfuscation stops casual inspection. It does not stop a determined attacker, and no client-side scheme does.

---

## 5. How the money actually works

Plant ID apps are freemium subscriptions. The funnel is:

```
Impression → Install → First scan → "Aha" → Paywall → Trial → Paid → Renew → Retain
```

### Benchmarks that decide the outcome

| Lever | Typical | Note |
|---|---|---|
| Install → trial start | 5–15% | Paywall placement is the product |
| Trial → paid | 25–50% | Hard paywalls convert ~5× better than soft |
| Monthly churn | 8–20% | Plant care is seasonal |
| Annual share of revenue | 50–70% | Annual plans subsidise churn |
| Store fee | 15–30% | 15% on the first $1M/year on Play |
| Day-0 share of conversions | 80–90% of trial starts | The first minute decides most economics |

**What a subscriber is worth:** a $29.99/year subscriber who stays ~14 months is roughly **$35 gross / $28–30 net** after store fees. A monthly subscriber who churns in three months is worth about **$13–15 gross**. This is why every serious app pushes annual plans and trials.

**The uncomfortable truth:** a meaningful share of category revenue comes from people who forget to cancel. That is legal but reputationally expensive, and regulators on both sides of the Atlantic have tightened trial disclosure. Do not build the business on forgetfulness.

### Verdant scenario model (conservative)

Assumptions: 15% store fee, ~$26 net per annual sub, 8% trial start, 35% trial→paid (~2.8% of installs), 9% monthly churn, no paid acquisition.

| Monthly installs | New paid/month | Approx. monthly revenue | Annual run-rate |
|---|---|---|---|
| 1,000 | 28 | $70–$120 | ~$1K |
| 5,000 | 140 | $350–$600 | ~$5K |
| 20,000 | 560 | $1.4K–$2.4K | ~$20K |
| 100,000 | 2,800 | $7K–$12K | ~$100K |
| 500,000 | 14,000 | $35K–$60K | ~$500K |

These are steady-state approximations, not month-one cash. Real curves take 6–18 months.

**Realistic solo outcome:** $0–$300/month for the first three months; $200–$2,000/month by month 12 if ASO and retention work; $1,000–$10,000/month in year two is a strong result.

---

## 6. Competition: is it getting high?

**Yes — in quantity. Not proportionally in quality.**

- **1,328 identifier apps** tracked; plant identifiers are roughly **23%** of them.
- AI drove a **7× increase in new launches** from 2022 to 2026, but apps launched before 2020 still generate **69% of all revenue**. Incumbency is strong.
- **Top 10% grew 306% YoY; the median grew 5.3%.** The gap is widening.
- **Only 4.6%** of subscription apps reach **$10K MRR** within two years; **59.3% make under $1,000 lifetime**.
- **Free tools are good enough for casual users.** Google Lens, Apple Visual Look Up, Pl@ntNet and Seek all identify plants at $0.

### The three layers of the market

| Layer | Who | State |
|---|---|---|
| **Top** | PictureThis, PlantIn, Planta | Consolidated. Brand, review volume, content depth, paid growth. |
| **Middle** | LeafSnap, Blossom, PlantSnap, niche apps | Crowded but survivable with a sharp niche and real retention. |
| **Bottom** | Clone wave | Bloodbath. Near-zero revenue, rising removal risk, no defensibility. |

**Competition is high, but not uniform.** The right response is not "more features than PictureThis". It is a sharper promise, better design, honest billing and superior retention.

---

## 7. The original vs the clones

### The original: PictureThis (Glority)

**Strengths**
- Brand recall — the category's Kleenex.
- Hundreds of thousands of reviews; enormous social proof.
- Mature care library, disease content and seasonal advice.
- Cross-app network (Picture Insect, Picture Bird, Plant Parent).
- A proven paid-acquisition and ASO machine.
- **$13M+ net app-store revenue in May 2022**, up 270% from May 2020; ~$14M US revenue in H1 2021.

**Weaknesses**
- Perceived greed: $39.99/year, $9.99/month and ~$2.99/week tiers, with trials that convert quietly.
- Content-heavy, not calm or personal design.
- One-size-fits-all care; not tuned to the user's home, climate or skill.
- Weak memory of *your* garden; it identifies, it does not really know your plants.
- Cloud-first privacy posture.

### The clones

The clone playbook is well documented:

1. Pick a proven niche.
2. Copy the leader's onboarding and paywall almost verbatim.
3. Wrap a third-party vision API and call it "AI".
4. Ship 20–50 near-identical apps under different names to farm ASO.
5. Monetise hard: weekly plans, paywall before value, silent trial conversion.
6. Buy cheap installs or run short-form ads.
7. Ignore retention; when churn eats the app, ship another clone.
8. Offer no real support.

**Why they exist:** low build cost, high headline pricing, store discovery that rewards volume, refund friction, and AI hype that still lifts conversion.

**Where they break:** no retention, collapsing reviews ("scam", "charged me", "wrong plant"), store-policy risk, zero defensibility, and rising acquisition costs.

### Side-by-side

| Dimension | PictureThis (original) | Typical clone | Verdant (this build) |
|---|---|---|---|
| Identification | Proprietary + large database | Third-party API wrapper | Third-party API + labelled demo fallback |
| Accuracy messaging | Confident, sometimes overclaimed | Often fake "99%" | Confidence score + alternatives |
| Care plan | Strong, mature | Thin or none | Species-specific watering, light, soil, toxicity |
| Diagnosis | Yes | Often none | Curated offline expert system |
| Design | Polished, content-heavy | Template, ad-heavy | Premium editorial, custom botanical art |
| Monetisation | $39.99/yr, $9.99/mo, $2.99/wk | Weekly, aggressive | $29.99/yr, $4.99/mo, $59.99 lifetime (preview) |
| Onboarding | Long, conversion-optimised | Paywall-first | Value-first, skippable, 2 demo scans |
| Trust | Brand + volume | Low | Transparency + privacy |
| Retention | Strong | Weak | Garden memory, journal, reminders |
| Defensibility | Brand, data, ASO | None | Design, trust, care depth |

---

## 8. Where Verdant can actually win

Not by outspending PictureThis. By being **the most trustworthy, beautiful, useful app for a specific kind of plant owner**, then retaining them.

1. **Calm, premium design** — the anti-clone. This is already the strongest part of the build.
2. **Your garden as a living record** — plants, watering history, journal, diagnoses.
3. **Honest AI** — confidence, alternatives, visible demo mode.
4. **Offline-first care** — the 36 offline guides work with no connection.
5. **Fair pricing** — no fake urgency, no dark patterns, no weekly trickery.
6. **Real diagnosis** — a curated expert system, not a hallucinated chatbot.

### The wedge to pick

"Plant app for people who actually keep plants" beats "another identifier". Suggested positioning:

> **Verdant — the calm plant app. Identify in seconds, then actually keep it alive.**

Sharp niches that work: beginners and first houseplants; pet-safe plant homes; small-space / apartment growers; UK/EU native plant identification; rescue-and-rehab content.

---

## 9. Go-to-market, briefly

**Before launch**
- Nail the first 60 seconds: one photo → one clear result → one obvious next step.
- Paywall **after** value. The 2-demo limit does this, but 3–5 demos may convert better.
- Instrument install → scan → result → save → return → pay. If you cannot measure retention, you cannot improve it.
- Store assets that show the *result*, not the splash screen.
- Localise early for Europe: German, French, Spanish, Italian, Portuguese.

**Launch**
- ASO: title, subtitle and first screenshot carry most of the weight. Target "plant identifier", "plant care", "plant disease", "houseplant".
- Ask for reviews after a successful save or watering — never on first launch.
- Short-form content: before/after rescues; "what's wrong with my monstera" is evergreen.
- Communities: r/houseplants, r/plantclinic, gardening groups — contribute, do not spam.
- Push in spring; run retention campaigns in autumn/winter.

**Retention ladder**
- Day 1: first scan + first plant saved.
- Day 3: first watering reminder.
- Day 7: first diagnosis or journal entry.
- Day 30: 3+ plants and a care history.
- Day 90: seasonal recap and "your garden this season".

A 5% improvement in monthly retention can roughly double lifetime value.

---

## 10. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Play rejection (billing, data safety, claims) | Medium | Wire Play Billing, rewrite privacy policy, prepare data-safety form |
| API terms change or commercial use blocked | Medium | Written terms, proxy, fallback engine, cache results |
| Clone copies Verdant | High | Brand, design, community, retention — not features |
| Seasonal revenue dip | High | Annual plans, winter care content, indoor focus |
| Accuracy complaints | Medium | Confidence + alternatives + "verify with a botanist" |
| Refund/chargeback spikes | Medium | Honest trials, reminder emails, easy cancel |
| Burnout (solo) | High | Scope ruthlessly, ship monthly, automate support |

---

## 11. Final verdict

1. **Legit category?** Yes — large, growing and real.
2. **Do people earn?** Yes. A few earn enormously, a small tier earns well, and most earn almost nothing.
3. **Is competition rising?** Yes, sharply in volume and clone spam; the top is consolidated and the median is squeezed.
4. **Is this app legit?** The product and the identification are real. It is honest by design. But it is **not yet publishable as a paid app** until billing, API terms and the privacy policy match the shipped build.
5. **What should you expect?** Treat **$500–$5,000/month** as a realistic successful outcome for a solo, well-executed launch. Anything above that is upside earned through retention, localisation and paid growth.

**The opportunity is not "another plant identifier." It is "the plant app people actually keep."**

---

## Appendix — Sources

- **Appfigures / Dataintelo**, *Plant Identification Apps Market Size, Share & Forecast 2025–2034* — category spend, regional/iOS splits, PictureThis and PlantIn figures.
- **RevenueCat**, *State of Subscription Apps 2026* — conversion, churn, revenue concentration, AI app trends.
- **Appfigures** — PictureThis $13M+ May 2022, +270% vs May 2020; ~$14M US H1 2021.
- **PlantIn** public metrics — 35M downloads (May 2025), 40M+ users, 24,000 species.
- **Planta** — 6M+ users, $9.99/month / $47.99/year.
- **2026 National Gardening Survey** — US garden spending $79.0B in 2025, +13.5%.
- **Google Play Console Help** — billing, closed testing, data safety, account deletion requirements (verify current versions at submission).
