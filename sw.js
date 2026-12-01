/* GRAHA VANI — Service Worker v10
   • Firebase కాన్ఫిగ్ ఇంజెక్ట్
   • ప్రింట్ CSS ఇంజెక్ట్
   • ఆటో-అప్‌డేట్: కొత్త వెర్షన్ వచ్చినప్పుడు యాప్ తనంతట తానే రిఫ్రెష్ */
const CACHE = 'gv-v10';
const BUILD = ''2026-12-01-a'';   /* ⬅️ ప్రతి అప్‌డేట్‌లో ఇది మార్చండి */

/* Firebase వెబ్ కాన్ఫిగ్ */
const FB_JS =
  '<script>window.__GV_FB_CFG={projectId:"graha-vani",' +
  'apiKey:"AIzaSyBWCizhw8_9YC4_d-NhdkCJdJ05Bn8YjAs",' +
  'authDomain:"graha-vani.firebaseapp.com",' +
  'appId:"1:38369027424:web:61645a133f2a7b40852a05",' +
  'measurementId:"G-FV4JEG49RC"};</script>';

/* ఆటో-అప్‌డేట్ స్క్రిప్ట్ — కొత్త SW యాక్టివ్ అయ్యాక ఒకసారి రిఫ్రెష్ */
const AUTO_JS =
  '<script>(function(){' +
  'if(!("serviceWorker" in navigator))return;' +
  'var KEY="gv_reload_'+BUILD+'";' +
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
    /* బిల్డ్ మార్కర్ — డీబగ్ కోసం */
    txt = txt.replace('</head>', '<meta name="gv-build" content="' + BUILD + '"></head>');
  } catch (e) {}
  return txt;
}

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
  if (e.data === 'gv-version' && e.source) {
    try { e.source.postMessage({type: 'gv-version', build: BUILD}); } catch (err) {}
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
    /* ఎప్పుడూ నెట్‌వర్క్ నుంచే — అప్‌డేట్ ఆటోమేటిక్ */
    e.respondWith(
      fetch(req, {cache: 'no-store'}).then(function (res) {
        return res.text().then(function (txt) {
          return new Response(patch(txt), {
            status: 200,
            headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
          });
        });
      }).catch(function () {
        return new Response(
          '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<div style="font-family:sans-serif;padding:40px 20px;text-align:center;color:#7a1f1f">' +
          '<h2>ఇంటర్నెట్ లేదు</h2><p>కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.</p>' +
          '<button onclick="location.reload()" style="margin-top:16px;padding:12px 24px;border:none;' +
          'border-radius:10px;background:#7a1f1f;color:#fff;font-size:15px;font-weight:700">మళ్లీ ప్రయత్నించండి</button></div>',
          {headers: {'Content-Type': 'text/html; charset=utf-8'}}
        );
      })
    );
    return;
  }

  e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
});
