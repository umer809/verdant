import { store } from "../store.js";
import { runtime } from "../runtime.js";
import { getSpecies } from "../data/species.js";
import { genericSpecies } from "../api.js";
import { plantArt } from "../art.js";
import { icon, esc, backBar, careGrid, difficultyPill, plantThumb, toast, openSheet, emptyState, proBadge } from "../ui.js";

export function resultScreen() {
  const r = runtime.result;
  if (!r) {
    return {
      html: `<div class="screen screen--plain">${backBar("Result")}
        ${emptyState("scan", "No result yet", "Identify a plant first and its full profile will appear here.", `<a class="btn" href="#/identify">${icon("camera")} Identify a plant</a>`)}
      </div>`,
      mount() {}, nav: "identify"
    };
  }

  const species = r.speciesId ? getSpecies(r.speciesId) : (r.species || genericSpecies(r.bestMatch, r.scientific, r.family));
  const pct = Math.round((r.score || 0) * 100);
  const isDemo = !!r.demo;

  return {
    html: `<div class="screen">
      ${backBar("Identification", `<button class="icon-btn" id="share-result" aria-label="Share result">${icon("share")}</button>`)}
      <div class="result-hero">
        ${r.photo ? `<img src="${r.photo}" alt="${esc(species.name)}"/>` : plantArt(species)}
        <div class="result-hero__shade"></div>
        <div class="result-hero__top">
          ${isDemo ? `<span class="badge badge--warn">${icon("alert")} Demo — not a real ID</span>` : `<span class="badge">${icon("check")} AI match</span>`}
          <span class="pill" style="background:rgba(8,18,14,.7)">${esc(species.group)}</span>
        </div>
        <div class="result-hero__body">
          <p class="eyebrow" style="color:rgba(255,255,255,.7)">${esc(r.family || species.family)}</p>
          <h1>${esc(r.bestMatch || species.name)}</h1>
          <p class="sci">${esc(r.scientific || species.sci)}</p>
        </div>
      </div>

      <div class="card card--flat" style="margin-top:12px;padding:15px 16px">
        <div class="row row--between" style="margin-bottom:9px">
          <span class="small strong">${isDemo ? "Demo confidence — not a real ID" : "Match confidence"}</span>
          <span class="small ${pct > 80 ? "accent" : ""}" style="font-weight:700">${pct}%</span>
        </div>
        <div class="meter ${pct < 55 ? "meter--warn" : ""}"><span style="width:${pct}%"></span></div>
        <p class="tiny muted" style="margin-top:9px;line-height:1.5">${isDemo
          ? "This result is generated on-device for demonstration and is not a real identification. Unlock real identification to identify the actual plant."
          : `Identified by ${esc(r.provider || "Verdant Vision")} · 87,000+ species. Always verify with a second source.`}</p>
      </div>

      <div class="row row--wrap" style="gap:7px;margin:14px 2px">
        ${difficultyPill(species.difficulty)}
        <span class="pill">${icon("sun")}${esc(species.light)}</span>
        ${species.petSafe ? `<span class="pill pill--accent">${icon("heart")} Pet safe</span>` : `<span class="pill pill--danger">${icon("alert")} Toxic to pets</span>`}
        ${species.tags.slice(0, 2).map((t) => `<span class="pill pill--plain">${esc(t)}</span>`).join("")}
      </div>

      <p class="about-text">${esc(species.blurb)}</p>

      <div class="section-head"><h2>Care at a glance</h2><a class="link" href="#/species/${species.id}">Full guide</a></div>
      ${careGrid(species)}

      <div class="section-head"><h2>Good to know</h2></div>
      <div class="card card--flat" style="padding:4px 15px">
        <div class="fact-row"><span class="fact-row__icon">${icon("globe")}</span><div class="fact-row__body"><strong>Native range</strong><span>${esc(species.native)}</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon(species.toxic ? "alert" : "heart")}</span><div class="fact-row__body"><strong>${species.toxic ? "Toxicity warning" : "Pet & child friendly"}</strong><span>${species.toxic ? "Keep away from curious pets and children. Sap can irritate skin and mouths." : "Generally considered safe around pets and children."}</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon("ruler")}</span><div class="fact-row__body"><strong>Typical watering</strong><span>${esc(species.waterText)} · about every ${species.waterDays} days</span></div></div>
      </div>

      ${r.alternatives?.length ? `<div class="section-head"><h2>Other possibilities</h2></div>
        <div class="alts">
          ${r.alternatives.map((a, i) => `<div class="alt-row"><span class="idx">${i + 2}</span><strong>${esc(a.name)}</strong><em>${Math.round((a.score || 0) * 100)}%</em></div>`).join("")}
        </div>` : ""}

      ${isDemo ? `<div class="notice notice--warn" style="margin-top:16px">${icon("alert")}<span><strong>This is not a real identification.</strong> Demo results are illustrative. <a href="#/pro">Unlock real identification</a> to identify the actual plant.</span></div>` : ""}

      <div class="stack" style="gap:9px;margin-top:18px">
        <button class="btn btn--lg btn--block btn--glow" id="add-result-plant">${icon("plus")} Add to my garden</button>
        <a class="btn btn--secondary btn--block" href="#/species/${species.id}">${icon("book")} Read the full guide</a>
        <a class="btn btn--ghost btn--block" href="#/identify" id="scan-again">${icon("camera")} Identify another plant</a>
      </div>
      <p class="tiny muted center" style="margin-top:12px">${isDemo ? "Demo — not a real identification" : "Verdant Vision"} · Verdant does not store your photos on a server.</p>
    </div>`,
    mount(root) {
      root.querySelector("#share-result")?.addEventListener("click", async () => {
        const text = `${r.bestMatch} (${r.scientific}) — ${pct}% match on Verdant. Care: ${species.light.toLowerCase()}, water ${species.waterText.toLowerCase()}.`;
        try {
          if (navigator.share) await navigator.share({ title: "My plant match", text });
          else { await navigator.clipboard.writeText(text); toast("Result copied to clipboard"); }
        } catch {}
      });

      root.querySelector("#scan-again")?.addEventListener("click", () => {
        runtime.identifyPhoto = null;
      });

      root.querySelector("#add-result-plant")?.addEventListener("click", () => {
        const isGeneric = species.id === "generic";
        openSheet(`<h2>Add to your garden</h2>
          <p class="sheet__sub">Give it a name you'll recognise. We'll schedule the first watering.</p>
          <div class="field"><label for="new-plant-name">Plant nickname</label>
            <input class="input" id="new-plant-name" maxlength="32" value="${esc(r.bestMatch || species.name)}" />
          </div>
          <div class="field"><label for="new-plant-water">Watering rhythm</label>
            <select class="select" id="new-plant-water">
              ${[...new Set([species.waterDays, 2, 3, 5, 7, 10, 14, 21, 30])].sort((a, b) => a - b).map((d) => `<option value="${d}" ${d === species.waterDays ? "selected" : ""}>Every ${d} day${d === 1 ? "" : "s"}</option>`).join("")}
            </select>
            <span class="hint">You can change this any time from the plant's page.</span>
          </div>
          <button class="btn btn--block btn--lg" id="confirm-add">${icon("plus")} Add ${esc(r.bestMatch || species.name)}</button>
          ${isGeneric ? `<p class="tiny muted" style="margin-top:10px">This species isn't in our offline care library, so we'll start you with a safe general plan.</p>` : ""}`,
        (sheet, close) => {
          sheet.querySelector("#confirm-add")?.addEventListener("click", () => {
            const nickname = sheet.querySelector("#new-plant-name").value.trim() || species.name;
            const days = Number(sheet.querySelector("#new-plant-water").value) || species.waterDays;
            const plant = store.addPlant({
              speciesId: isGeneric ? "generic" : species.id,
              nickname,
              photo: r.photo || null,
              waterEveryDays: days,
              ...(isGeneric ? { customName: r.bestMatch, customSci: r.scientific, customFamily: r.family } : {})
            });
            close();
            toast(`${nickname} joined your garden. Welcome home.`);
            location.hash = `#/plant/${plant.id}`;
          });
        });
      });
    },
    nav: "identify"
  };
}
