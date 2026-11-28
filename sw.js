const CACHE = 'shark-dino-island-v10';
const FILES = ['./', './index.html', './manifest.json', './assets/island.svg', './assets/icon-192.png', './assets/icon-512.png', './shark.js', './avatars.js', './v8/b1.js', './v8/b2.js', './v8/b3.js', './v5/game.p1.js', './v10/v5/g01.js', './v10/v5/g01b.js', './v10/v5/g02.js', './v10/v5/g02b.js', './v5/g03.js', './v5/g04.js', './v8/v5/g05.js', './v6/g06.js', './v5/g07.js', './v5/g08.js', './v5/g09.js', './v5/g10.js', './v10/v5/g11.js', './v10/v5/g12.js', './v5/g13.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
