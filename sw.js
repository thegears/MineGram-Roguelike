const CACHE_NAME = "minegram-v20";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./css/style.css",
  "./js/data.js",
  "./js/storage.js",
  "./js/game.js",
  "./js/ui.js",
  "./js/vs.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first: always pull latest version from GitHub Pages when online,
  // update cache in place, and fall back to cache seamlessly when offline.
  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
          const copyForReq = networkResponse.clone();
          const copyForIndex = request.mode === "navigate" ? networkResponse.clone() : null;
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, copyForReq);
            if (copyForIndex) cache.put("./index.html", copyForIndex);
          }).catch(() => {});
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          return (await caches.match("./index.html")) || (await caches.match("./"));
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});
