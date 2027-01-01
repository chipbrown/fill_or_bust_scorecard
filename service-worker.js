const CACHE_NAME = "fill-or-bust-static-v24";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./styles.css?v=24",
  "./manifest.webmanifest",
  "./js/app.js",
  "./js/app.js?v=24",
  "./js/game-rules.js",
  "./js/game-state.js",
  "./js/persistence.js",
  "./js/scorecard-ui.js",
  "./js/scorecard-ui.js?v=24",
  "./assets/svg/card-bonus-300.svg",
  "./assets/svg/card-bonus-400.svg",
  "./assets/svg/card-bonus-500.svg",
  "./assets/svg/card-double-trouble.svg",
  "./assets/svg/card-fill-1000.svg",
  "./assets/svg/card-must-bust.svg",
  "./assets/svg/card-no-dice.svg",
  "./assets/svg/card-vengeance-2500.svg",
  "./assets/svg/dice-1.svg",
  "./assets/svg/dice-2.svg",
  "./assets/svg/dice-3.svg",
  "./assets/svg/dice-4.svg",
  "./assets/svg/dice-5.svg",
  "./assets/svg/dice-6.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(APP_FILES.map((path) => new Request(path, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("fill-or-bust-static-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      caches
        .match("./index.html")
        .then((cached) => cached || fetch(event.request)),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request)),
  );
});
