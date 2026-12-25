// Zorgt dat de app installeerbaar is en ook zonder internet opent.
const CACHE = 'klusjesgame-v11';
const BESTANDEN = [
  './', './index.html', './styles.css', './spel.html', './spel.css', './config.js', './manifest.webmanifest',
  './js/app.js', './js/api.js', './js/hulp.js', './js/datum.js', './js/regels.js', './js/figuur.js',
  './js/gegevens.js', './js/spelregels.js', './js/spel.js', './js/kamers2.js',
  './js/lijf.js', './js/turn3.js', './js/shows.js', './js/voetbal3.js', './js/teken.js', './js/kamers3.js', './js/kamers4.js', './js/kamers5.js', './js/catalogus3.js', './js/maken.js', './js/plaatjes.js', './js/melding.js', './js/feest.js',
  './js/stem.js', './js/versie.js', './js/samen.js', './js/samenwerk.js', './js/album.js', './js/groei.js', './js/race.js',
  './js/slapen.js', './js/ouders.js', './js/post.js', './js/kopie.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BESTANDEN.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Alleen eigen oude versies opruimen: andere apps op hetzelfde adres hebben hun eigen opslag.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith('klusjesgame-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Eerst het netwerk, zodat updates direct doorkomen; na 4 seconden of zonder verbinding de bewaarde versie.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // altijd navragen of er iets nieuws is, anders kunnen oude en nieuwe bestanden door elkaar lopen
    const net = (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' })).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    net.catch(() => { /* offline: hieronder opgevangen */ });
    try {
      const res = await Promise.race([net, new Promise((r) => setTimeout(r, 4000))]);
      if (res) return res;
    } catch (err) { /* offline */ }
    return (await cache.match(req, { ignoreSearch: true }))
      || (req.mode === 'navigate' ? await cache.match('./index.html') : null)
      || net;
  })());
});

// De avondmelding.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { /* lege melding */ }
  e.waitUntil(self.registration.showNotification(d.titel || 'Tijd voor het avondrondje', { body: d.tekst || '', icon: './icons/icon-192.png', tag: d.tag || 'rondje', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const doel = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const v = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => c.url.startsWith(self.registration.scope));
    return v ? v.focus() : self.clients.openWindow(doel);
  })());
});
