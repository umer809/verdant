import { store, waterStatus, greeting } from "../store.js";
import { getSpecies, plantOfDay } from "../data/species.js";
import { plantArt } from "../art.js";
import { icon, esc, brandBar, navBar, plantThumb, speciesPhoto, careTile, toast, refresh } from "../ui.js";

function dueLabel(st) {
  if (st.days < 0) return `${Math.abs(st.days)} day${Math.abs(st.days) === 1 ? "" : "s"} overdue`;
  if (st.days === 0) return "Thirsty today";
  return `Water in ${st.days} day${st.days === 1 ? "" : "s"}`;
}

function seasonalTip() {
  const m = new Date().getMonth();
  const tips = [
    ["Slow season", "Most houseplants rest in winter. Water less, skip fertiliser and let the light do the work."],
    ["Waking up", "Days are lengthening. Resume feeding and check who needs a bigger pot before growth takes off."],
    ["Growing fast", "Active growth season. Feed every 2–4 weeks and water when the top layer dries."],
    ["Heat check", "Hot spells dry pots fast. Move plants back from south-facing glass and water in the morning."],
    ["Golden hour", "Light is softening. Rotate pots a quarter turn each week so every side gets its share."],
    ["Rest & reflect", "Growth slows again. Ease off the feed and watch for pests moving indoors with the cold."]
  ];
  const i = m <= 1 ? 0 : m <= 3 ? 1 : m <= 6 ? 2 : m <= 8 ? 3 : m <= 10 ? 4 : 5;
  return tips[i];
}

