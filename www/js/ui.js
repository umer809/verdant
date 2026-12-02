import { icon, solidIcon } from "./icons.js";
import { plantArt } from "./art.js";
import { getSpecies } from "./data/species.js";
import { photoFor } from "./data/photos.js";

export { icon, solidIcon };

export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function toast(message, type = "ok", ms = 2600) {
  const root = $("#toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = "toast" + (type === "warn" ? " toast--warn" : "");
  el.innerHTML = `${icon(type === "warn" ? "alert" : "check")}<span>${esc(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => { el.classList.add("toast--out"); setTimeout(() => el.remove(), 320); }, ms);
}

let activeSheet = null;
export function openSheet(html, onMount) {
  closeSheet();
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="sheet__grip"></div>${html}</div>`;
  document.getElementById("modal-root").appendChild(overlay);
  document.body.style.overflow = "hidden";
  const close = () => {
    overlay.remove();
    document.body.style.overflow = "";
    if (activeSheet === overlay) activeSheet = null;
  };
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  activeSheet = overlay;
  if (onMount) onMount($(".sheet", overlay), close);
  return close;
}
export function closeSheet() {
  if (activeSheet) { activeSheet.remove(); activeSheet = null; document.body.style.overflow = ""; }
}

export function navBar(active = "home") {
  const items = [
    { id: "home", label: "Home", icon: "home", href: "#/home" },
    { id: "garden", label: "Garden", icon: "garden", href: "#/garden" },
    { id: "cta", label: "Identify", icon: "camera", href: "#/identify" },
    { id: "explore", label: "Explore", icon: "book", href: "#/explore" },
    { id: "settings", label: "You", icon: "settings", href: "#/settings" }
  ];
  return `<nav class="nav" aria-label="Main">
    ${items.map((it) => it.id === "cta"
      ? `<a class="nav__item nav__item--cta" href="${it.href}" aria-label="Identify a plant"><span class="nav__cta">${icon(it.icon)}</span></a>`
      : `<a class="nav__item ${active === it.id ? "on" : ""}" href="${it.href}" ${active === it.id ? 'aria-current="page"' : ""}>${icon(it.icon)}<span>${it.label}</span></a>`
    ).join("")}
  </nav>`;
}

export function brandBar(right = "") {
  return `<header class="topbar">
    <a class="brand" href="#/home" aria-label="Verdant home">
      <span class="brand__mark">${icon("leaf")}</span>
      <span class="brand__name">Verdant<span>.</span></span>
    </a>
    ${right}
  </header>`;
}

export function backBar(title = "", right = "") {
  return `<header class="topbar">
    <button class="icon-btn" data-back aria-label="Go back">${icon("back")}</button>
    <span class="eyebrow" style="flex:1;text-align:center">${esc(title)}</span>
    ${right || '<span style="width:42px"></span>'}
  </header>`;
}

export function careTile(ic, label, value, sub = "") {
  return `<div class="care-tile">
    <div class="care-tile__k">${icon(ic)}${esc(label)}</div>
    <strong>${esc(value)}</strong>
    ${sub ? `<span>${esc(sub)}</span>` : ""}
  </div>`;
}

export function careGrid(s) {
  return `<div class="care-grid">
    ${careTile("sun", "Light", s.light, s.lightLevel >= 4 ? "Direct sun" : s.lightLevel === 3 ? "Bright spot" : "Gentle light")}
    ${careTile("droplet", "Water", s.waterText, `Every ~${s.waterDays} days`)}
    ${careTile("humidity", "Humidity", s.humidity, "Ideal range")}
    ${careTile("thermometer", "Temperature", s.temp, "Keep steady")}
    ${careTile("soil", "Soil", s.soil, "Drainage matters")}
    ${careTile("sparkles", "Feed", s.fertilizer, "Growing season")}
  </div>`;
}

export function difficultyPill(level) {
  const cls = level === "Easy" ? "pill--accent" : level === "Expert" ? "pill--danger" : "pill--warn";
  return `<span class="pill ${cls}">${icon(level === "Easy" ? "check" : level === "Expert" ? "alert" : "pulse")}${esc(level)}</span>`;
}

export function artBlock(s, cls = "") {
  return `<div class="${cls}">${plantArt(s)}</div>`;
}

export function plantThumb(plant, species, cls = "care-card__thumb") {
  if (plant.photo) return `<div class="${cls}"><img src="${plant.photo}" alt="${esc(plant.nickname)}" loading="lazy"/></div>`;
  return `<div class="${cls}">${plantArt(species || getSpecies(plant.speciesId))}</div>`;
}

export function speciesPhoto(s) {
  const p = photoFor(s.id);
  return p
    ? `<img class="sp-photo" src="${p.src}" alt="${esc(p.alt)}" loading="lazy" decoding="async"/>`
    : plantArt(s);
}

export function speciesCard(s) {
  const p = photoFor(s.id);
  return `<a class="species-card tap" href="#/species/${s.id}">
    <div class="species-card__art">${p
      ? `<img src="${p.src}" alt="${esc(p.alt)}" loading="lazy" decoding="async"/>`
      : plantArt(s)}</div>
    <div class="species-card__body">
      <strong>${esc(s.name)}</strong>
      <span>${esc(s.sci)}</span>
      <div class="species-card__tags"><i>${esc(s.group)}</i><i>${esc(s.difficulty)}</i>${s.petSafe ? "<i>Pet safe</i>" : ""}</div>
    </div>
  </a>`;
}

export function emptyState(ic, title, text, cta = "") {
  return `<div class="empty">
    <div class="empty__art">${icon(ic)}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
    ${cta}
  </div>`;
}

export function ring(pct, big, small, size = 88) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="ring" style="--p:${p};--size:${size}px">
    <svg viewBox="0 0 88 88"><circle class="track" cx="44" cy="44" r="40"/><circle class="value" cx="44" cy="44" r="40"/></svg>
    <div class="ring__label"><strong>${esc(big)}</strong><span>${esc(small)}</span></div>
  </div>`;
}

export function severityPill(level) {
  const map = { Mild: "pill--accent", Moderate: "pill--warn", Significant: "pill--warn", Severe: "pill--danger" };
  return `<span class="pill ${map[level] || "pill--warn"}">${icon(level === "Mild" ? "check" : "alert")}${esc(level)}</span>`;
}

export function proBadge() {
  return `<span class="badge">${icon("crown")} Pro</span>`;
}

export function scrollTop() { window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" }); }
export function refresh(keepScroll = true) { window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll } })); }
export function goBack() { if (history.length > 1) history.back(); else location.hash = "#/home"; }
