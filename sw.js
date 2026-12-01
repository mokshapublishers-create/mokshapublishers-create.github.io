/* GRAHA VANI — Service Worker v11
   • Firebase కాన్ఫిగ్ ఇంజెక్ట్
   • ప్రింట్ CSS ఇంజెక్ట్
   • ఆటో-అప్‌డేట్
   • ⚡ కాష్ నుంచి తక్షణ స్పందన (stale-while-revalidate) */
const CACHE   = 'gv-v11';
const HTMLKEY = 'gv-html-v11';
const BUILD   = '2026-12-01-d';

/* Firebase వెబ్ కాన్ఫిగ్ */
const FB_JS =
  '<script>window.__GV_FB_CFG={projectId:"graha-vani",' +
  'apiKey:"AIzaSyBWCizhw8_9YC4_d-NhdkCJdJ05Bn8YjAs",' +
  'authDomain:"graha-vani.firebaseapp.com",' +
  'appId:"1:38369027424:web:61645a133f2a7b40852a05",' +
  'measurementId:"G-FV4JEG49RC"};</script>';

/* ఆటో-అప్‌డేట్ */
const AUTO_JS =
  '<script>(function(){' +
  'if(!("serviceWorker" in navigator))return;' +
  'var KEY="gv_reload_' + BUILD + '";' +
  'navigator.serviceWorker.addEventListener("controllerchange",function(){' +
  'try{if(sessionStorage.getItem(KEY))return;sessionStorage.setItem(KEY,"1");}catch(e){}' +
  'setTimeout(function(){location.reload();},200);' +
  '});' +
  '})();</script>';

/* ప్రింట్ CSS */
const PRINT_CSS = '@media print{' +
  '#gvInstallBar{display:none!important;visibility:hidden!important;height:0!important;' +
  'overflow:hidden!important;position:absolute!important;left:-9999px!important}' +
  '#gvDiag{display:none!important}' +
  '#out .secrow{display:none!important}' +
  '#out .secitem{display:block!important;margin:0 0 6mm!important;break-inside:auto!important}' +
  '#out .secbody{display:block!important;border:none!important;padding:0!important;' +
  'margin:0!important;background:#fff!important}' +
  '#out .secbody:empty{display:none!important}' +
  '#out .card.menu{display:block!important;border:none!important;padding:0!important;margin:0!important}' +
  'table,table.grid{width:100%!important;border-collapse:collapse!important;' +
  'font-size:8.4pt!important;page-break-inside:auto!important;margin:2mm 0!important}' +
  'table th,table td,table.grid th,table.grid td{border:0.6px solid #555!important;' +
  'padding:2px 3px!important;vertical-align:top!important}' +
  'table th{background:#f3ece0!important;-webkit-print-color-adjust:exact!important;' +
  'print-color-adjust:exact!important}' +
  'tr{page-break-inside:avoid!important;break-inside:avoid!important}' +
  'thead{display:table-header-group}' +
  '.kundali-grid{display:grid!important;page-break-inside:avoid!important;' +
  'break-inside:avoid!important;max-width:320px!important;margin:3mm auto!important;' +
  'border:1.5px solid #7a1f1f!important}' +
  '.kundali-grid>div{border:0.4px solid #bbb!important;font-size:7.4pt!important;padding:1px!important}' +
  'svg{page-break-inside:avoid!important;break-inside:avoid!important;max-width:100%!important}' +
  'h3{page-break-after:avoid!important;break-after:avoid!important}' +
  '.card{border:none!important;box-shadow:none!important;padding:0!important;' +
  'margin:0 0 5mm!important;background:#fff!important}' +
  '}';

function patch(txt) {
  try {
    if (txt.indexOf('window.__GV_FB_CFG={') === -1 && txt.indexOf('<head>') !== -1) {
      txt = txt.replace('<head>', '<head>' + FB_JS);
    }
    if (txt.indexOf('gv_reload_') === -1 && txt.indexOf('</body>') !== -1) {
      txt = txt.replace('</body>', AUTO_JS + '</body>');
    }
    if (txt.indexOf('#gvInstallBar{display:none') === -1 && txt.indexOf('</style>') !== -1) {
      txt = txt.replace('</style>', PRINT_CSS + '</style>');
    }
    txt = txt.replace('</head>', '<meta name="gv-build" content="' + BUILD + '"></head>');
  } catch (e) {}
  return txt;
}

function htmlResponse(txt) {
  return new Response(txt, {
    status: 200,
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
  });
}

/* నెట్‌వర్క్ నుంచి తెచ్చి ప్యాచ్ చేసి కాష్‌లో పెట్టు */
function refresh(req) {
  return fetch(req, {cache: 'no-store'}).then(function (res) {
    return res.text().then(function (txt) {
      var out = patch(txt);
      try {
        caches.open(CACHE).then(function (c) {
          c.put(HTMLKEY, new Response(out, {
            headers: {'Content-Type': 'text/html; charset=utf-8'}
          }));
        });
      } catch (e) {}
      return out;
    });
  });
}

self.addEventListener('install', e => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (k) {
          return (k === CACHE) ? null : caches.delete(k);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', e => {
  if (e.data === 'gv-reset') {
    caches.keys().then(function (ks) {
      ks.forEach(function (k) { caches.delete(k); });
    });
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
      caches.open(CACHE).then(function (c) {
        return c.match(HTMLKEY).then(function (hit) {
          /* కాష్ ఉంటే — వెంటనే ఇచ్చేయి, వెనుక నెట్‌వర్క్ నుంచి అప్‌డేట్ */
          if (hit) {
            refresh(req).catch(function () {});
            return hit;
          }
          /* మొదటిసారి — నెట్‌వర్క్ నుంచి */
          return refresh(req).then(function (txt) {
            return htmlResponse(txt);
          });
        });
      }).catch(function () {
        return refresh(req).then(function (txt) {
          return htmlResponse(txt);
        }).catch(function () {
          return new Response(
            '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<div style="font-family:sans-serif;padding:40px 20px;text-align:center;color:#7a1f1f">' +
            '<h2>ఇంటర్నెట్ లేదు</h2><p>కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.</p>' +
            '<button onclick="location.reload()" style="margin-top:16px;padding:12px 24px;border:none;' +
            'border-radius:10px;background:#7a1f1f;color:#fff;font-size:15px;font-weight:700">మళ్లీ ప్రయత్నించండి</button></div>',
            {headers: {'Content-Type': 'text/html; charset=utf-8'}}
          );
        });
      })
    );
    return;
  }

  e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
});
