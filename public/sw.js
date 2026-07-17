/* Cafetero — Progressive Web App Service Worker
   Self-contained. No external requests, no trackers.
   Provides offline shell caching for the client-facing app. */
const CACHE = "cafetero-v1";
const PRECACHE = ["/", "/manifest.json", "/icons/icon-192.png"];

self.addEventListener("install", (event: any) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  (self as any).skipWaiting();
});

self.addEventListener("activate", (event: any) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  (self as any).clients.claim();
});

self.addEventListener("fetch", (event: any) => {
  const req = event.request;
  if (req.method !== "GET") return;
  // Network-first for API, cache-first for static shell.
  if (new URL(req.url).pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
