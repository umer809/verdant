/*
 * Public placeholder. Never put a real key in this tracked file.
 *
 * Personal builds overwrite the Android copy of this file at build time from
 * .secrets/plantnet.key (see scripts/build-personal.ps1). The key is
 * XOR-obfuscated with a random per-build salt and written as
 * window.__VERDANT_KEY_BLOB__ = { d: "...", k: "..." }.
 *
 * This is deterrence, not encryption. For public releases, route through the
 * Worker proxy (server/worker.js) so no key ships at all.
 */
window.__VERDANT_KEY_BLOB__ = null;
