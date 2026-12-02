const KEY = "verdant.state.v2";
const USAGE_KEY = "verdant.usage.v1";

/* Password hashing. The account lives on this device; we never store the
   password itself, only a salted PBKDF2-SHA256 digest. */
const PBKDF2_ITERATIONS = 150000;
const enc = new TextEncoder();

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password, saltBytes) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Secure storage is unavailable in this browser.");
  const key = await subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return b64(bits);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { hash: await derive(password, salt), salt: b64(salt) };
}

export async function verifyPassword(password, hash, salt) {
  if (!hash || !salt) return false;
  const got = await derive(password, unb64(salt));
  if (got.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}

/* Free users get exactly this many demo identifications on a fresh install.
   The counter lives in its own storage key so "Reset Verdant" cannot refill it. */
export const DEMO_LIMIT = 2;

const DEFAULT = {
  version: 2,
  onboarded: false,
  pro: false,
  account: { signedIn: false, email: "", name: "", createdAt: null, passHash: "", passSalt: "" },
  profile: { name: "", experience: "Curious beginner", interests: [] },
  settings: {
    apiKey: "",
    theme: "dark",
    units: "metric",
    notifications: false,
    reminderHour: 9
  },
  garden: [],
  scans: [],
  streak: { count: 0, last: null },
  createdAt: new Date().toISOString()
};

function readUsage() {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return { demoUsed: Math.max(0, Number(parsed?.demoUsed) || 0) };
  } catch {
    return { demoUsed: 0 };
  }
}
let usage = readUsage();

function writeUsage() {
  try { localStorage.setItem(USAGE_KEY, JSON.stringify(usage)); } catch { /* private mode */ }
}

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

