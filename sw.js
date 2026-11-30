/* GRAHA VANI — Service Worker v8
   ప్రింట్ CSS ఇంజెక్ట్ — పట్టికలు, చక్రాలు, విభాగాల జాబితా సరిచేయడం */
const CACHE = 'gv-v8';

const PRINT_CSS = '@media print{' +
  /* ఇన్‌స్టాల్ బార్ + డయాగ్నస్టిక్ */
  '#gvInstallBar{display:none!important;visibility:hidden!important;height:0!important;' +
  'overflow:hidden!important;position:absolute!important;left:-9999px!important}' +
  '#gvDiag{display:none!important}' +
  /* విభాగాల జాబితా (secrow) తీసేయి — కంటెంట్ మాత్రమే */
  '#out .secrow{display:none!important}' +
  '#out .secitem{display:block!important;margin:0 0 6mm!important;break-inside:auto!important}' +
  '#out .secbody{display:block!important;border:none!important;padding:0!important;' +
  'margin:0!important;background:#fff!important}' +
  '#out .secbody:empty{display:none!important}' +
  '#out .card.menu{display:block!important;border:none!important;padding:0!important;margin:0!important}' +
  /* పట్టికలు */
  'table,table.grid{width:100%!important;border-collapse:collapse!important;' +
  'font-size:8.4pt!important;page-break-inside:auto!important;margin:2mm 0!important}' +
  'table th,table td,table.grid th,table.grid td{border:0.6px solid #555!important;' +
  'padding:2px 3px!important;vertical-align:top!important}' +
  'table th{background:#f3ece0!important;-webkit-print-color-adjust:exact!important;' +
  'print-color-adjust:exact!important}' +
  'tr{page-break-inside:avoid!important;break-inside:avoid!important}' +
  'thead{display:table-header-group}' +
  /* చక్రాలు */
  '.kundali-grid{display:grid!important;page-break-inside:avoid!important;' +
  'break-inside:avoid!important;max-width:320px!important;margin:3mm auto!important;' +
  'border:1.5px solid #7a1f1f!important}' +
  '.kundali-grid>div{border:0.4px solid #bbb!important;font-size:7.4pt!important;padding:1px!important}' +
  'svg{page-break-inside:avoid!important;break-inside:avoid!important;max-width:100%!important}' +
  'h3{page-break-after:avoid!important;break-after:avoid!important}' +
  '.card{border:none!important;box-shadow:none!important;padding:0!important;' +
  'margin:0 0 5mm!important;background:#fff!important}' +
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
        return res.text().then(function (txt) {
          if (txt.indexOf('gv-v8-print') === -1 && txt.indexOf('</style>') !== -1) {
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
