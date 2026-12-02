import { TYPES, searchSpecies } from "../data/species.js";
import { icon, esc, brandBar, navBar, speciesCard } from "../ui.js";

export function exploreScreen() {
  let q = "";
  let filter = "All";

  const grid = () => {
    const list = searchSpecies(q, filter);
    return list.length
      ? list.map(speciesCard).join("")
      : `<div style="grid-column:1/-1" class="empty"><div class="empty__art">${icon("search")}</div><h3>Nothing here yet</h3><p>Try a different name, or identify the plant from a photo.</p><a class="btn btn--sm" href="#/identify">${icon("camera")} Identify</a></div>`;
  };

  return {
    html: `<div class="screen">
      ${brandBar(`<a class="icon-btn" href="#/settings" aria-label="Settings">${icon("settings")}</a>`)}
      <div class="hero" style="padding-bottom:14px">
        <span class="eyebrow">Explore</span>
        <h1 style="margin-top:6px">The green<br/><em>library.</em></h1>
        <p>36 carefully written care guides — from monsteras to maples.</p>
      </div>

      <div class="search-wrap">
        ${icon("search")}
        <input id="ex-search" type="search" placeholder="Search species, family or trait…" autocomplete="off" aria-label="Search species"/>
        <button class="clear" id="ex-clear" aria-label="Clear search" style="display:none">${icon("close")}</button>
      </div>

      <div class="chips" id="ex-filters" style="margin-bottom:14px">
        ${TYPES.map((t) => `<button class="chip ${t === "All" ? "chip--on" : ""}" data-filter="${t}">${t}</button>`).join("")}
      </div>

      <p class="tiny muted" id="ex-count" style="margin:0 2px 10px">${searchSpecies().length} species</p>
      <div class="species-grid" id="ex-grid">${grid()}</div>

      <div class="card card--accent" style="margin-top:20px;padding:18px">
        <div class="row" style="gap:12px">
          <span class="list-row__icon" style="background:rgba(184,240,74,.14);color:var(--accent)">${icon("camera")}</span>
          <div class="grow"><strong style="font-size:13.5px">Met something new?</strong><div class="tiny muted" style="margin-top:2px">Identify it in seconds, then keep the guide forever.</div></div>
          <a class="icon-btn icon-btn--accent" href="#/identify" aria-label="Identify">${icon("arrow")}</a>
        </div>
      </div>
      <div style="height:8px"></div>
    </div>`,
    mount(root) {
      const input = root.querySelector("#ex-search");
      const clear = root.querySelector("#ex-clear");
      const gridEl = root.querySelector("#ex-grid");
      const count = root.querySelector("#ex-count");
      const update = () => {
        gridEl.innerHTML = grid();
        count.textContent = `${searchSpecies(q, filter).length} species`;
        clear.style.display = q ? "grid" : "none";
      };
      input?.addEventListener("input", (e) => { q = e.target.value; update(); });
      clear?.addEventListener("click", () => { q = ""; input.value = ""; update(); input.focus(); });
      root.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
        filter = b.dataset.filter;
        root.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("chip--on", x === b));
        update();
      }));
    },
    nav: "explore"
  };
}
