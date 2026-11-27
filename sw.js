// Page : réseau d'abord (toujours la dernière version), copie gardée seulement hors connexion.
// Icônes et manifeste : copie gardée d'abord.
const CACHE = "tasbih-v3";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate" || req.url.endsWith(".html");
  if (isPage) {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone())); return r.clone(); })
        .catch(async () => (await caches.match(req)) || (await caches.match("./")) || Response.error())
    );
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return r;
  })));
});
