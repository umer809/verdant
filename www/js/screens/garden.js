import { store, waterStatus } from "../store.js";
import { getSpecies, searchSpecies } from "../data/species.js";
import { icon, esc, brandBar, navBar, plantThumb, speciesPhoto, toast, openSheet, emptyState, refresh } from "../ui.js";

function openAddSheet() {
  const renderList = (q = "") => {
    const list = searchSpecies(q).slice(0, 9);
    return list.length
      ? list.map((s) => `<button class="list-row" data-pick="${s.id}">
          <span class="list-row__icon" style="padding:0;overflow:hidden">${speciesPhoto(s)}</span>
          <span class="list-row__body"><span class="list-row__title">${esc(s.name)}</span><span class="list-row__sub">${esc(s.sci)} · ${esc(s.group)}</span></span>
          <span class="list-row__chev">${icon("plus")}</span>
        </button>`).join("")
      : `<p class="small muted center" style="padding:18px">No species match “${esc(q)}”. You can still identify it with a photo.</p>`;
  };

  openSheet(`<h2>Add a plant</h2>
    <p class="sheet__sub">Pick a species, or identify one you don't know.</p>
    <div class="input-group" style="margin-bottom:10px">
      <span class="icon">${icon("search")}</span>
      <input class="input" id="add-search" placeholder="Search 36 species…" autocomplete="off"/>
    </div>
    <div class="list" id="add-list">${renderList()}</div>
    <a class="btn btn--secondary btn--block" href="#/identify" style="margin-top:12px">${icon("camera")} Identify from a photo</a>`,
  (sheet, close) => {
    const list = sheet.querySelector("#add-list");
    sheet.querySelector("#add-search")?.addEventListener("input", (e) => {
      list.innerHTML = renderList(e.target.value);
    });
    list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick]");
      if (!btn) return;
      const s = getSpecies(btn.dataset.pick);
      sheet.innerHTML = `<div class="sheet__grip"></div>
        <div class="row" style="gap:13px;margin-bottom:16px">
          <span style="width:64px;height:64px;border-radius:18px;overflow:hidden;flex:none">${speciesPhoto(s)}</span>
          <div><h2 style="font-size:24px">${esc(s.name)}</h2><div class="small muted" style="font-style:italic">${esc(s.sci)}</div></div>
        </div>
        <div class="field"><label for="add-name">Nickname</label><input class="input" id="add-name" maxlength="32" value="${esc(s.name)}"/></div>
        <div class="field"><label for="add-water">Watering rhythm</label>
          <select class="select" id="add-water">${[...new Set([s.waterDays, 2, 3, 5, 7, 10, 14, 21, 30])].sort((a, b) => a - b).map((d) => `<option value="${d}" ${d === s.waterDays ? "selected" : ""}>Every ${d} day${d === 1 ? "" : "s"}</option>`).join("")}</select>
        </div>
        <button class="btn btn--block btn--lg" id="add-confirm">${icon("plus")} Add to garden</button>
        <button class="btn btn--ghost btn--block" id="add-cancel" style="margin-top:8px">Back</button>`;
      sheet.querySelector("#add-cancel")?.addEventListener("click", () => { close(); openAddSheet(); });
      sheet.querySelector("#add-confirm")?.addEventListener("click", () => {
        const nickname = sheet.querySelector("#add-name").value.trim() || s.name;
        const days = Number(sheet.querySelector("#add-water").value) || s.waterDays;
        const plant = store.addPlant({ speciesId: s.id, nickname, waterEveryDays: days });
        close();
        toast(`${nickname} added to your garden.`);
        location.hash = `#/plant/${plant.id}`;
      });
    });
  });
}

export function gardenScreen() {
  const plants = store.s.garden;
  const dueCount = store.duePlants().length;

  return {
    html: `<div class="screen">
      ${brandBar(`<button class="icon-btn icon-btn--accent" id="garden-add" aria-label="Add a plant">${icon("plus")}</button>`)}
      <div class="hero" style="padding-bottom:12px">
        <span class="eyebrow">My garden</span>
        <h1 style="margin-top:6px">${plants.length ? `${plants.length} plant${plants.length === 1 ? "" : "s"},<br/><em>one routine.</em>` : `Your indoor<br/><em>jungle.</em>`}</h1>
        <p>${plants.length ? (dueCount ? `${dueCount} plant${dueCount === 1 ? "" : "s"} need water today.` : "Everyone is watered and happy.") : "Add the plants you already own, or scan one you just met."}</p>
      </div>

      ${plants.length ? `<div class="garden-grid">
        ${plants.map((p) => {
          const sp = p.customName ? { ...getSpecies("generic"), name: p.customName, sci: p.customSci || "", art: getSpecies("generic").art } : getSpecies(p.speciesId);
          const st = waterStatus(p);
          return `<div class="plant-card">
            <a href="#/plant/${p.id}" style="display:block">
              <div class="plant-card__img">
                ${p.photo ? `<img src="${p.photo}" alt="${esc(p.nickname)}" loading="lazy"/>` : speciesPhoto(sp)}
                ${st.days <= 0 ? `<span class="badge ${st.days < 0 ? "badge--danger" : "badge--warn"} plant-card__due">${st.days < 0 ? `${Math.abs(st.days)}d late` : "Thirsty"}</span>` : ""}
              </div>
              <div class="plant-card__body">
                <strong>${esc(p.nickname)}</strong>
                <span>${esc(sp.name)}</span>
                <div class="plant-card__water">${icon("droplet")}<span class="tiny" style="color:inherit">${st.days > 0 ? `${st.days}d` : "Water"}</span>
                  <div class="meter"><span style="width:${st.pct}%"></span></div>
                </div>
              </div>
            </a>
            <button class="icon-btn icon-btn--sm" data-quick-water="${p.id}" aria-label="Water ${esc(p.nickname)}" style="position:absolute;right:8px;bottom:9px;background:var(--surface-2)">${icon("droplet")}</button>
          </div>`;
        }).join("")}
      </div>` : emptyState("garden", "No plants yet", "Add your first plant and Verdant will build a care rhythm around it.", `<button class="btn" id="garden-empty-add">${icon("plus")} Add a plant</button>`)}

      ${plants.length ? `<button class="btn btn--secondary btn--block" id="garden-add-2" style="margin-top:16px">${icon("plus")} Add another plant</button>` : ""}

      <div class="card card--accent" style="margin-top:20px;padding:16px;display:flex;gap:13px;align-items:center">
        <span class="list-row__icon" style="background:rgba(184,240,74,.15);color:var(--accent)">${icon("sparkles")}</span>
        <div class="grow"><strong style="font-size:13px">Not sure what you own?</strong><div class="tiny muted" style="margin-top:2px">One photo is all it takes.</div></div>
        <a class="icon-btn icon-btn--accent" href="#/identify" aria-label="Identify a plant">${icon("camera")}</a>
      </div>
    </div>`,
    mount(root) {
      ["#garden-add", "#garden-add-2", "#garden-empty-add"].forEach((sel) => {
        root.querySelector(sel)?.addEventListener("click", openAddSheet);
      });
      root.querySelectorAll("[data-quick-water]").forEach((b) => b.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = store.getPlant(b.dataset.quickWater);
        store.waterPlant(b.dataset.quickWater);
        toast(`${p?.nickname || "Plant"} watered.`);
        refresh();
      }));
    },
    nav: "garden"
  };
}
