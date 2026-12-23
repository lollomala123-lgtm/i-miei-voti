// Le immagini animate della guida. Sono disegnate qui, con materie e voti inventati: niente schermate vere.
const figura = (classe, html) => { const d = document.createElement("div"); d.className = "figura " + classe; d.setAttribute("aria-hidden", "true"); d.innerHTML = html; return d; };
const telefono = (dentro, fuori = "") => `<div class="tel"><div class="schermo">${dentro}</div>${fuori}</div>`;
const VOTI = [["8", "v", "Italiano", "12/12"], ["6", "g", "Matematica", "10/12"], ["7½", "v", "Inglese", "05/12"], ["5½", "r", "Storia", "02/12"], ["7", "g", "Scienze", "28/11"], ["9", "v", "Motoria", "24/11"], ["6+", "g", "Inglese", "20/11"], ["8-", "v", "Storia", "17/11"], ["7", "g", "Italiano", "11/11"], ["6½", "g", "Matematica", "06/11"]];
const elenco = VOTI.map(([v, c, m, d]) => `<div class="rv"><i class="${c}">${v}</i><span><b>${m}</b>${d}</span></div>`).join("");
const testata = `<div class="testa">Valutazioni<div class="linguette"><span class="l1">Ultime valutazioni</span><span class="l2">Materie</span></div></div>`;
const materie = [["Italiano", 4], ["Matematica", 3], ["Inglese", 2], ["Storia", 2], ["Scienze", 3], ["Motoria", 2]].map(([m, n]) => `<div class="rm"><b>${m}</b>${n} valutazioni</div>`).join("");
const dito = `<div class="dito"></div>`;

export const screenshot = () => figura("fscreen", telefono(`${testata}<div class="corpo c1">${elenco}</div><div class="corpo c2">${materie}</div>${dito}<div class="lampo"></div>`, `<div class="mini"><div class="testa"></div><div class="c2">${materie}</div></div>`));
export const video = () => figura("fvideo", telefono(`${testata}<div class="corpo"><div class="nastro">${elenco}</div></div>${dito}`, `<div class="rec"><i></i>REC</div>`));

const giro = (v, male) => `<span class="anello${male ? " male" : ""}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="giro" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="${v * 10} 100"/></svg><b>${v.toFixed(2).replace(".", ",")}</b></span>`;
const tessere = l => l.map(([m, v]) => `<div class="card mat">${giro(v, v < 5.5)}<strong>${m}</strong></div>`).join("");
const T1 = [["Italiano", 7.25], ["Inglese", 6.5], ["Matematica", 5.2], ["Scienze", 8], ["Storia", 6.75], ["Motoria", 9]], T2 = [["Italiano", 7.5], ["Inglese", 7], ["Matematica", 6.25], ["Scienze", 8.25], ["Storia", 7], ["Motoria", 8.5]];
export const anelli = () => figura("fanelli", `<div class="griglia">${tessere(T1)}</div><div class="chiave"><span><i></i>5,5 o più</span><span class="male"><i></i>sotto 5,5</span></div>`);
export const periodi = nomi => figura("fperiodi", `<div class="barra"><i></i><span>${nomi[0]}</span><span>${nomi[1]}</span></div><div class="finestra"><div class="nastro"><div class="griglia">${tessere(T1)}</div><div class="griglia">${tessere(T2)}</div></div></div>${dito}`);
export const andamento = () => figura("fandamento", `<div class="card"><b class="grande">6,50</b><svg viewBox="0 0 300 130"><path class="rg" d="M0 20H300M0 65H300M0 110H300"/><path class="linea" pathLength="1" d="M12 104L70 84L128 92L186 58L244 46"/>${[[12, 104], [70, 70], [128, 108], [186, 26], [244, 34]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" style="--n:${i}"/>`).join("")}</svg></div><div class="card obiettivo"><span>Media che vorrei</span><b>7</b><strong>Con 8 al prossimo voto arrivi a 7</strong></div>`);
export const aggiungi = () => figura("faggiungi", `<div class="due"><div class="card"><svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 9v6l4.5-3z"/></svg><b>Da un video</b></div><div class="card"><svg viewBox="0 0 24 24"><path d="M4 20l1-4L16.500 4.500l3 3L8 19z M14 7l3 3"/></svg><b>A mano</b></div></div><div class="tasto">Aggiungi voti</div>${dito}`);
