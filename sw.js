/* Vanessa tenis | © 2026 Miloš Vaněk
   Umožňuje spuštění bez internetu. Číslo verze dostává z index.html (sw.js?v=…). */
const PREFIX = 'tennis-trener-';
const CACHE = PREFIX + (new URL(self.location).searchParams.get('v') || '0');
const FILES = ['./', 'manifest.webmanifest', 'ikona-180.png', 'ikona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
// Smaže jen starší verze této aplikace, ne data jiných aplikací na stejné adrese
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PREFIX) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// Nejdřív internet (kvůli nové verzi), po 3 sekundách nebo bez připojení uložená kopie
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(key, r.clone()); return r; });
    net.catch(() => {});
    const saved = await cache.match(key);
    if (!saved) return net;
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]); }
    catch (_) { return saved; }
  })());
});
