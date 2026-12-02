import { store, fmtDate } from "../store.js";
import { runtime } from "../runtime.js";
import { SYMPTOMS, diagnose } from "../data/diseases.js";
import { fileToImage } from "../api.js";
import { getSpecies } from "../data/species.js";
import { icon, esc, brandBar, backBar, navBar, toast, openSheet, severityPill, emptyState, speciesPhoto } from "../ui.js";

const CONTEXTS = [
  ["overwatered", "Soil stays wet"],
  ["underwatered", "Soil dries fast"],
  ["dark", "Low light spot"],
  ["bright", "Direct sun"],
  ["rootbound", "Recently repotted"],
  ["cold", "Cold draught"]
];

export function diagnoseScreen() {
  const photo = runtime.diagPhoto;
  const chosen = new Set();
  const ctx = new Set();

  return {
    html: `<div class="screen">
      ${brandBar(`<a class="icon-btn" href="#/settings" aria-label="Settings">${icon("settings")}</a>`)}
      <div class="hero" style="padding-bottom:14px">
        <span class="eyebrow">Diagnose</span>
        <h1 style="margin-top:6px">Something<br/><em>wrong?</em></h1>
        <p>Tell us what you see. Our offline plant doctor narrows down the likely cause and builds a treatment plan.</p>
      </div>

      <input type="file" id="dg-file" accept="image/*" class="sr-only"/>
      <div class="photo-pick">
        <button class="photo-pick__btn ${photo ? "photo-pick__btn--filled" : ""}" id="dg-photo" style="flex:1.4">
          ${photo ? `<img src="${photo}" alt="Plant symptom"/>` : `${icon("camera")}<span>Add a photo</span><span class="tiny" style="opacity:.7;font-weight:400">optional</span>`}
        </button>
        <div class="card card--flat" style="flex:1;padding:12px;display:flex;flex-direction:column;justify-content:center;gap:3px">
          <span class="tiny muted">Photos help you</span>
          <strong style="font-size:12px">compare changes</strong>
          <span class="tiny muted">Diagnosis uses your answers below.</span>
        </div>
      </div>

      <div class="section-head"><h2>What do you see?</h2><span class="tiny muted" id="dg-count">0 selected</span></div>
      <div class="symptom-grid" id="dg-symptoms">
        ${SYMPTOMS.map((s) => `<button class="symptom" data-symptom="${s.id}"><span class="box">${icon("check")}</span><span>${esc(s.label)}</span></button>`).join("")}
      </div>

      <div class="section-head"><h2>Anything else?</h2></div>
      <div class="chips chips--wrap" id="dg-context">
        ${CONTEXTS.map(([k, l]) => `<button class="chip" data-ctx="${k}">${esc(l)}</button>`).join("")}
      </div>

      <button class="btn btn--lg btn--block btn--glow" id="dg-go" style="margin-top:20px" disabled>${icon("stethoscope")} Diagnose my plant</button>
      <div class="notice" style="margin-top:14px">${icon("info")}<span>Verdant's plant doctor is a curated expert system, not a lab test. For edible crops or high-value plants, confirm with a local extension service.</span></div>
    </div>`,
    mount(root) {
      const file = root.querySelector("#dg-file");
      const go = root.querySelector("#dg-go");
      const count = root.querySelector("#dg-count");

      root.querySelector("#dg-photo")?.addEventListener("click", () => file.click());
      file?.addEventListener("change", async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          runtime.diagPhoto = await fileToImage(f, 900, 0.7);
          window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll: true } }));
        } catch { toast("Could not read that photo", "warn"); }
      });

      root.querySelectorAll("[data-symptom]").forEach((b) => b.addEventListener("click", () => {
        const id = b.dataset.symptom;
        if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
        b.classList.toggle("symptom--on", chosen.has(id));
        count.textContent = `${chosen.size} selected`;
        go.disabled = chosen.size === 0;
      }));

      root.querySelectorAll("[data-ctx]").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.ctx;
        if (ctx.has(k)) ctx.delete(k); else ctx.add(k);
        b.classList.toggle("chip--on", ctx.has(k));
      }));

      go?.addEventListener("click", () => {
        const symptoms = [...chosen];
        const context = Object.fromEntries([...ctx].map((k) => [k, true]));
        const items = diagnose(symptoms, context);
        if (!items) { toast("Pick at least one symptom", "warn"); return; }
        runtime.setDiagnosis({ items, photo: runtime.diagPhoto, symptoms, context, date: new Date().toISOString() });
        location.hash = "#/diagnosis";
      });
    },
    nav: "diagnose"
  };
}

