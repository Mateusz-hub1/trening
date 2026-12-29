// Otwiera apkę z pamięci telefonu, a nową wersję pobiera w tle na następne otwarcie.
const CACHE = "trening";
const FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? new Request("./") : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(key);
    const fresh = fetch(key, { cache: "no-cache" }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return old;
  }));
});
