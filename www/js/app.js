import { store } from "./store.js";
import { navBar, closeSheet, goBack, scrollTop } from "./ui.js";
import { syncReminders } from "./notifications.js";
import { initAds, onRoute, maybeInterstitial } from "./ads.js";

import { onboardingScreen } from "./screens/onboarding.js";
import { authScreen } from "./screens/auth.js";
import { homeScreen } from "./screens/home.js";
import { identifyScreen } from "./screens/identify.js";
import { resultScreen } from "./screens/result.js";
import { gardenScreen } from "./screens/garden.js";
import { plantScreen } from "./screens/plant.js";
import { exploreScreen } from "./screens/explore.js";
import { speciesScreen } from "./screens/species.js";
import { diagnoseScreen, diagnosisScreen } from "./screens/diagnose.js";
import { settingsScreen } from "./screens/settings.js";
import { paywallScreen } from "./screens/paywall.js";
import { aboutScreen } from "./screens/about.js";

const SCREENS = {
  onboarding: { make: onboardingScreen, bare: true, public: true },
  auth: { make: authScreen, bare: true, public: true },
  home: { make: homeScreen },
  identify: { make: identifyScreen },
  result: { make: resultScreen },
  garden: { make: gardenScreen },
  plant: { make: plantScreen },
  explore: { make: exploreScreen },
  species: { make: speciesScreen },
  diagnose: { make: diagnoseScreen },
  diagnosis: { make: diagnosisScreen },
  settings: { make: settingsScreen },
  pro: { make: paywallScreen },
  about: { make: aboutScreen, public: true }
};

const PARAM_ROUTES = new Set(["plant", "species"]);
const app = document.getElementById("app");

let lastScroll = 0;
let currentName = "";
let renderToken = 0;

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "").split("?")[0];
  const parts = raw.split("/").filter(Boolean);
  const name = (parts[0] || "home").toLowerCase();
  const id = parts.slice(1).join("/");
  return { name, params: PARAM_ROUTES.has(name) ? { id: decodeURIComponent(id) } : {} };
}

function guard(name) {
  const def = SCREENS[name];
  if (!def) return true;
  if (!store.s.onboarded && !def.public) {
    location.replace("#/onboarding");
    return false;
  }
  return true;
}

function render({ keepScroll = false, hashChange = false } = {}) {
  const { name, params } = parseRoute();
  if (!guard(name)) return;

  const def = SCREENS[name] || SCREENS.home;
  const token = ++renderToken;
  let screen;
  try {
    screen = def.make(params);
  } catch (err) {
    console.error("Screen failed to render:", name, err);
    screen = {
      html: `<div class="screen screen--plain">
        <div class="empty">
          <div class="empty__art"></div>
          <h3>Something went wrong</h3>
          <p>Verdant hit an unexpected error on this screen.</p>
          <a class="btn" href="#/home">Back to home</a>
        </div>
      </div>`,
      mount() {}
    };
  }

  if (token !== renderToken) return;

  app.innerHTML = screen.html + (screen.nav ? navBar(screen.nav) : "");
  currentName = name;

  if (typeof screen.mount === "function") {
    try {
      screen.mount(app);
    } catch (err) {
      console.error("Screen mount failed:", name, err);
    }
  }

  const y = keepScroll ? lastScroll : 0;
  requestAnimationFrame(() => {
    if (token !== renderToken) return;
    window.scrollTo({ top: y, left: 0, behavior: "auto" });
  });

  if (!keepScroll && hashChange) scrollTop();
  document.documentElement.setAttribute("data-screen", name);
  onRoute(name);
  if (hashChange && (name === "result" || name === "diagnosis")) maybeInterstitial();
}

/* ---------- boot ---------- */
store.applyTheme();
initAds();

if (!location.hash || location.hash === "#" || location.hash === "#/") {
  location.replace(store.s.onboarded ? "#/home" : "#/onboarding");
} else {
  render();
}

/* Hide the splash once the first screen has painted. */
const splash = document.getElementById("splash");
if (splash) {
  setTimeout(() => {
    splash.classList.add("splash--out");
    setTimeout(() => splash.remove(), 650);
  }, 650);
}

/* ---------- navigation ---------- */
window.addEventListener("hashchange", () => {
  closeSheet();
  render({ hashChange: true });
});

window.addEventListener("verdant:refresh", (e) => {
  const keepScroll = e.detail?.keepScroll !== false;
  if (keepScroll) lastScroll = window.scrollY;
  closeSheet();
  render({ keepScroll });
});

document.addEventListener("click", (e) => {
  const back = e.target.closest("[data-back]");
  if (back) {
    e.preventDefault();
    goBack();
  }
});

/* Android hardware back: step through app history, then leave. */
const nativeApp = globalThis.Capacitor?.Plugins?.App;
if (nativeApp?.addListener) {
  nativeApp.addListener("backButton", () => {
    const root = ["#/home", "#/onboarding", "#/"];
    if (root.includes(location.hash) || !location.hash) {
      if (nativeApp.exitApp) nativeApp.exitApp();
    } else {
      history.back();
    }
  });
}

/* ---------- reminders ---------- */
let reminderTimer = null;
function scheduleSync() {
  if (!store.s.settings.notifications) return;
  clearTimeout(reminderTimer);
  reminderTimer = setTimeout(() => {
    syncReminders(store.s.garden, store.s.settings.reminderHour).catch(() => {});
  }, 900);
}

store.subscribe(() => {
  if (currentName) scheduleSync();
});
if (store.s.settings.notifications && store.s.garden.length) scheduleSync();

/* Expose a tiny debug surface without leaking state mutation. */
globalThis.Verdant = {
  version: "1.1.0",
  route: () => currentName,
  screens: Object.keys(SCREENS)
};
