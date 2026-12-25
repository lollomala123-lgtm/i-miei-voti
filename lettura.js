// Dal video o dagli screenshot del registro ai voti. Tutto avviene sul telefono: il file non viene inviato a nessuno.
// Riconosce le righe di ClasseViva ("Ultime valutazioni"): etichetta colorata con il voto, materia, data e tipo.
import { voto as leggiVoto } from "./logica.js";
const url = p => new URL(p, import.meta.url).href;
const L = 360; // larghezza a cui si cercano le etichette

/* ---------- testo ---------- */
let ocr, occupato = Promise.resolve();
const motore = () => ocr ||= (async () => {
  const T = (await import("./lib/tesseract.esm.min.js")).default;
  const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
  // I dati della lingua sono in un modulo .js: alcuni siti rifiutano i file binari.
  const lingua = { code: "ita", data: Uint8Array.from(atob((await import("./lib/ita.js")).default), c => c.charCodeAt(0)) };
  return new Promise((ok, no) => T.createWorker([lingua], 1, {
    workerPath: url("lib/worker.min.js"), workerBlobURL: false, cacheMethod: "none",
    corePath: url(`lib/tesseract-core-${simd ? "simd-" : ""}lstm.wasm.js`),
    errorHandler: e => no(new Error(String(e))),
  }).then(ok, no));
})().catch(e => { ocr = null; throw e; });
export const prepara = () => { motore().catch(() => {}); };
// Un lavoro alla volta: le impostazioni del motore sono condivise.
function testo(c, modo, soli = "") {
  return occupato = occupato.catch(() => {}).then(async () => {
    const w = await motore();
    await w.setParameters({ tessedit_pageseg_mode: modo, tessedit_char_whitelist: soli });
    return (await w.recognize(c)).data.text;
  });
}

/* ---------- immagini ---------- */
const tela = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const disegno = c => c.getContext("2d", { willReadFrequently: true });
function ritaglia(src, x, y, w, h, k = 1) {
  const c = tela(w * k, h * k), g = disegno(c);
  g.imageSmoothingQuality = "high"; g.drawImage(src, x, y, w, h, 0, 0, c.width, c.height);
  return c;
}

