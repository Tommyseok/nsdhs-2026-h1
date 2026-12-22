/* Runners 서비스 워커
   - 페이지(HTML): 인터넷 먼저 → 안 되면 저장해 둔 화면 → 그것도 없으면 offline.html
   - 디자인 파일·그림·아이콘·글꼴: 저장본을 바로 쓰고 뒤에서 새로 받아 둔다
   - 장결 명단(assets/janggyeol.js): 고치면 바로 보이도록 인터넷 먼저
   - 데이터 요청(Supabase·Apps Script 등 다른 주소, GET 아닌 요청)은 건드리지 않는다 */
var VERSION = 'runners-v15';
var SHELL = [
  'offline.html',
  'assets/runners.css?v=4',
  'assets/runners-nav.js?v=9',
  'assets/runners-nav.js?v=10',
  'assets/runners-nav.js?v=11',
  'assets/runners-run.css?v=2',
  'assets/runners-run.css?v=3',
  'assets/runners-run.css?v=4',
  'assets/run/pages.css?v=1',
  'assets/run/icons.js?v=1',
  'assets/run/faces.js?v=1',
  'assets/run/faces.js?v=2',
  'assets/run/pair.webp',
  'assets/run/raise.webp',
  'assets/run/runner.webp',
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
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== 'runners-tap'; }).map(function (k) { return caches.delete(k); }));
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

  if (same && /\/assets\/janggyeol\.js$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return caches.match(req); }));
    return;
  }

  var isStatic = same && /\.(css|js|svg|png|webp|webmanifest|woff2?)$/.test(url.pathname);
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

// 휴대폰 알림 표시 — 서버 함수 push가 {title, body, url, tag}를 보낸다
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Runners', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Runners', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || undefined,
    data: { url: d.url || 'dashboard.html', key: d.key || '' }
  }));
});

// 알림을 누르면 해당 페이지를 연다 (이미 열린 창이 있으면 그 창으로)
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = new URL((e.notification.data && e.notification.data.url) || 'dashboard.html', self.registration.scope).href;
  var key = e.notification.data && e.notification.data.key;
  // 누른 알림을 적어 두면, 열린 화면(runners-nav.js)이 알림함에 읽음으로 표시한다
  var mark = key ? caches.open('runners-tap').then(function (c) { return c.put(new Request(self.registration.scope + 'tap/' + encodeURIComponent(key)), new Response('1')); }).catch(function () {}) : Promise.resolve();
  e.waitUntil(mark.then(function () { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }); }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) {
        return list[i].navigate(target).then(function (c) { return (c || list[i]).focus(); }).catch(function () { return list[i].focus(); });
      }
    }
    return self.clients.openWindow(target);
  }));
});
