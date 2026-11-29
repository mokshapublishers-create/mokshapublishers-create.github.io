/* GRAHA VANI — Service Worker v3
   HTML కి network-first (ఎప్పుడూ తాజా), ఇతర ఫైల్స్ కి cache-first */
const CACHE = 'gv-v3';
const ASSETS = [
  './grahavani.html',
  './grahavani-manifest.json',
  './grahavani-icon-192.png',
  './grahavani-icon-512.png',
  './grahavani-icon-maskable-192.png',
  './grahavani-icon-maskable-512.png'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(a).catch(() => {}))))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  const isHTML = req.mode === 'navigate' ||
                 (req.headers.get('accept') || '').includes('text/html') ||
                 url.pathname.endsWith('.html');

  if (isHTML) {
    /* నెట్‌వర్క్ ముందు — ఎప్పుడూ తాజా పేజీ */
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200) {
          const cp = res.clone();
          caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {});
        }
        return res;
      }).catch(() =>
        caches.match(req).then(hit => hit || caches.match('./grahavani.html'))
      )
    );
    return;
  }

  /* ఇతర ఫైల్స్ — కాష్ ముందు */
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match('./grahavani.html')))
  );
});
