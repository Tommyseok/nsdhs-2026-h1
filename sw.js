/* Runners 서비스 워커
   - 페이지(HTML): 인터넷 먼저 → 안 되면 저장해 둔 화면 → 그것도 없으면 offline.html
   - 디자인 파일·아이콘·글꼴: 저장본을 바로 쓰고 뒤에서 새로 받아 둔다
   - 데이터 요청(Supabase·Apps Script 등 다른 주소, GET 아닌 요청)은 건드리지 않는다 */
var VERSION = 'runners-v1';
var SHELL = [
  'offline.html',
  'assets/runners.css?v=3',
  'assets/runners-nav.js?v=4',
  'assets/runners-logo.svg',
  'manifest.webmanifest',
  'icon-192.png',
  'apple-touch-icon.png'
];
var FONT_HOST = 'cdn.jsdelivr.net';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function pageKey(url) { return new Request(url.origin + url.pathname); } // ?key= 등 주소 뒤 값은 저장하지 않는다

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var same = url.origin === self.location.origin;

  if (req.mode === 'navigate' && same) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(pageKey(url), copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(pageKey(url)).then(function (hit) { return hit || caches.match('offline.html'); });
    }));
    return;
  }

  var isStatic = same && /\.(css|js|svg|png|webmanifest|woff2?)$/.test(url.pathname);
  var isFont = url.hostname === FONT_HOST && /pretendard/.test(url.pathname);
  if (!isStatic && !isFont) return;

  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
