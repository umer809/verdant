/* Temporary helper: list Commons image candidates with dimensions, slowly. */
const H = { "User-Agent": "Verdant/1.0 (plant app; verdant@example.com)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const qs = process.argv.slice(2);

for (const q of qs) {
  const r = await fetch("https://api.wikimedia.org/core/v1/commons/search/page?q=" + encodeURIComponent(q) + "&limit=12", { headers: H });
  const j = await r.json().catch(() => ({}));
  if (!j.pages) { console.log(`\n## ${q} -- ${r.status} ${JSON.stringify(j).slice(0, 80)}`); await sleep(4000); continue; }
  const files = j.pages.filter((p) => p.title.startsWith("File:") && /\.(jpe?g|png)$/i.test(p.title)).slice(0, 8);
  console.log(`\n## ${q}`);
  for (const f of files) {
    await sleep(900);
    const r2 = await fetch("https://api.wikimedia.org/core/v1/commons/file/" + encodeURIComponent(f.title), { headers: H });
    const j2 = await r2.json().catch(() => ({}));
    const o = j2.original || {};
    const lic = j2.license?.title || j2.license?.type || "";
    console.log(`  ${f.title.replace("File:", "")}  [${o.width || "?"}x${o.height || "?"}] ${lic}`);
  }
  await sleep(1500);
}
