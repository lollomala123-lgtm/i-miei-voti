// Indirizzi delle superiori e materie di ogni classe.
// Una materia vale per tutti e cinque gli anni, oppure solo per quelli indicati dopo i due punti: "Fisica:345".
// L'elenco è quello nazionale (DPR 87, 88 e 89 del 2010, D.Lgs. 61/2017): le scuole possono cambiare qualcosa,
// e le materie che mancano si aggiungono da sole quando si legge il registro.

// Nome completo → nome breve per il quadro. I nomi completi sono quelli dei registri.
const BREVI = {
  "Lingua e letteratura italiana": "Italiano", "Lingua inglese": "Inglese", "Educazione civica": "Ed. civica", "Scienze motorie e sportive": "Motoria",
  "Storia e geografia": "Storia e geo", "Lingua e cultura latina": "Latino", "Lingua e cultura greca": "Greco", "Scienze naturali": "Scienze", "Storia dell'arte": "Arte",
  "Disegno e storia dell'arte": "Arte", "Diritto ed economia": "Diritto", "Diritto ed economia dello sport": "Diritto sport", "Discipline sportive": "Disc. sportive",
  "Seconda lingua straniera": "2ª lingua", "Terza lingua straniera": "3ª lingua", "Scienze umane": "Sc. umane", "Diritto ed economia politica": "Diritto ed ec.",
  "Esecuzione e interpretazione": "Strumento", "Teoria, analisi e composizione": "Teoria", "Storia della musica": "St. musica", "Laboratorio di musica d'insieme": "Insieme", "Tecnologie musicali": "Tecnologie",
  "Discipline grafiche e pittoriche": "Pittoriche", "Discipline geometriche": "Geometriche", "Discipline plastiche e scultoree": "Plastiche", "Laboratorio artistico": "Laboratorio", "Chimica dei materiali": "Chimica",
  "Scienze integrate (scienze della terra e biologia)": "Scienze", "Scienze integrate (fisica)": "Fisica", "Scienze integrate (chimica)": "Chimica", "Scienze sperimentali": "Scienze",
  "Tecnologie informatiche": "Informatica", "Tecnologie dell'informazione e della comunicazione": "TIC", "Tecnologie e tecniche di rappresentazione grafica": "TTRG", "Scienze e tecnologie applicate": "STA", "Complementi di matematica": "Compl. mate",
  "Economia aziendale": "Ec. aziendale", "Economia aziendale e geopolitica": "Ec. aziendale", "Economia politica": "Ec. politica", "Relazioni internazionali": "Relazioni int.", "Tecnologie della comunicazione": "Tec. comun.",
  "Discipline turistiche e aziendali": "Turistiche", "Geografia turistica": "Geografia", "Diritto e legislazione turistica": "Diritto", "Arte e territorio": "Arte",
  "Tecnologie e progettazione di sistemi elettrici ed elettronici": "TPSEE", "Elettrotecnica ed elettronica": "Elettrotecnica", "Sistemi automatici": "Sistemi",
  "Tecnologie e progettazione di sistemi informatici e di telecomunicazioni": "TPSIT", "Gestione progetto e organizzazione d'impresa": "GPO", "Sistemi e reti": "Sistemi e reti", "Telecomunicazioni": "Telecom.",
  "Meccanica, macchine ed energia": "Meccanica", "Sistemi e automazione": "Sistemi", "Tecnologie meccaniche di processo e prodotto": "Tecnologia", "Disegno, progettazione e organizzazione industriale": "DPO", "Impianti energetici, disegno e progettazione": "Impianti",
  "Chimica analitica e strumentale": "Ch. analitica", "Chimica organica e biochimica": "Ch. organica", "Tecnologie chimiche industriali": "Tec. chimiche", "Biologia, microbiologia e tecnologie di controllo ambientale": "Biologia", "Fisica ambientale": "Fisica amb.",
  "Biologia, microbiologia e tecnologie di controllo sanitario": "Biologia", "Igiene, anatomia, fisiologia, patologia": "Igiene", "Legislazione sanitaria": "Legislazione",
  "Gestione del cantiere e sicurezza dell'ambiente di lavoro": "Cantiere", "Progettazione, costruzioni e impianti": "Progettazione", "Geopedologia, economia ed estimo": "Estimo", "Topografia": "Topografia",
  "Produzioni animali": "Pr. animali", "Produzioni vegetali": "Pr. vegetali", "Trasformazione dei prodotti": "Trasformaz.", "Economia, estimo, marketing e legislazione": "Estimo", "Genio rurale": "Genio rurale", "Biotecnologie agrarie": "Biotecnologie", "Gestione dell'ambiente e del territorio": "Ambiente",
  "Teoria della comunicazione": "Teoria com.", "Progettazione multimediale": "Prog. multim.", "Tecnologie dei processi di produzione": "Tec. processi", "Organizzazione e gestione dei processi produttivi": "Processi", "Laboratori tecnici": "Laboratori",
  "Chimica applicata e nobilitazione dei materiali": "Chimica", "Economia e marketing delle aziende della moda": "Marketing", "Tecnologie dei materiali e dei processi produttivi": "Tecnologie", "Ideazione, progettazione e industrializzazione dei prodotti moda": "Progettazione",
  "Elettrotecnica, elettronica e automazione": "Elettrotecnica", "Scienze della navigazione, struttura e costruzione del mezzo": "Navigazione", "Meccanica e macchine": "Meccanica",
  "Laboratori tecnologici ed esercitazioni": "Laboratori", "Tecnologie meccaniche e applicazioni": "Meccanica", "Tecnologie elettrico-elettroniche e applicazioni": "Elettronica", "Tecnologie e tecniche di installazione e manutenzione": "Manutenzione",
  "Tecnologie, disegno e progettazione": "Progettazione", "Tecnologie applicate ai materiali e ai processi produttivi": "Tecnologie", "Progettazione e produzione": "Progettazione", "Tecniche di distribuzione e marketing": "Marketing",
  "Scienze umane e sociali": "Sc. umane", "Metodologie operative": "Metodologie", "Igiene e cultura medico-sanitaria": "Igiene", "Psicologia generale e applicata": "Psicologia", "Diritto, economia e tecnica amministrativa del settore socio-sanitario": "Diritto",
  "Tecniche professionali dei servizi commerciali": "Tecn. comm.", "Tecniche di comunicazione": "Comunicaz.", "Scienza degli alimenti": "Alimenti", "Scienza e cultura dell'alimentazione": "Alimentaz.", "Laboratorio enogastronomia cucina": "Cucina", "Laboratorio sala e vendita": "Sala", "Laboratorio accoglienza turistica": "Accoglienza", "Diritto e tecniche amministrative": "Diritto",
  "Laboratorio di scienze e tecnologie agrarie": "Lab. agrario", "Agronomia territoriale ed ecosistemi forestali": "Agronomia", "Tecniche delle produzioni vegetali e zootecniche": "Produzioni", "Economia agraria e legislazione": "Ec. agraria",
  "Tecnologie della fotografia e degli audiovisivi": "Fotografia", "Progettazione e realizzazione del prodotto fotografico e audiovisivo": "Progettazione", "Storia delle arti applicate": "Arte",
  "Anatomia, fisiologia e igiene": "Anatomia", "Scienze dei materiali dentali e laboratorio": "Materiali", "Rappresentazione e modellazione odontotecnica": "Modellazione", "Esercitazioni di laboratorio odontotecnico": "Laboratorio", "Gnatologia": "Gnatologia",
  "Discipline sanitarie": "Sanitarie", "Ottica e ottica applicata": "Ottica", "Esercitazioni di lenti oftalmiche": "Lenti", "Esercitazioni di optometria": "Optometria", "Esercitazioni di contattologia": "Contattologia",
};
import { pulito, inFrase } from "./logica.js";
export const nomeBreve = n => BREVI[n] || Object.entries(BREVI).find(([k]) => k.toLowerCase() === n.toLowerCase())?.[1] || n;

