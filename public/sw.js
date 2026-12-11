const CACHE_NAME = "atmos-static-v3.0";

const APP_FILES = [
   "./index.html",
   "./data/world-cities.csv"
];

// Install: cache the main files.
self.addEventListener("install", (event) => {
   event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
         return cache.addAll(APP_FILES);
      })
   );

   self.skipWaiting();
});

// Activate: remove old Atmos caches.
self.addEventListener("activate", (event) => {
   event.waitUntil(
      caches.keys().then((cacheNames) => {
         return Promise.all(
         cacheNames
            .filter((name) => name.startsWith("atmos-") && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
         );
      })
   );

   self.clients.claim();
});


 // Fetch: network first, cache fallback.
self.addEventListener("fetch", (event) => {
   if (event.request.method !== "GET") return;

   const requestUrl = new URL(event.request.url);

   // Let external requests, including weather APIs and Fuse.js, use the network.
   if (requestUrl.origin !== self.location.origin) return;

   event.respondWith(networkFirst(event.request));
});

async function networkFirst(request) {
   const cache = await caches.open(CACHE_NAME);

   try {
      const networkResponse = await fetch(request);

      if (networkResponse.ok) {
         await cache.put(request, networkResponse.clone());
      }

      return networkResponse;
   } catch (error) {
      const cachedResponse = await cache.match(request);

      if (cachedResponse) {
         return cachedResponse;
      }

      throw error;
   }
}
