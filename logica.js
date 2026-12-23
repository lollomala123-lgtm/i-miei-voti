// Calcoli e riconoscimento delle materie, senza schermo: si provano con `npm test`.
export const num = (n, min = 2) => n.toLocaleString("it-IT", { minimumFractionDigits: min, maximumFractionDigits: 2 });
export const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const giornoDi = s => { const [a, m, g] = s.split("-").map(Number); return new Date(a, m - 1, g); };
export const annoDi = s => { const d = giornoDi(s); return d.getFullYear() - (d.getMonth() < 8 ? 1 : 0); };
// inizio: mese-giorno in cui comincia il secondo periodo, per esempio "01-07".
export const periodoDi = (s, inizio) => { const g = s.slice(5); return g >= "09-01" || g < inizio ? 1 : 2; };

// "7,5", "7+", "7½", "8-", "6/7" → numero; null se non è un voto da 1 a 10.
export function voto(t) {
  t = String(t).trim().replace(/\s+/g, "").replace("1/2", "½").replace(/[–−]/g, "-");
  const ok = (x, testo) => x >= 1 && x <= 10 ? { voto: x, ...(testo ? { testo } : {}) } : null;
  let m = t.match(/^(\d{1,2})[/-](\d{1,2})$/);
  if (m) return +m[2] === +m[1] + 1 ? ok(+m[1] + .5, t) : null;
  if (m = t.match(/^(\d{1,2})([+\-½])$/)) return ok(+m[1] + { "+": .25, "-": -.25, "½": .5 }[m[2]], t);
  return /^\d{1,2}([.,]\d{1,2})?$/.test(t) ? ok(+t.replace(",", ".")) : null;
}

export function media(v) { let s = 0, w = 0; for (const x of v) { s += x.voto * x.peso; w += x.peso; } return w ? s / w : null; }
export const perMateria = v => { const m = {}; for (const x of v) (m[x.materia] ??= []).push(x); return m; };
// La media generale è la media delle medie delle materie.
export function generale(v) { const m = Object.values(perMateria(v)).map(media).filter(x => x !== null); return m.length ? m.reduce((a, b) => a + b) / m.length : null; }
export const andamento = (v, calcolo) => [...new Set(v.map(x => x.data))].sort().map(g => ({ data: g, m: calcolo(v.filter(x => x.data <= g)), voti: v.filter(x => x.data === g) })).filter(p => p.m !== null);
export const sotto = m => m !== null && Math.round(m * 100) < 550; // solo da qui in giù si usa il corallo

export function versoObiettivo(v, t) {
  let S = 0, W = 0; for (const x of v) { S += x.voto * x.peso; W += x.peso; }
  const m = S / W, x = t * (W + 1) - S, su = Math.ceil(x * 4 - 1e-9) / 4, manca = t * W - S, tetto = t < 9 ? 9 : 10;
  const n = Math.max(2, Math.ceil(manca / (tetto - t) - 1e-9)), circa = Math.min(10, Math.ceil((t + manca / n) * 4 - 1e-9) / 4);
  return [
    m >= t ? "Ci sei già, goditela." + (x > 1 ? " Con almeno " + num(su, 0) + " al prossimo voto resti a " + num(t, 0) + "." : "")
      : su <= 9 ? "Con " + num(su, 0) + " al prossimo voto arrivi a " + num(t, 0) + "."
      : "Un passo alla volta: con " + n + " voti da " + num(circa, 0) + " arrivi a " + num(t, 0) + ".",
    m < t && m < 7 && su > 7 ? "Intanto un 7 ti porta già a " + num((S + 7) / (W + 1)) + "." : "",
  ];
}

/* ---------- materie ---------- */
export const pulito = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const idMateria = t => pulito(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "materia";
const VUOTE = new Set(["della", "delle", "degli", "dello", "dell", "nella", "con", "per", "dei", "del", "gli", "all", "alla", "ed", "di", "la", "le", "il", "lo", "i", "e", "a", "o"]);
const GENERICHE = new Set(["lingua", "letter", "cultur", "strani", "comuni"]);
function parole(t) {
  let p = [...new Set((pulito(t).match(/[a-z]+/g) || []).filter(x => x.length > 1 && !VUOTE.has(x)).map(x => x.slice(0, 6)))];
  p = p.map(x => ({ italia: "italia", latino: "latin", latina: "latin", greca: "greco", ingles: "ingles" }[x] || x));
  const senza = (via, q = p.filter(x => !via.has(x))) => { if (q.length) p = q; };
  if (p.includes("integr")) senza(new Set(["integr", "scienz"]));
  senza(GENERICHE);
  return p;
}
// Un carattere letto male non deve far perdere la materia.
function simili(a, b) {
  if (a === b) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (a[i] === b[i] && i < a.length) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}
// Dal nome scritto sul registro all'id della materia; null se non c'è ancora.
export function abbina(testo, materie) {
  const a = parole(testo); if (!a.length) return null;
  let id = null, meglio = .7;
  for (const [k, m] of Object.entries(materie)) for (const n of [m.nome, m.registro].filter(Boolean)) {
    const b = parole(n), c = a.filter(x => b.some(y => simili(x, y))).length, v = 2 * c / (a.length + b.length);
    if (v >= meglio && (v > meglio || !id)) { meglio = v; id = k; }
  }
  // Nomi rimasti a metà nello screenshot ("Tecnologie e progettazione di…"): basta che l'inizio combaci.
  if (meglio < 1) for (const [k, m] of Object.entries(materie)) if (m.tronco && pulito(testo).startsWith(pulito(m.tronco))) return k;
  return id;
}
export const inFrase = t => { const s = t.toLowerCase().trim(); return s.charAt(0).toUpperCase() + s.slice(1); };

const uguali = (a, b) => a.materia === b.materia && a.data === b.data && a.voto === b.voto && (!a.tipo || !b.tipo || a.tipo === b.tipo);
// Segna le righe lette che ci sono già: due voti uguali nello stesso giorno restano due.
export function segnaDoppi(nuovi, presenti) {
  const liberi = [...presenti];
  return nuovi.map(n => { const i = liberi.findIndex(p => uguali(n, p)); if (i < 0) return false; liberi.splice(i, 1); return true; });
}
