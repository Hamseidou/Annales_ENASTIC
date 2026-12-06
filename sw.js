// Fonctionnement hors connexion d'Annales ENASTIC.
// Changer le numéro de version force la mise à jour chez tous les étudiants.
const V = "annales-v2";
const BASE = ["./", "index.html", "manifest.webmanifest", "confidentialite.html", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range")) return;
  // Réseau d'abord (contenu à jour), cache si hors connexion. Les documents ouverts une fois restent disponibles.
  e.respondWith(
    fetch(r).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(hit => hit || (r.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
