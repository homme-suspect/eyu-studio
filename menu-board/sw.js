// Fonctionnement hors ligne : la télé garde l'affichage même si le Wi-Fi de la boutique coupe.
// Pages, scripts, styles et data.js : réseau d'abord (toujours la dernière version), sinon la copie gardée.
// Photos et polices : la copie gardée d'abord, mise à jour en arrière-plan.
const CACHE = "menu-board-v3";
const BASE = ["ecran.html", "board.css", "board.js", "data.js", "vendor/gsap.min.js", "fonts/bigshoulders.woff2", "fonts/archivo.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  // vidéos : le navigateur les demande par morceaux (Range), on le laisse faire sans copie
  if (req.headers.has("range") || /\.(mp4|webm)$/.test(url.pathname)) return;
  const frais = req.mode === "navigate" || /\.(html|js|css)$/.test(url.pathname);
  if (frais) {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(url.pathname.endsWith("data.js") ? url.pathname : req, copie)); }
        return r;
      }).catch(() => caches.match(url.pathname.endsWith("data.js") ? url.pathname : req, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((gardee) => {
      const reseau = fetch(req).then((r) => { if (r.ok) { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); } return r; }).catch(() => gardee);
      return gardee || reseau;
    })
  );
});