// Le etichette dei voti: macchie di colore piene, più larghe che alte, nella parte sinistra.
function etichette(src) {
  const k = L / src.width, H = Math.round(src.height * k), c = ritaglia(src, 0, 0, src.width, src.height, k), d = disegno(c).getImageData(0, 0, L, H).data;
  const col = new Uint8Array(L * H), luce = new Uint8Array(L * H);
  for (let i = 0, p = 0; i < col.length; i++, p += 4) {
    const a = Math.max(d[p], d[p + 1], d[p + 2]), b = Math.min(d[p], d[p + 1], d[p + 2]);
    luce[i] = (d[p] + d[p + 1] + d[p + 2]) / 3; col[i] = a - b > 60 ? 1 : 0;
  }
  const out = [], pila = [], visto = new Uint8Array(L * H);
  for (let s = 0; s < col.length; s++) {
    if (!col[s] || visto[s]) continue;
    let x0 = L, x1 = 0, y0 = H, y1 = 0, n = 0, r = 0, g = 0, b = 0; pila.push(s); visto[s] = 1;
    while (pila.length) {
      const i = pila.pop(), x = i % L, y = (i - x) / L, p = i * 4; n++; r += d[p]; g += d[p + 1]; b += d[p + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of [x > 0 ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L, i + L]) if (j >= 0 && j < col.length && col[j] && !visto[j]) { visto[j] = 1; pila.push(j); }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (w < L * .07 || w > L * .27 || h < L * .045 || h > L * .16 || w / h < .85 || w / h > 3.4 || n / (w * h) < .55 || x0 > L * .3) continue;
    // Il riquadro bianco attorno: si sale e si scende accanto all'etichetta finché cambia lo sfondo.
    const cx = Math.min(L - 1, x1 + 4), cy = (y0 + y1) >> 1, base = luce[cy * L + cx], max = Math.round(L * .24);
    const bordo = v => { for (let i = 1; i <= max; i++) { const y = cy + v * i; if (y < 0 || y >= H) return null; const q = y * L + cx; if (col[q] || Math.abs(luce[q] - base) > 6) return i; } return max; };
    const su = bordo(-1), giu = bordo(1);
    const intero = su && giu && Math.abs(su - giu) <= Math.max(3, h * .16), alto = Math.max(h * .75, Math.min(su || max, giu || max));
    out.push({ x0, x1, y0, y1, cy, alto, intero: !!intero, colore: b > r && b > g ? "blu" : r > g ? "rosso" : "verde", h });
  }
  // La firma di ogni riga di pixel serve a capire di quanto è scorsa la pagina tra due fotogrammi.
  const F = 12, firma = new Float32Array(H * F), a = Math.round(L * .25), passo = Math.floor(L * .65 / F);
  for (let y = 0; y < H; y++) for (let f = 0; f < F; f++) { let t = 0; for (let x = 0; x < passo; x++) t += luce[y * L + a + f * passo + x]; firma[y * F + f] = t / passo; }
  return { k, H, trovate: out.sort((p, q) => p.y0 - q.y0), firma, F };
}

// Quanti pixel è scorsa la pagina; null se i due fotogrammi non hanno niente in comune.
function scorrimento(A, B) {
  const da = Math.round(A.H * .24), a = Math.round(A.H * .94), F = A.F; let meglio = null, min = 1e9; const tutti = [];
  const prova = (dy, p) => {
    const y0 = Math.max(da, da + dy), y1 = Math.min(a, a + dy); let t = 0, n = 0;
    for (let y = y0; y < y1; y += p) for (let f = 0; f < F; f += 1) { t += Math.abs(A.firma[y * F + f] - B.firma[(y - dy) * F + f]); n++; }
    return t / n;
  };
  const max = Math.round((a - da) * .72);
  for (let dy = -max; dy <= max; dy++) { const v = prova(dy, 3); tutti.push(v); if (v < min) { min = v; meglio = dy; } }
  // Il fotogramma giusto combacia molto meglio di tutti gli altri spostamenti.
  const v = prova(meglio, 1), tipico = tutti.sort((x, y) => x - y)[tutti.length >> 1];
  return v < 7 && v < tipico * .6 ? meglio : null;
}

/* ---------- voto dentro l'etichetta ---------- */
// Cifre e segni si separano per forma: il tratto basso è "-", la crocetta è "+", il blocco largo è "½".
function segni(c) {
  const { width: w, height: h } = c, d = disegno(c).getImageData(0, 0, w, h).data, chiaro = new Uint8Array(w * h);
  const m = new Uint8Array(w * h); let fondo = [];
  for (let i = 0, p = 0; i < m.length; i++, p += 4) m[i] = Math.min(d[p], d[p + 1], d[p + 2]);
  for (let x = Math.round(w * .3); x < w * .7; x++) fondo.push(m[Math.round(h * .1) * w + x]);
  fondo.sort((a, b) => a - b); const soglia = (fondo[fondo.length >> 1] + 255) / 2 + 8;
  const X0 = Math.round(w * .1), X1 = Math.round(w * .9), Y0 = Math.round(h * .12), Y1 = Math.round(h * .88);
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) chiaro[y * w + x] = m[y * w + x] > soglia ? 1 : 0;
  const visto = new Uint8Array(w * h), out = [], pila = [];
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
    const s = y * w + x; if (!chiaro[s] || visto[s]) continue;
    const g = { x0: x, x1: x, y0: y, y1: y, p: [] }; pila.push(s); visto[s] = 1;
    while (pila.length) {
      const i = pila.pop(), a = i % w, b = (i - a) / w; g.p.push(i);
      g.x0 = Math.min(g.x0, a); g.x1 = Math.max(g.x1, a); g.y0 = Math.min(g.y0, b); g.y1 = Math.max(g.y1, b);
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { const j = i + dx + dy * w; if (chiaro[j] && !visto[j]) { visto[j] = 1; pila.push(j); } }
    }
    g.w = g.x1 - g.x0 + 1; g.h = g.y1 - g.y0 + 1;
    if (g.p.length >= h * h * .004) out.push(g);
  }
  return out.sort((a, b) => a.x0 - b.x0);
}
// Forma delle cifre nel carattere di ClasseViva (10×14 puntini, intensità 0-f).
const CIFRE = { 3: "016bdca7201aeeddedc27dea449ee86872003dea0000004df7000357cfd1001aeefd3000059adec20000004dea1220001cddaba2002cdd8ed9439ee82adeddeec2016bddb820", 4: "000007de8000003cff800001aeff900006deff90003cd8ef90019e94df8005ec33df802ce703df909fc425dfa2dffeeefeeeaccccdffec112225df92000003df80000003df80", 5: "2deeeeeee83eeeedeed84ee84433325ee50000007ee42221009eecdddb50aeedcdeed52562016eeb0000001cee2210001ceebca1002dedaee8349ee93ceedeeeb3027cddc720", 6: "11247bcb21126bddda2116cdc864112cec6322116ee97876218eeddddd83aeedaacdc6ced7337debced4224cedbed4223bed8ed5225ceb4dda659dd829dddddea4136acdb832", 7: "bccccddddcacccccdddc5555668dda2233349dd7222235ada6222236cc7412224bca5311127dd8321114adb5331127de9433113aec6332225cd94322239dc6322225aca43222", 8: "138bccb9413beeddeec48dea55aeea9ee5225deb8ee6225dea4cec77ced616deeeed724cfecbded59ee7336debded3222beeded4223ceebee9559efd5deeddeee7148cdcc952", 9: "049bccb7203bcccbcc829dd945adc7cdb4235ddbbdb3333ddcbdb3333cecadc6335dec7ddc99addc29deedcddb1357768dea111234aed612356bdd92139ccdc93112bbb96210" };
// La cifra ridotta a 10×14 puntini, per confrontarla con quelle note.
function impronta(src) {
  const c = tela(10, 14), g = disegno(c); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, 10, 14);
  const d = g.getImageData(0, 0, 10, 14).data; return Array.from({ length: 140 }, (_, i) => 255 - d[i * 4]);
}
async function votoDi(c) {
  const g = segni(c), cifre = [], alta = Math.max(0, ...g.map(s => s.h));
  if (!g.length || alta < c.height * .22) return "";
  let resto = [];
  for (const s of g) { if (!resto.length && s.h > alta * .85 && s.w < s.h * .95 && cifre.length < 2 && !(cifre.length && s.x0 - cifre.at(-1).x1 > alta * .5)) cifre.push(s); else resto.push(s); }
  // La seconda cifra esiste solo nel 10; altrimenti è la metà di "½".
  if (!cifre.length) return "";
  if (cifre.length === 2 && resto.length && !(resto.length === 1 && resto[0].h < alta * .3)) { resto = [cifre.pop(), ...resto]; }
  let segno = "";
  if (resto.length) {
    const x0 = Math.min(...resto.map(s => s.x0)), x1 = Math.max(...resto.map(s => s.x1)), y0 = Math.min(...resto.map(s => s.y0)), y1 = Math.max(...resto.map(s => s.y1)), w = x1 - x0 + 1, h = y1 - y0 + 1;
    segno = h < alta * .3 && w > h * 1.4 ? "-" : h < alta * .8 && w < alta * .8 && resto.length === 1 ? "+" : h > alta * .7 ? "½" : "?";
  }
  if (segno === "?") return "";
  // Solo le cifre, nere su bianco e grandi, vanno al lettore di testo.
  const bx0 = cifre[0].x0, bx1 = cifre.at(-1).x1, by0 = Math.min(...cifre.map(s => s.y0)), by1 = Math.max(...cifre.map(s => s.y1)), k = 48 / (by1 - by0 + 1), src = tela(bx1 - bx0 + 1, by1 - by0 + 1), sg = disegno(src), im = sg.createImageData(src.width, src.height);
  const o = disegno(c).getImageData(bx0, by0, src.width, src.height).data, m = []; for (let i = 0; i < o.length; i += 4) m.push(Math.min(o[i], o[i + 1], o[i + 2]));
  const alto = m.reduce((a, b) => Math.max(a, b)), basso = m.reduce((a, b) => Math.min(a, b));
  m.forEach((v, i) => { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255 - Math.round((v - basso) * 255 / Math.max(1, alto - basso)); im.data[i * 4 + 3] = 255; });
  sg.putImageData(im, 0, 0);
  if (cifre.length === 2) return cifre[0].w < cifre[1].w * .8 ? (segno === "-" ? "10-" : segno ? "" : "10") : "";
  const im2 = impronta(src), vicine = Object.entries(CIFRE).map(([n, f]) => [im2.reduce((t, v, i) => t + Math.abs(v - (parseInt(f[i], 16) * 16 + 8)), 0) / 140, n]).sort((a, b) => a[0] - b[0]);
  if (vicine[0][0] < 40 && vicine[1][0] - vicine[0][0] > 14) return leggiVoto(vicine[0][1] + segno) ? vicine[0][1] + segno : "";
  const f = tela(src.width * k + 48, 96), fg = disegno(f); fg.fillStyle = "#fff"; fg.fillRect(0, 0, f.width, 96); fg.imageSmoothingQuality = "high"; fg.drawImage(src, 24, 24, src.width * k, 48);
  const n = (await testo(f, "10", "0123456789")).replace(/\D/g, "");
  return n && leggiVoto(n + segno) ? n + segno : "";
}