const S1 = "Scienze integrate (scienze della terra e biologia)", FIS = "Scienze integrate (fisica)", CHI = "Scienze integrate (chimica)", L2 = "Seconda lingua straniera", L3 = "Terza lingua straniera", TTRG = "Tecnologie e tecniche di rappresentazione grafica", TIC = "Tecnologie dell'informazione e della comunicazione";
const COMUNI = ["Lingua e letteratura italiana", "Lingua inglese", "Matematica", "Scienze motorie e sportive", "Educazione civica"];
const LICEO = [...COMUNI, "Storia e geografia:12", "Storia:345", "Filosofia:345", "Fisica:345"];
const TECNICO = [...COMUNI, "Storia", "Diritto ed economia:12", "Geografia:1"];
// Le prime dei tecnici seguono dal 2026/27 il nuovo ordinamento: scienze unite in una materia sola.
const TECNOLOGICO = [...TECNICO, "Scienze sperimentali:1", TIC + ":1", S1 + ":2", FIS + ":2", CHI + ":2", TTRG + ":2", "Scienze e tecnologie applicate:2"];
const COMPL = "Complementi di matematica:34";
const ECONOMICO = [...TECNICO, "Geografia:2", L2 + ":12", "Economia aziendale:12", "Scienze sperimentali:1", TIC + ":1", S1 + ":2", CHI + ":2", "Informatica:2"];
const PROF = [...COMUNI, "Storia", "Geografia:12", "Diritto ed economia:12", "Scienze integrate:12", TIC + ":12"];
const tre = (...m) => m.map(x => /:\d+$/.test(x) ? x : x + ":345");
const due = (...m) => m.map(x => x + ":12");
const ARTE = [...LICEO, "Storia dell'arte", "Scienze naturali:12", ...due("Discipline grafiche e pittoriche", "Discipline geometriche", "Discipline plastiche e scultoree", "Laboratorio artistico")];
const artistico = (id, nome, progetto, lab, scienze = "Chimica dei materiali:34") => ({ id, nome, scuole: "Venturi", materie: [...ARTE, scienze, ...tre(progetto, lab)] });

