// Keeps a copy of the app on the device so it opens offline. The network comes first, so updates show up straight away.
const CACHE = 'kotoba-line';
// Recordings are saved the first time they play. Change the number if any are recorded again.
const VOICE = 'kotoba-voice-1';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Safari asks for sound in pieces, so a saved recording has to be handed out in pieces too.
async function clip(req) {
  const cache = await caches.open(VOICE);
  let res = await cache.match(req.url);
  if (!res) { res = await fetch(req.url); if (!res.ok) return res; await cache.put(req.url, res.clone()); }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return res;
  const b = await res.arrayBuffer(), from = +m[1], to = Math.min(m[2] ? +m[2] : Infinity, b.byteLength - 1);
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': to - from + 1, 'Content-Range': `bytes ${from}-${to}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('message', e => {
  if (e.data === 'voice') e.waitUntil((async () => {
    const cache = await caches.open(VOICE), have = new Set((await cache.keys()).map(r => r.url));
    const want = (await (await fetch('voice/list.json')).json()).map(n => new URL(`voice/${n}.mp3`, location).href).filter(u => !have.has(u));
    while (want.length) await Promise.all(want.splice(0, 8).map(u => cache.add(u).catch(() => {})));
  })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  if (e.request.method !== 'GET' || !(font || url.origin === location.origin)) return;
  if (/\/voice\/\w+\.mp3$/.test(url.pathname)) return e.respondWith(clip(e.request));
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // One copy per file of the app, whatever follows a “?” in the address, so an old copy can never win.
    const key = font ? e.request.url : url.origin + url.pathname, saved = () => cache.match(key, { ignoreVary: true });
    // Font files never change, so a saved one is always good.
    if (url.host === 'fonts.gstatic.com') { const hit = await saved(); if (hit) return hit; }
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (err) { const hit = await saved(); if (hit) return hit; throw err; }
  })());
});