/* ---------- riga ---------- */
function interpreta(t) {
  const d = t.match(/(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{2,4})/);
  let data = null;
  if (d) { const [g, m, a] = [+d[1], +d[2], +d[3] % 100 + 2000], x = new Date(a, m - 1, g); if (x.getDate() === g && x.getMonth() === m - 1) data = `${a}-${String(m).padStart(2, "0")}-${String(g).padStart(2, "0")}`; }
  const tipo = /oral/i.test(t) ? "Orale" : /prat/i.test(t) ? "Pratico" : /scri|graf/i.test(t) ? "Scritto" : "";
  const righe = (d ? t.slice(0, d.index) : t).split("\n"); if (d) righe.pop();
  const materia = righe.map(r => r.replace(/[^\p{L}\s'.,()]/gu, " ").trim()).filter(r => r.replace(/[^\p{L}]/gu, "").length > 2).join(" ").replace(/\s+/g, " ").trim();
  return { data, tipo, materia };
}
const scatto = (src, k, e) => ({
  pill: ritaglia(src, e.x0 / k, e.y0 / k, (e.x1 - e.x0 + 1) / k, (e.y1 - e.y0 + 1) / k, Math.max(1, 80 / ((e.y1 - e.y0 + 1) / k))),
  riga: ritaglia(src, (e.x1 + 5) / k, (e.cy - e.alto + 1.5) / k, (L * .905 - e.x1 - 5) / k, (e.alto * 2 - 3) / k, Math.max(1, Math.min(2, 1000 / src.width))),
});
async function leggiRiga(viste, colore) {
  let r = { materia: "", data: null, tipo: "" };
  for (const v of viste.slice(0, 3)) { const n = interpreta(await testo(v.riga, "6")); if (!r.materia || (!r.data && n.data)) r = n; if (r.materia && r.data) break; }
  const conta = {};
  for (const v of viste) { const x = await votoDi(v.pill); if (x) { conta[x] = (conta[x] || 0) + 1; if (conta[x] === 2) break; } }
  const v = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  return { ...r, voto: v, blu: colore === "blu", immagine: viste[0].pill };
}

/* ---------- file ---------- */
async function foto(file) {
  const b = await createImageBitmap(file), k = Math.min(1, 1440 / b.width), c = ritaglia(b, 0, 0, b.width, b.height, k); b.close();
  return c;
}
async function* fotogrammi(file, avanza) {
  const v = document.createElement("video"), u = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.preload = "auto";
  const attesa = (ev, ms) => new Promise((ok, no) => { const t = setTimeout(() => fine(no, new Error("video lento")), ms), si = () => fine(ok), err = () => fine(no, Object.assign(new Error("video"), { video: true })), fine = (f, x) => { clearTimeout(t); v.removeEventListener(ev, si); v.removeEventListener("error", err); f(x); }; v.addEventListener(ev, si); v.addEventListener("error", err); });
  try {
    const pronto = attesa("loadeddata", 20000); v.src = u; v.load(); await pronto;
    try { await v.play(); v.pause(); } catch {}
    let dur = v.duration;
    if (!Number.isFinite(dur)) { const p = attesa("durationchange", 5000).catch(() => {}); v.currentTime = 1e7; await p; dur = Number.isFinite(v.duration) ? v.duration : v.currentTime; }
    dur = Math.min(dur, 180); const passo = Math.max(.12, dur / 500);
    for (let t = 0; t < dur; t += passo) {
      const p = attesa("seeked", 4000).then(() => true, e => { if (e.video) throw e; return false; }); v.currentTime = t;
      if (await p) yield ritaglia(v, 0, 0, v.videoWidth, v.videoHeight, Math.min(1, 1080 / v.videoWidth));
      avanza(Math.min(1, t / dur));
    }
  } finally { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); }
}

// Un riquadro visto solo a metà lascia una riga senza voto e senza materia: se quel giorno c'è già un voto letto bene, è un resto.
export const senzaResti = righe => righe.filter(a => a.voto || a.materia || !righe.some(b => b.voto && b.materia && b.data === a.data));

// files: video e immagini. avanza({fase, parte, trovati}) aggiorna lo schermo. Restituisce le righe lette, senza doppioni.
export async function leggiRegistro(files, avanza = () => {}, fermato = () => false) {
  motore().catch(() => {});
  const gruppi = []; // un gruppo per ogni tratto continuo di scorrimento
  const aggiungi = (g, src, info) => {
    for (const e of info.trovate) {
      const y = e.cy + g.y; let r = g.righe.find(r => Math.abs(r.y - y) < 7 && r.colore === e.colore);
      const q = e.intero && e.cy + e.alto < info.H * .955 && e.cy - e.alto > info.H * .02 ? 2 : 1;
      if (!r) g.righe.push(r = { y, colore: e.colore, viste: [] });
      r.y = y;
      const peggio = r.viste.at(-1);
      if (r.viste.length < 4 || peggio.q < q) { if (r.viste.length >= 4) r.viste.pop(); r.viste.push({ q, ...scatto(src, info.k, e) }); r.viste.sort((a, b) => b.q - a.q); }
    }
  };
  const quante = () => gruppi.reduce((n, g) => n + g.righe.filter(r => r.viste[0].q === 2).length, 0);
  let fatti = 0;
  for (const f of files) {
    if (fermato()) return [];
    const video = f.type.startsWith("video/") || /\.(mp4|mov|webm|m4v|3gp)$/i.test(f.name);
    if (video) {
      let prima = null, g = null;
      for await (const src of fotogrammi(f, p => avanza({ fase: "guardo", parte: (fatti + p) / files.length, trovati: quante() }))) {
        if (fermato()) return [];
        const info = etichette(src);
        const dy = prima && g ? scorrimento(prima, info) : null;
        if (dy === null || !g) { if (info.trovate.length) gruppi.push(g = { y: 0, righe: [] }); else { prima = info; continue; } } else g.y += dy;
        prima = info; aggiungi(g, src, info);
      }
    } else { const src = await foto(f), g = { y: 0, righe: [] }; gruppi.push(g); aggiungi(g, src, etichette(src)); }
    avanza({ fase: "guardo", parte: ++fatti / files.length, trovati: quante() });
  }
  const tutte = gruppi.flatMap((g, i) => g.righe.filter(r => r.viste[0].q === 2 || g.righe.length < 3).map(r => ({ ...r, g: i })));
  const esito = new Map(); let n = 0;
  for (const r of tutte) {
    if (fermato()) return [];
    avanza({ fase: "leggo", parte: n++ / tutte.length, trovati: tutte.length });
    const x = await leggiRiga(r.viste, r.colore);
    if (!x.voto && !x.data) continue; // non era un voto
    const k = [x.materia, x.data, x.tipo, x.voto].join("|"); if (!esito.has(k)) esito.set(k, new Map());
    const m = esito.get(k); m.set(r.g, [...(m.get(r.g) || []), x]);
  }
  // La stessa riga vista in tratti diversi conta una volta; due righe uguali nello stesso tratto sono due voti.
  const righe = [...esito.values()].flatMap(m => [...m.values()].sort((a, b) => b.length - a.length)[0]);
  const uguale = (a, b) => a.materia === b.materia && a.data === b.data && a.tipo === b.tipo;
  return senzaResti(righe.filter(a => a.voto || !righe.some(b => b.voto && uguale(a, b))));
}

/* ---------- elenco delle materie ---------- */
// La scheda "Materie" ha due colonne di riquadri: nome (al massimo due righe, poi "…") e "3 valutazioni".
export function interpretaMaterie(t) {
  const out = []; let nome = [];
  for (const riga of t.split("\n")) {
    if (/^\W*\S{1,8}\s+va[l1i|]uta/i.test(riga)) {
      const n = nome.join(" ").replace(/\s+/g, " ").trim(); nome = [];
      const pulito = n.replace(/[\s.,…·_-]+$/, "").replace(/^[^\p{L}]+/u, "");
      if (pulito.replace(/[^\p{L}]/gu, "").length > 2) out.push({ nome: pulito, tagliata: /(\.\s*\.|…)\W*$/.test(n) || /\s(di|e|ed|del|della|dei|delle|degli|per|con|a|la|le)$/i.test(pulito), prima: !out.length });
    } else if (riga.replace(/[^\p{L}]/gu, "").length > 1 || (nome.length && /^\s*[eèE]\s*$/.test(riga))) nome.push(riga.replace(/[^\p{L}\s'’.,…()-]/gu, " ").trim());
  }
  return out;
}
// Restituisce { materie: [{nome, tagliata}], divisione: "tri" | "quad" | null }.
export async function leggiMaterie(files, avanza = () => {}, fermato = () => false) {
  motore().catch(() => {});
  const lette = []; let divisione = null, n = 0;
  for (const f of files) {
    const passo = p => avanza((n + p) / files.length);
    if (fermato()) return { materie: [], divisione };
    const src = await foto(f), w = src.width, k = Math.max(1, 1080 / w), px = disegno(src).getImageData(0, 0, w, Math.round(src.height * .4));
    // La testata colorata finisce dove metà della riga non è più colorata.
    let testa = 0;
    for (let y = 0; y < px.height; y += 2) { let c = 0; for (let x = 0; x < w; x += 6) { const i = (y * w + x) * 4, d = px.data; if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 60) c++; } if (c > w / 12) testa = y; }
    if (testa > w * .1 && !divisione) {
      const h = Math.min(testa, w * .17), c = ritaglia(src, 0, testa - h, w, h, k), g = disegno(c), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
      for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - Math.min(d[i + 1], d[i + 2]);
      g.putImageData(im, 0, 0); const t = await testo(c, "6");
      divisione = /quadrim/i.test(t) ? "quad" : /trimes|penta/i.test(t) ? "tri" : null;
    }
    passo(.3);
    const qui = [];
    for (const [a, b] of [[.05, .425], [.52, .89]]) { qui.push(...interpretaMaterie(await testo(ritaglia(src, w * a, testa, w * (b - a), src.height - testa, k), "6"))); passo(b); }
    // Se è la schermata dei voti, le materie si ricavano da lì.
    if (!qui.length) { const i = etichette(src); for (const e of i.trovate) if (e.intero) { const m = interpreta(await testo(scatto(src, i.k, e).riga, "6")); if (m.materia && m.data) qui.push({ nome: m.materia, tagliata: false }); } }
    lette.push(...qui); n++; passo(0);
  }
  // Un riquadro tagliato dal bordo in alto lascia solo la fine del nome: vale quello intero dell'altro screenshot.
  const b = t => t.toLowerCase(), materie = [];
  for (const m of lette) if (!materie.some(x => b(x.nome) === b(m.nome)) && !(m.prima && lette.some(x => x !== m && b(x.nome).endsWith(" " + b(m.nome))))) materie.push({ nome: m.nome, tagliata: m.tagliata, prima: !!m.prima });
  return { materie, divisione };
}
export const prove = { etichette, votoDi, interpreta, scorrimento };
