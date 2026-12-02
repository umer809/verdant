/* AdMob configuration.
 *
 * The values below are Google's public test IDs. They serve real-looking ads,
 * earn nothing, and must be replaced before you publish. To do that, create
 * .secrets/admob.json (see docs/admob.example.json) — scripts/build-personal.ps1
 * injects it into the Android build only, so nothing sensitive lands in git.
 *
 * Ads are never shown to Pro users, on onboarding, sign-in or the paywall.
 */
const DEFAULTS = {
  enabled: true,
  testing: true,
  appId: "ca-app-pub-3940256099942544~3347511713",
  bannerId: "ca-app-pub-3940256099942544/6300978111",
  interstitialId: "ca-app-pub-3940256099942544/1033173712",
  npa: true,
  minGapMs: 120000,
  maxPerSession: 2
};

export const adsConfig = { ...DEFAULTS, ...(globalThis.__VERDANT_ADS_CONFIG__ || {}) };