export function homeScreen() {
  const s = store.s;
  const due = store.duePlants();
  const garden = s.garden;
  const nextUp = garden
    .map((p) => ({ p, st: waterStatus(p) }))
    .sort((a, b) => a.st.days - b.st.days)[0];
  const name = s.profile.name ? esc(s.profile.name.split(" ")[0]) : "plant parent";
  const tip = seasonalTip();
  const pod = plantOfDay();
  const streak = s.streak.count;

  const careSection = due.length
    ? `<div class="section-head"><h2>Today's care</h2><a class="link" href="#/garden">All plants ${icon("chevron")}</a></div>
       <div class="stack" style="gap:9px">
         ${due.slice(0, 4).map(({ p, ...st }) => {
           const sp = getSpecies(p.speciesId);
           return `<div class="card card--flat care-card ${st.days <= 0 ? "care-card--due" : ""}" style="padding:12px">
             ${plantThumb(p, sp, "care-card__thumb")}
             <div class="care-card__body"><strong>${esc(p.nickname)}</strong><span>${esc(sp.name)} · ${dueLabel(st)}</span></div>
             <button class="care-card__water" data-water="${p.id}" aria-label="Water ${esc(p.nickname)}">${icon("droplet")}</button>
           </div>`;
         }).join("")}
       </div>`
    : garden.length
      ? `<div class="section-head"><h2>Today's care</h2><a class="link" href="#/garden">All plants ${icon("chevron")}</a></div>
         <div class="card card--flat care-card" style="padding:13px">
           <span class="list-row__icon" style="width:42px;height:42px;color:var(--accent)">${icon("check")}</span>
           <div class="care-card__body"><strong>Everyone's happy</strong><span>${nextUp ? `Next drink: ${esc(nextUp.p.nickname)} in ${Math.max(0, nextUp.st.days)} day${nextUp.st.days === 1 ? "" : "s"}` : "No plants yet"}</span></div>
           <a class="icon-btn icon-btn--sm" href="#/garden" aria-label="Open garden">${icon("chevron")}</a>
         </div>`
      : "";

  const scans = s.scans.filter((x) => x.photo || x.speciesId).slice(0, 6);

  return {
    html: `<div class="screen">
      ${brandBar(`<div class="row" style="gap:8px">
        ${streak ? `<span class="streak">${icon("flame")}${streak} day${streak === 1 ? "" : "s"}</span>` : ""}
        <a class="icon-btn" href="#/settings" aria-label="Settings">${icon("settings")}</a>
      </div>`)}
      <div class="hero">
        <p class="eyebrow" style="margin-bottom:7px">${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1>${greeting()},<br/><em>${name}.</em></h1>
        <p>${garden.length ? `${garden.length} plant${garden.length === 1 ? "" : "s"} in your care · ${due.length ? `${due.length} need${due.length === 1 ? "s" : ""} attention` : "all watered and happy"}` : "Let's meet your first plant."}</p>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>${garden.length}</strong>
            <span>${icon("garden")} In care</span>
          </div>
          <div class="hero-stat ${due.length ? "hero-stat--due" : ""}">
            <strong>${due.length}</strong>
            <span>${icon("droplet")} Need water</span>
          </div>
          <div class="hero-stat">
            <strong>${streak}</strong>
            <span>${icon("flame")} Day streak</span>
          </div>
        </div>
      </div>

      ${careSection}

      <a class="identify-card tap" style="display:flex;margin-top:14px" href="#/identify">
        <div class="identify-card__art">${plantArt(getSpecies("monstera"))}</div>
        <div style="position:relative;z-index:2">
          <span class="identify-card__eyebrow">${icon("sparkles")} AI identification</span>
          <h2>What's this<br/>plant?</h2>
          <p>One photo. Name, care plan and a health check.</p>
        </div>
        <span class="btn">${icon("camera")} Identify now</span>
      </a>

      <div class="quick-grid">
        <a class="quick tap" href="#/diagnose"><span class="quick__icon">${icon("stethoscope")}</span><strong>Diagnose</strong><span>Something wrong?</span></a>
        <a class="quick tap" href="#/garden"><span class="quick__icon">${icon("garden")}</span><strong>My garden</strong><span>${garden.length} plant${garden.length === 1 ? "" : "s"}</span></a>
        <a class="quick tap" href="#/explore"><span class="quick__icon">${icon("book")}</span><strong>Explore</strong><span>36 species</span></a>
      </div>

      ${scans.length ? `<div class="section-head"><h2>Recent finds</h2><a class="link" href="#/identify">Scan again</a></div>
        <div class="scan-strip">
          ${scans.map((x) => {
            const sp = x.speciesId ? getSpecies(x.speciesId) : null;
            return `<a class="scan-tile" href="${sp ? `#/species/${sp.id}` : "#/identify"}">
              <div class="scan-tile__img">${x.photo ? `<img src="${x.photo}" alt="${esc(x.name)}" loading="lazy"/>` : sp ? speciesPhoto(sp) : ""}</div>
              <strong>${esc(x.name)}</strong><span>${Math.round((x.score || 0) * 100)}% match</span>
            </a>`;
          }).join("")}
        </div>` : ""}

      <div class="section-head"><h2>Plant of the day</h2><a class="link" href="#/explore">Browse all</a></div>
      <a class="card plant-of-day tap" href="#/species/${pod.id}">
        <div class="plant-of-day__art">${speciesPhoto(pod)}</div>
        <div class="grow">
          <span class="badge">${esc(pod.group)}</span>
          <h3 style="margin-top:7px">${esc(pod.name)}</h3>
          <div class="sci">${esc(pod.sci)}</div>
          <p class="small muted" style="margin-top:6px;line-height:1.45">${esc(pod.blurb.slice(0, 86))}…</p>
        </div>
      </a>

      <div class="section-head"><h2>${tip[0]}</h2></div>
      <div class="card" style="display:flex;gap:13px;align-items:flex-start;padding:15px">
        <span class="list-row__icon" style="color:var(--accent)">${icon("sun")}</span>
        <p class="small" style="line-height:1.55;color:var(--text-soft)">${esc(tip[1])}</p>
      </div>

      <p class="tiny muted center" style="margin-top:26px">Verdant · Know every leaf.</p>
    </div>`,
    mount(root) {
      root.querySelectorAll("[data-water]").forEach((b) => b.addEventListener("click", (e) => {
        e.preventDefault();
        const plant = store.getPlant(b.dataset.water);
        store.waterPlant(b.dataset.water);
        toast(`${plant?.nickname || "Plant"} watered. Streak +1.`);
        refresh();
      }));
    },
    nav: "home"
  };
}
