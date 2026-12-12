const CACHE_NAME = "sololevelling-v22";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/apple-touch-icon.png?v=3",
  "./icons/icon-192.png",
  "./icons/icon-192.png?v=3",
  "./icons/icon-512.png",
  "./icons/icon-512.png?v=3",
  "./assets/characters/shikamaru.jpg",
  "./assets/characters/sasuke.jpg",
  "./assets/characters/ayanokoji.jpg",
  "./assets/characters/asta.jpg",
  "./assets/characters/inosuke.jpg",
  "./assets/characters/spiderman.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
