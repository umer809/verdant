function read(k) {
  try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch { return null; }
}
function write(k, v) {
  try {
    if (v == null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, JSON.stringify(v));
  } catch {}
}

export const runtime = {
  identifyPhoto: null,
  diagPhoto: null,
  result: read("verdant.result"),
  diagnosis: read("verdant.diagnosis"),
  setResult(r) { this.result = r; write("verdant.result", r); },
  setDiagnosis(d) { this.diagnosis = d; write("verdant.diagnosis", d); },
  clearResult() { this.result = null; write("verdant.result", null); },
  clearDiagnosis() { this.diagnosis = null; write("verdant.diagnosis", null); }
};
