// The production build replaces the manifest with the app shell and its hashed bundles.
const files = /* precache */ [];
const cacheName = "boulder-trainer-" + /* revision */ "dev";
const appRoot = self.registration.scope;
const index = new URL("index.html", appRoot).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map((file) => new Request(new URL(file, appRoot), { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("boulder-trainer-") && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(appRoot)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request.mode === "navigate" ? index : request, { ignoreVary: true });
    return cached || fetch(request);
  })());
});
