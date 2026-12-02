import { store, DEMO_LIMIT } from "../store.js";
import { resolveKey } from "../api.js";
import { PROXY_URL } from "../config.js";
import { icon, esc, brandBar, navBar, toast, openSheet, proBadge, refresh } from "../ui.js";
import { requestPermission } from "../notifications.js";

export function settingsScreen() {
  const s = store.s;
  const hasEngine = !!resolveKey(s.settings.apiKey) || !!PROXY_URL;
  const demoLeft = store.demoLeft();
  const name = s.account.name || s.profile.name || "Plant parent";
  const initial = (name || "V").trim().charAt(0).toUpperCase();
  const email = s.account.email || "";

  function accountSheet() {
    if (s.account.signedIn) {
      openSheet(`<h2>Your account</h2><p class="sheet__sub">Signed in on this device.</p>
        <div class="card card--flat" style="padding:15px;margin-bottom:14px">
          <div class="row" style="gap:12px"><span class="profile-avatar" style="width:44px;height:44px;font-size:16px">${esc(initial)}</span>
            <div><strong style="font-size:14px">${esc(name)}</strong><div class="tiny muted">${esc(email)}</div></div>
          </div>
        </div>
        <a class="btn btn--secondary btn--block" href="#/settings" id="acct-edit">${icon("edit")} Edit profile</a>
        <button class="btn btn--ghost btn--block" id="acct-out" style="margin-top:9px">${icon("back")} Sign out</button>`, (sheet, close) => {
        sheet.querySelector("#acct-edit")?.addEventListener("click", () => { close(); profileSheet(); });
        sheet.querySelector("#acct-out")?.addEventListener("click", () => {
          close();
          store.signOut();
          toast("Signed out. Your garden stays on this device.");
          refresh(false);
        });
      });
      return;
    }
    openSheet(`<h2>Save your account</h2>
      <p class="sheet__sub">Create an account to keep your garden and settings together — no ads, no tracking.</p>
      <a class="btn btn--block btn--lg" href="#/auth">${icon("mail")} Create an account</a>
      <button class="btn btn--ghost btn--block" id="acct-later" style="margin-top:9px">Maybe later</button>`, (sheet, close) => {
      sheet.querySelector("#acct-later")?.addEventListener("click", close);
    });
  }

  function profileSheet() {
    openSheet(`<h2>Your profile</h2><p class="sheet__sub">Used to personalise greetings and care tips.</p>
      <div class="field"><label for="pr-name">Name</label><input class="input" id="pr-name" maxlength="28" value="${esc(s.profile.name)}"/></div>
      <div class="field"><label>Experience</label>
        <div class="chips chips--wrap" id="pr-exp">${["Curious beginner", "Plant parent", "Green thumb"].map((e) => `<button class="chip ${s.profile.experience === e ? "chip--on" : ""}" data-exp="${esc(e)}">${esc(e)}</button>`).join("")}</div>
      </div>
      <button class="btn btn--block btn--lg" id="pr-save">${icon("check")} Save profile</button>`, (sheet, close) => {
      let exp = s.profile.experience;
      sheet.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => {
        exp = b.dataset.exp;
        sheet.querySelectorAll("[data-exp]").forEach((x) => x.classList.toggle("chip--on", x === b));
      }));
      sheet.querySelector("#pr-save")?.addEventListener("click", () => {
        store.setProfile({ name: sheet.querySelector("#pr-name").value.trim(), experience: exp });
        close(); toast("Profile saved."); refresh(false);
      });
    });
  }

  return {
    html: `<div class="screen">
      ${brandBar(`<a class="icon-btn" href="#/home" aria-label="Home">${icon("home")}</a>`)}
      <div class="profile-head">
        <button class="profile-avatar" id="account-btn" aria-label="Account">${esc(initial)}</button>
        <div class="grow">
          <h2 style="display:flex;align-items:center;gap:8px">${esc(name)} ${s.pro ? proBadge() : ""}</h2>
          <p>${email ? esc(email) : "Guest account"} · ${s.garden.length} plant${s.garden.length === 1 ? "" : "s"} · ${s.scans.length} scan${s.scans.length === 1 ? "" : "s"}</p>
        </div>
        <button class="icon-btn" id="edit-profile" aria-label="Edit profile">${icon("edit")}</button>
      </div>

      ${s.pro ? "" : `<a class="card card--accent tap" href="#/pro" style="display:flex;align-items:center;gap:13px;margin-bottom:18px;text-decoration:none">
        <span class="list-row__icon" style="background:rgba(184,240,74,.16);color:var(--accent)">${icon("crown")}</span>
        <div class="grow"><strong style="font-size:13.5px;color:var(--text)">Verdant Pro</strong><div class="tiny muted" style="margin-top:1px">Unlimited IDs, full diagnoses and deep care plans.</div></div>
        <span class="badge">${icon("arrow")} Upgrade</span>
      </a>`}

      <div class="settings-group">
        <h3>Identification</h3>
        <div class="settings-card">
          <div class="list-row" style="cursor:default">
            <span class="list-row__icon">${icon("sparkles")}</span>
            <span class="list-row__body"><span class="list-row__title">Verdant Vision</span><span class="list-row__sub">87,000+ species · identified in seconds</span></span>
            <span class="key-status ${hasEngine ? "" : "key-status--off"}"><span class="dot-live"></span>${hasEngine ? "Active" : "Demo"}</span>
          </div>
          <div class="list-row" style="cursor:default">
            <span class="list-row__icon">${icon("zap")}</span>
            <span class="list-row__body"><span class="list-row__title">Free demo scans</span><span class="list-row__sub">${s.pro ? "Unlimited on Pro" : `${demoLeft} of ${DEMO_LIMIT} left on this device`}</span></span>
            <span class="strong">${s.pro ? "∞" : demoLeft}</span>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <h3>Account</h3>
        <div class="settings-card">
          <button class="list-row" id="account-row" style="cursor:pointer">
            <span class="list-row__icon">${icon("users")}</span>
            <span class="list-row__body"><span class="list-row__title">${s.account.signedIn ? "Account" : "Create an account"}</span><span class="list-row__sub">${s.account.signedIn ? esc(s.account.email) : "Keep your garden, scans and settings together"}</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </button>
        </div>
      </div>

      <div class="settings-group">
        <h3>Care & reminders</h3>
        <div class="settings-card">
          <div class="list-row" style="cursor:default">
            <span class="list-row__icon">${icon("bell")}</span>
            <span class="list-row__body"><span class="list-row__title">Watering reminders</span><span class="list-row__sub">One gentle nudge per plant, per cycle</span></span>
            <label class="switch"><input type="checkbox" id="notif-toggle" ${s.settings.notifications ? "checked" : ""}/><span></span></label>
          </div>
          <div class="list-row" style="cursor:default">
            <span class="list-row__icon">${icon("clock")}</span>
            <span class="list-row__body"><span class="list-row__title">Reminder time</span><span class="list-row__sub">Local time on this device</span></span>
            <select class="select" id="reminder-hour" style="width:96px;min-height:38px;padding:6px 8px;font-size:13px">
              ${[7, 8, 9, 10, 12, 18, 20].map((h) => `<option value="${h}" ${s.settings.reminderHour === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}
            </select>
          </div>
          <div class="list-row" style="cursor:default">
            <span class="list-row__icon">${icon("flame")}</span>
            <span class="list-row__body"><span class="list-row__title">Care streak</span><span class="list-row__sub">Days in a row with a scan or watering</span></span>
            <span class="strong">${s.streak.count} day${s.streak.count === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <h3>Appearance</h3>
        <div class="settings-card" style="padding:12px">
          <div class="segmented" id="theme-seg">
            <button data-mode="dark" class="${s.settings.theme === "dark" ? "on" : ""}">${icon("moon")} Dark</button>
            <button data-mode="light" class="${s.settings.theme === "light" ? "on" : ""}">${icon("sun")} Light</button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <h3>Data</h3>
        <div class="settings-card">
          <button class="list-row" id="export-data">
            <span class="list-row__icon">${icon("download")}</span>
            <span class="list-row__body"><span class="list-row__title">Export my data</span><span class="list-row__sub">Download a JSON backup of your garden</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </button>
          <button class="list-row" id="reset-data">
            <span class="list-row__icon" style="color:var(--danger)">${icon("trash")}</span>
            <span class="list-row__body"><span class="list-row__title" style="color:var(--danger)">Reset Verdant</span><span class="list-row__sub">Delete all plants, scans and settings</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </button>
        </div>
      </div>

      <div class="settings-group">
        <h3>About</h3>
        <div class="settings-card">
          <a class="list-row" href="privacy.html" target="_blank" rel="noopener">
            <span class="list-row__icon">${icon("shield")}</span>
            <span class="list-row__body"><span class="list-row__title">Privacy policy</span><span class="list-row__sub">What we store, and what we never send</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </a>
          <button class="list-row" id="share-app">
            <span class="list-row__icon">${icon("share")}</span>
            <span class="list-row__body"><span class="list-row__title">Share Verdant</span><span class="list-row__sub">Tell a fellow plant person</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </button>
          <a class="list-row" href="#/about">
            <span class="list-row__icon">${icon("leaf")}</span>
            <span class="list-row__body"><span class="list-row__title">About Verdant</span><span class="list-row__sub">Version 1.1.0 · Made for plant people</span></span>
            <span class="list-row__chev">${icon("chevron")}</span>
          </a>
        </div>
      </div>

      <p class="tiny muted center" style="margin-top:22px;line-height:1.6">Verdant 1.1.0 · Care data curated from RHS and<br/>Missouri Botanical Garden guidance.<br/><br/>Know every leaf.</p>
    </div>`,
    mount(root) {
      root.querySelector("#edit-profile")?.addEventListener("click", profileSheet);
      root.querySelector("#account-btn")?.addEventListener("click", accountSheet);
      root.querySelector("#account-row")?.addEventListener("click", () => {
        if (s.account.signedIn) accountSheet();
        else location.hash = "#/auth";
      });

      root.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
        store.setSettings({ theme: b.dataset.mode });
        root.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === b));
        toast(b.dataset.mode === "dark" ? "Night garden on." : "Daylight mode on.");
      }));

      root.querySelector("#notif-toggle")?.addEventListener("change", async (e) => {
        if (e.target.checked) {
          const ok = await requestPermission();
          if (!ok) {
            e.target.checked = false;
            toast("Notifications are blocked. Enable them in Android settings.", "warn", 4000);
            return;
          }
          store.setSettings({ notifications: true });
          toast("Reminders on. We'll be gentle.");
        } else {
          store.setSettings({ notifications: false });
          toast("Reminders paused.");
        }
      });

      root.querySelector("#reminder-hour")?.addEventListener("change", (e) => {
        store.setSettings({ reminderHour: Number(e.target.value) });
        toast(`Reminders will arrive at ${String(e.target.value).padStart(2, "0")}:00.`);
      });

      root.querySelector("#export-data")?.addEventListener("click", () => {
        store.export();
        toast("Backup downloaded.");
      });

      root.querySelector("#reset-data")?.addEventListener("click", () => {
        openSheet(`<h2>Reset everything?</h2><p class="sheet__sub">This deletes every plant, scan, note and setting from this device. There is no undo.</p>
          <button class="btn btn--danger btn--block btn--lg" id="reset-yes">${icon("trash")} Delete all data</button>
          <button class="btn btn--ghost btn--block" id="reset-no" style="margin-top:9px">Cancel</button>`, (sheet, close) => {
          sheet.querySelector("#reset-no")?.addEventListener("click", close);
          sheet.querySelector("#reset-yes")?.addEventListener("click", () => {
            close();
            store.reset();
            toast("Verdant reset. Fresh soil.");
            setTimeout(() => { location.hash = "#/onboarding"; location.reload(); }, 300);
          });
        });
      });

      root.querySelector("#share-app")?.addEventListener("click", async () => {
        try {
          if (navigator.share) await navigator.share({ title: "Verdant", text: "Verdant — identify any plant, diagnose problems and never forget a watering." });
          else { await navigator.clipboard.writeText("Verdant — know every leaf."); toast("Copied to clipboard"); }
        } catch {}
      });
    },
    nav: "settings"
  };
}
