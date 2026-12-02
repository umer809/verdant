import { store, waterStatus, fmtDate, fmtRelative } from "../store.js";
import { getSpecies, GENERIC } from "../data/species.js";
import { plantArt } from "../art.js";
import { icon, esc, backBar, careGrid, difficultyPill, toast, openSheet, emptyState, ring, refresh, goBack } from "../ui.js";
import { fileToImage } from "../api.js";

export function plantScreen({ id }) {
  const p = store.getPlant(id);
  if (!p) {
    return {
      html: `<div class="screen screen--plain">${backBar("Plant")}${emptyState("garden", "Plant not found", "It may have been removed from your garden.", `<a class="btn" href="#/garden">Back to garden</a>`)}</div>`,
      mount() {}, nav: "garden"
    };
  }
  const sp = p.customName ? { ...GENERIC, name: p.customName, sci: p.customSci || "", family: p.customFamily || "—" } : getSpecies(p.speciesId);
  const st = waterStatus(p);
  const label = st.days > 0 ? `${st.days}d` : st.days === 0 ? "Today" : `${Math.abs(st.days)}d`;

  function editSheet() {
    openSheet(`<h2>Edit ${esc(p.nickname)}</h2>
      <p class="sheet__sub">Small tweaks keep the care plan honest.</p>
      <div class="field"><label for="edit-name">Nickname</label><input class="input" id="edit-name" maxlength="32" value="${esc(p.nickname)}"/></div>
      <div class="field"><label for="edit-water">Watering rhythm</label>
        <select class="select" id="edit-water">${[2, 3, 5, 7, 10, 14, 21, 30].map((d) => `<option value="${d}" ${d === p.waterEveryDays ? "selected" : ""}>Every ${d} days</option>`).join("")}</select>
      </div>
      <div class="field"><label>Photo</label>
        <input type="file" id="edit-photo" accept="image/*" class="sr-only"/>
        <div class="row" style="gap:10px">
          <span style="width:56px;height:56px;border-radius:14px;overflow:hidden;flex:none;background:var(--surface-2)">${p.photo ? `<img src="${p.photo}" style="width:100%;height:100%;object-fit:cover"/>` : plantArt(sp)}</span>
          <button class="btn btn--secondary btn--sm" id="pick-photo">${icon("image")} Change photo</button>
        </div>
      </div>
      <button class="btn btn--block btn--lg" id="save-edit">${icon("check")} Save changes</button>
      <button class="btn btn--danger btn--block" id="delete-plant" style="margin-top:9px">${icon("trash")} Remove from garden</button>`, (sheet, close) => {
      let newPhoto = null;
      sheet.querySelector("#pick-photo")?.addEventListener("click", () => sheet.querySelector("#edit-photo").click());
      sheet.querySelector("#edit-photo")?.addEventListener("change", async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          newPhoto = await fileToImage(f, 900, 0.7);
          const box = sheet.querySelector("#pick-photo").previousElementSibling;
          if (box) box.innerHTML = `<img src="${newPhoto}" style="width:100%;height:100%;object-fit:cover"/>`;
          toast("Photo updated");
        } catch { toast("Could not read that photo", "warn"); }
      });
      sheet.querySelector("#save-edit")?.addEventListener("click", () => {
        const nickname = sheet.querySelector("#edit-name").value.trim() || p.nickname;
        const days = Number(sheet.querySelector("#edit-water").value) || p.waterEveryDays;
        store.updatePlant(p.id, { nickname, waterEveryDays: days, ...(newPhoto ? { photo: newPhoto } : {}) });
        close();
        toast("Plant updated.");
        refresh(false);
      });
      sheet.querySelector("#delete-plant")?.addEventListener("click", () => {
        close();
        openSheet(`<h2>Remove ${esc(p.nickname)}?</h2>
          <p class="sheet__sub">This deletes the plant, its journal and its care history from this device. It can't be undone.</p>
          <button class="btn btn--danger btn--block btn--lg" id="confirm-delete">${icon("trash")} Yes, remove plant</button>
          <button class="btn btn--ghost btn--block" id="cancel-delete" style="margin-top:9px">Keep it</button>`, (s2, c2) => {
          s2.querySelector("#confirm-delete")?.addEventListener("click", () => {
            store.deletePlant(p.id);
            c2();
            toast(`${p.nickname} removed.`);
            location.hash = "#/garden";
          });
          s2.querySelector("#cancel-delete")?.addEventListener("click", c2);
        });
      });
    });
  }

  function noteSheet() {
    openSheet(`<h2>New journal note</h2>
      <p class="sheet__sub">New leaf, repot, a pest spotted — future you will thank you.</p>
      <div class="field"><label for="note-text">Note</label><textarea class="textarea" id="note-text" maxlength="500" placeholder="What changed today?"></textarea></div>
      <button class="btn btn--block btn--lg" id="save-note">${icon("check")} Save note</button>`, (sheet, close) => {
      sheet.querySelector("#save-note")?.addEventListener("click", () => {
        const text = sheet.querySelector("#note-text").value.trim();
        if (!text) { toast("Write a note first", "warn"); return; }
        store.addNote(p.id, text);
        close();
        toast("Note added to the journal.");
        refresh(false);
      });
    });
  }

  const log = (p.careLog || []).filter((x) => x.type === "water").slice(0, 4);

  return {
    html: `<div class="screen">
      ${backBar("My plant", `<button class="icon-btn" id="edit-plant" aria-label="Edit plant">${icon("edit")}</button>`)}
      <div class="plant-detail-hero">
        ${p.photo ? `<img src="${p.photo}" alt="${esc(p.nickname)}"/>` : plantArt(sp)}
        <div class="plant-detail-hero__shade"></div>
        <div class="plant-detail-hero__top">
          <span class="badge ${st.days <= 0 ? "badge--warn" : ""}">${icon(st.days <= 0 ? "droplet" : "check")}${st.days <= 0 ? "Needs water" : "Happy"}</span>
          <button class="icon-btn icon-btn--sm" id="edit-plant-2" aria-label="Edit" style="background:rgba(8,18,14,.65)">${icon("edit")}</button>
        </div>
        <div class="plant-detail-hero__body">
          <h1>${esc(p.nickname)}</h1>
          <p>${esc(sp.name)} · ${esc(sp.sci)}</p>
        </div>
      </div>

      <div class="card">
        <div class="water-hero">
          ${ring(st.pct, label, st.days > 0 ? "to water" : st.days === 0 ? "due now" : "overdue", 92)}
          <div class="water-hero__copy">
            <h3>${st.days > 0 ? "On schedule" : st.days === 0 ? "Water today" : "A little thirsty"}</h3>
            <p>Last watered ${fmtRelative(p.lastWatered).toLowerCase()} · every ${p.waterEveryDays} days.</p>
            <button class="btn btn--sm btn--glow" id="water-now" style="margin-top:11px">${icon("droplet")} Water now</button>
          </div>
        </div>
      </div>

      <div class="row row--wrap" style="gap:7px;margin:14px 2px">
        ${difficultyPill(sp.difficulty)}
        <span class="pill">${icon("sun")}${esc(sp.light)}</span>
        ${sp.petSafe ? `<span class="pill pill--accent">${icon("heart")} Pet safe</span>` : `<span class="pill pill--danger">${icon("alert")} Toxic to pets</span>`}
      </div>

      <div class="section-head"><h2>Care plan</h2></div>
      ${careGrid(sp)}

      <div class="section-head"><h2>Schedule</h2><button class="link" id="add-note" style="background:none">Add note</button></div>
      <div class="card card--flat" style="padding:16px 18px">
        <div class="timeline">
          <div class="timeline__item"><span class="timeline__dot timeline__dot--on"></span><strong>Next watering</strong><span>${st.days > 0 ? `${fmtDate(new Date(Date.now() + st.days * 86400000).toISOString())} · in ${st.days} day${st.days === 1 ? "" : "s"}` : "Due now"}</span></div>
          ${log.map((l, i) => `<div class="timeline__item"><span class="timeline__dot ${i === 0 ? "timeline__dot--on" : ""}"></span><strong>Watered</strong><span>${fmtRelative(l.date)}</span></div>`).join("")}
          <div class="timeline__item"><span class="timeline__dot"></span><strong>Added to garden</strong><span>${fmtDate(p.addedAt)}</span></div>
        </div>
      </div>

      <div class="section-head"><h2>Journal</h2><span class="tiny muted">${p.notes.length} note${p.notes.length === 1 ? "" : "s"}</span></div>
      ${p.notes.length ? p.notes.map((n) => `<div class="journal-entry"><time>${fmtRelative(n.date)}</time><p>${esc(n.text)}</p></div>`).join("")
        : `<div class="card card--flat" style="padding:16px;text-align:center"><p class="small muted">No notes yet. Log the first new leaf.</p><button class="btn btn--secondary btn--sm" id="add-note-2" style="margin-top:10px">${icon("plus")} Add a note</button></div>`}

      <div class="stack" style="gap:9px;margin-top:18px">
        <a class="btn btn--secondary btn--block" href="#/species/${p.customName ? "generic" : sp.id}">${icon("book")} Species guide</a>
        <a class="btn btn--ghost btn--block" href="#/diagnose">${icon("stethoscope")} Something looks wrong</a>
      </div>
      ${p.customName ? `<p class="tiny muted center" style="margin-top:12px">This species was identified but isn't in the offline care library. The plan is a safe general routine.</p>` : ""}
    </div>`,
    mount(root) {
      root.querySelector("#water-now")?.addEventListener("click", () => {
        store.waterPlant(p.id);
        toast(`${p.nickname} watered. Nice work.`);
        refresh(false);
      });
      ["#edit-plant", "#edit-plant-2"].forEach((sel) => root.querySelector(sel)?.addEventListener("click", editSheet));
      ["#add-note", "#add-note-2"].forEach((sel) => root.querySelector(sel)?.addEventListener("click", noteSheet));
    },
    nav: "garden"
  };
}
