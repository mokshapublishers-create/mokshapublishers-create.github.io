/* GRAHA VANI — Service Worker v6
   పూర్తిగా passthrough — ఏమీ కాష్ చేయదు, ఏమీ మార్చదు.
   (3.3MB పేజీని SW లో ప్రాసెస్ చేయడం ఫోన్ మెమరీకి భారం — అందుకే తీసేశాం) */
const CACHE = 'gv-v6';

self.addEventListener('install', e => {
  self.skipWaiting();
});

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
    /* నేరుగా నెట్‌వర్క్ — ఏ ప్రాసెసింగ్ లేదు, కాష్ లేదు */
    e.respondWith(
      fetch(req, {cache: 'no-store'}).catch(function(){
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
