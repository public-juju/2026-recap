const CACHE_NAME = "recap2026-shell-v48";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css?v=48",
  "./app.js?v=48",
  "./data.js?v=48",
  "./config.js?v=48",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first for same-origin app files: always fetch the latest version when
// online, and only fall back to the cached copy when offline. This is important
// while the app is still actively changing — a cache-first strategy would keep
// serving an old version forever even after new files are deployed.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase/TMDB/Wikipedia/fonts: go straight to network
  if (req.headers.has("range") || url.pathname.endsWith(".mp4")) return; // video streams straight from network

  event.respondWith(
    fetch(req)
      .then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
