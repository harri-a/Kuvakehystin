// Kuvakehystin – service worker
// Tarjoilee sovelluksen välimuistista ilman verkkoyhteyttä
// ja päivittää sen taustalla, kun GitHub Pagesissa on uusi versio.

var CACHE = 'kuvakehystin-v1';
var ASSETS = ['./', './index.html', './manifest.json'];

// Asennus: tallennetaan sovelluksen tiedostot laitteelle
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// Aktivointi: poistetaan vanhat välimuistikopiot
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Hakupyynnöt: vastataan aina välimuistista, ja samalla
// päivitetään taustalla tuorein versio verkkosta (stale-
// while-revalidate). Sovellus aukeaa heti offline-tilassa.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(event.request).then(function (cached) {
        var refreshed = fetch(event.request).then(function (response) {
          if (response && response.ok) {
            cache.put(event.request, response.clone());
          }
          return response;
        }).catch(function () {
          return cached;
        });
        return cached || refreshed;
      });
    })
  );
});
