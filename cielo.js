// I colori dello sfondo seguono l'ora e, se c'è una città, il meteo. Restano sempre quelli morbidi dell'app.
// Meteo: Open-Meteo, gratis e senza chiave. Riceve solo coordinate arrotondate a circa 10 km; i voti non escono mai.
import { pulito } from "./logica.js";
const CITTA="Agrigento 37.3 13.6;Alessandria 44.9 8.6;Ancona 43.6 13.5;Andria 41.2 16.3;Aosta 45.7 7.3;Arezzo 43.5 11.9;Ascoli Piceno 42.9 13.6;Asti 44.9 8.2;Avellino 40.9 14.8;Bari 41.1 16.9;Barletta 41.3 16.3;Belluno 46.1 12.2;Benevento 41.1 14.8;Bergamo 45.7 9.7;Biella 45.6 8.1;Bologna 44.5 11.3;Bolzano 46.5 11.4;Brescia 45.5 10.2;Brindisi 40.6 17.9;Cagliari 39.2 9.1;Caltanissetta 37.5 14.1;Campobasso 41.6 14.7;Carbonia 39.2 8.5;Carrara 44.1 10.1;Caserta 41.1 14.3;Catania 37.5 15.1;Catanzaro 38.9 16.6;Cesena 44.1 12.2;Chieti 42.4 14.2;Como 45.8 9.1;Cosenza 39.3 16.3;Cremona 45.1 10;Crotone 39.1 17.1;Cuneo 44.4 7.5;Enna 37.6 14.3;Fermo 43.2 13.7;Ferrara 44.8 11.6;Firenze 43.8 11.3;Foggia 41.5 15.5;Forlì 44.2 12;Frosinone 41.6 13.4;Genova 44.4 8.9;Gorizia 45.9 13.6;Grosseto 42.8 11.1;Imperia 43.9 8;Isernia 41.6 14.2;L'Aquila 42.4 13.4;La Spezia 44.1 9.8;Latina 41.5 12.9;Lecce 40.4 18.2;Lecco 45.9 9.4;Livorno 43.5 10.3;Lodi 45.3 9.5;Lucca 43.8 10.5;Macerata 43.3 13.5;Mantova 45.2 10.8;Massa 44 10.1;Matera 40.7 16.6;Messina 38.2 15.6;Milano 45.5 9.2;Modena 44.6 10.9;Monza 45.6 9.3;Napoli 40.9 14.3;Novara 45.4 8.6;Nuoro 40.3 9.3;Olbia 40.9 9.5;Oristano 39.9 8.6;Padova 45.4 11.9;Palermo 38.1 13.4;Parma 44.8 10.3;Pavia 45.2 9.2;Perugia 43.1 12.4;Pesaro 43.9 12.9;Pescara 42.5 14.2;Piacenza 45.1 9.7;Pisa 43.7 10.4;Pistoia 43.9 10.9;Pordenone 46 12.7;Potenza 40.6 15.8;Prato 43.9 11.1;Ragusa 36.9 14.7;Ravenna 44.4 12.2;Reggio Calabria 38.1 15.7;Reggio Emilia 44.7 10.6;Rieti 42.4 12.9;Rimini 44.1 12.6;Roma 41.9 12.5;Rovigo 45.1 11.8;Salerno 40.7 14.8;Sassari 40.7 8.6;Savona 44.3 8.5;Siena 43.3 11.3;Siracusa 37.1 15.3;Sondrio 46.2 9.9;Taranto 40.5 17.2;Teramo 42.7 13.7;Terni 42.6 12.6;Torino 45.1 7.7;Trani 41.3 16.4;Trapani 38 12.5;Trento 46.1 11.1;Treviso 45.7 12.2;Trieste 45.6 13.8;Udine 46.1 13.2;Urbino 43.7 12.6;Varese 45.8 8.8;Venezia 45.4 12.3;Verbania 45.9 8.6;Vercelli 45.3 8.4;Verona 45.4 11;Vibo Valentia 38.7 16.1;Vicenza 45.5 11.5;Viterbo 42.4 12.1".split(";").map(c=>{const a=c.split(" "),y=+a.pop(),x=+a.pop();return{n:a.join(" "),p:[x,y]}});
const CENTRO=[42.5,12.5]; // senza città: l'ora del centro Italia, niente meteo
// Per ogni momento: fondo e quattro sfumature. Tinte ben diverse tra loro, sempre morbide.
const COLORI={
  alba:["#fdeee8","#ffc8b4","#e6cff5","#ffe4ad","#ffd0dc"],
  giorno:["#e0f0fd","#a4d2fb","#c6e3ff","#fff2c9","#b9ebdd"],
  tramonto:["#f5dbe6","#c5a9ee","#ffb396","#ffcb85","#b9abec"],
  sera:["#2a3563","#3a5096","#57488f","#33427f","#2b5c86"]};
