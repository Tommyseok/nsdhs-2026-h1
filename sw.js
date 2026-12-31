/* 옛 주소용. 화면은 저장하지 않고 알림만 받는다. 저장소는 새 주소와 함께 쓰므로 지우지 않는다 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// 휴대폰 알림 표시 — 서버 함수 push가 {title, body, url, tag}를 보낸다
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Runners', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Runners', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: d.tag || undefined,
    data: { url: d.url || 'dashboard.html', key: d.key || '' }
  }));
});

// 알림을 누르면 해당 페이지를 연다 (이미 열린 창이 있으면 그 창으로)
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = new URL((e.notification.data && e.notification.data.url) || 'dashboard.html', self.location.origin + '/nsdhs-runners/').href;
  var key = e.notification.data && e.notification.data.key;
  // 누른 알림을 적어 두면, 열린 화면(runners-nav.js)이 알림함에 읽음으로 표시한다
  var mark = key ? caches.open('runners-tap').then(function (c) { return c.put(new Request(self.location.origin + '/nsdhs-runners/tap/' + encodeURIComponent(key)), new Response('1')); }).catch(function () {}) : Promise.resolve();
  e.waitUntil(mark.then(function () { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }); }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.location.origin + '/nsdhs-runners/') === 0 && 'focus' in list[i]) {
        return list[i].navigate(target).then(function (c) { return (c || list[i]).focus(); }).catch(function () { return list[i].focus(); });
      }
    }
    return self.clients.openWindow(target);
  }));
});
