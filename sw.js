/* GRAHA VANI — Service Worker v7
   కేవలం ప్రింట్ CSS ఇంజెక్ట్ చేస్తుంది (చిన్న మార్పు).
   మిగిలినవి యథాతథంగా పంపుతుంది. */
const CACHE = 'gv-v7';

const PRINT_CSS =
  '@media print{' +
  '#gvInstallBar{display:none!important;visibility:hidden!important;height:0!important;' +
  'overflow:hidden!important;position:absolute!important;left:-9999px!important}' +
  '#gvDiag{display:none!important}' +
  '#out .secrow{display:none!important}' +
  '#out .secbody{display:block!important;border:none!important;padding:0!important;background:#fff!important}' +
  '}';

self.addEventListener('install', e => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'gv-reset') {
    caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k))));
  }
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
    e.respondWith(
      fetch(req, {cache: 'no-store'}).then(function (res) {
        /* ఇప్పటికే ప్రింట్ CSS ఉంటే యథాతథంగా పంపు */
        return res.text().then(function (txt) {
          if (txt.indexOf('#gvInstallBar{display:none') === -1 && txt.indexOf('</style>') !== -1) {
            txt = txt.replace('</style>', PRINT_CSS + '</style>');
          }
          return new Response(txt, {
            status: 200,
            headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
          });
        });
      }).catch(function () {
        return new Response(
          '<!doctype html><meta charset="utf-8"><div style="font-family:sans-serif;padding:40px;text-align:center;color:#7a1f1f">' +
          '<h2>ఇంటర్నెట్ లేదు</h2><p>కనెక్షన్ తనిఖీ చేయండి.</p></div>',
          {headers: {'Content-Type': 'text/html; charset=utf-8'}}
        );
      })
    );
    return;
  }

  e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
});