// Natale: dall'8 al 31 dicembre, da solo. Stessi momenti della giornata, con verde abete, oro delle lucine e neve.
const FESTA={
  alba:["#fcefe4","#ffcdb8","#dcead6","#ffe3a6","#c9e2cf"],
  giorno:["#e6f4f0","#b4def0","#cdeadb","#fdf0c8","#9ed4b8"],
  tramonto:["#f8e2cd","#ffc37c","#f3b59a","#ffdc94","#aecdac"],
  sera:["#1c4544","#22615a","#2c4d78","#4d5539","#1f6a56"]};
export const natale=(d=new Date())=>d.getMonth()===11&&d.getDate()>7;
const VELI={sereno:[0],nuvole:[.4,"#cdd6e2","#3c4560"],pioggia:[.55,"#b4c3d6","#33415f"],neve:[.55,"#eff4fb","#4a5678"],nebbia:[.65,"#dcdfe5","#474f66"]};
export const MOMENTI=[["alba","Alba"],["giorno","Giorno"],["tramonto","Tramonto"],["sera","Sera"]],TEMPI=[["sereno","Sereno"],["nuvole","Nuvole"],["pioggia","Pioggia"],["neve","Neve"],["nebbia","Nebbia"]];
// Quello scelto a mano vince sempre, anche se c'è una città; vuoto = automatico.
export const scelta={ora:"",meteo:"",festa:true};
let luogo=null,vero="";
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>"rgb("+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*k))+")";
// Quanto è alto il sole adesso: così alba e tramonto seguono le stagioni.
export function momento(d=new Date(),[la,lo]=luogo?.p||CENTRO){
  const R=Math.PI/180,g=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,dec=-23.44*Math.cos(2*Math.PI*(g+10)/365.25),b=2*Math.PI*(g-81)/364,eq=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),h=(d.getUTCHours()+d.getUTCMinutes()/60+lo/15+eq/60-12)*15;
  const alto=Math.asin(Math.sin(la*R)*Math.sin(dec*R)+Math.cos(la*R)*Math.cos(dec*R)*Math.cos(h*R))/R;
  return alto<-6?"sera":alto>6?"giorno":h<0?"alba":"tramonto";
}
let ora="";
export function colora(){
  const D=document.documentElement,m=scelta.ora||momento(),t=scelta.meteo||(scelta.ora?"":vero)||"sereno",k=m==="sera"?1:0,v=VELI[t],f=scelta.festa!==false&&natale();
  D.dataset.momento=m;D.dataset.meteo=t;D.toggleAttribute("data-festa",f);
  const chiave=m+t+f;if(chiave===ora)return;ora=chiave;
  const F=document.getElementById("fondo").children,su=F[0].classList.contains("su")?1:0;
  (f?FESTA:COLORI)[m].forEach((c,i)=>{const x=v[0]?mix(c,v[1+k],i?v[0]:v[0]*.8):c;F[su].style.setProperty(i?"--b"+i:"--bg",x);if(!i){D.style.setProperty("--bg",x);document.querySelector("meta[name=theme-color]").content=x}});
  F[su].classList.add("su");F[1-su].classList.remove("su");
}
const leggi=()=>{try{return JSON.parse(localStorage.getItem("voti-meteo"))}catch{return null}};
async function meteo(){
  if(!luogo)return;const qui=luogo;
  const q=leggi();if(q&&q.c===qui.n&&Date.now()-q.t<18e5){vero=q.m;return colora()}
  try{
    const j=await(await fetch("https://api.open-meteo.com/v1/forecast?latitude="+qui.p[0]+"&longitude="+qui.p[1]+"&current=weather_code")).json(),w=j.current.weather_code;if(luogo!==qui)return;
    vero=w<2?"sereno":w<4?"nuvole":w<50?"nebbia":w>70&&w<78||w===85||w===86?"neve":"pioggia";
    try{localStorage.setItem("voti-meteo",JSON.stringify({t:Date.now(),m:vero,c:qui.n}))}catch{}colora();
  }catch{} // senza rete restano i colori dell'ora
}
export function usa(c){luogo=c||null;vero="";colora();meteo()}
const id=x=>pulito(x).replace(/[^a-z]/g,"");
// Prima i nomi che cominciano così, poi quelli che lo contengono.
export const simili=t=>{const q=id(t);return q?[...CITTA.filter(c=>id(c.n).startsWith(q)),...CITTA.filter(c=>id(c.n).indexOf(q)>0)].slice(0,4):[]};
export async function cerca(t){
  const c=CITTA.find(c=>id(c.n)===id(t));if(c)return c;
  try{const j=await(await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=it&countryCode=IT&name="+encodeURIComponent(t))).json(),q=j.results?.[0];return q?{n:q.name,p:[+q.latitude.toFixed(1),+q.longitude.toFixed(1)]}:null}catch{return null}
}
const giro=()=>{if(!document.hidden){colora();meteo()}};
setInterval(giro,3e5);document.addEventListener("visibilitychange",giro);