export const GRUPPI = [
  { nome: "Licei", indirizzi: [
    { id: "scientifico", nome: "Liceo scientifico", scuole: "Tassoni, Wiligelmo", materie: [...LICEO, "Fisica:12", "Lingua e cultura latina", "Scienze naturali", "Disegno e storia dell'arte"] },
    { id: "scienze-applicate", nome: "Liceo scientifico, scienze applicate", scuole: "Tassoni, Wiligelmo", materie: [...LICEO, "Fisica:12", "Informatica", "Scienze naturali", "Disegno e storia dell'arte"] },
    { id: "sportivo", nome: "Liceo scientifico sportivo", scuole: "Tassoni", materie: [...LICEO, "Fisica:12", "Scienze naturali", "Diritto ed economia dello sport:345", "Discipline sportive"] },
    { id: "classico", nome: "Liceo classico", scuole: "Muratori San Carlo", materie: [...LICEO, "Lingua e cultura latina", "Lingua e cultura greca", "Scienze naturali", "Storia dell'arte:345"] },
    { id: "linguistico", nome: "Liceo linguistico", scuole: "Muratori San Carlo, Selmi", materie: [...LICEO, "Lingua e cultura latina:12", L2, L3, "Scienze naturali", "Storia dell'arte:345"] },
    { id: "scienze-umane", nome: "Liceo delle scienze umane", scuole: "Sigonio", materie: [...LICEO, "Lingua e cultura latina", "Scienze umane", "Diritto ed economia:12", "Scienze naturali", "Storia dell'arte:345"] },
    { id: "economico-sociale", nome: "Liceo economico sociale (LES)", scuole: "Sigonio", materie: [...LICEO, L2, "Scienze umane", "Diritto ed economia politica", "Scienze naturali:12", "Storia dell'arte:345"] },
    { id: "musicale", nome: "Liceo musicale", scuole: "Sigonio", materie: [...LICEO, "Scienze naturali:12", "Storia dell'arte", "Esecuzione e interpretazione", "Teoria, analisi e composizione", "Storia della musica", "Laboratorio di musica d'insieme", "Tecnologie musicali"] },
    artistico("arte-figurative", "Liceo artistico, arti figurative", "Discipline pittoriche e plastiche", "Laboratorio della figurazione"),
    artistico("arte-architettura", "Liceo artistico, architettura e ambiente", "Discipline progettuali architettura e ambiente", "Laboratorio di architettura"),
    artistico("arte-design", "Liceo artistico, design", "Discipline progettuali design", "Laboratorio del design"),
    artistico("arte-audiovisivo", "Liceo artistico, audiovisivo e multimediale", "Discipline audiovisive e multimediali", "Laboratorio audiovisivo e multimediale", "Scienze naturali:34"),
    artistico("arte-grafica", "Liceo artistico, grafica", "Discipline grafiche", "Laboratorio di grafica", "Scienze naturali:34"),
    artistico("arte-scenografia", "Liceo artistico, scenografia", "Discipline progettuali scenografiche", "Laboratorio di scenografia"),
    { id: "made-in-italy", nome: "Liceo del made in Italy", scuole: "Barozzi", materie: [...LICEO, L2, "Diritto", "Economia politica", "Scienze naturali:12", "Storia dell'arte"] },
  ] },
  { nome: "Istituti tecnici", indirizzi: [
    { id: "elettronica", nome: "ITIS elettronica, elettrotecnica e automazione", scuole: "Corni", materie: [...TECNOLOGICO, COMPL, ...tre("Tecnologie e progettazione di sistemi elettrici ed elettronici", "Elettrotecnica ed elettronica", "Sistemi automatici")] },
    { id: "informatica", nome: "ITIS informatica", materie: [...TECNOLOGICO, COMPL, ...tre("Informatica", "Sistemi e reti", "Tecnologie e progettazione di sistemi informatici e di telecomunicazioni", "Telecomunicazioni:34", "Gestione progetto e organizzazione d'impresa:5")] },
    { id: "telecomunicazioni", nome: "ITIS telecomunicazioni", materie: [...TECNOLOGICO, COMPL, ...tre("Telecomunicazioni", "Sistemi e reti", "Tecnologie e progettazione di sistemi informatici e di telecomunicazioni", "Informatica:34", "Gestione progetto e organizzazione d'impresa:5")] },
    { id: "meccanica", nome: "ITIS meccanica e meccatronica", scuole: "Corni", materie: [...TECNOLOGICO, COMPL, ...tre("Meccanica, macchine ed energia", "Sistemi e automazione", "Tecnologie meccaniche di processo e prodotto", "Disegno, progettazione e organizzazione industriale")] },
    { id: "energia", nome: "ITIS energia", materie: [...TECNOLOGICO, COMPL, ...tre("Meccanica, macchine ed energia", "Sistemi e automazione", "Tecnologie meccaniche di processo e prodotto", "Impianti energetici, disegno e progettazione")] },
    { id: "chimica", nome: "ITIS chimica e materiali", materie: [...TECNOLOGICO, COMPL, ...tre("Chimica analitica e strumentale", "Chimica organica e biochimica", "Tecnologie chimiche industriali")] },
    { id: "bio-ambientali", nome: "Biotecnologie ambientali", materie: [...TECNOLOGICO, COMPL, ...tre("Chimica analitica e strumentale", "Chimica organica e biochimica", "Biologia, microbiologia e tecnologie di controllo ambientale", "Fisica ambientale")] },
    { id: "bio-sanitarie", nome: "Biotecnologie sanitarie", materie: [...TECNOLOGICO, COMPL, ...tre("Chimica analitica e strumentale:34", "Chimica organica e biochimica", "Biologia, microbiologia e tecnologie di controllo sanitario", "Igiene, anatomia, fisiologia, patologia", "Legislazione sanitaria:5")] },
    { id: "grafica", nome: "Grafica e comunicazione", materie: [...TECNOLOGICO, COMPL, ...tre("Teoria della comunicazione:34", "Progettazione multimediale", "Tecnologie dei processi di produzione", "Organizzazione e gestione dei processi produttivi:5", "Laboratori tecnici")] },
    { id: "moda-tecnico", nome: "Sistema moda", materie: [...TECNOLOGICO, COMPL, ...tre("Chimica applicata e nobilitazione dei materiali", "Economia e marketing delle aziende della moda", "Tecnologie dei materiali e dei processi produttivi", "Ideazione, progettazione e industrializzazione dei prodotti moda")] },
    { id: "trasporti", nome: "Trasporti e logistica", materie: [...TECNOLOGICO, COMPL, ...tre("Elettrotecnica, elettronica e automazione", "Diritto ed economia", "Scienze della navigazione, struttura e costruzione del mezzo", "Meccanica e macchine", "Logistica:34")] },
    { id: "geometra", nome: "Costruzioni, ambiente e territorio (geometra)", scuole: "Guarini", materie: [...TECNOLOGICO, COMPL, ...tre("Gestione del cantiere e sicurezza dell'ambiente di lavoro", "Progettazione, costruzioni e impianti", "Geopedologia, economia ed estimo", "Topografia")] },
    { id: "agrario", nome: "Agraria, agroalimentare e agroindustria", materie: [...TECNOLOGICO, COMPL, ...tre("Produzioni animali", "Produzioni vegetali", "Trasformazione dei prodotti", "Economia, estimo, marketing e legislazione", "Genio rurale:34", "Biotecnologie agrarie:45", "Gestione dell'ambiente e del territorio:5")] },
    { id: "afm", nome: "Amministrazione, finanza e marketing (ragioneria)", scuole: "Barozzi", materie: [...ECONOMICO, L2 + ":345", ...tre("Informatica:34", "Economia aziendale", "Diritto", "Economia politica")] },
    { id: "rim", nome: "Relazioni internazionali per il marketing", scuole: "Barozzi", materie: [...ECONOMICO, L2 + ":345", ...tre(L3, "Economia aziendale e geopolitica", "Diritto", "Relazioni internazionali", "Tecnologie della comunicazione:34")] },
    { id: "sia", nome: "Sistemi informativi aziendali", scuole: "Barozzi", materie: [...ECONOMICO, L2 + ":3", ...tre("Informatica", "Economia aziendale", "Diritto", "Economia politica")] },
    { id: "turismo", nome: "Turismo", scuole: "Barozzi", materie: [...ECONOMICO, L2 + ":345", ...tre(L3, "Discipline turistiche e aziendali", "Geografia turistica", "Diritto e legislazione turistica", "Arte e territorio")] },
  ] },
  { nome: "Istituti professionali", indirizzi: [
    { id: "manutenzione", nome: "Manutenzione e assistenza tecnica", materie: [...PROF, TTRG + ":12", "Laboratori tecnologici ed esercitazioni", ...tre("Tecnologie meccaniche e applicazioni", "Tecnologie elettrico-elettroniche e applicazioni", "Tecnologie e tecniche di installazione e manutenzione")] },
    { id: "made-italy-prof", nome: "Industria e artigianato, moda", materie: [...PROF, "Tecnologie, disegno e progettazione:12", "Laboratori tecnologici ed esercitazioni", ...tre("Tecnologie applicate ai materiali e ai processi produttivi", "Progettazione e produzione", "Tecniche di distribuzione e marketing")] },
    { id: "sanita", nome: "Servizi per la sanità e l'assistenza sociale", materie: [...PROF, L2, "Scienze umane e sociali:12", "Metodologie operative", ...tre("Igiene e cultura medico-sanitaria", "Psicologia generale e applicata", "Diritto, economia e tecnica amministrativa del settore socio-sanitario")] },
    { id: "commerciale", nome: "Servizi commerciali", materie: [...PROF, L2, "Tecniche professionali dei servizi commerciali", ...tre("Diritto ed economia", "Tecniche di comunicazione")] },
    { id: "alberghiero", nome: "Enogastronomia e ospitalità (alberghiero)", materie: [...PROF, L2, ...due("Scienza degli alimenti", "Laboratorio accoglienza turistica"), "Laboratorio enogastronomia cucina", "Laboratorio sala e vendita", ...tre("Scienza e cultura dell'alimentazione", "Diritto e tecniche amministrative")] },
    { id: "agricoltura", nome: "Agricoltura e sviluppo rurale", materie: [...PROF, "Laboratorio di scienze e tecnologie agrarie", ...tre("Agronomia territoriale ed ecosistemi forestali", "Tecniche delle produzioni vegetali e zootecniche", "Economia agraria e legislazione")] },
    { id: "spettacolo", nome: "Servizi culturali e dello spettacolo", materie: [...PROF, "Tecnologie della fotografia e degli audiovisivi", "Laboratori tecnologici ed esercitazioni", ...tre("Progettazione e realizzazione del prodotto fotografico e audiovisivo", "Storia delle arti applicate")] },
    { id: "odontotecnico", nome: "Odontotecnico", materie: [...PROF, "Anatomia, fisiologia e igiene:12", "Rappresentazione e modellazione odontotecnica:1234", "Esercitazioni di laboratorio odontotecnico", "Scienze dei materiali dentali e laboratorio:345", "Gnatologia:45"] },
    { id: "ottico", nome: "Ottico", materie: [...PROF, "Ottica e ottica applicata", "Esercitazioni di lenti oftalmiche:1234", ...tre("Discipline sanitarie", "Esercitazioni di optometria", "Esercitazioni di contattologia")] },
  ] },
  { nome: "Altro", indirizzi: [
    { id: "altro", nome: "La mia scuola non c'è", nota: "Parti dalle materie comuni e aggiungi le tue", materie: [...COMUNI, "Storia"] },
  ] },
];
export const indirizzo = id => GRUPPI.flatMap(g => g.indirizzi).find(i => i.id === id);
export function materieDi(id, anno) {
  const out = [];
  for (const m of indirizzo(id).materie) {
    const [, nome, anni] = m.match(/^(.*?)(?::(\d+))?$/);
    if ((!anni || anni.includes(String(anno))) && !out.includes(nome)) out.push(nome);
  }
  return out;
}

