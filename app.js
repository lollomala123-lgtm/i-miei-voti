// I miei voti: tutto resta nel browser di chi la usa.
import { num, iso, giornoDi, annoDi, periodoDi as periodoCon, voto as leggiVoto, media, perMateria, generale, andamento, sotto, versoObiettivo, idMateria, abbina, inFrase, segnaDoppi } from "./logica.js";
import { GRUPPI, indirizzo, materieDi, nomeBreve, nomiVeri } from "./scuole.js";

const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const bottone=(c,x,f)=>{const b=el("button",c,x);b.type="button";b.onclick=f;return b};
const giorno=(s,o={day:"numeric",month:"short"})=>giornoDi(s).toLocaleDateString("it-IT",o);
const dt=giornoDi;
const quanti=n=>n===1?"1 voto":n+" voti";
const oggi=()=>iso(new Date());

/* ---------- dati ---------- */
// { conf:{divisione:"tri"|"quad",inizio:"01-07",obiettivo}, tappa:"carica"|"funzioni"|"fatto", visti:[consigli già letti],
//   materie:{id:{nome,breve,tronco?}}, voti:{id:{materia,voto,testo,data,tipo,periodo,peso,nota}} }
const CHIAVE="i-miei-voti";
const VUOTI=()=>({conf:null,tappa:"",visti:[],materie:{},voti:{}});
let dati=VUOTI(),salvabile=true;
try{dati={...dati,...JSON.parse(localStorage.getItem(CHIAVE)||"{}")}}catch{}
function salva(){
  try{localStorage.setItem(CHIAVE,JSON.stringify(dati));salvabile=true}
  catch{salvabile=false}
  avviso(salvabile?"":"Questo browser non permette di salvare: esci dalla navigazione privata, altrimenti i voti si perdono.");
}
function avviso(t){$("avviso").textContent=t}
const DIVISIONI={tri:{nomi:["Trimestre","Pentamestre"],inizio:"01-07"},quad:{nomi:["1° quadrimestre","2° quadrimestre"],inizio:"02-01"}};
const periodi=()=>DIVISIONI[dati.conf.divisione].nomi;
const periodoDi=s=>periodoCon(s,dati.conf?.inizio||"01-07");
let periodo=1,aperto=null,punti=[],scala=null;
const nome=id=>dati.materie[id]?.nome||id;
const breve=id=>dati.materie[id]?.breve||nome(id);
const aggiungiMateria=n=>{const id=idMateria(n);dati.materie[id]??={nome:n,breve:nomeBreve(n)};return id};
function segna(id,v){if(v)dati.voti[id]=v;else delete dati.voti[id];salva();disegna()}
const nuovoId=()=>"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

function elenco(){
  const a=annoDi(oggi()),out=[];
  for(const[id,v]of Object.entries(dati.voti))if(annoDi(v.data)===a)out.push({...v,id});
  return out.sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.id<b.id?-1:1);
}
const nelPeriodo=v=>v.filter(x=>!periodo||x.periodo===periodo);
const scritto=v=>v.testo||num(v.voto,0);