class Store {
  constructor() {
    this.state = this.#load();
    this.listeners = new Set();
  }
  #load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT);
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT),
        ...parsed,
        account: { ...DEFAULT.account, ...(parsed.account || {}) },
        settings: { ...DEFAULT.settings, ...(parsed.settings || {}) },
        streak: { ...DEFAULT.streak, ...(parsed.streak || {}) }
      };
    } catch {
      return clone(DEFAULT);
    }
  }
  save() {
    this.state.version = 2;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch (e) {
      // Storage full: drop the oldest scan photos first, then retry.
      const scans = this.state.scans;
      for (let i = scans.length - 1; i >= 0 && i > scans.length - 8; i--) {
        if (scans[i].photo) scans[i].photo = null;
      }
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch { /* give up quietly */ }
    }
    this.listeners.forEach((fn) => { try { fn(this.state); } catch {} });
  }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  get s() { return this.state; }
  update(patch) { Object.assign(this.state, patch); this.save(); }

  setProfile(patch) { Object.assign(this.state.profile, patch); this.save(); }
  setSettings(patch) {
    Object.assign(this.state.settings, patch);
    this.applyTheme();
    this.save();
  }
  applyTheme() {
    document.documentElement.setAttribute("data-theme", this.state.settings.theme || "dark");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", this.state.settings.theme === "light" ? "#f4f8ef" : "#08120E");
  }

  finishOnboarding() { this.state.onboarded = true; this.save(); }
  unlockPro(v = true) { this.state.pro = v; this.save(); }

  setAccount(patch) {
    Object.assign(this.state.account, patch);
    this.save();
  }

  /* Create the on-device account. Async because of PBKDF2. */
  async createAccount({ name, email, password }) {
    const { hash, salt } = await hashPassword(password);
    this.state.account = {
      signedIn: true,
      email,
      name,
      createdAt: new Date().toISOString(),
      passHash: hash,
      passSalt: salt
    };
    this.state.profile.name = name;
    this.save();
    return this.state.account;
  }

  /* Verify an existing account. Returns { ok, reason }. */
  async signIn({ email, password }) {
    const a = this.state.account;
    if (!a.passHash || !a.passSalt) return { ok: false, reason: "no-account" };
    if ((a.email || "").toLowerCase() !== email.toLowerCase()) return { ok: false, reason: "no-match" };
    const ok = await verifyPassword(password, a.passHash, a.passSalt);
    if (!ok) return { ok: false, reason: "wrong-password" };
    a.signedIn = true;
    this.save();
    return { ok: true };
  }

  hasAccount() { return !!(this.state.account.passHash && this.state.account.passSalt); }

  signOut() {
    const a = this.state.account;
    this.state.account = {
      signedIn: false,
      email: a.email || "",
      name: a.name || "",
      createdAt: a.createdAt || null,
      passHash: a.passHash || "",
      passSalt: a.passSalt || ""
    };
    this.save();
  }

  demoUsed() { return usage.demoUsed; }
  demoLeft() { return Math.max(0, DEMO_LIMIT - usage.demoUsed); }
  useDemo() {
    usage = { demoUsed: usage.demoUsed + 1 };
    writeUsage();
    return this.demoLeft();
  }

  addPlant({ speciesId, nickname, photo = null, waterEveryDays = 7, lastWatered = null, ...extra }) {
    const plant = {
      id: uid(), speciesId, nickname, photo,
      addedAt: new Date().toISOString(),
      lastWatered: lastWatered || new Date().toISOString(),
      waterEveryDays,
      health: "Good",
      notes: [],
      careLog: [{ date: new Date().toISOString(), type: "added" }],
      ...extra
    };
    this.state.garden.unshift(plant);
    this.save();
    return plant;
  }
  getPlant(id) { return this.state.garden.find((p) => p.id === id); }
  updatePlant(id, patch) {
    const p = this.getPlant(id);
    if (!p) return;
    Object.assign(p, patch);
    this.save();
  }
  waterPlant(id) {
    const p = this.getPlant(id);
    if (!p) return;
    p.lastWatered = new Date().toISOString();
    p.careLog = p.careLog || [];
    p.careLog.unshift({ date: p.lastWatered, type: "water" });
    if (p.careLog.length > 40) p.careLog.length = 40;
    this.bumpStreak();
    this.save();
  }
  addNote(id, text) {
    const p = this.getPlant(id);
    if (!p) return;
    p.notes.unshift({ id: uid(), date: new Date().toISOString(), text });
    this.save();
  }
  deletePlant(id) {
    this.state.garden = this.state.garden.filter((p) => p.id !== id);
    this.save();
  }

  addScan(scan) {
    this.state.scans.unshift({ id: uid(), date: new Date().toISOString(), ...scan });
    if (this.state.scans.length > 24) this.state.scans.length = 24;
    this.bumpStreak();
    this.save();
  }

  bumpStreak() {
    const today = new Date().toDateString();
    const last = this.state.streak.last ? new Date(this.state.streak.last).toDateString() : null;
    if (last === today) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    this.state.streak.count = last === yesterday ? this.state.streak.count + 1 : 1;
    this.state.streak.last = new Date().toISOString();
  }

  duePlants() {
    return this.state.garden
      .map((p) => ({ p, ...waterStatus(p) }))
      .filter((x) => x.days <= 0 && !x.archived)
      .sort((a, b) => a.days - b.days);
  }
  allDue() { return this.duePlants(); }

  export() {
    const data = { app: "Verdant", exportedAt: new Date().toISOString(), state: this.state };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `verdant-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  reset() {
    localStorage.removeItem(KEY);
    this.state = clone(DEFAULT);
    this.applyTheme();
    this.save();
  }
}

export function daysBetween(a, b) {
  const d1 = new Date(a); d1.setHours(0, 0, 0, 0);
  const d2 = new Date(b); d2.setHours(0, 0, 0, 0);
  return Math.round((d2 - d1) / 86400000);
}

export function waterStatus(plant) {
  const every = plant.waterEveryDays || 7;
  const since = daysBetween(plant.lastWatered, new Date());
  const days = every - since;
  const pct = Math.max(0, Math.min(100, Math.round((since / every) * 100)));
  return { since, days, every, pct, due: days <= 0 };
}

export function fmtDate(iso, opts = {}) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", ...opts });
}
export function fmtRelative(iso) {
  const diff = daysBetween(iso, new Date());
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff > 1 && diff < 7) return `${diff} days ago`;
  return fmtDate(iso);
}
export function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export const store = new Store();