// Quante lettere cambiano tra due nomi; oltre 3 non interessa.
function distanza(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; }
  return r[b.length];
}
// Dai nomi letti nello screenshot a quelli veri: corregge le lettere sbagliate e completa quelli tagliati.
export function nomiVeri(letti) {
  const noti = [...new Set([...Object.keys(BREVI), ...GRUPPI.flatMap(g => g.indirizzi).flatMap(i => i.materie.map(m => m.replace(/:\d+$/, "")))])];
  const giusto = n => { const q = pulito(n); let m = null, min = Math.min(3, Math.floor(q.length / 7)) + .5; for (const x of noti) { const d = distanza(q, pulito(x)); if (d < min) { min = d; m = x; } } return m; };
  const interi = letti.filter(x => !x.tagliata).map(x => giusto(x.nome)).filter(Boolean);
  // L'indirizzo che ha più materie in comune aiuta a scegliere tra nomi che cominciano uguale.
  let simile = [], punti = 0;
  for (const i of GRUPPI.flatMap(g => g.indirizzi)) { const m = i.materie.map(x => x.replace(/:\d+$/, "")), p = interi.filter(x => m.includes(x)).length; if (p > punti) { punti = p; simile = m; } }
  const out = [];
  for (const x of letti) {
    let r = { nome: giusto(x.nome) || inFrase(x.nome) };
    // Primo riquadro tagliato in alto ("Letteratura italiana"): se un solo nome finisce così, è quello.
    if (x.prima && !x.tagliata && !giusto(x.nome)) { const c = noti.filter(n => pulito(n).endsWith(" " + pulito(x.nome))); if (c.length === 1) r = { nome: c[0] }; }
    if (x.tagliata) {
      const c = noti.filter(n => pulito(n).startsWith(pulito(x.nome))), v = c.filter(n => simile.includes(n));
      r = v.length === 1 ? { nome: v[0] } : c.length === 1 ? { nome: c[0] } : { nome: inFrase(x.nome) + "…", tronco: x.nome };
    }
    if (!out.some(o => o.nome === r.nome)) out.push(r);
  }
  return out;
}
