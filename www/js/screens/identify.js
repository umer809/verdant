import { store } from "../store.js";
import { runtime } from "../runtime.js";
import { identifyPlant, fileToImage, resolveKey } from "../api.js";
import { PROXY_URL } from "../config.js";
import { icon, esc, brandBar, toast, openSheet } from "../ui.js";

const ORGANS = [["auto", "Auto"], ["leaf", "Leaf"], ["flower", "Flower"], ["fruit", "Fruit"], ["bark", "Bark"]];

/* Access-key sheet. Deliberately low-key: the normal app never needs a key
   because a personal build ships with one or routes through a proxy. */
function openAccessKeySheet() {
  openSheet(`<h2>Access key</h2>
    <p class="sheet__sub">Paste the identification key you were given. It stays on this device.</p>
    <div class="field">
      <label for="ak-key">Key</label>
      <input class="input" id="ak-key" type="password" autocomplete="off" spellcheck="false" placeholder="Your access key" />
    </div>
    <button class="btn btn--block btn--lg" id="ak-save">${icon("check")} Connect</button>
    <button class="btn btn--ghost btn--block" id="ak-cancel" style="margin-top:9px">Cancel</button>
    <p class="tiny muted" style="margin-top:12px;line-height:1.5">Keys are stored in this device's local storage and are only sent when you identify a plant.</p>`, (sheet, close) => {
    const input = sheet.querySelector("#ak-key");
    sheet.querySelector("#ak-cancel")?.addEventListener("click", close);
    sheet.querySelector("#ak-save")?.addEventListener("click", () => {
      const value = input.value.trim();
      if (value.length < 8) {
        toast("That key looks too short.", "warn");
        input.focus();
        return;
      }
      store.setSettings({ apiKey: value });
      close();
      toast("Access key connected — real identification is on.", "ok", 2400);
      window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll: true } }));
    });
    setTimeout(() => input.focus(), 320);
  });
}

