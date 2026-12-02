/* Advertising. Native-only, deliberately conservative:
 *  - a banner on ordinary screens, hidden on onboarding/auth/paywall
 *  - no ads at all for Pro
 *  - at most one interstitial every 2 minutes, max two per session, and only
 *    after a scan result (a deliberate user action, never on cold launch)
 *  - UMP consent form is requested where required
 *
 * The plugin is reached through Capacitor's global bridge, matching the
 * pattern already used for CapacitorHttp. Nothing here can run in a browser
 * preview, so the web app remains ad-free.
 */
import { store } from "./store.js";
import { adsConfig } from "./ads.config.js";

const NO_ADS = new Set(["onboarding", "auth", "pro", "about"]);
const bannerEvent = {
  size: "bannerAdSizeChanged",
  loaded: "bannerAdLoaded",
  failed: "bannerAdFailedToLoad"
};
const interstitialEvent = {
  loaded: "interstitialAdLoaded",
  dismissed: "interstitialAdDismissed",
  failed: "interstitialAdFailedToLoad"
};

let plugin = null;
let ready = false;
let route = "";
let bannerUp = false;
let interstitialReady = false;
let preparing = false;
let lastShown = 0;
let shown = 0;

const canShowBanner = () =>
  adsConfig.enabled && store.s.onboarded && !store.s.pro && !NO_ADS.has(route);

async function setBannerSpace(px) {
  const h = Math.max(0, Math.min(120, Math.round(Number(px) || 0)));
  document.documentElement.style.setProperty("--ads-h", `${h}px`);
}

async function showBanner() {
  if (!ready || bannerUp || !canShowBanner()) return;
  try {
    await plugin.showBanner({
      adId: adsConfig.bannerId,
      adSize: "BANNER",
      position: "BOTTOM_CENTER",
      margin: 0,
      isTesting: adsConfig.testing,
      npa: adsConfig.npa
    });
    bannerUp = true;
    if (!document.documentElement.style.getPropertyValue("--ads-h")) await setBannerSpace(50);
  } catch { /* no fill / offline: keep the layout unchanged */ }
}

async function hideBanner() {
  if (!bannerUp) return;
  try { await plugin.hideBanner(); } catch { /* ignore */ }
  bannerUp = false;
  await setBannerSpace(0);
}

async function prepareInterstitial() {
  if (!ready || preparing || interstitialReady || store.s.pro) return;
  preparing = true;
  try {
    await plugin.prepareInterstitial({
      adId: adsConfig.interstitialId,
      isTesting: adsConfig.testing,
      npa: adsConfig.npa
    });
    interstitialReady = true;
  } catch { /* will retry on the next result */ } finally {
    preparing = false;
  }
}

/* Called after a result screen is shown. Never called on startup. */
export function maybeInterstitial() {
  if (!ready || !adsConfig.enabled || store.s.pro || !store.s.onboarded) return;
  const now = Date.now();
  if (!interstitialReady) { prepareInterstitial(); return; }
  if (shown >= adsConfig.maxPerSession) return;
  if (now - lastShown < adsConfig.minGapMs) return;
  lastShown = now;
  shown += 1;
  interstitialReady = false;
  plugin.showInterstitial().catch(() => {});
}

export function onRoute(name) {
  route = name || "";
  if (!ready) return;
  if (canShowBanner()) showBanner();
  else hideBanner();
}

export async function initAds() {
  const cap = globalThis.Capacitor;
  if (!cap?.isNativePlatform?.() || !cap.isNativePlatform()) return;
  plugin = cap.Plugins?.AdMob || null;
  if (!plugin || !adsConfig.enabled) return;

  try {
    await plugin.initialize({
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
      maxAdContentRating: "General"
    });
    ready = true;
  } catch { return; }

  /* GDPR / UK consent where Google requires it. No-op if unconfigured. */
  try {
    const info = await plugin.requestConsentInfo?.();
    if (info?.isConsentFormAvailable && info.status === "REQUIRED") {
      await plugin.showConsentForm?.();
    }
  } catch { /* continue with non-personalised requests */ }

  try { plugin.addListener?.(bannerEvent.size, (s) => setBannerSpace(s?.height || 50)); } catch {}
  try { plugin.addListener?.(interstitialEvent.dismissed, () => { prepareInterstitial(); }); } catch {}

  store.subscribe(() => { if (store.s.pro) hideBanner(); });
  prepareInterstitial();
  onRoute(route);
}
