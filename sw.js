// Keeps a copy of the app on the device so it opens offline. The network comes first, so updates show up straight away.
const CACHE = 'kotoba-line';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  if (e.request.method !== 'GET' || !(font || url.origin === location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(e.request, { ignoreSearch: !font });
    // Font files never change, so a saved one is always good.
    if (url.host === 'fonts.gstatic.com') { const hit = await saved(); if (hit) return hit; }
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) { const hit = await saved(); if (hit) return hit; throw err; }
  })());
});
