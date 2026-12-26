// Funziona anche senza connessione. Prima la rete, così gli aggiornamenti arrivano subito;
// le librerie grandi (lib/) si scaricano una volta sola. Se cambiano, aumentare VERSIONE.
const VERSIONE = "miei-voti-4";
const BASE = ["./", "index.html", "stile.css", "app.js", "figure.js", "cielo.js", "logica.js", "scuole.js", "lettura.js", "manifest.webmanifest", "icona-192.png", "lib/nunito.woff2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(BASE))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("miei-voti-") && x !== VERSIONE).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSIONE), salvata = await c.match(e.request, { ignoreSearch: true });
    if (salvata && e.request.url.includes("/lib/")) return salvata;
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { if (salvata) return salvata; throw err; }
  })());
});
