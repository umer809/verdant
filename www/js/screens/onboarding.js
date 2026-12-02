import { store } from "../store.js";
import { plantArt } from "../art.js";
import { getSpecies } from "../data/species.js";
import { icon, esc, toast } from "../ui.js";
import { requestPermission } from "../notifications.js";

const EXPERIENCE = ["Curious beginner", "Plant parent", "Green thumb"];
const INTERESTS = ["Houseplants", "Flowers", "Herbs & veg", "Trees", "Succulents"];

export function onboardingScreen() {
  let step = 0;
  let name = store.s.profile.name || "";
  let exp = store.s.profile.experience || EXPERIENCE[0];
  let interests = new Set(store.s.profile.interests || ["Houseplants"]);
  let notify = store.s.settings.notifications;

  const art = (id, cls) => {
    const s = getSpecies(id);
    return `<div class="${cls}">${plantArt(s, { vignette: false })}</div>`;
  };

  function stepHTML() {
    if (step === 0) {
      return `<div class="onboard__art"><div class="onboard__glow"></div>${art("monstera", "onboard__ill")}</div>
        <div class="onboard__copy">
          <p class="eyebrow" style="margin-bottom:10px">AI plant identification</p>
          <h1>Know every<br/>leaf.</h1>
          <p>Point your camera at any plant, flower or tree. Verdant names it in seconds — then tells you exactly how to keep it alive.</p>
        </div>`;
    }
    if (step === 1) {
      const rows = [
        ["scan", "Identify in seconds", "87,000+ species, with offline care guides for the common ones."],
        ["stethoscope", "Diagnose problems", "Yellow leaves? Brown spots? Get a real treatment plan."],
        ["bell", "Never forget water", "Smart reminders based on species, season and soil."]
      ];
      return `<div class="onboard__art" style="min-height:220px"><div class="onboard__glow" style="width:210px;height:210px"></div>${art("pothos", "onboard__ill")}</div>
        <div class="onboard__copy" style="text-align:left;margin-bottom:16px">
          <h1 style="font-size:34px">Care that<br/>keeps up.</h1>
          <p style="margin:0;max-width:none">One calm place for every plant you own — and every plant you're about to meet.</p>
        </div>
        <div class="stack" style="gap:14px;margin-bottom:20px">
          ${rows.map(([i, t, d]) => `<div class="row" style="align-items:flex-start;gap:12px">
            <span class="list-row__icon">${icon(i)}</span>
            <div><strong style="font-size:13.5px">${esc(t)}</strong><div class="small muted" style="margin-top:2px;line-height:1.45">${esc(d)}</div></div>
          </div>`).join("")}
        </div>`;
    }
    return `<div class="onboard__art" style="min-height:150px;margin-bottom:6px">
        <div class="onboard__glow" style="width:180px;height:180px"></div>${art("calathea", "onboard__ill")}
      </div>
      <div class="onboard__copy" style="text-align:left">
        <h1 style="font-size:34px">Make it yours.</h1>
        <p style="margin:0;max-width:none">A little context helps us tailor care tips and reminders.</p>
      </div>
      <div class="field">
        <label for="ob-name">What should we call you?</label>
        <input class="input" id="ob-name" maxlength="28" placeholder="Your name (optional)" value="${esc(name)}" autocomplete="given-name" />
      </div>
      <div class="field">
        <label>Your experience</label>
        <div class="chips chips--wrap" id="ob-exp">
          ${EXPERIENCE.map((e) => `<button class="chip ${exp === e ? "chip--on" : ""}" data-exp="${esc(e)}">${esc(e)}</button>`).join("")}
        </div>
      </div>
      <div class="field">
        <label>What are you growing?</label>
        <div class="chips chips--wrap" id="ob-int">
          ${INTERESTS.map((e) => `<button class="chip ${interests.has(e) ? "chip--on" : ""}" data-int="${esc(e)}">${esc(e)}</button>`).join("")}
        </div>
      </div>
      <div class="card card--flat" style="padding:14px 15px;display:flex;align-items:center;gap:12px">
        <span class="list-row__icon">${icon("bell")}</span>
        <div class="grow"><strong style="font-size:12.5px">Watering reminders</strong><div class="tiny muted">A gentle nudge, never a guilt trip.</div></div>
        <label class="switch"><input type="checkbox" id="ob-notify" ${notify ? "checked" : ""}/><span></span></label>
      </div>`;
  }

  function mount(root) {
    const stage = root.querySelector(".onboard");
    const draw = () => {
      stage.innerHTML = `
        <button class="onboard__skip" data-skip>Skip</button>
        <div id="ob-body" style="display:flex;flex-direction:column;flex:1">${stepHTML()}</div>
        <div class="onboard__foot">
          <div class="dots">${[0, 1, 2].map((i) => `<span class="${i === step ? "on" : ""}"></span>`).join("")}</div>
          <button class="btn btn--lg btn--block btn--glow" data-next>${step === 2 ? "Create your account" : "Continue"} ${icon("arrow")}</button>
          ${step === 2 ? "" : `<button class="btn btn--ghost btn--block" data-skip style="height:44px">I'll explore first</button>`}
        </div>`;
      bind();
    };

    const finish = async (skipped = false) => {
      if (!skipped) {
        store.setProfile({ name: name.trim(), experience: exp, interests: [...interests] });
      }
      if (notify) {
        const ok = await requestPermission();
        store.setSettings({ notifications: ok });
        if (!ok) toast("Reminders need notification permission — you can enable it in Settings.", "warn", 4000);
      }
      if (skipped) {
        store.finishOnboarding();
        location.hash = "#/home";
        return;
      }
      store.finishOnboarding();
      location.hash = "#/auth";
    };

    function bind() {
      stage.querySelectorAll("[data-skip]").forEach((b) => b.addEventListener("click", () => finish(true)));
      stage.querySelector("[data-next]")?.addEventListener("click", () => {
        churn();
        if (step < 2) { step++; draw(); return; }
        finish(false);
      });
      const n = stage.querySelector("#ob-name");
      if (n) n.addEventListener("input", (e) => { name = e.target.value; });
      stage.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => {
        exp = b.dataset.exp;
        stage.querySelectorAll("[data-exp]").forEach((x) => x.classList.toggle("chip--on", x === b));
      }));
      stage.querySelectorAll("[data-int]").forEach((b) => b.addEventListener("click", () => {
        const key = b.dataset.int;
        if (interests.has(key)) interests.delete(key); else interests.add(key);
        b.classList.toggle("chip--on", interests.has(key));
      }));
      const nf = stage.querySelector("#ob-notify");
      if (nf) nf.addEventListener("change", (e) => { notify = e.target.checked; });
    }

    function churn() {
      const n = stage.querySelector("#ob-name");
      if (n) name = n.value;
    }

    draw();
  }

  return { html: `<div class="onboard"></div>`, mount, bare: true };
}
