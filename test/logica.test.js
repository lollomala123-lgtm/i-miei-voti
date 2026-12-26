import test from "node:test";
import assert from "node:assert/strict";
import { voto, media, generale, andamento, periodoDi, annoDi, versoObiettivo, abbina, idMateria, segnaDoppi, sotto } from "../logica.js";
import { senzaResti } from "../lettura.js";
import { GRUPPI, materieDi, nomeBreve, nomiVeri } from "../scuole.js";

const materie = (id, anno) => Object.fromEntries(materieDi(id, anno).map(n => [idMateria(n), { nome: n }]));
const v = (materia, voto, data = "2026-10-01", peso = 1) => ({ materia, voto, data, peso });

test("voti scritti come sul registro", () => {
  assert.deepEqual(["7", "7,5", "7+", "8-", "7½", "7 1/2", "6/7", "10", "10-"].map(t => voto(t)?.voto), [7, 7.5, 7.25, 7.75, 7.5, 7.5, 6.5, 10, 9.75]);
  for (const t of ["", "0", "11", "10+", "6/8", "ciao"]) assert.equal(voto(t), null, t);
});
test("medie: i voti che non contano restano fuori, la generale pesa ogni materia allo stesso modo", () => {
  assert.equal(media([v("a", 6), v("a", 8), v("a", 2, "2026-10-01", 0)]), 7);
  assert.equal(media([v("a", 6, "2026-10-01", 0)]), null);
  assert.equal(generale([v("a", 6), v("a", 6), v("b", 8)]), 7);
  assert.deepEqual(andamento([v("a", 8, "2026-10-02"), v("a", 6)], media).map(p => p.m), [6, 7]);
  assert.equal(sotto(5.5), false); assert.equal(sotto(5.49), true);
});
test("periodi e anno scolastico", () => {
  assert.deepEqual(["2026-09-15", "2026-12-31", "2027-01-06", "2027-01-07", "2027-06-05"].map(d => periodoDi(d, "01-07")), [1, 1, 1, 2, 2]);
  assert.equal(periodoDi("2027-01-20", "02-01"), 1);
  assert.equal(annoDi("2027-06-05"), annoDi("2026-09-15"));
});
test("obiettivo", () => {
  assert.match(versoObiettivo([v("a", 6), v("a", 7)], 7)[0], /^Già con un 7 sali a 6,67/);
  assert.match(versoObiettivo([v("a", 8)], 7)[0], /^Al prossimo voto basta 6 per restare a 7/);
  assert.match(versoObiettivo([v("a", 4), v("a", 4)], 7)[0], /^Già con un 6 sali a 4,67/);
});
test("ogni indirizzo ha materie sensate in ogni classe, con nomi brevi che ci stanno", () => {
  const ids = new Set();
  for (const i of GRUPPI.flatMap(g => g.indirizzi)) {
    assert(!ids.has(i.id), i.id); ids.add(i.id);
    for (let a = 1; a <= 5; a++) {
      const m = materieDi(i.id, a);
      assert(m.length >= 6 && m.length <= 18, `${i.id} ${a}: ${m.length}`);
      assert.equal(new Set(m.map(idMateria)).size, m.length, i.id);
      for (const n of m) assert.equal(abbina(n.toUpperCase(), materie(i.id, a)), idMateria(n), `${i.id} ${a}: ${n}`);
    }
  }
});
test("le materie del registro trovano la loro, anche con una lettera sbagliata", () => {
  const e = materie("elettronica", 4), l = materie("scientifico", 4), t = materie("elettronica", 2);
  const id = (x, m) => m[abbina(x, m)]?.nome ?? null;
  assert.equal(id("TECNOLOGIE E PROGETTAZIONE DI SISTEMI ELETTRICI ED ELETTRONICI", e), "Tecnologie e progettazione di sistemi elettrici ed elettronici");
  assert.equal(id("ELETTROTECNICA ED ELETTRONICA", e), "Elettrotecnica ed elettronica");
  assert.equal(id("ITALIANO", e), "Lingua e letteratura italiana");
  assert.equal(id("LINGUA E CULTURA STRANIERA (INGLESE)", e), "Lingua inglese");
  assert.equal(id("MATEMATlCA", e), "Matematica");
  assert.equal(id("LATINO", l), "Lingua e cultura latina");
  assert.equal(id("STORIA", l), "Storia");
  assert.equal(id("FISICA", t), "Scienze integrate (fisica)");
  assert.equal(id("RELIGIONE CATTOLICA", e), null);
  assert.equal(id("STORIA DELL'ARTE", e), null);
});
test("le materie dell'ITIS elettronica in quarta sono quelle attese", () => {
  assert.deepEqual(materieDi("elettronica", 4).map(nomeBreve).sort(), ["Compl. mate", "Ed. civica", "Elettrotecnica", "Inglese", "Italiano", "Matematica", "Motoria", "Sistemi", "Storia", "TPSEE"]);
});
test("un secondo video non raddoppia i voti", () => {
  const a = { materia: "x", data: "2026-10-01", voto: 6, tipo: "Orale" };
  assert.deepEqual(segnaDoppi([a, { ...a }], [a]), [true, false]);
  assert.deepEqual(segnaDoppi([{ ...a, voto: 7 }], [a]), [false]);
});
test("i nomi letti dallo screenshot delle materie vengono corretti e completati", () => {
  const t = nome => ({ nome, tagliata: true }), i = nome => ({ nome, tagliata: false });
  const nomi = l => nomiVeri(l).map(x => x.nome);
  assert.deepEqual(nomi([i("Lingua E Letteratura ltaliana"), i("Elettrotecnica Ed Elettronica"), i("Sistemi Automatici"), t("Tecnologie E Progettazione Di"), i("Teatro E Cinema")]),
    ["Lingua e letteratura italiana", "Elettrotecnica ed elettronica", "Sistemi automatici", "Tecnologie e progettazione di sistemi elettrici ed elettronici", "Teatro e cinema"]);
  assert.equal(nomi([i("Informatica"), i("Sistemi E Reti"), i("Telecomunicazioni"), t("Tecnologie E Progettazione Di")]).at(-1), "Tecnologie e progettazione di sistemi informatici e di telecomunicazioni");
  // Se non si può sapere, resta tagliato e si completa con il primo voto.
  const [m] = nomiVeri([t("Laboratorio Di Prove E")]); assert.equal(m.nome, "Laboratorio di prove e…");
  assert.equal(abbina("LABORATORIO DI PROVE E MISURE", { x: { nome: m.nome, tronco: m.tronco } }), "x");
});
test("un nome tagliato in alto nello screenshot si completa, uno intero no", () => {
  const n = (nome, prima) => nomiVeri([{ nome, prima, tagliata: false }])[0].nome;
  assert.equal(n("Letteratura Italiana", true), "Lingua e letteratura italiana");
  assert.equal(n("Fisica", true), "Fisica"); assert.equal(n("Storia", true), "Storia");
  assert.equal(n("Religione Cattolica", true), "Religione cattolica");
});
test("un riquadro letto a metà non diventa un voto in più", () => {
  const buono = { voto: "7", materia: "STORIA", data: "2026-10-01" }, resto = { voto: "", materia: "", data: "2026-10-01" }, solo = { ...resto, data: "2026-10-09" }, incerto = { ...buono, voto: "" };
  assert.deepEqual(senzaResti([buono, resto, solo, incerto]), [buono, solo, incerto]);
});