/* ---------- pagina ---------- */
function riga(v,conMateria){
  const r=el("button","riga vo"),c=el("span");
  c.append(el("strong","",conMateria?nome(v.materia):v.nota||v.tipo||"Voto"));
  c.append(el("span","mut",[conMateria||v.nota?v.tipo:"",conMateria?v.nota:"",v.peso===0?"non fa media":v.peso!==1?"vale "+Math.round(v.peso*100)+"%":""].filter(Boolean).join(" · ")));
  r.append(el("span","num"+(sotto(v.voto)?" male":""),scritto(v)),c,el("span","mut",giorno(v.data)));
  r.onclick=()=>apri(v);
  return r;
}
const NS="http://www.w3.org/2000/svg";
const s=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
function anello(m){
  const a=el("span","anello"+(sotto(m)?" male":"")),g=s("svg",{viewBox:"0 0 100 100","aria-hidden":"true"}),c={cx:50,cy:50,r:45};
  g.append(s("circle",c));
  if(m!==null)g.append(s("circle",{...c,pathLength:100,"stroke-dasharray":m*10+" 100",class:"giro"+(muovi?" parte":"")}));
  a.append(g,el("b","",m===null?"–":num(m)));
  return a;
}
function disegna(){
  let id="";try{id=decodeURIComponent(location.hash.slice(1))}catch{}
  const tutti=elenco();
  if(id&&!dati.materie[id]&&!tutti.some(v=>v.materia===id))id="";
  const v=nelPeriodo(id?tutti.filter(x=>x.materia===id):tutti),calc=id?media:generale,m=calc(v);
  punti=andamento(v,calc);
  $("titolo").textContent=id?nome(id):"I miei voti";$("ingranaggio").hidden=!!id;
  $("indietro").hidden=!id;
  document.querySelectorAll("#periodi button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.p===periodo));
  $("periodi").style.setProperty("--i",[1,2,0].indexOf(periodo));
  $("riassunto").hidden=!v.length;$("vuoto").hidden=!!v.length;
  $("generale").hidden=!!id||m===null;$("media").hidden=!id;$("tandamento").hidden=!!id;
  const cif=$(id?"media":"mgen");conteggio(m,cif);cif.className=sotto(m)?"male":"";
  const d=punti.length>1?Math.round((punti.at(-1).m-punti.at(-2).m)*100)/100:0;
  $("variazione").textContent=d>0?"+"+num(d)+" con l'ultimo voto":"";
  const nMat=Object.values(perMateria(v)).filter(x=>media(x)!==null).length;
  $("dettaglio").textContent=(id?"Media della materia, ":"Media generale su "+(nMat===1?"1 materia":nMat+" materie")+", ")+quanti(v.length);
  $("grafico").hidden=!punti.length;$("legenda").hidden=!id||!punti.length;
  const[vb,vs]=$("vuoto").children,nuova=!tutti.length&&!id;
  vb.textContent=nuova?"Le tue materie sono pronte":"Ancora nessun voto"+(periodo?" nel "+periodi()[periodo-1].toLowerCase():"");
  vs.textContent=nuova?"Ora mancano i voti: registra un video del registro mentre scorri e l'app li legge da sola. Oppure aggiungili a mano.":"Tocca Aggiungi voti quando ne arriva uno.";
  $("primo").hidden=!nuova;
  // materie
  $("zmaterie").hidden=!!id;
  if(!id){
    const pm=perMateria(v),ids=[...new Set([...Object.keys(dati.materie),...Object.keys(pm)])].sort((a,b)=>nome(a).localeCompare(nome(b),"it"));
    // Prima le materie con una media; le altre restano sotto, piccole.
    const con=ids.filter(k=>pm[k]),senza=ids.filter(k=>!pm[k]);
    $("materie").replaceChildren(...con.map(k=>{
      const mm=media(pm[k]),a=el("a","card mat");a.href="#"+encodeURIComponent(k);
      a.setAttribute("aria-label",nome(k)+(mm===null?", nessun voto che fa media":", media "+num(mm)));
      a.append(anello(mm),el("strong","",breve(k)));
      return a;
    }));
    $("senza").replaceChildren(...senza.map(k=>{const a=el("a","vetro",breve(k));a.href="#"+encodeURIComponent(k);a.setAttribute("aria-label",nome(k)+", nessun voto");return a}));
  }
  $("zserve").hidden=!id||m===null;
  if(id&&m!==null){
    if($("obiettivo").dataset.id!==id){$("obiettivo").dataset.id=id;$("obiettivo").value=dati.conf.obiettivo;mostraScelte()}
    serve(v);$("obiettivo").onchange=()=>{dati.conf.obiettivo=+$("obiettivo").value;salva();serve(v)};
  }
  $("zvoti").hidden=!v.length;$("tvoti").textContent=id?"Voti":"Ultimi voti";
  $("voti").replaceChildren(...[...v].reverse().slice(0,id?undefined:6).map(x=>riga(x,!id)));
  grafico(!!id);consigli();
}
function serve(v){[$("risposta").textContent,$("passo").textContent]=versoObiettivo(v,+$("obiettivo").value)}

/* ---------- animazioni ---------- */
// Partono solo quando si cambia pagina o periodo, non a ogni aggiornamento dei dati.
let muovi=false,cifra=null,giro=0;
const fermo=matchMedia("(prefers-reduced-motion: reduce)");
function conteggio(m,e){
  const da=cifra,mio=++giro;cifra=m;
  if(m===null||da===null||fermo.matches||document.hidden||Math.abs(m-da)<.005){e.textContent=m===null?"–":num(m);return}
  const t0=performance.now();
  const passo=t=>{if(mio!==giro)return;const k=Math.min(1,Math.max(0,(t-t0)/700)),f=1-(1-k)**3;e.textContent=num(da+(m-da)*f);if(k<1)requestAnimationFrame(passo)};
  requestAnimationFrame(passo);
}
function entra(x,y){
  if(fermo.matches)return;
  const e=[$("titolo"),$("generale"),...$("materie").children,$("vuoto"),$("riassunto"),$("zserve"),...[...$("voti").children].slice(0,10)].filter(n=>n.offsetParent);
  e.forEach((n,i)=>n.animate([{opacity:0,transform:"translate("+x+"px,"+y+"px)"},{opacity:1,transform:"none"}],{duration:480,delay:Math.min(i,12)*35,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"}));
}
function vai(x,y){muovi=true;disegna();muovi=false;entra(x,y)}

const ordine=[1,2,0]; // trimestre, pentamestre, tutto l'anno
function cambia(p){
  const verso=Math.sign(ordine.indexOf(p)-ordine.indexOf(periodo));
  if(verso){periodo=p;vai(verso*48,0)}
}
// Scorrendo di lato il contenuto e il cursore seguono il dito, poi si passa al periodo vicino.
{
  const pagina=document.querySelector("main"),zone=["zmaterie","riassunto","vuoto","avviso","zserve","zvoti"].map($),cursore=document.querySelector("#periodi i");
  let t0=null,via=false,dx=0,mosso=0;
  const sposta=(x,molla)=>zone.forEach(z=>{z.style.transition=molla?"translate .35s cubic-bezier(.2,.9,.3,1)":"none";z.style.translate=x?x+"px":""});
  const fine=ok=>{
    if(!t0)return;
    const i=ordine.indexOf(periodo),j=i+(dx<0?1:-1),veloce=Math.abs(dx)/(Date.now()-t0.t+1)>.4,passa=ok&&via&&ordine[j]!==undefined&&(Math.abs(dx)>innerWidth*.22||veloce&&Math.abs(dx)>30);
    if(via){
      mosso=Date.now();
      cursore.style.transition="";
      if(passa){sposta(0);cambia(ordine[j])}else{sposta(0,true);$("periodi").style.setProperty("--i",i)}
    }
    t0=null;via=false;dx=0;
  };
  pagina.addEventListener("touchstart",e=>{
    if(e.touches.length>1)return fine(false);
    if(e.target.closest(".menu"))return;
    t0={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()};via=false;dx=0;
  },{passive:true});
  pagina.addEventListener("touchmove",e=>{
    if(!t0)return;
    const x=e.touches[0].clientX-t0.x,y=e.touches[0].clientY-t0.y;
    if(!via){
      if(Math.abs(y)>10&&Math.abs(y)>=Math.abs(x)){t0=null;return} // è uno scorrimento verticale
      if(Math.abs(x)<12||Math.abs(x)<Math.abs(y)*1.3)return;
      via=true;nascondi();cursore.style.transition="none";
    }
    if(e.cancelable)e.preventDefault();
    dx=x;
    const i=ordine.indexOf(periodo),bordo=ordine[i+(x<0?1:-1)]===undefined;
    sposta(x*(bordo?.18:.6));
    $("periodi").style.setProperty("--i",Math.max(0,Math.min(2,i-x/innerWidth)));
  },{passive:false});
  pagina.addEventListener("touchend",()=>fine(true));
  pagina.addEventListener("click",e=>{if(Date.now()-mosso<350){e.preventDefault();e.stopPropagation()}},true); // un trascinamento non apre nulla
  pagina.addEventListener("touchcancel",()=>fine(false));
}

/* ---------- grafico ---------- */
function grafico(conVoti){
  const g=$("svg");g.replaceChildren();$("tip").hidden=true;scala=null;
  const L=g.clientWidth,H=210;if(!punti.length||!L)return;
  g.setAttribute("viewBox","0 0 "+L+" "+H);
  const val=punti.flatMap(p=>conVoti?[p.m,...p.voti.map(v=>v.voto)]:[p.m]);
  const lo=Math.max(1,Math.min(5,Math.floor(Math.min(...val)-.01))),hi=conVoti?10:Math.min(10,Math.max(8,Math.ceil(Math.max(...val)+.3)));
  const a=+dt(punti[0].data),b=+dt(punti.at(-1).data),sx=26,dx=L-46;
  const x=p=>b>a?sx+8+(+dt(p.data)-a)/(b-a)*(dx-sx-8):(sx+dx)/2,y=n=>H-28-(n-lo)/(hi-lo)*(H-44);
  for(let n=lo;n<=hi;n++){
    if(hi-lo>5&&n%2&&n!==lo)continue;
    g.append(s("line",{x1:sx,x2:dx+8,y1:y(n),y2:y(n),stroke:"var(--line)","stroke-width":1}),s("text",{x:0,y:y(n)+4},n));
  }
  if(b>a){
    const mm=(a+b)/2;
    [[a,"start",sx],[mm,"middle",(sx+8+dx)/2],[b,"end",dx+8]].forEach(([t,anchor,px])=>g.append(s("text",{x:px,y:H-6,"text-anchor":anchor},giorno(iso(new Date(t))))));
  }else g.append(s("text",{x:x(punti[0]),y:H-6,"text-anchor":"middle"},giorno(punti[0].data)));
  const guida=s("line",{y1:12,y2:H-28,stroke:"var(--mut)",visibility:"hidden"});g.append(guida);
  g.append(s("polyline",{points:punti.map(p=>x(p)+","+y(p.m)).join(" "),fill:"none",stroke:"var(--serie)","stroke-width":3,"stroke-linejoin":"round","stroke-linecap":"round",...(muovi&&punti.length>1?{pathLength:1,class:"traccia"}:{})}));
  const sboccia=p=>muovi?{class:"sboccia",style:"animation-delay:"+Math.round(b>a?(x(p)-sx)/(dx-sx)*900:0)+"ms"}:{};
  if(conVoti)punti.forEach(p=>p.voti.forEach(v=>g.append(s("circle",{cx:x(p),cy:y(v.voto),r:5,fill:v.peso?"var(--punto)":"var(--anello)",stroke:v.peso?"var(--anello)":"var(--punto)","stroke-width":2,...sboccia(p)}))));
  const u=punti.at(-1);
  g.append(s("circle",{cx:x(u),cy:y(u.m),r:5,fill:"var(--serie)",stroke:"var(--anello)","stroke-width":2,...sboccia(u)}),s("text",{x:x(u)+10,y:y(u.m)+5,class:"forte"},num(u.m)));
  const nomeG="Andamento della media: da "+num(punti[0].m)+" il "+giorno(punti[0].data)+" a "+num(u.m)+" il "+giorno(u.data);
  g.setAttribute("aria-label",nomeG);
  scala={x,guida,L,nomeG,i:punti.length-1};
}
function mostra(i){
  if(!scala)return;
  i=scala.i=Math.max(0,Math.min(punti.length-1,i));
  const p=punti[i],x=scala.x(p),t=$("tip"),id=!$("indietro").hidden;
  scala.guida.setAttribute("x1",x);scala.guida.setAttribute("x2",x);scala.guida.setAttribute("visibility","visible");
  t.replaceChildren(el("b","","Media "+num(p.m)),el("div","",giorno(p.data,{day:"numeric",month:"long"})),...p.voti.map(v=>el("div","",(id?v.tipo||"Voto":nome(v.materia))+": "+scritto(v))));
  t.hidden=false;
  const w=t.offsetWidth;t.style.left=(x+12+w>scala.L?Math.max(0,x-12-w):x+12)+"px";
  $("svg").setAttribute("aria-label",t.innerText.replace(/\n/g,", "));
}
function nascondi(){$("tip").hidden=true;if(scala){scala.guida.setAttribute("visibility","hidden");$("svg").setAttribute("aria-label",scala.nomeG)}}
const vicino=e=>{if(!scala)return;const x=e.clientX-$("svg").getBoundingClientRect().left;let k=0;punti.forEach((p,i)=>{if(Math.abs(scala.x(p)-x)<Math.abs(scala.x(punti[k])-x))k=i});mostra(k)};
// Con il dito si tocca il punto da leggere; trascinando si cambia periodo.
$("svg").onpointerdown=vicino;$("svg").onpointermove=e=>{if(e.pointerType==="mouse")vicino(e)};
$("svg").onpointerleave=e=>{if(e.pointerType==="mouse")nascondi()};
$("svg").onblur=nascondi;
$("svg").onkeydown=e=>{if(!scala)return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();mostra($("tip").hidden?punti.length-1:scala.i+d)}else if(e.key==="Escape")nascondi()};
let larga=0;
const ro=new ResizeObserver(()=>{const w=$("svg").clientWidth;if(w&&w!==larga){larga=w;grafico(!$("indietro").hidden)}});ro.observe($("svg"));

/* ---------- menu di scelta ---------- */
// Il <select> resta nascosto e tiene il valore; si vedono un pulsante e un elenco nello stile dell'app.
const scelte=[];
addEventListener("scroll",e=>{const m=document.querySelector(".menu:popover-open");if(m&&e.target!==m)m.hidePopover()},true);
const mostraScelte=()=>scelte.forEach(f=>f());
function menu(sel){
  if(!("popover" in sel))return; // telefoni vecchi: resta il menu del sistema
  const lab=sel.closest("label"),testo=lab.firstChild.textContent.trim(),b=el("button","scelta"),v=el("span"),m=el("div","menu");
  b.type="button";b.id=sel.id+"-b";b.append(v);b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");
  m.popover="auto";m.setAttribute("role","listbox");m.setAttribute("aria-label",testo);
  sel.hidden=true;sel.before(b);lab.after(m);if(lab.htmlFor)lab.htmlFor=b.id;
  b.popoverTargetElement=m;
  const mostra=()=>{v.textContent=sel.selectedOptions[0]?.textContent||"";b.setAttribute("aria-label",testo+": "+v.textContent)};
  scelte.push(mostra);mostra();
  m.addEventListener("beforetoggle",e=>{
    if(e.newState!=="open")return;
    m.replaceChildren(...[...sel.options].map(o=>{
      const x=el("button","",o.textContent);x.type="button";x.setAttribute("role","option");x.setAttribute("aria-selected",o.selected);
      x.onclick=()=>{sel.value=o.value;mostra();m.hidePopover();sel.dispatchEvent(new Event("change",{bubbles:true}))};
      return x;
    }));
    // Si apre sotto il pulsante, o sopra se lì c'è più spazio.
    const q=b.getBoundingClientRect(),giu=innerHeight-q.bottom-18,su=q.top-18,sopra=giu<Math.min(300,sel.options.length*46+14)&&su>giu,w=Math.max(q.width,130);
    Object.assign(m.style,{width:w+"px",left:Math.max(8,Math.min(q.left,innerWidth-w-8))+"px",top:sopra?"auto":q.bottom+6+"px",bottom:sopra?innerHeight-q.top+6+"px":"auto",maxHeight:Math.min(420,sopra?su:giu)+"px",transformOrigin:sopra?"bottom":"top"});
    m.style.setProperty("--da",sopra?"10px":"-10px");
  });
  m.addEventListener("toggle",e=>{
    const si=e.newState==="open";b.setAttribute("aria-expanded",si);
    if(si){const x=m.querySelector("[aria-selected=true]")||m.firstChild;if(x){x.focus({preventScroll:true});m.scrollTop=x.offsetTop-m.clientHeight/2+23}}
  });
  m.onkeydown=e=>{
    const o=[...m.children],i=o.indexOf(document.activeElement),k={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:o.length-1}[e.key];
    if(k!==undefined){e.preventDefault();o[Math.max(0,Math.min(o.length-1,k))].focus()}
  };
  // Uno solo aperto alla volta: se la pagina scorre sotto, si chiude.
}

/* ---------- aggiungere e modificare ---------- */
const campi=["materia","voto","data","tipo","periodo","peso","nota"];
let dataToccata=false,perToccato=false;
function apri(v){
  const ids=new Set([...Object.keys(dati.materie),...(v?[v.materia]:[])]);
  aperto=v?.id||null;dataToccata=perToccato=!!v;
  $("f-materia").replaceChildren(...[...ids].sort((a,b)=>nome(a).localeCompare(nome(b),"it")).map(k=>{const o=el("option","",nome(k));o.value=k;return o}));
  if(v&&![...$("f-peso").options].some(o=>+o.value===v.peso)){const o=el("option","",Math.round(v.peso*100)+"%");o.value=v.peso;$("f-peso").append(o)}
  const oggi=iso(new Date()),h=decodeURIComponent(location.hash.slice(1));
  const val=v?{...v,voto:scritto(v)}:{materia:dati.materie[h]?h:$("f-materia").options[0].value,voto:"",data:oggi,tipo:"Scritto",periodo:periodoDi(oggi),peso:1,nota:""};
  campi.forEach(c=>$("f-"+c).value=val[c]??(c==="tipo"?"Scritto":""));
  mostraScelte();
  $("ftitolo").textContent=v?"Modifica voto":"Aggiungi voti";$("dalvideo").hidden=!!v;
  $("elimina").hidden=!v;$("errore").hidden=true;
  $("finestra").showModal();
}
$("f-data").onchange=()=>{dataToccata=true;if(!perToccato&&$("f-data").value)$("f-periodo").value=periodoDi($("f-data").value);mostraScelte()};
$("f-periodo").onchange=()=>perToccato=true;
$("modulo").onsubmit=e=>{
  e.preventDefault();
  const r=leggiVoto($("f-voto").value),oggi=iso(new Date()),data=dataToccata?$("f-data").value:oggi;
  const err=!r?"Scrivi un voto da 1 a 10, per esempio 7, 7,5 o 7+.":!data?"Scegli la data del voto.":annoDi(data)!==annoDi(oggi)||data>oggi?"La data deve essere di quest'anno scolastico e non nel futuro.":"";
  $("errore").textContent=err;$("errore").hidden=!err;if(err)return;
  const v={materia:$("f-materia").value,...r,data,periodo:perToccato?+$("f-periodo").value:periodoDi(data),tipo:$("f-tipo").value,peso:+$("f-peso").value};
  const nota=$("f-nota").value.trim();if(nota)v.nota=nota;
  if(periodo&&v.periodo!==periodo)periodo=v.periodo;
  segna(aperto||nuovoId(),v);
  $("finestra").close();
};
$("chiudi").onclick=()=>$("finestra").close();
let eliminato=null,tempo=0;
$("elimina").onclick=()=>{
  const id=aperto,v=dati.voti[id];
  eliminato=[id,v];segna(id,null);$("finestra").close();
  $("annulla").hidden=false;clearTimeout(tempo);tempo=setTimeout(()=>$("annulla").hidden=true,8000);
};
$("ripristina").onclick=()=>{$("annulla").hidden=true;if(eliminato)segna(...eliminato);eliminato=null};

/* ---------- lettura dal registro ---------- */
let lettura=0; // cambia a ogni avvio o chiusura: chi legge capisce se è stato fermato
$("dalvideo").onclick=()=>{$("finestra").close();apriCarica()};
$("primo").onclick=()=>apriCarica();
function apriCarica(){
  import("./lettura.js").then(m=>m.prepara()).catch(()=>{}); // il lettore si prepara mentre si leggono le istruzioni
  passoScelta();$("carica").showModal();
}
$("carica").addEventListener("close",()=>{lettura++;$("cpasso").replaceChildren()});
const annullaCarica=()=>bottone("testo","Annulla",()=>$("carica").close());
function passoScelta(errore){
  $("ctitolo").textContent="Leggi dal registro";
  const fig=el("div"),az=el("div","azioni");az.append(annullaCarica());
  import("./figure.js").then(f=>fig.append(f.video())).catch(()=>{});
  $("cpasso").replaceChildren(...(errore?[el("p","manca",errore)]:[fig]),el("p","","In ClasseViva apri Valutazioni, poi Ultime valutazioni. Registra lo schermo e scorri piano fino in fondo."),scegliFile("Scegli video o screenshot","video/*,image/*",leggi),az);
}
function scegliFile(testo,tipi,f){
  const l=el("label","pieno scegli largo",testo),i=el("input");i.type="file";i.accept=tipi;i.multiple=true;
  i.onchange=()=>{if(i.files.length)f([...i.files])};l.append(i);return l;
}
async function leggi(files){
  const io=++lettura,p=el("p"),b=el("div"),i=el("i"),az=el("div","azioni"),d=el("p","mut","Tieni aperta l'app finché non ha finito.");
  $("ctitolo").textContent="Sto leggendo";b.id="barra";b.setAttribute("role","progressbar");b.append(i);p.setAttribute("role","status");p.textContent="Preparo il lettore…";
  az.append(annullaCarica());$("cpasso").replaceChildren(p,b,d,az);
  let sveglia=null;try{sveglia=await navigator.wakeLock?.request("screen")}catch{}
  try{
    const m=await import("./lettura.js");
    const righe=await m.leggiRegistro(files,a=>{
      if(io!==lettura)return;
      const k=a.fase==="guardo"?a.parte*.7:.7+a.parte*.3;b.style.setProperty("--p",k);b.setAttribute("aria-valuenow",Math.round(k*100));
      const t=a.fase==="guardo"?"Guardo le immagini"+(a.trovati?": "+quanti(a.trovati)+" finora":"…"):"Leggo materia, voto e data…";if(p.textContent!==t)p.textContent=t;
    },()=>io!==lettura);
    if(io!==lettura)return;
    if(righe.length)passoControllo(righe);
    else passoScelta("Non ho trovato voti. Servono le schermate con l'elenco dei voti, dove si vedono materia e data: per ora riconosco il registro ClasseViva.");
  }catch(e){
    if(io!==lettura)return;
    console.warn(e);
    passoScelta(e.video?"Questo telefono non riesce ad aprire il video. Prova con degli screenshot dell'elenco.":"Qualcosa non ha funzionato nella lettura. Riprova, oppure usa degli screenshot.");
  }finally{sveglia?.release?.().catch(()=>{})}
}
function passoControllo(righe){
  const a=annoDi(oggi());
  const r=righe.map(x=>{const id=abbina(x.materia,dati.materie);return{...x,id,nuova:!id&&x.materia?inFrase(x.materia):"",...(leggiVoto(x.voto)||{voto:null}),scritto:x.voto,peso:x.blu?0:1}});
  const doppi=segnaDoppi(r.map(x=>({...x,materia:x.id})),Object.values(dati.voti));
  r.forEach((x,i)=>{x.doppio=doppi[i];x.altro=!!x.data&&(annoDi(x.data)!==a||x.data>oggi());x.si=!x.doppio&&!x.altro&&(x.voto!==null||!!x.materia)});
  const nuove=[...new Set(r.map(x=>x.nuova).filter(Boolean))];
  const completo=x=>x.voto!==null&&x.data&&(x.id||x.nuova);
  $("ctitolo").textContent="Ho letto "+quanti(r.length);
  const fondo=el("div","fondo"),ok=bottone("pieno largo","",()=>{
    const f=r.filter(x=>x.si);
    for(const x of f){
      const t=dati.materie[x.id];if(t?.tronco){t.nome=inFrase(x.materia);t.breve=nomeBreve(t.nome);delete t.tronco}
      const v={materia:x.id||aggiungiMateria(x.nuova),voto:x.voto,data:x.data,periodo:periodoDi(x.data),peso:x.peso};
      if(x.testo)v.testo=x.testo;if(x.tipo)v.tipo=x.tipo;if(x.blu)v.nota="Voto blu";
      dati.voti[nuovoId()]=v;
    }
    salva();$("carica").close();
    const ultimo=periodoDi(f.map(x=>x.data).sort().at(-1));
    if(dati.tappa!=="fatto"){funzioni(ultimo);return}
    location.hash="";periodo=ultimo;cifra=null;vai(0,18);scrollTo(0,0);
  });
  const conta=()=>{
    const s=r.filter(x=>x.si),m=s.filter(x=>!completo(x)).length;
    ok.disabled=!s.length||!!m;ok.textContent=m?(m===1?"Completa 1 voto":"Completa "+m+" voti"):s.length?"Aggiungi "+quanti(s.length):"Niente da aggiungere";
  };
  const lista=r.map((x,n)=>{
    const box=el("div","letta"),su=el("div","sunto"),sp=el("label","spunta"),c=el("input"),t=el("span"),b=el("b"),campi=el("div","campi");
    c.type="checkbox";c.checked=x.si;c.setAttribute("aria-label","Aggiungi questo voto");c.onchange=()=>{x.si=c.checked;mostra()};
    const ap=bottone("apri","",()=>{if(!campi.childElementCount)riempi();campi.hidden=!campi.hidden;ap.setAttribute("aria-expanded",!campi.hidden)});
    const tit=el("span"),sotto2=el("small");ap.append(tit,sotto2);sp.append(c);su.append(sp,x.immagine||t,ap,b);campi.hidden=true;box.append(su,campi);
    const mostra=()=>{
      tit.textContent=x.id?breve(x.id):x.nuova||"Quale materia?";
      const mancano=[x.voto===null&&"voto",!x.data&&"data",!x.id&&!x.nuova&&"materia"].filter(Boolean);
      sotto2.textContent=mancano.length?"Tocca e aggiungi "+mancano.join(" e "):[giorno(x.data),x.tipo,x.doppio?"c'è già":"",x.altro?"altro anno":"",!x.id?"materia nuova":"",x.peso===0?"non fa media":""].filter(Boolean).join(" · ");
      sotto2.className=mancano.length&&x.si?"manca":"";b.textContent=x.voto===null?"?":scritto(x);box.style.opacity=x.si?1:.6;conta();
    };
    const riempi=()=>{
      const campo=(etichetta,e,cl)=>{const l=el("label",cl,etichetta);e.id="l"+n+"-"+etichetta;l.append(e);campi.append(l);return e};
      const scelta=(voci,val)=>{const s=el("select");for(const[v,t]of voci){const o=el("option","",t);o.value=v;s.append(o)}s.value=val;return s};
      const v=campo("Voto",el("input"));v.value=x.voto===null?"":scritto(x);v.autocomplete="off";v.oninput=()=>{const q=leggiVoto(v.value);delete x.testo;x.voto=null;Object.assign(x,q||{});mostra()};
      const d=campo("Data",el("input"));d.type="date";d.value=x.data||"";d.onchange=()=>{x.data=d.value||null;x.altro=!!x.data&&(annoDi(x.data)!==a||x.data>oggi());mostra()};
      const voci=[...Object.keys(dati.materie).map(k=>[k,nome(k)]),...nuove.map(k=>["+"+k,k+" (nuova)"])].sort((p,q)=>p[1].localeCompare(q[1],"it"));
      if(!x.id&&!x.nuova)voci.unshift(["","Scegli la materia"]);
      const m=campo("Materia",scelta(voci,x.id||(x.nuova?"+"+x.nuova:"")),"due");m.onchange=()=>{const k=m.value;x.id=k&&k[0]!=="+"?k:null;x.nuova=k[0]==="+"?k.slice(1):"";mostra()};
      const tp=campo("Tipo",scelta([["","Non indicato"],["Scritto","Scritto"],["Orale","Orale"],["Pratico","Pratico"]],x.tipo||""));tp.onchange=()=>{x.tipo=tp.value;mostra()};
      const ps=campo("Quanto conta",scelta([["1","Intero"],["0.5","50%"],["0","Non fa media"]],String(x.peso)));ps.onchange=()=>{x.peso=+ps.value;mostra()};
      campi.querySelectorAll("select").forEach(menu);
    };
    mostra();return box;
  });
  fondo.append(ok);
  const dop=r.filter(x=>x.doppio).length;
  $("cpasso").replaceChildren(el("p","mut","Dai un'occhiata prima di salvarli: a sinistra vedi il voto com'era sul registro. Tocca una riga per correggerla."+(dop?" "+(dop===1?"Uno c'è già":dop+" ci sono già")+": non "+(dop===1?"lo":"li")+" aggiungo di nuovo.":"")),...lista,fondo);
  conta();$("carica").scrollTop=0;
}

/* ---------- partenza guidata ---------- */
// Guida con le immagini → screenshot delle materie → video dei voti → funzioni in immagini → app con i consigli.
let bozza=null,letturaMaterie=0;
function sezione(...n){
  letturaMaterie++;$("app").hidden=$("nuovo").hidden=true;$("avvio").hidden=false;$("avvio").className="";
  const d=el("div");d.append(...n);$("avvio").replaceChildren(d);
  if(!fermo.matches)d.animate([{opacity:0,transform:"translateX(36px)"},{opacity:1,transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.8,.2,1)"});
  scrollTo(0,0);
}
const tappa=t=>{dati.tappa=t;salva()};
// Pagine da sfogliare: la figura è l'immagine, sotto poche parole.
function sfoglia(pagine,ultimo,fine){
  const p=el("div","pagine"),pallini=el("div","pallini"),av=bottone("pieno largo","",()=>qui===pagine.length-1?fine():p.children[qui+1].scrollIntoView({behavior:fermo.matches?"auto":"smooth",inline:"center",block:"nearest"}));let qui=0;
  p.tabIndex=0;p.setAttribute("aria-label","Guida, "+pagine.length+" pagine");
  p.append(...pagine.map(([f,t,x])=>{const q=el("section");q.append(f,el("h1","",t));if(x)q.append(el("p","",x));return q}));
  pallini.append(...pagine.map(()=>el("i")));
  const mostra=()=>{[...p.children].forEach((q,i)=>q.classList.toggle("vivo",i===qui));[...pallini.children].forEach((q,i)=>q.classList.toggle("qui",i===qui));av.textContent=qui===pagine.length-1?ultimo:"Avanti"};
  p.onscroll=()=>{const n=Math.round(p.scrollLeft/p.clientWidth);if(n!==qui&&pagine[n]){qui=n;mostra()}};
  sezione(bottone("testo salta","Salta",fine),p,pallini,av);$("avvio").className="guida";mostra();
}
async function comeSiFa(){
  const f=await import("./figure.js");
  sfoglia([[f.screenshot(),"Fai uno screenshot delle materie","In ClasseViva: Valutazioni, poi Materie. Se sono tante, fanne due."],[f.video(),"Registra un video dei voti","Fai partire la registrazione dello schermo, apri Ultime valutazioni e scorri piano fino in fondo."]],"Ho capito",()=>{if(dati.tappa!=="fatto")tappa("carica");dati.conf&&dati.tappa==="fatto"?funzioni():passoCarica()});
}
async function funzioni(p){
  if(dati.tappa!=="fatto")tappa("funzioni");
  const f=await import("./figure.js"),nomi=dati.conf.divisione==="quad"?["1° quadr.","2° quadr."]:periodi();
  sfoglia([[f.anelli(),"Tutte le medie insieme"],[f.periodi(nomi),"Scorri per cambiare periodo"],[f.andamento(),"Tocca una materia per vedere come va"],[f.aggiungi(),"Aggiungi i voti nuovi"]],"Inizia",()=>{dati.visti=[];tappa("fatto");mostraApp(p)});
}

function passoCarica(errore){
  const n=Object.keys(dati.materie).length,fatto=!!dati.conf,uno=el("section","card passo"+(fatto?" fatto":"")),due=el("section","card passo"+(fatto?"":" attesa")),link=el("div","link");
  import("./lettura.js").then(m=>m.prepara()).catch(()=>{}); // il lettore si prepara intanto
  const testa=(c,i,t)=>{const h=el("h2");h.append(el("i","",i),t);c.append(h)};
  testa(uno,fatto?"✓":"1","Screenshot delle materie");testa(due,"2","Video dei voti");
  if(fatto)uno.append(el("p","",n===1?"1 materia pronta.":n+" materie pronte."),bottone("testo","Modifica",()=>passoMaterie()));
  else uno.append(el("p",errore?"manca":"",errore||"La schermata Materie di ClasseViva. Puoi sceglierne anche due."),scegliFile("Scegli screenshot","image/*",f=>daScreenshot(f,uno,passoCarica)));
  due.append(el("p","",fatto?"La registrazione mentre scorri Ultime valutazioni.":"Subito dopo le materie."));
  if(fatto)due.append(scegliFile("Scegli video","video/*,image/*",f=>{$("carica").showModal();leggi(f)}));
  link.append(bottone("testo","Rivedi come si fa",comeSiFa),fatto?bottone("testo","Aggiungo i voti più tardi",()=>funzioni()):bottone("testo","Non uso ClasseViva",()=>passoScuola(passoCarica)));
  sezione(el("h1","",fatto?"Ora i voti":"Ora tocca a te"),el("p","","Tutto resta sul tuo telefono: non viene inviato a nessuno."),uno,due,link);
}
// Legge gli screenshot mostrando l'avanzamento dentro al riquadro, poi passa al controllo.
async function daScreenshot(files,dove,indietro){
  const io=++letturaMaterie,b=el("div"),i=el("i"),p=el("p","","Leggo le materie…");
  b.id="barra";b.append(i);p.setAttribute("role","status");dove.querySelectorAll("p,label").forEach(e=>e.remove());dove.append(p,b);
  try{
    const m=await import("./lettura.js"),r=await m.leggiMaterie(files,k=>b.style.setProperty("--p",k),()=>io!==letturaMaterie);
    if(io!==letturaMaterie)return;
    if(!r.materie.length)return indietro("Non ho trovato materie. Serve la schermata Valutazioni, scheda Materie, di ClasseViva.");
    nuovaBozza();
    const usate=perMateria(Object.values(dati.voti)),fine=(a,b)=>a.toLowerCase().endsWith(" "+b.toLowerCase());
    // Se prima era stata letta solo la fine del nome, vale quello intero.
    for(const x of nomiVeri(r.materie))for(const[k,m]of Object.entries(bozza.materie))if(!usate[k]&&fine(x.nome,m.nome))delete bozza.materie[k];
    for(const x of nomiVeri(r.materie))if(!abbina(x.nome,bozza.materie))bozza.materie[idMateria(x.nome)]={nome:x.nome,breve:nomeBreve(x.nome),...(x.tronco?{tronco:x.tronco}:{})};
    if(!dati.conf&&r.divisione){bozza.divisione=r.divisione;bozza.inizio=DIVISIONI[r.divisione].inizio}
    passoMaterie();
  }catch(e){if(io!==letturaMaterie)return;console.warn(e);indietro("Non riesco a leggere questa immagine. Prova con un altro screenshot.")}
}
const nuovaBozza=()=>bozza??={divisione:"tri",inizio:DIVISIONI.tri.inizio,...dati.conf,materie:{...dati.materie}};
const esci=()=>{bozza=null;dati.tappa==="fatto"?mostraApp():passoCarica()};

// Controllo di materie e periodi: serve all'inizio e poi dalle impostazioni.
function passoMaterie(errore){
  nuovaBozza();
  const usate=perMateria(Object.values(dati.voti)),lista=el("div","card righe elencom"),agg=el("form","insieme"),n=el("input"),altro=el("div","link"),div=el("div","coppia"),l=el("label","campo","Il secondo periodo comincia il"),d=el("input"),y=annoDi(oggi())+1,h=el("p"),prima=!dati.conf,box=el("div");
  const righe=()=>{
    const ids=Object.keys(bozza.materie).sort((a,b)=>bozza.materie[a].nome.localeCompare(bozza.materie[b].nome,"it"));
    h.textContent=ids.length?(ids.length===1?"1 materia.":ids.length+" materie.")+" Togli quelle che non ti servono, o aggiungine altre.":"Aggiungi almeno una materia.";
    lista.hidden=!ids.length;ok.disabled=!ids.length;
    lista.replaceChildren(...ids.map(k=>{
      const r=el("div","materia"),t=el("span","",bozza.materie[k].nome);r.append(t);
      if(bozza.materie[k].tronco)t.append(el("small","mut","Il nome si completa con il primo voto"));
      if(usate[k])r.append(el("span","mut",quanti(usate[k].length)));
      else{const b=bottone("","×",()=>{delete bozza.materie[k];righe()});b.setAttribute("aria-label","Togli "+bozza.materie[k].nome);r.append(b)}
      return r;
    }));
  };
  const ok=bottone("pieno largo",prima?"Vanno bene":"Salva",()=>{
    if(dati.conf&&dati.conf.inizio!==bozza.inizio)for(const v of Object.values(dati.voti))v.periodo=periodoCon(v.data,bozza.inizio);
    const{materie,...conf}=bozza;dati.materie=materie;dati.conf={obiettivo:7,...conf};salva();navigator.storage?.persist?.().catch(()=>{});esci();
  });
  n.id="f-nuova";n.placeholder="Aggiungi una materia";n.setAttribute("aria-label","Aggiungi una materia");n.maxLength=80;n.autocomplete="off";
  agg.append(n,el("button","pieno","Aggiungi"));agg.onsubmit=e=>{e.preventDefault();const t=n.value.trim();if(!t)return;bozza.materie[idMateria(t)]??={nome:t,breve:nomeBreve(t)};n.value="";righe()};
  if(errore)box.append(el("p","manca",errore));
  box.append(scegliFile("Da un altro screenshot","image/*",f=>daScreenshot(f,box,passoMaterie)));box.querySelector("label").className="testo scegli";
  altro.append(box,bottone("testo","Dall'elenco delle scuole",()=>passoScuola(passoMaterie)));
  d.type="date";d.id="inizio2";d.min=y+"-01-01";d.max=y+"-04-30";
  d.onchange=()=>{if(d.value&&d.value.slice(5)<"09-01")bozza.inizio=d.value.slice(5);per()};l.append(d);
  const per=()=>{[...div.children].forEach(b=>b.setAttribute("aria-pressed",bozza.divisione===b.dataset.d));d.value=y+"-"+bozza.inizio};
  for(const[k,t]of[["tri","Trimestre e pentamestre"],["quad","Due quadrimestri"]]){const b=bottone("vetro",t,()=>{if(bozza.divisione!==k){bozza.divisione=k;bozza.inizio=DIVISIONI[k].inizio}per()});b.dataset.d=k;div.append(b)}
  sezione(bottone("testo","‹ Indietro",esci),el("h1","","Le tue materie"),h,lista,agg,altro,el("h2","","Com'è diviso l'anno"),div,l,ok);righe();per();
}

// Senza ClasseViva: le materie arrivano dall'indirizzo e dalla classe.
const pulisci=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bi\.?t\.?i\.?s\.?/g,"itis");
function passoScuola(indietro){
  const c=el("input"),gruppi=el("div"),niente=el("p","mut","Nessun indirizzo con questo nome. Prova con una parola sola, oppure scegli \"La mia scuola non c'è\".");
  c.id="cerca";c.type="search";c.placeholder="Cerca, per esempio elettronica";c.setAttribute("aria-label","Cerca l'indirizzo");niente.hidden=true;
  for(const g of GRUPPI){
    const s=el("section"),k=el("div","card righe");s.append(el("h2","",g.nome),k);
    for(const i of g.indirizzi){
      const b=bottone("voce","",()=>passoClasse(i.id,indietro)),t=el("span","",i.nome);
      if(i.scuole||i.nota)t.append(el("small","",i.nota||"A Modena: "+i.scuole));
      b.dataset.t=pulisci([g.nome,i.nome,i.scuole].join(" "));b.dataset.sempre=i.id==="altro"?1:"";b.append(t);k.append(b);
    }
    gruppi.append(s);
  }
  c.oninput=()=>{
    const q=pulisci(c.value).split(/\s+/).filter(Boolean);let n=0;
    gruppi.querySelectorAll(".voce").forEach(b=>{const si=q.every(p=>b.dataset.t.includes(p));b.hidden=!si&&!b.dataset.sempre;if(si)n++});
    gruppi.querySelectorAll("section").forEach(s=>s.hidden=!s.querySelector(".voce:not([hidden])"));niente.hidden=!!n;
  };
  sezione(bottone("testo","‹ Indietro",()=>indietro()),el("h1","","Che scuola fai?"),el("p","","Scegli il tuo indirizzo e trovi le materie già pronte."),c,niente,gruppi);
}
function passoClasse(id,indietro){
  const classi=el("div","classi");
  for(let n=1;n<=5;n++){const b=bottone("vetro",n+"ª",()=>{
    nuovaBozza();const usate=perMateria(Object.values(dati.voti));
    // L'elenco della scuola prende il posto di quello di prima; restano le materie che hanno già dei voti.
    bozza.materie=Object.fromEntries(Object.entries(bozza.materie).filter(([k])=>usate[k]));
    for(const m of materieDi(id,n))if(!abbina(m,bozza.materie))bozza.materie[idMateria(m)]={nome:m,breve:nomeBreve(m)};
    passoMaterie();
  });b.setAttribute("aria-label","Classe "+n+"ª");classi.append(b)}
  sezione(bottone("testo","‹ Cambia scuola",()=>passoScuola(indietro)),el("h1","","Che classe fai?"),el("p","",indirizzo(id).nome),classi);
}
function mostraApp(quale){
  $("avvio").hidden=true;$("avvio").replaceChildren();$("app").hidden=$("nuovo").hidden=false;
  const p=periodi(),corti=dati.conf.divisione==="quad"?["1° quadr.","2° quadr."]:p;
  [0,1].forEach(i=>{const b=document.querySelector(`#periodi [data-p="${i+1}"]`);b.textContent=corti[i];b.setAttribute("aria-label",p[i]);$("f-periodo").options[i].textContent=corti[i]});
  attuale=periodoDi(oggi());periodo=quale||attuale;cifra=null;if(location.hash)history.replaceState(null,"",location.pathname+location.search);
  mostraScelte();vai(0,18);scrollTo(0,0);
}

/* ---------- consigli ---------- */
// Ognuno compare una volta sola, la prima volta che la cosa di cui parla è sullo schermo.
const CONSIGLI=[
  ["materie","#materie .mat","Ogni anello è la media di una materia. Toccalo per aprirla."],
  ["generale","#generale","Qui c'è la media di tutte le materie insieme."],
  ["periodi","#periodi","Cambi periodo da qui, oppure scorrendo di lato con il dito."],
  ["grafico","#riassunto","Il grafico mostra come cambia la media. Toccalo per vedere i voti di quel giorno."],
  ["nuovo","#nuovo","Quando arriva un voto lo aggiungi da qui: con un video, uno screenshot o a mano."],
  ["impostazioni","#ingranaggio","Qui cambi materie e periodi, e puoi rivedere la guida."],
  ["obiettivo","#serve","Scegli la media che vorresti: l'app ti dice quale voto ti ci porta."],
  ["voti","#zvoti .riga","Tocca un voto per correggerlo o eliminarlo.",1],
];
let attesaC=0,fila=[];
function consigli(){
  clearTimeout(attesaC);
  attesaC=setTimeout(()=>{
    if(dati.tappa!=="fatto"||$("app").hidden||document.hidden||document.querySelector("dialog[open],.menu:popover-open"))return;
    const dentro=!$("indietro").hidden;
    fila=CONSIGLI.filter(([k,q,,solo])=>!dati.visti.includes(k)&&(!solo||dentro)&&document.querySelector(q)?.getClientRects().length);
    if(fila.length){$("consiglio").showModal();consiglio()}
  },1200);
}
function consiglio(){
  const[k,q,t]=fila[0],e=document.querySelector(q);if(!e)return $("consiglio").close();
  dati.visti.push(k);salva();$("cons").textContent=t;$("avanti").textContent=fila.length>1?"Avanti":"Ho capito";$("salta").hidden=fila.length<2;
  if(getComputedStyle(e).position!=="fixed")e.scrollIntoView({block:e.offsetHeight>innerHeight*.45?"start":"center",behavior:"instant"});
  const r=e.getBoundingClientRect(),m=6,su=Math.max(8,r.top-m),giu=Math.min(innerHeight-8,r.bottom+m,su+innerHeight*.5),l=document.querySelector(".luce").style,f=document.querySelector(".fumetto");
  l.left=r.left-m+"px";l.width=r.width+m*2+"px";l.top=su+"px";l.height=giu-su+"px";
  f.style.top=(giu+16+f.offsetHeight<innerHeight-8?giu+16:Math.max(8,su-16-f.offsetHeight))+"px";$("avanti").focus();
}
$("avanti").onclick=()=>{fila.shift();fila.length?consiglio():$("consiglio").close()};
$("salta").onclick=()=>$("consiglio").close();
$("consiglio").addEventListener("close",()=>{for(const[k]of fila)if(!dati.visti.includes(k))dati.visti.push(k);fila=[];salva();scrollTo({top:0,behavior:fermo.matches?"auto":"smooth"})});
for(const d of["finestra","carica","opzioni"])$(d).addEventListener("close",consigli);

/* ---------- impostazioni ---------- */
$("ingranaggio").onclick=()=>{opzioni();$("opzioni").showModal()};
function opzioni(){
  const n=Object.keys(dati.materie).length,ch=el("div","chiudi"),chiudi=f=>()=>{$("opzioni").close();f()};
  const via=bottone("testo","Cancella tutto e ricomincia",()=>{
    if(via.dataset.sicuro){try{localStorage.removeItem(CHIAVE)}catch{}dati=VUOTI();bozza=null;$("opzioni").close();comeSiFa()}
    else{via.dataset.sicuro=1;via.textContent="Tocca ancora: i voti salvati spariscono"}
  });
  const voci=el("div","link");voci.append(bottone("testo","Cambia materie e periodi",chiudi(()=>passoMaterie())),bottone("testo","Rivedi la guida",chiudi(comeSiFa)),via);
  ch.append(bottone("pieno","Fatto",()=>$("opzioni").close()));
  $("ocorpo").replaceChildren(el("p","mut",(n===1?"1 materia. ":n+" materie. ")+periodi().join(" e ")+", dal "+giorno(annoDi(oggi())+1+"-"+dati.conf.inizio,{day:"numeric",month:"long"})+". I voti sono salvati solo su questo telefono, in questa app."),voci,ch);
}

/* ---------- avvio ---------- */
$("obiettivo").append(...[6,6.5,7,7.5,8,8.5,9].map(n=>{const o=el("option","",num(n,0));o.value=n;return o}));
document.querySelectorAll("select").forEach(menu);
document.querySelectorAll("#periodi button").forEach(b=>b.onclick=()=>cambia(+b.dataset.p));
$("nuovo").onclick=()=>apri();
addEventListener("hashchange",()=>{if(!dati.conf||$("app").hidden)return;cifra=null;vai(location.hash.length>1?44:-44,0);scrollTo(0,0)});
let attuale=1;
document.addEventListener("visibilitychange",()=>{
  if(document.hidden||!dati.conf||$("app").hidden)return;
  const p=periodoDi(oggi());if(p!==attuale){attuale=periodo=p;disegna()} // il giorno del cambio passa da sola al secondo periodo
});
// Se l'app è aperta due volte, l'altra finestra si aggiorna.
addEventListener("storage",e=>{if(e.key!==CHIAVE||!e.newValue)return;try{dati=JSON.parse(e.newValue)}catch{return}if(dati.conf&&!$("app").hidden)disegna()});
if(dati.conf&&dati.tappa==="fatto")mostraApp();
else if(dati.conf&&dati.tappa!=="carica")funzioni();
else if(dati.tappa==="carica")passoCarica();
else comeSiFa();
if(self===top&&"serviceWorker"in navigator&&isSecureContext)navigator.serviceWorker.register("sw.js").catch(()=>{});
