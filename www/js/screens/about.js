import { store } from "../store.js";
import { icon, esc, backBar, toast } from "../ui.js";
import { requestPermission } from "../notifications.js";

const VERSION = "1.1.0";

export function aboutScreen() {
  const scans = store.s.scans.length;
  const plants = store.s.garden.length;

  return {
    html: `<div class="screen screen--plain">
      ${backBar("About")}
      <div class="about-hero">
        <div class="about-mark">${icon("leaf")}</div>
        <p class="eyebrow">Verdant ${esc(VERSION)}</p>
        <h1>Know every<br/><em>leaf.</em></h1>
        <p>One calm place to identify plants, understand what's wrong, and give every leaf a routine worth keeping.</p>
      </div>

      <div class="about-stats">
        <div><strong>${plants}</strong><span>plants in your care</span></div>
        <div><strong>${scans}</strong><span>plants identified</span></div>
        <div><strong>36</strong><span>care guides offline</span></div>
      </div>

      <div class="section-head"><h2>How identification works</h2></div>
      <div class="card card--flat" style="padding:16px 18px">
        <div class="about-step"><span>1</span><div><strong>You take a photo</strong><p>Verdant sends the photo to our identification service over an encrypted connection. Nothing else about you goes with it.</p></div></div>
        <div class="about-step"><span>2</span><div><strong>We match the result to a care guide</strong><p>Names come back with a confidence score. When the species is in our 36-guide library, you get a full plan. When it isn't, Verdant gives you a safe general routine and says so.</p></div></div>
        <div class="about-step"><span>3</span><div><strong>No pretending</strong><p>If identification isn't available, Verdant falls back to an on-device demo engine for exploring the app. Every demo result is labelled as a demo &mdash; never passed off as a real match.</p></div></div>
      </div>

      <div class="section-head"><h2>Diagnosis, honestly</h2></div>
      <div class="card card--flat" style="padding:16px 18px">
        <p class="small" style="line-height:1.6;color:var(--text-soft)">The plant doctor is a curated expert system. It scores the symptoms you select against 13 common conditions &mdash; watering, light, pests, fungus, nutrients and root problems &mdash; then builds a treatment plan. It is not a laboratory test and it cannot see a photo. For edible crops or valuable plants, confirm with a local extension service.</p>
      </div>

      <div class="section-head"><h2>What we store</h2></div>
      <div class="card card--flat" style="padding:4px 15px">
        <div class="fact-row"><span class="fact-row__icon">${icon("lock")}</span><div class="fact-row__body"><strong>On this device</strong><span>Your garden, notes, photos, streak and settings live in local storage. There is no Verdant account and no sync server.</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon("globe")}</span><div class="fact-row__body"><strong>Sent only when you ask</strong><span>A photo leaves your device only when you tap Identify. No analytics, no ad SDKs, no data brokers.</span></div></div>
        <div class="fact-row"><span class="fact-row__icon">${icon("download")}</span><div class="fact-row__body"><strong>Yours to take</strong><span>Export a full JSON backup from Settings, or delete everything with one tap.</span></div></div>
      </div>
      <a class="btn btn--secondary btn--block" href="privacy.html" style="margin-top:12px">${icon("shield")} Read the privacy policy</a>

      <div class="section-head"><h2>Sources &amp; credit</h2></div>
      <div class="about-credit">
        <p><strong>Care guidance</strong> is written and adapted from public guidance by the Royal Horticultural Society and the Missouri Botanical Garden. It is general horticultural information, not professional advice.</p>
        <p><strong>Identification</strong> is provided by a third-party botanical identification service, with results matched against Verdant's own care library.</p>
        <p><strong>Type</strong> is set in Fraunces by Undercase Type and Inter by Rasmus Andersson, both under the SIL Open Font License.</p>
        <p><strong>Plant photography</strong> comes from Wikimedia Commons, with photographer credits bundled in <code>www/assets/plants/CREDITS.md</code>. Some decorative art is generated procedurally in the app.</p>
        <p><strong>Built with</strong> Capacitor, vanilla JavaScript and a lot of respect for people who talk to their plants.</p>
      </div>

      <div class="section-head"><h2>Good to know</h2></div>
      <div class="card card--flat" style="padding:14px 16px">
        <p class="tiny muted" style="line-height:1.6">Verdant is a care companion, not a toxicology or veterinary service. Never eat a wild plant based on an app. Keep toxic species away from pets and children, and contact a poison control centre if you suspect ingestion.</p>
      </div>

      <div class="stack" style="gap:9px;margin-top:18px">
        <button class="btn btn--secondary btn--block" id="about-share">${icon("share")} Share Verdant</button>
        <button class="btn btn--ghost btn--block" id="about-notify">${icon("bell")} Test a reminder</button>
      </div>

      <p class="tiny muted center" style="margin-top:24px;line-height:1.7">Made for plant people.<br/>Version ${esc(VERSION)} &middot; Know every leaf.</p>
    </div>`,
    mount(root) {
      root.querySelector("#about-share")?.addEventListener("click", async () => {
        const text = "Verdant \u2014 identify any plant, diagnose problems and never forget a watering.";
        try {
          if (navigator.share) await navigator.share({ title: "Verdant", text });
          else { await navigator.clipboard.writeText(text); toast("Copied to clipboard"); }
        } catch {}
      });

      root.querySelector("#about-notify")?.addEventListener("click", async () => {
        const ok = await requestPermission();
        if (!ok) { toast("Notifications are blocked in system settings.", "warn", 4000); return; }
        try {
          const { instantReminder } = await import("../notifications.js");
          const sent = await instantReminder();
          toast(sent ? "Reminder scheduled. It will arrive in a few seconds." : "Could not schedule a reminder here.");
        } catch {
          toast("Could not schedule a reminder here.", "warn");
        }
      });
    },
    nav: ""
  };
}
