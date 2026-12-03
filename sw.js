/* GRAHA VANI — Service Worker v13 (కనిష్ఠ, సురక్షితం) */
var CACHE   = 'gv-v13';
var HTMLKEY = 'gv-html-v13';
var BUILD   = '2026-12-03-h';

var FB_JS = '<script>window.__GV_FB_CFG={projectId:"graha-vani",apiKey:"AIzaSyBWCizhw8_9YC4_d-NhdkCJdJ05Bn8YjAs",authDomain:"graha-vani.firebaseapp.com",appId:"1:38369027424:web:61645a133f2a7b40852a05",measurementId:"G-FV4JEG49RC"};<\/script>';

var AUTO_JS = '<script>(function(){if(!("serviceWorker" in navigator))return;var K="gv_rl_'+BUILD+'";navigator.serviceWorker.addEventListener("controllerchange",function(){try{if(sessionStorage.getItem(K))return;sessionStorage.setItem(K,"1");}catch(e){}setTimeout(function(){location.reload();},200);});})();<\/script>';

var PRINT_CSS = '@media print{#gvInstallBar{display:none!important}#out .secrow{display:none!important}#out .secbody{display:block!important}#out .secitem{display:block!important}table,table.grid{width:100%!important;border-collapse:collapse!important;font-size:8.4pt!important}table th,table td{border:0.6px solid #555!important;padding:2px 3px!important}tr{page-break-inside:avoid!important}.kundali-grid{page-break-inside:avoid!important}svg{page-break-inside:avoid!important;max-width:100%!important}h3{page-break-after:avoid!important}.card{border:none!important;box-shadow:none!important;padding:0!important}}';

function patch(t) {
  try {
    if (t.indexOf('window.__GV_FB_CFG={') < 0 && t.indexOf('<head>') >= 0)
      t = t.replace('<head>', '<head>' + FB_JS);
    if (t.indexOf('gv_rl_') < 0 && t.indexOf('</body>') >= 0)
      t = t.replace('</body>', AUTO_JS + '</body>');
    if (t.indexOf('#gvInstallBar{display:none') < 0 && t.indexOf('</style>') >= 0)
      t = t.replace('</style>', PRINT_CSS + '</style>');
  } catch (e) {}
  return t;
}

self.addEventListener('install', function () {
  try { self.skipWaiting(); } catch (e) {}
});

self.addEventListener('activate', function (e) {
  try {
    e.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) {
          /* పాత వెర్షన్ కాష్‌లు అన్నీ తీసేయి — పాత HTML ఇక చూపబడదు */
          if (k !== CACHE) { try { return caches.delete(k); } catch (e2) { return null; } }
          return null;
        }));
      }).then(function () { return self.clients.claim(); })
    );
  } catch (err) {
    try { e.waitUntil(self.clients.claim()); } catch (err2) {}
  }
});

self.addEventListener('fetch', function (e) {
  try {
    var req = e.request;
    if (!req || req.method !== 'GET') return;

    var url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    var isHTML = req.mode === 'navigate' ||
                 (req.headers.get('accept') || '').indexOf('text/html') >= 0 ||
                 url.pathname.slice(-5) === '.html';

    if (!isHTML) return;

    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(function (res) {
          return res.text().then(function (txt) {
            var out = patch(txt);
            try {
              caches.open(CACHE).then(function (c) {
                c.put(HTMLKEY, new Response(out, {
                  headers: { 'Content-Type': 'text/html; charset=utf-8' }
                }));
              }).catch(function () {});
            } catch (err2) {}
            return new Response(out, {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
          });
        })
        .catch(function () {
          return caches.match(HTMLKEY).then(function (hit) {
            return hit || new Response(
              '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
              '<div style="font-family:sans-serif;padding:40px 20px;text-align:center;color:#7a1f1f">' +
              '<h2>ఇంటర్నెట్ లేదు</h2><p>కనెక్షన్ తనిఖీ చేయండి.</p></div>',
              { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
            );
          }).catch(function () {
            return new Response('Offline', { status: 503 });
          });
        })
    );
  } catch (err3) {}
});