export function diagnosisScreen() {
  const d = runtime.diagnosis;
  if (!d) {
    return {
      html: `<div class="screen screen--plain">${backBar("Diagnosis")}${emptyState("stethoscope", "No diagnosis yet", "Answer a few questions about your plant and we'll build a treatment plan.", `<a class="btn" href="#/diagnose">${icon("stethoscope")} Start a diagnosis</a>`)}</div>`,
      mount() {}, nav: "diagnose"
    };
  }
  const top = d.items[0];
  const others = d.items.slice(1);

  return {
    html: `<div class="screen">
      ${backBar("Diagnosis", `<button class="icon-btn" id="dg-share" aria-label="Share diagnosis">${icon("share")}</button>`)}
      <div class="diagnosis-hero">
        <span class="eyebrow" style="color:rgba(255,255,255,.6)">Most likely · ${top.match}% match</span>
        <h1>${esc(top.name)}</h1>
        <p>${esc(top.summary)}</p>
        <div class="row" style="gap:7px;margin-top:14px">
          ${severityPill(top.level)}
          <span class="pill" style="background:rgba(255,255,255,.08)">${icon("bug")}${esc(top.category)}</span>
          <span class="pill" style="background:rgba(255,255,255,.08)">${icon("calendar")}${fmtDate(d.date)}</span>
        </div>
      </div>

      ${d.photo ? `<div class="card card--flat" style="padding:0;overflow:hidden;margin-top:14px"><img src="${d.photo}" alt="Diagnosed plant" style="width:100%;max-height:240px;object-fit:cover"/></div>` : ""}

      <div class="section-head"><h2>Likely causes</h2></div>
      <div class="card card--flat" style="padding:4px 15px">
        ${top.causes.map((c) => `<div class="fact-row"><span class="fact-row__icon" style="color:var(--warn)">${icon("alert")}</span><div class="fact-row__body"><span style="font-size:12.5px">${esc(c)}</span></div></div>`).join("")}
      </div>

      <div class="section-head"><h2>Treatment plan</h2><span class="tiny muted">${top.steps.length} steps</span></div>
      <div class="card card--flat" style="padding:6px 16px">
        ${top.steps.map((s) => `<div class="treatment-step"><span class="when">${esc(s.when)}</span><p>${esc(s.text)}</p></div>`).join("")}
      </div>

      <div class="section-head"><h2>Prevent it returning</h2></div>
      <div class="row row--wrap" style="gap:8px">
        ${top.prevention.map((p) => `<span class="pill">${icon("shield")}${esc(p)}</span>`).join("")}
      </div>

      ${others.length ? `<div class="section-head"><h2>Also possible</h2></div>
        <div class="stack" style="gap:8px">
          ${others.map((o) => `<div class="card card--flat" style="padding:13px 14px">
            <div class="row row--between"><strong style="font-size:13px">${esc(o.name)}</strong><span class="small muted">${o.match}%</span></div>
            <p class="tiny muted" style="margin-top:4px;line-height:1.45">${esc(o.summary)}</p>
            <div class="meter" style="margin-top:8px"><span style="width:${o.match}%"></span></div>
          </div>`).join("")}
        </div>` : ""}

      <div class="stack" style="gap:9px;margin-top:18px">
        <button class="btn btn--lg btn--block btn--glow" id="dg-save">${icon("book")} Save to a plant journal</button>
        <a class="btn btn--secondary btn--block" href="#/diagnose" id="dg-again">${icon("refresh")} Diagnose again</a>
        <a class="btn btn--ghost btn--block" href="#/identify">${icon("camera")} Identify this plant</a>
      </div>
      <p class="tiny muted center" style="margin-top:14px">General guidance, not a substitute for professional horticultural or veterinary advice.</p>
    </div>`,
    mount(root) {
      root.querySelector("#dg-again")?.addEventListener("click", () => {
        runtime.diagPhoto = null;
        runtime.clearDiagnosis();
      });
      root.querySelector("#dg-share")?.addEventListener("click", async () => {
        const text = `${top.name} (${top.match}% match) — ${top.summary}`;
        try {
          if (navigator.share) await navigator.share({ title: "Plant diagnosis", text });
          else { await navigator.clipboard.writeText(text); toast("Diagnosis copied to clipboard"); }
        } catch {}
      });
      root.querySelector("#dg-save")?.addEventListener("click", () => {
        if (!store.s.garden.length) {
          openSheet(`<h2>No plants yet</h2><p class="sheet__sub">Add a plant first and we'll attach this diagnosis to its journal.</p>
            <a class="btn btn--block" href="#/garden" id="to-garden">${icon("plus")} Go to my garden</a>`, (s, c) => {
            s.querySelector("#to-garden")?.addEventListener("click", c);
          });
          return;
        }
        openSheet(`<h2>Save diagnosis</h2><p class="sheet__sub">Which plant is this about?</p>
          <div class="list">${store.s.garden.map((p) => {
            const sp = getSpecies(p.speciesId);
            return `<button class="list-row" data-plant="${p.id}">
              <span class="list-row__icon" style="padding:0;overflow:hidden">${p.photo ? `<img src="${p.photo}" style="width:100%;height:100%;object-fit:cover"/>` : speciesPhoto(sp)}</span>
              <span class="list-row__body"><span class="list-row__title">${esc(p.nickname)}</span><span class="list-row__sub">${esc(sp.name)}</span></span>
              <span class="list-row__chev">${icon("chevron")}</span>
            </button>`;
          }).join("")}</div>`, (sheet, close) => {
          sheet.querySelectorAll("[data-plant]").forEach((b) => b.addEventListener("click", () => {
            const p = store.getPlant(b.dataset.plant);
            store.addNote(p.id, `Diagnosis: ${top.name} (${top.match}% match). Plan: ${top.steps[0].text}`);
            close();
            toast(`Saved to ${p.nickname}'s journal.`);
          }));
        });
      });
    },
    nav: "diagnose"
  };
}
