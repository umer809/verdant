import { store } from "../store.js";
import { icon, esc, backBar, toast, openSheet, proBadge } from "../ui.js";

const PLANS = [
  {
    id: "yearly",
    name: "Yearly",
    price: "$29.99",
    per: "per year",
    note: "Just $2.50 a month",
    badge: "Best value",
    save: "Save 50%"
  },
  {
    id: "monthly",
    name: "Monthly",
    price: "$4.99",
    per: "per month",
    note: "Cancel whenever you like",
    badge: ""
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "$59.99",
    per: "one time",
    note: "Pay once. Keep it forever.",
    badge: "Yours forever"
  }
];

const FEATURES = [
  ["sparkles", "Unlimited identification", "No daily cap, no waiting. Identify every leaf you meet, as often as you like."],
  ["stethoscope", "Full diagnoses", "Every likely cause, a step-by-step treatment plan and a prevention checklist."],
  ["book", "Deep care plans", "Season-aware watering, feeding and repotting guidance for every plant you own."],
  ["bell", "Unlimited reminders", "Per-plant schedules that adapt when you water early or late."],
  ["download", "Backups & export", "Your garden is yours. Take a complete JSON backup whenever you want."],
  ["heart", "Support a small team", "No ads, no data brokers. Pro is how Verdant stays independent."]
];

function planCard(p, selected) {
  return `<button class="plan ${selected ? "plan--on" : ""}" data-plan="${p.id}" role="radio" aria-checked="${selected}">
    <span class="plan__radio">${selected ? icon("check") : ""}</span>
    <span class="plan__body">
      <span class="plan__top"><strong>${esc(p.name)}</strong>${p.badge ? `<em>${esc(p.badge)}</em>` : ""}</span>
      <span class="plan__note">${esc(p.note)}</span>
    </span>
    <span class="plan__price"><strong>${esc(p.price)}</strong><span>${esc(p.per)}</span></span>
  </button>`;
}