export function identifyScreen() {
  const hasEngine = !!resolveKey(store.s.settings.apiKey) || !!PROXY_URL;
  const demoLeft = store.demoLeft();
  const canDemo = !hasEngine && demoLeft > 0;
  const photo = runtime.identifyPhoto;

  const ctaLabel = hasEngine
    ? (photo ? "Identify this plant" : "Add a photo to identify")
    : canDemo
      ? "Try a free demo scan"
      : "Unlock unlimited identification";

  return {
    html: `<div class="screen">
      ${brandBar(`<a class="icon-btn" href="#/settings" aria-label="Settings">${icon("settings")}</a>`)}
      <div class="hero" style="padding-bottom:14px">
        <span class="eyebrow">Identify</span>
        <h1 style="margin-top:6px">Meet your<br/><em>plant.</em></h1>
        <p>Fill the frame with a leaf, flower or the whole plant. Natural light helps.</p>
      </div>

      <input type="file" id="id-camera" accept="image/*" capture="environment" class="sr-only" />
      <input type="file" id="id-gallery" accept="image/*" class="sr-only" />
      <div class="uploader ${photo ? "uploader--filled" : ""}" id="id-uploader" role="button" tabindex="0" aria-label="${photo ? "Change photo" : "Add a photo"}">
        ${photo ? `<img class="uploader__preview" src="${photo}" alt="Selected plant"/>` : `
          <span class="uploader__icon">${icon("camera")}</span>
          <h3>Take a photo</h3>
          <p>Or pick one from your gallery. One plant per shot works best.</p>
          <div class="uploader__actions">
            <button type="button" class="btn btn--secondary btn--sm" id="id-take">${icon("camera")} Take photo</button>
            <button type="button" class="btn btn--ghost btn--sm" id="id-pick">${icon("image")} Gallery</button>
          </div>`}
        ${photo ? `<span class="uploader__badge badge">${icon("check")} Photo ready</span>
          <div class="uploader__overlay">
            <button class="icon-btn icon-btn--accent" data-replace aria-label="Change photo">${icon("refresh")}</button>
            <button class="icon-btn" data-remove aria-label="Remove photo" style="background:rgba(8,18,14,.8)">${icon("trash")}</button>
          </div>` : ""}
      </div>

      <button class="btn btn--lg btn--block btn--glow id-cta" id="id-go" style="margin-top:16px" ${hasEngine && !photo ? "disabled" : ""}>
        ${icon(hasEngine ? "sparkles" : canDemo ? "scan" : "crown")} ${ctaLabel}
      </button>

      ${canDemo ? `<p class="tiny muted center demo-note" style="margin-top:9px">${demoLeft} free demo ${demoLeft === 1 ? "scan" : "scans"} left · <a href="#/pro">go unlimited</a></p>` : ""}
      ${!hasEngine && !canDemo ? `<p class="tiny muted center demo-note" style="margin-top:9px">Your free demo scans are used up. <a href="#/pro">See Pro</a></p>` : ""}

      <div class="field" style="margin-top:18px">
        <label>What are you photographing?</label>
        <div class="segmented" id="id-organs">
          ${ORGANS.map(([v, l]) => `<button data-organ="${v}" class="${v === "auto" ? "on" : ""}">${l}</button>`).join("")}
        </div>
      </div>

      ${hasEngine
        ? `<div class="notice" style="margin-top:14px">${icon("shield")}<span><strong>Verdant Vision is on.</strong> 87,000+ species, identified in seconds. Photos are used for identification only.</span></div>`
        : `<div class="notice notice--warn" style="margin-top:14px">${icon("info")}<span><strong>Demo results are illustrative.</strong> They are not a real identification and are always labelled.</span></div>`}

      <div class="tips">
        <span class="tip">${icon("sun")} Good light</span>
        <span class="tip">${icon("scan")} Fill the frame</span>
        <span class="tip">${icon("leaf")} One plant</span>
        <span class="tip">${icon("image")} Stay in focus</span>
      </div>

      <p class="tiny muted center" style="margin-top:14px">Never eat a wild plant based on an app. When in doubt, ask a local expert.</p>
    </div>`,
    mount(root) {
      const camera = root.querySelector("#id-camera");
      const gallery = root.querySelector("#id-gallery");
      const uploader = root.querySelector("#id-uploader");
      const go = root.querySelector("#id-go");
      let organ = "auto";
      let busy = false;

      /* Explicit chooser: two real paths, never one that silently opens the
         wrong picker. */
      function pickSheet() {
        openSheet(`<h2>Add a photo</h2>
          <p class="sheet__sub">Shoot the plant now, or choose an existing photo.</p>
          <button class="btn btn--block btn--lg" id="pick-cam">${icon("camera")} Take a photo</button>
          <button class="btn btn--secondary btn--block btn--lg" id="pick-gal" style="margin-top:9px">${icon("image")} Choose from gallery</button>
          <button class="btn btn--ghost btn--block" id="pick-cancel" style="margin-top:9px">Cancel</button>`, (sheet, close) => {
          sheet.querySelector("#pick-cam")?.addEventListener("click", () => { camera?.click(); close(); });
          sheet.querySelector("#pick-gal")?.addEventListener("click", () => { gallery?.click(); close(); });
          sheet.querySelector("#pick-cancel")?.addEventListener("click", close);
        });
      }

      root.querySelector("#id-take")?.addEventListener("click", (e) => { e.stopPropagation(); camera?.click(); });
      root.querySelector("#id-pick")?.addEventListener("click", (e) => { e.stopPropagation(); gallery?.click(); });

      uploader?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickSheet(); }
      });
      uploader?.addEventListener("click", (e) => {
        if (e.target.closest("[data-remove]") || e.target.closest("[data-replace]")) return;
        if (!photo) return; // empty state has its own buttons
        pickSheet();
      });
      root.querySelector("[data-replace]")?.addEventListener("click", (e) => { e.stopPropagation(); pickSheet(); });
      root.querySelector("[data-remove]")?.addEventListener("click", (e) => {
        e.stopPropagation();
        runtime.identifyPhoto = null;
        window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll: true } }));
      });

      const onFile = async (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (!f) return;
        try {
          toast("Preparing photo…", "ok", 1200);
          const data = await fileToImage(f, 1280, 0.8);
          runtime.identifyPhoto = data;
          window.dispatchEvent(new CustomEvent("verdant:refresh", { detail: { keepScroll: true } }));
        } catch (err) {
          toast(err.message || "Could not read that photo", "warn");
        }
      };

      camera?.addEventListener("change", onFile);
      gallery?.addEventListener("change", onFile);

      root.querySelectorAll("[data-organ]").forEach((b) => b.addEventListener("click", () => {
        organ = b.dataset.organ;
        root.querySelectorAll("[data-organ]").forEach((x) => x.classList.toggle("on", x === b));
      }));

      function finish(res, photoData) {
        const record = { ...res, photo: photoData, date: new Date().toISOString() };
        runtime.setResult(record);
        store.addScan({
          name: res.bestMatch,
          scientific: res.scientific,
          score: res.score,
          photo: photoData,
          speciesId: res.speciesId
        });
        location.hash = "#/result";
      }

      function outOfDemos() {
        openSheet(`<h2>You're out of demo scans</h2>
          <p class="sheet__sub">Free includes two demo results so you can see how Verdant works. Unlock real identification to keep going.</p>
          <div class="card card--flat" style="padding:14px;margin-bottom:14px">
            <div class="row row--between"><span class="small strong">Verdant Pro</span><strong>$29.99<small class="muted">/yr</small></strong></div>
            <p class="tiny muted" style="margin-top:6px">Unlimited identification, full diagnoses, deep care plans.</p>
          </div>
          <a class="btn btn--block btn--lg btn--glow" href="#/pro" id="go-pro-sheet">${icon("crown")} Unlock unlimited identification</a>
          <button class="btn btn--secondary btn--block" id="have-key" style="margin-top:9px">${icon("key")} I have an access key</button>
          <button class="btn btn--ghost btn--block" id="not-now" style="margin-top:9px">Not now</button>`, (sheet, close) => {
          sheet.querySelector("#not-now")?.addEventListener("click", close);
          sheet.querySelector("#go-pro-sheet")?.addEventListener("click", close);
          sheet.querySelector("#have-key")?.addEventListener("click", () => { close(); openAccessKeySheet(); });
        });
      }

      async function runDemo() {
        if (busy) return;
        if (!runtime.identifyPhoto) { toast("Add a photo first.", "warn"); return; }
        if (store.demoLeft() <= 0) { outOfDemos(); return; }
        busy = true;
        const original = go.innerHTML;
        go.disabled = true;
        go.innerHTML = `<span class="spinner"></span> Preparing demo…`;
        try {
          const res = await identifyPlant(runtime.identifyPhoto, { apiKey: "" });
          store.useDemo();
          finish(res, runtime.identifyPhoto);
        } finally {
          busy = false;
        }
        go.innerHTML = original;
      }

      go?.addEventListener("click", async () => {
        if (busy) return;
        if (!hasEngine) {
          if (store.demoLeft() > 0) { runDemo(); return; }
          outOfDemos();
          return;
        }
        if (!runtime.identifyPhoto) {
          toast("Add a photo first.", "warn");
          return;
        }
        busy = true;
        const original = go.innerHTML;
        go.disabled = true;
        go.innerHTML = `<span class="spinner"></span> Identifying…`;
        root.querySelector("#id-uploader")?.classList.add("scanning");
        try {
          const res = await identifyPlant(runtime.identifyPhoto, { apiKey: store.s.settings.apiKey, organ });
          finish(res, runtime.identifyPhoto);
        } catch (err) {
          root.querySelector("#id-uploader")?.classList.remove("scanning");
          go.disabled = false;
          go.innerHTML = original;
          busy = false;
          openSheet(`<h2>Identification didn't work</h2>
            <p class="sheet__sub">${esc(err.message || "Something went wrong.")}</p>
            <div class="stack" style="gap:9px">
              <button class="btn btn--block" id="close-sheet">${icon("camera")} Try another photo</button>
              <button class="btn btn--secondary btn--block" id="have-key">${icon("key")} I have an access key</button>
            </div>`, (sheet, close) => {
            sheet.querySelector("#close-sheet")?.addEventListener("click", close);
            sheet.querySelector("#have-key")?.addEventListener("click", () => { close(); openAccessKeySheet(); });
          });
        }
      });
    },
    nav: "identify"
  };
}
