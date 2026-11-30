/* GRAHA VANI — Service Worker v5
   HTML ఎప్పుడూ నెట్‌వర్క్ నుంచే.
   పాత పేజీలోని రీలోడ్ లూప్ ను సర్వీస్ వర్కర్ స్థాయిలో తీసేస్తుంది. */
const CACHE = 'gv-v5';

/* పాత వెర్షన్‌లో ఉన్న సమస్యాత్మక బ్లాక్ */
const BAD_RELOAD =
  "try {\n" +
  "      if (!navigator.serviceWorker.controller && !sessionStorage.getItem('gv_sw1')) {\n" +
  "        sessionStorage.setItem('gv_sw1','1');\n" +
  "        navigator.serviceWorker.ready.then(function(){ setTimeout(function(){ location.reload(); }, 150); });\n" +
  "      }\n" +
  "    } catch(e){}";

const SAFE_REPLACEMENT =
  "/* స్వయంచాలక రీలోడ్ తీసేయబడింది (service worker ద్వారా) */";

/* ప్రింట్ ఫిక్స్ — జాతక నివేదిక మొత్తం PDF లో రావడానికి */
const PRINT_FIX_CSS =
  "#out .secbody{display:block!important;border:none!important;padding:0!important;margin:0!important;background:#fff!important}" +
  "#out .secrow{display:none!important}" +
  "#out .secitem{margin:0 0 5mm!important}" +
  "#out .card.menu{display:block!important}";

const EXPAND_JS =
  "<script>window.addEventListener('beforeprint',function(){" +
  "try{document.querySelectorAll('.secitem').forEach(function(x){x.classList.add('open')});" +
  "document.querySelectorAll('.accbody').forEach(function(x){x.classList.add('on')});}catch(e){}});</script>";

function patchHTML(txt) {
  try {
    if (txt.indexOf('gv_sw1') !== -1 && txt.indexOf(BAD_RELOAD) !== -1) {
      txt = txt.replace(BAD_RELOAD, SAFE_REPLACEMENT);
    } else if (txt.indexOf('gv_sw1') !== -1) {
      txt = txt.replace(/navigator\.serviceWorker\.ready\.then\(function\(\)\{ setTimeout\(function\(\)\{ location\.reload\(\); \}, 150\); \}\);/g, '');
    }
    if (txt.indexOf('#out .secbody') === -1 && txt.indexOf('</style>') !== -1) {
      txt = txt.replace('</style>', PRINT_FIX_CSS + '</style>');
    }
    if (txt.indexOf("beforeprint") === -1 && txt.indexOf('</body>') !== -1) {
      txt = txt.replace('</body>', EXPAND_JS + '</body>');
    }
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
      fetch(req, {cache: 'no-store'})
        .then(function (res) {
          return res.text().then(function (txt) {
            return new Response(patchHTML(txt), {
              status: res.status,
              headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
            });
          });
        })
        .catch(function () {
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