export function paywallScreen() {
  const pro = store.s.pro;

  return {
    html: `<div class="screen">
      ${backBar("Verdant Pro")}
      ${pro ? `
        <div class="pro-hero">
          <div class="pro-hero__glow"></div>
          <span class="pro-hero__mark">${icon("crown")}</span>
          <p class="eyebrow">Your membership</p>
          <h1>Pro is <em>active.</em></h1>
          <p>Every identification, diagnosis and care plan is unlocked. Thank you for keeping Verdant independent.</p>
          <div class="row" style="gap:8px;margin-top:16px">${proBadge()}<span class="pill">${icon("shield")} All features</span></div>
        </div>
        <div class="card card--flat" style="margin-top:16px;padding:16px">
          <div class="row row--between"><span class="small strong">Plan</span><span class="small muted">Local preview</span></div>
          <hr class="hr"/>
          <div class="row row--between"><span class="small strong">Billing</span><span class="small muted">Not connected in this build</span></div>
          <p class="tiny muted" style="margin-top:12px;line-height:1.55">This is a preview unlock stored on this device. When the app ships, purchases are handled by Google Play Billing and verified server-side.</p>
        </div>
        <a class="btn btn--secondary btn--block" href="#/settings" style="margin-top:14px">${icon("settings")} Back to settings</a>
      ` : `
        <div class="pro-hero">
          <div class="pro-hero__glow"></div>
          <span class="pro-hero__mark">${icon("crown")}</span>
          <p class="eyebrow">Verdant Pro</p>
          <h1>Grow without<br/><em>limits.</em></h1>
          <p>Unlimited identification, deeper diagnoses and care plans that actually keep up with your jungle.</p>
          <div class="row row--wrap" style="gap:7px;margin-top:16px">
            <span class="pill pill--accent">${icon("sparkles")} Unlimited IDs</span>
            <span class="pill">${icon("lock")} No ads ever</span>
            <span class="pill">${icon("shield")} Private by design</span>
          </div>
        </div>

        <div class="section-head"><h2>Everything in Pro</h2></div>
        <div class="pro-features">
          ${FEATURES.map(([ic, title, text]) => `<div class="pro-feature">
            <span class="pro-feature__icon">${icon(ic)}</span>
            <div><strong>${esc(title)}</strong><p>${esc(text)}</p></div>
          </div>`).join("")}
        </div>

        <div class="section-head"><h2>Choose a plan</h2><span class="tiny muted">Cancel anytime</span></div>
        <div class="stack" style="gap:9px" role="radiogroup" aria-label="Pro plans" id="plans">
          ${PLANS.map((p, i) => planCard(p, i === 0)).join("")}
        </div>

        <button class="btn btn--lg btn--block btn--glow" id="go-pro" style="margin-top:16px">${icon("crown")} Start 7-day free trial</button>
        <p class="tiny muted center" style="margin-top:10px;line-height:1.55">Then $29.99/year. Cancel before day 7 and you won't be charged.<br/>Prices shown are examples for this preview build.</p>

        <div class="notice" style="margin-top:16px">${icon("info")}<span><strong>Preview build.</strong> Google Play Billing is not connected yet, so nothing can be charged. You can unlock a local preview below to explore Pro.</span></div>

        <div class="stack" style="gap:9px;margin-top:16px">
          <button class="btn btn--ghost btn--block" id="restore">${icon("refresh")} Restore purchases</button>
          <a class="btn btn--ghost btn--block" href="#/settings">Not now</a>
        </div>

        <div class="pro-fine">
          <p><strong>Subscription terms.</strong> Payment is charged to your Google Play account at confirmation of purchase. The subscription renews automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel in Google Play &rsaquo; Subscriptions.</p>
          <p>Prices vary by country and are shown in your local currency at checkout. A free trial is available once per Google Play account.</p>
        </div>
      `}
    </div>`,
    mount(root) {
      if (pro) return;
      let selected = "yearly";
      const plans = root.querySelector("#plans");

      const paint = () => {
        plans?.querySelectorAll("[data-plan]").forEach((b) => {
          const on = b.dataset.plan === selected;
          b.classList.toggle("plan--on", on);
          b.setAttribute("aria-checked", String(on));
          const radio = b.querySelector(".plan__radio");
          if (radio) radio.innerHTML = on ? icon("check") : "";
        });
      };

      plans?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-plan]");
        if (!b) return;
        selected = b.dataset.plan;
        paint();
      });

      const plan = () => PLANS.find((p) => p.id === selected) || PLANS[0];

      root.querySelector("#go-pro")?.addEventListener("click", () => {
        const p = plan();
        openSheet(`<h2>Checkout isn't live yet</h2>
          <p class="sheet__sub">This build is ready for review, but Google Play Billing still needs a product ID and a verified backend. No card will be charged.</p>
          <div class="card card--flat" style="padding:14px;margin-bottom:14px">
            <div class="row row--between"><span class="small strong">${esc(p.name)} plan</span><strong>${esc(p.price)}</strong></div>
            <p class="tiny muted" style="margin-top:6px">${esc(p.per)} &middot; cancel anytime</p>
          </div>
          <button class="btn btn--block btn--lg" id="preview-pro">${icon("crown")} Unlock Pro preview on this device</button>
          <button class="btn btn--ghost btn--block" id="preview-cancel" style="margin-top:9px">Keep exploring free</button>
          <p class="tiny muted" style="margin-top:12px;line-height:1.55">This only flips a local flag for testing. It is not a purchase and cannot be restored on another device. See <strong>docs/BUILD_AND_RELEASE.md</strong> for the production billing plan.</p>`, (sheet, close) => {
          sheet.querySelector("#preview-cancel")?.addEventListener("click", close);
          sheet.querySelector("#preview-pro")?.addEventListener("click", () => {
            store.unlockPro(true);
            close();
            toast("Pro preview unlocked. Everything is open.");
            window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll: false } }));
          });
        });
      });

      root.querySelector("#restore")?.addEventListener("click", () => {
        openSheet(`<h2>Restore purchases</h2>
          <p class="sheet__sub">Google Play Billing isn't connected in this preview build, so there is nothing to restore yet. On the published app, this button queries Google Play for your active subscription.</p>
          <button class="btn btn--block" id="restore-close">Got it</button>`, (sheet, close) => {
          sheet.querySelector("#restore-close")?.addEventListener("click", close);
        });
      });
    },
    nav: ""
  };
}
