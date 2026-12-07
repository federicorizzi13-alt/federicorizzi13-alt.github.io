// Service worker minimale per rendere Alveare installabile (sezione 9).
// Strategia "network first, poi cache": privilegia sempre i contenuti più
// recenti quando c'è rete, e permette di riaprire le ultime pagine viste
// quando la rete manca. In Fase A i dati dell'app vivono in localStorage,
// non in rete, quindi la logica dell'app funziona offline a prescindere
// da questo service worker.
const CACHE_NAME = "alveare-v1";

self.addEventListener("install", (event) => {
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

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
