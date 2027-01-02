/* ==========================================================
   مشوارك — Service Worker
   شل أوفلاين + تحديث آمن (كل نسخة بكاش جديد، ومفيش ملف قديم بيفضل)
   محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
   ========================================================== */
'use strict';

var VERSION = '2.11.0';
var CACHE = 'mashwarak-' + VERSION;
var ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-icon-512.png', './favicon-32.png', './apple-touch-icon-180.png',
  './config.js', './app.js', './sync.js', './home.js', './ride.js',
  './drive.js', './extra.js', './track.js', './ops.js', './verify.js', './more.js', './fleet.js', './chat.js', './i18n.js', './receipt.html', './track.html'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ASSETS.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  /* الخرائط والسوبابيز والخطوط من الشبكة على طول — مش بنكاشها */
  if (url.origin !== self.location.origin) return;

  e.respondWith((function () {
    return fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') {
          return caches.match('./index.html').then(function (shell) {
            return shell || new Response('مشوارك محتاج اتصال بالإنترنت أول مرة.', {
              status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
          });
        }
        return new Response('', { status: 504, statusText: 'offline' });
      });
    });
  })());
});
