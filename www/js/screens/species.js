import { store } from "../store.js";
import { getSpecies, SPECIES } from "../data/species.js";
import { plantArt } from "../art.js";
import { photoFor } from "../data/photos.js";
import { icon, esc, backBar, careGrid, difficultyPill, speciesCard, toast, openSheet, emptyState } from "../ui.js";

export function speciesScreen({ id }) {
  const s = getSpecies(id);
  const isGeneric = s.id === "generic";
  const photo = photoFor(s.id);
  const related = SPECIES.filter((x) => x.group === s.group && x.id !== s.id).slice(0, 4);

  function addSheet() {
    openSheet(`<h2>Add ${esc(s.name)}</h2>
      <p class="sheet__sub">One plant now, a whole care plan automatically.</p>
      <div class="field"><label for="sp-name">Nickname</label><input class="input" id="sp-name" maxlength="32" value="${esc(s.name)}"/></div>
      <div class="field"><label for="sp-water">Watering rhythm</label>
        <select class="select" id="sp-water">${[2, 3, 5, 7, 10, 14, 21, 30].map((d) => `<option value="${d}" ${d === s.waterDays ? "selected" : ""}>Every ${d} day${d === 1 ? "" : "s"}</option>`).join("")}</select>
      </div>
      <button class="btn btn--block btn--lg" id="sp-add">${icon("plus")} Add to my garden</button>`, (sheet, close) => {
      sheet.querySelector("#sp-add")?.addEventListener("click", () => {
        const nickname = sheet.querySelector("#sp-name").value.trim() || s.name;
        const days = Number(sheet.querySelector("#sp-water").value) || s.waterDays;
        const plant = store.addPlant({ speciesId: s.id, nickname, waterEveryDays: days });
        close();
        toast(`${nickname} added to your garden.`);
        location.hash = `#/plant/${plant.id}`;
      });
    });
  }

  if (isGeneric) {
    return {
      html: `<div class="screen screen--plain">${backBar("Species")}
        ${emptyState("leaf", "Species not in the library", "This plant was identified but doesn't have an offline care guide yet. Use the general care plan on its plant page, or identify another photo.", `<a class="btn" href="#/identify">${icon("camera")} Identify a plant</a>`)}
      </div>`,
      mount() {}, nav: "explore"
    };
  }

  return {
    html: `<div class="screen">
      ${backBar("Species guide", `<button class="icon-btn" id="sp-share" aria-label="Share guide">${icon("share")}</button>`)}
      <div class="species-hero ${photo ? "species-hero--photo" : ""}">
        ${photo
          ? `<img src="${photo.src}" alt="${esc(photo.alt)}" decoding="async"/>
             <span class="species-hero__credit">Photo: ${esc(photo.credit)} · ${esc(photo.license)}</span>`
          : plantArt(s)}
        <div class="species-hero__tags">
          <span class="badge">${esc(s.group)}</span>
          <span class="badge badge--soft">${esc(s.family)}</span>
        </div>
      </div>
      <div class="species-title">
        <h1>${esc(s.name)}</h1>
        <p class="sci">${esc(s.sci)}</p>
      </div>
      <div class="row row--wrap" style="gap:7px;margin:12px 0 16px">
        ${difficultyPill(s.difficulty)}
        ${s.petSafe ? `<span class="pill pill--accent">${icon("heart")} Pet safe</span>` : `<span class="pill pill--danger">${icon("alert")} Toxic to pets</span>`}
        ${s.tags.map((t) => `<span class="pill pill--plain">${esc(t)}</span>`).join("")}
      </div>

      <p class="about-text">${esc(s.blurb)}</p>

      <div class="section-head"><h2>Care at a glance</h2></div>
      ${careGrid(s)}

      <div class="section-head"><h2>Key facts</h2></div>
      <div class="card card--flat" style="padding:4px 15px">
        <div class="fact-row"><span class="fact-row__icon">${icon("globe")}</span><div class="fact-row__body"><strong>Native range</strong><span>${esc(s.native)}</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon("droplet")}</span><div class="fact-row__body"><strong>Watering</strong><span>${esc(s.waterText)} · roughly every ${s.waterDays} days</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon("soil")}</span><div class="fact-row__body"><strong>Soil</strong><span>${esc(s.soil)}</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon(s.toxic ? "alert" : "heart")}</span><div class="fact-row__body"><strong>${s.toxic ? "Toxicity" : "Pet friendly"}</strong><span>${s.toxic ? "Toxic if chewed or eaten. Keep out of reach of pets and small children." : "Considered safe around pets and children."}</span></div></div>
      </div>

      <div class="section-head"><h2>How to keep it happy</h2></div>
      <div class="tip-list">
        ${s.tips.map((t, i) => `<div class="tip-item"><span class="num">${i + 1}</span><span>${esc(t)}</span></div>`).join("")}
      </div>

      <div class="section-head"><h2>Common problems</h2></div>
      <div class="card card--flat" style="padding:4px 15px">
        ${s.problems.map((p) => `<div class="fact-row"><span class="fact-row__icon" style="color:var(--warn)">${icon("alert")}</span><div class="fact-row__body"><span style="font-size:12.5px">${esc(p)}</span></div></div>`).join("")}
      </div>

      <button class="btn btn--lg btn--block btn--glow" id="sp-add-btn" style="margin-top:18px">${icon("plus")} Add to my garden</button>
      <a class="btn btn--ghost btn--block" href="#/diagnose" style="margin-top:9px">${icon("stethoscope")} Diagnose a problem</a>

      ${related.length ? `<div class="section-head"><h2>More ${esc(s.group.toLowerCase())}s</h2><a class="link" href="#/explore">Explore all</a></div>
        <div class="species-grid">${related.map(speciesCard).join("")}</div>` : ""}
      <div style="height:10px"></div>
    </div>`,
    mount(root) {
      root.querySelector("#sp-add-btn")?.addEventListener("click", addSheet);
      root.querySelector("#sp-share")?.addEventListener("click", async () => {
        const text = `${s.name} (${s.sci}) — ${s.waterText.toLowerCase()}, ${s.light.toLowerCase()}. Care guide in Verdant.`;
        try {
          if (navigator.share) await navigator.share({ title: s.name, text });
          else { await navigator.clipboard.writeText(text); toast("Guide copied to clipboard"); }
        } catch {}
      });
    },
    nav: "explore"
  };
}
