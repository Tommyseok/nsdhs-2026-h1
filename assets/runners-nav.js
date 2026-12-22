/* ==========================================================
   Runners 공통 메뉴 (2026-12 개편)
   - PC: 상단 메뉴 / 모바일: 하단 탭바 + "전체" 메뉴판
   - 페이지에 <div data-r-nav></div> 를 두면 그 자리에 붙는다 (없으면 body 맨 앞)
     data-r-nav="tabs-only" 이면 상단 바 없이 탭바·메뉴판만 붙인다
   - 관리자가 끈 메뉴(nav_settings.enabled=false)는 숨긴다
   - RunnersNav.setUser({ name, admin }) 로 이름·관리자 메뉴를 갱신
   ========================================================== */
(function () {
  if (window.RunnersNav) return;

  var SUPA = 'https://hycwzggbgnimuuhporwf.supabase.co/rest/v1/nav_settings?select=key&enabled=eq.false';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5Y3d6Z2diZ25pbXV1aHBvcndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0NTQzMTAsImV4cCI6MjA5NDAzMDMxMH0.NeypbxUYf5xoBagDBUPvhit3UOp6k_-_SN32JGgbEJg';

  // 이 스크립트 위치(assets/)의 상위 = 사이트 루트
  var scriptSrc = (document.currentScript && document.currentScript.src) || '';
  var BASE = scriptSrc ? scriptSrc.replace(/assets\/runners-nav\.js.*$/, '') : '';
  var basePath = BASE ? new URL(BASE).pathname : '/';
  var CUR = location.pathname.indexOf(basePath) === 0 ? location.pathname.slice(basePath.length) : location.pathname.split('/').pop();
  if (!CUR) CUR = 'dashboard.html';
  var STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  var P = {
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    check: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
    pray: '<path d="M12 20s-7.5-4.3-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10Z"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    church: '<path d="M12 2.5v5M9.5 5h5"/><path d="M5 21v-8l7-5 7 5v8Z"/><path d="M10 21v-4h4v4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    cup: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2M12 3.5v2"/>',
    puzzle: '<path d="M9 3.5h6v3a2 2 0 1 0 4 0V9.5h1.5v5H17a2 2 0 1 0 0 4h3.5V20.5h-17v-6H6a2 2 0 1 0 0-4H3.5v-7Z"/>',
    vote: '<path d="M4 13.5h16V20H4Z"/><path d="m8 9.5 3 3 5-6"/>',
    link: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20.5H3"/>',
    camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6Z"/><path d="M9 4v14M15 6v14"/>',
    table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M9 9.5v10"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l2.5 2.5M14.5 8.5 16 10"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="m15 8 4 4-4 4M19 12H9"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  function ic(name, size) {
    size = size || 22;
    return '<svg class="r-ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }

  function keyQ() { try { return '?key=' + encodeURIComponent(localStorage.getItem('access_pin') || ''); } catch (e) { return ''; } }

  // [파일, 이름, 아이콘, 붙일 쿼리 함수]
  var TABS = [
    ['dashboard.html', '홈', 'home'],
    ['attendance.html', '출석', 'check'],
    ['students.html', '학생', 'users'],
    ['prayer.html', '기도', 'pray']
  ];
  var GROUPS = [
    { label: '매주', items: [
      ['pastor.html', '목회자 화면', 'users', null, 'pastor'],
      ['attendance.html', '출석 입력', 'check'],
      ['prayer.html', '학생상황·기도', 'pray'],
      ['students.html', '학생 정보', 'users'],
      ['lessons.html', '공과공부', 'book'],
      ['worship-duty.html', '예배위원', 'church']
    ] },
    { label: '운영', items: [
      ['council.html', '국장단 포털', 'flag'],
      ['meeting-2027.html', '2027 교사총회', 'cal'],
      ['retreat.html', '수련회 자료', 'flag'],
      ['menu.html', '메뉴신청', 'cup'],
      ['2027-1/lineup-studio.html', '2027 1학기 라인업', 'puzzle'],
      ['lineup-studio.html', '2026 라인업 기록', 'puzzle'],
      ['term3.html', '새학기 편성', 'vote']
    ] },
    { label: '자료', items: [
      ['teachers.html', '셀편성', 'grid', keyQ],
      ['relations.html', '관계도', 'link', keyQ],
      ['attendance-overview.html', '전체 출석현황', 'chart'],
      ['photos.html', '사진 등록', 'camera'],
      ['outings.html', '아웃팅', 'map'],
      ['assignments.html', '공개용 편성표', 'table']
    ] }
  ];
  /* 특별 메뉴: 전체 메뉴 맨 위에 크게. 행사가 끝나면 이 줄을 바꾸거나 null로 */
  var CAMP = { file: 'winter27.html', title: '27 겨울수련회', from: '2027-01-29', to: '2027-01-31' };
  function campCard() {
    if (!CAMP) return '';
    try { // 덕현쌤이 날짜를 고치면 Home이 받아 둔 배너 날짜를 따라간다
      JSON.parse(localStorage.getItem('nsdhs-hs-banner') || '[]').forEach(function (b) { if (b.link === CAMP.file && /^\d{4}-\d\d-\d\d$/.test(b.starts)) { CAMP.from = b.starts; CAMP.to = /^\d{4}-\d\d-\d\d$/.test(b.ends) ? b.ends : b.starts; } });
    } catch (e) {}
    var day = function (s) { var x = new Date(s + 'T00:00:00Z'), w = x.getUTCDay(); return (x.getUTCMonth() + 1) + '/' + x.getUTCDate() + '(' + (w ? '일월화수목금토'[w] : '주일') + ')'; }, sub = day(CAMP.from) + (CAMP.to === CAMP.from ? '' : ' ~ ' + day(CAMP.to));
    var n = new Date(), t = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), d = Math.round((Date.parse(CAMP.from) - t) / 86400000), now = t <= Date.parse(CAMP.to);
    return '<a href="' + BASE + CAMP.file + '"' + (on(CAMP.file) ? ' aria-current="page"' : '') + ' style="display:flex;align-items:center;gap:14px;margin:6px 0 4px;padding:14px 16px;border-radius:16px;background:#1F72A3;color:#fff;text-decoration:none">' +
      (RUN ? '<span style="flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:13px;background:#fff">' + RunIcons.svg('tent', 32) + '</span>' : '') +
      '<span style="flex:1;min-width:0"><b style="display:block;font-size:17px;letter-spacing:-.03em">' + CAMP.title + '</b><span style="display:block;margin-top:2px;font-size:13px;line-height:1.45;opacity:.9">' + sub + '</span></span>' +
      (now ? '<b style="flex:none;font-size:15px">' + (d > 0 ? 'D-' + d : '진행 중') + '</b>' : '') + '</a>';
  }
  var ADMIN = ['admin.html', '관리자', 'key'];

  /* ---- 새 테마(<html data-theme="run">)일 때만 쓰는 모양 ---- */
  var RUN = document.documentElement.getAttribute('data-theme') === 'run' && !!window.RunIcons;
  var RUN_LOGO = '<span class="run-logo"><small>내수동 교회 고등부 <b>경주자</b></small><strong aria-label="RUNNERS"><i aria-hidden="true">R</i><i aria-hidden="true">U</i><i aria-hidden="true">N</i><i aria-hidden="true">N</i><i aria-hidden="true">E</i><i aria-hidden="true">R</i><i aria-hidden="true">S</i></strong></span>';
  var RUN_TAB = {
    home: 'M4 11L12 4.5L20 11V20H14.5V14H9.5V20H4Z', check: 'M5 5H19V19H5ZM8.5 12L11 14.5L16 9.5',
    users: 'M9 11A3.5 3.5 0 1 0 9 4A3.5 3.5 0 1 0 9 11M3 20Q3 14 9 14Q15 14 15 20M16 4.5Q19.5 5 19.5 8Q19.5 11 16 11M21 20Q21 15.5 17.5 14.5',
    pray: 'M12 20Q4 15 4.5 9.5Q5 5 9 5Q11 5 12 7.5Q13 5 15 5Q19.5 5 19.5 9.5Q20 15 12 20Z', grid: 'M4 7H20M4 12H20M4 17H20'
  };
  var RUN_ICON = { 'pastor.html': 'podium', 'attendance.html': 'watch', 'prayer.html': 'heart', 'students.html': 'shoe', 'lessons.html': 'book', 'worship-duty.html': 'flag',
    'council.html': 'whistle', 'meeting-2027.html': 'horn', 'menu.html': 'cup', '2027-1/lineup-studio.html': 'baton', 'lineup-studio.html': 'cal', 'term3.html': 'cal', 'retreat.html': 'tent',
    'teachers.html': 'bib', 'relations.html': 'link', 'attendance-overview.html': 'oval', 'photos.html': 'camera', 'outings.html': 'map', 'assignments.html': 'table', 'admin.html': 'key' };
  function tabIc(k) { return RUN ? '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + RUN_TAB[k] + '"/></svg>' : ic(k); }
  function menuIc(it) { return RUN ? RunIcons.svg(RUN_ICON[it[0]] || 'flag', 28) : '<span class="r-sq">' + ic(it[2]) + '</span>'; }

  var state = { disabled: {}, user: null, mount: null, tabsOnly: false };

  function readUser() {
    if (state.user) return state.user;
    var n = '';
    try { n = localStorage.getItem('mock_teacher') || ''; } catch (e) {}
    return n ? { name: n, admin: false } : null;
  }
  /* 목사님 판별: 페이지 전역 TEACHERS가 있으면 position으로, 없으면 저장값(이름|1)으로 */
  function isPastor() {
    var u = readUser(); if (!u || !u.name) return false;
    try {
      if (typeof TEACHERS !== 'undefined' && TEACHERS.find) {
        var t = TEACHERS.find(function (x) { return x.name === u.name; });
        var yes = !!(t && t.position === '목사');
        try { localStorage.setItem('nav_pastor', u.name + '|' + (yes ? 1 : 0)); } catch (e) {}
        return yes;
      }
    } catch (e) {}
    var v = ''; try { v = localStorage.getItem('nav_pastor') || ''; } catch (e) {}
    return v === u.name + '|1';
  }
  function href(it) { return BASE + it[0] + (it[3] ? it[3]() : ''); }
  function on(file) { return CUR === file; }
  function inGroups(file) { return GROUPS.some(function (g) { return g.items.some(function (it) { return it[0] === file; }); }) || file === ADMIN[0]; }
  function off(it) { return !!state.disabled[it[0]]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---- 알림함 종 버튼: 안 읽은 수. 카카오 로그인을 연결한 기기에서만 숫자가 나온다 ---- */
  var ALARM = 'nsdhs-hs-alarm', REST = 'https://hycwzggbgnimuuhporwf.supabase.co/rest/v1/rpc/', authLib = null, alarmAt = 0;
  function stored() { try { return JSON.parse(localStorage.getItem('nsdhs-hs-auth') || 'null'); } catch (e) { return null; } }
  function alarmN() { try { return stored() ? +localStorage.getItem(ALARM) || 0 : 0; } catch (e) { return 0; } }
  function bell() {
    var n = alarmN();
    return '<a class="run-bell"' + (on('alarms.html') ? ' aria-current="page"' : '') + ' href="' + BASE + 'alarms.html" aria-label="알림' + (n ? ', 안 읽은 알림 ' + n + '개' : '') + '">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P.bell + '</svg>' + (n ? '<i aria-hidden="true">' + (n > 9 ? '9+' : n) + '</i>' : '') + '</a>';
  }
  function setAlarm(n) {
    try { localStorage.setItem(ALARM, n || 0); } catch (e) {}
    var b = state.mount && state.mount.querySelector('.run-bell'); if (b) b.outerHTML = bell();
    return n;
  }
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function auth() { // 로그인 부품이 없는 화면에서는 필요할 때만 부른다
    if (window.RunnersAuth) return Promise.resolve(window.RunnersAuth);
    if (!authLib) authLib = script(BASE + 'assets/vendor/supabase-js-2.121.0.js').then(function () { return script(BASE + 'assets/runners-auth.js?v=1'); }).then(function () { return window.RunnersAuth; }).catch(function (e) { authLib = null; throw e; });
    return authLib;
  }
  function token() { // 아직 쓸 수 있는 로그인이면 그대로, 지났으면 로그인 부품이 이어 준다
    var s = stored(); if (!s) return Promise.resolve('');
    if (s.access_token && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    return auth().then(function (A) { return A.session(); }).then(function (x) { return x ? x.access_token : ''; });
  }
  /* 화면들이 공개 키로 보내던 요청을, 로그인한 선생님이면 그 로그인으로 보낸다. 27년 라인업(lineup27_)과 중등부는 그대로 */
  var DB = 'https://hycwzggbgnimuuhporwf.supabase.co/', send = window.fetch,
    MINE = /^(rest\/v1\/(notices|schedule|nav_settings|access_log|prayers|attendance|outings|lessons|council_[a-z_]+|lineup_[a-z]+|term3_[a-z_]+)\b|storage\/v1\/object\/(list\/)?(student-photos|outing-photos|lesson-files)\b)/;
  window.fetch = function (u, o) {
    var h = o && o.headers;
    if (typeof u !== 'string' || u.indexOf(DB) !== 0 || !MINE.test(u.slice(DB.length)) || !h || h.Authorization !== 'Bearer ' + h.apikey) return send.apply(window, arguments);
    return token().catch(function () { return ''; }).then(function (t) {
      if (!t) return send.call(window, u, o);
      return send.call(window, u, Object.assign({}, o, { headers: Object.assign({}, h, { Authorization: 'Bearer ' + t }) })).then(function (r) { return r.status === 401 ? send.call(window, u, o) : r; });
    });
  };
  function alarmCall(fn, body) {
    return token().then(function (t) {
      if (!t) return 0;
      return fetch(REST + fn, { method: 'POST', keepalive: true, headers: { apikey: ANON, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
        .then(function (r) { if (!r.ok) throw new Error(fn + ' ' + r.status); return r.json(); });
    }).then(setAlarm);
  }
  function tapped() { // 휴대폰 알림을 눌러 들어왔으면 sw.js가 적어 둔 것을 읽음으로 보낸다
    if (!window.caches) return Promise.resolve([]);
    return caches.has('runners-tap').then(function (h) { return h ? caches.open('runners-tap').then(function (c) { return c.keys(); }) : []; }).catch(function () { return []; });
  }
  function checkAlarm() {
    if (!RUN || !stored() || Date.now() - alarmAt < 30000) return; alarmAt = Date.now();
    tapped().then(function (q) {
      if (!q.length) return alarmCall('hs_inbox_count');
      return alarmCall('hs_inbox_read', { keys: q.map(function (r) { return decodeURIComponent(r.url.split('/').pop()); }) }).then(function () { return caches.open('runners-tap').then(function (c) { return Promise.all(q.map(function (r) { return c.delete(r); })); }); });
    }).catch(function (e) { console.warn('alarm', e); });
  }
  window.addEventListener('load', checkAlarm);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { setAlarm(alarmN()); alarmAt = 0; checkAlarm(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkAlarm(); });

  function render() {
    var m = state.mount; if (!m) return;
    var u = readUser();
    var tabOnMore = !TABS.some(function (t) { return on(t[0]); });

    var top = state.tabsOnly ? '' :
      '<header class="r-top"><div class="r-wrap">' +
        '<a class="r-brand" href="' + BASE + 'dashboard.html"' + (RUN ? ' aria-label="내수동 교회 고등부 경주자 RUNNERS, 홈으로">' + RUN_LOGO : '><span class="r-lane"></span>Runners') + '</a>' +
        '<nav class="r-topnav" aria-label="주요 메뉴">' +
          TABS.filter(function (t) { return !off(t); }).map(function (t) {
            return '<a href="' + href(t) + '"' + (on(t[0]) ? ' class="on" aria-current="page"' : '') + '>' + t[1] + '</a>';
          }).join('') +
          '<button type="button" data-r-open' + (tabOnMore ? ' class="on"' : '') + '>전체 메뉴</button>' +
        '</nav>' +
        '<div class="r-me">' + (RUN ? (u ? '<button type="button" class="run-me" data-r-open aria-label="전체 메뉴">' + (isPastor() ? '목사님' : esc(u.name) + ' 쌤') + '</button>' + bell() : '') + '</div>' : (u ? '<span class="r-me-name">' + esc(u.name) + (isPastor() ? ' 목사님' : ' 선생님') + '</span>' : '') +
          '<button type="button" class="r-avatar" data-r-open aria-label="전체 메뉴">' + (u ? esc(u.name.charAt(0)) : ic('grid', 18)) + '</button></div>') +
      '</div></header>';

    var tabs = '<nav class="r-tabs" aria-label="하단 메뉴">' +
      TABS.filter(function (t) { return !off(t); }).map(function (t) {
        return '<a href="' + href(t) + '"' + (on(t[0]) ? ' class="on" aria-current="page"' : '') + '>' + tabIc(t[2]) + t[1] + '</a>';
      }).join('') +
      '<button type="button" data-r-open' + (tabOnMore ? ' class="on"' : '') + '>' + tabIc('grid') + '전체</button>' +
    '</nav>';

    var groups = GROUPS.map(function (g) {
      var items = g.items.filter(function (it) { return !off(it) && (it[4] !== 'pastor' || isPastor()); });
      if (!items.length) return '';
      return '<div class="r-sheet-g">' + g.label + '</div><div class="r-sheet-grid">' +
        items.map(function (it) {
          return '<a href="' + href(it) + '"' + (on(it[0]) ? ' class="on"' : '') + '>' + menuIc(it) + it[1] + '</a>';
        }).join('') + '</div>';
    }).join('');
    if (u && u.admin && !off(ADMIN)) {
      groups += '<div class="r-sheet-g">관리</div><div class="r-sheet-grid"><a href="' + href(ADMIN) + '"' + (on(ADMIN[0]) ? ' class="on"' : '') + '>' + menuIc(ADMIN) + ADMIN[1] + '</a></div>';
    }
    var sheet = '<div class="r-sheet-bg" data-r-close></div>' +
      '<div class="r-sheet" role="dialog" aria-modal="true" aria-label="전체 메뉴">' +
        '<div class="r-sheet-grip"></div>' +
        '<div class="r-sheet-head"><b>전체 메뉴</b>' + (u ? '<span class="r-sheet-who">' + esc(u.name) + (isPastor() ? ' 목사님' : ' 선생님') + '</span>' : '') +
          '<button type="button" class="r-sheet-close" data-r-close aria-label="닫기">' + ic('close', 18) + '</button></div>' +
        campCard() + groups +
        ((u || !STANDALONE) ? '<div class="r-sheet-foot r-sheet-foot-wrap">' +
          (STANDALONE ? '' : '<a class="r-btn r-btn-soft r-btn-block" href="' + BASE + 'install.html">' + ic('phone', 18) + '홈 화면에 앱 추가</a>') +
          (u && state.push === 'ios' ? '<a class="r-btn r-btn-soft r-btn-block" href="' + BASE + 'install.html">' + ic('bell', 18) + PUSH_LABEL.ios + '</a>' : '') +
          (u && state.push && state.push !== 'na' && state.push !== 'ios' ? '<button type="button" class="r-btn r-btn-soft r-btn-block" data-r-push' + (state.push === 'busy' || state.push === 'denied' ? ' disabled' : '') + '>' + ic('bell', 18) + PUSH_LABEL[state.push] + '</button>' : '') +
          (u && state.pushMsg ? '<p class="r-push-msg">' + state.pushMsg + '</p>' : '') +
          (u ? '<button type="button" class="r-btn r-btn-ghost r-btn-block" data-r-logout>' + ic('logout', 18) + '로그아웃</button>' : '') +
          '</div>' : '') +
      '</div>';

    m.innerHTML = top + tabs + sheet;
    document.body.classList.add('r-body', 'r-has-tabs');
    document.dispatchEvent(new CustomEvent('runners-push', { detail: { push: state.push, msg: state.pushMsg } }));
  }

  function open() { document.documentElement.classList.add('r-sheet-open'); }
  function close() { document.documentElement.classList.remove('r-sheet-open'); }
  function logout() {
    try { localStorage.removeItem('mock_teacher'); } catch (e) {}
    location.href = BASE + 'dashboard.html';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('[data-r-open]')) { e.preventDefault(); open(); }
    else if (t.closest('[data-r-close]')) { e.preventDefault(); close(); }
    else if (t.closest('[data-r-push]')) { e.preventDefault(); togglePush(); }
    else if (t.closest('[data-r-logout]')) { e.preventDefault(); if (window.RunnersNav.onLogout) window.RunnersNav.onLogout(); else logout(); close(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  /* ---- 입장 화면: 코드 아래에 카카오 로그인 (연결된 선생님용). 로그인 뒤 보던 화면으로 돌아온다 ---- */
  function gateKakao() {
    var b = document.querySelector('.r-gate-card > button.r-btn-accent[onclick]'); if (!b || document.getElementById('gate-kakao')) return;
    var id = /[?&](id=[A-Za-z0-9_-]{1,40})(&|$)/.exec(location.search), box = document.createElement('div');
    box.id = 'gate-kakao'; box.style.cssText = 'margin-top:18px;padding-top:18px;border-top:1px solid var(--r-line)';
    box.innerHTML = '<a style="display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:12px;background:#FEE500;color:rgba(0,0,0,.85);font-size:16px;font-weight:700;text-decoration:none">' +
      '<svg width="19" height="18" viewBox="0 0 24 22" aria-hidden="true"><path fill="#000" d="M12 1C5.6 1 .5 5 .5 10c0 3.2 2.1 6 5.3 7.6l-1 3.7c-.1.4.3.7.6.5l4.4-2.9c.7.1 1.5.2 2.2.2 6.4 0 11.5-4 11.5-9S18.4 1 12 1z"/></svg>카카오 로그인</a>' +
      '<p style="margin:10px 0 0;font-size:12.5px;line-height:1.6;color:var(--r-muted);text-align:center">총무가 연결해 준 선생님만 쓸 수 있어요.<br>아직이면 위에 접근 코드를 넣어 주세요.</p>';
    box.firstChild.href = BASE + 'login.html?next=' + encodeURIComponent(CUR + (id ? '?' + id[1] : ''));
    var e = document.getElementById('gate-err'); (e && e.parentNode === b.parentNode ? e : b).insertAdjacentElement('afterend', box);
  }
  gateKakao(); document.addEventListener('DOMContentLoaded', gateKakao);

  /* ---- 누름 반응: 물결 + 통통 ---- */
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RIPPLE = '.r-btn, .r-chip, .r-tabs a, .r-tabs button, .r-sheet-grid a, a.r-tile, .d-hero-btn';
  var POP = 'button, .r-btn, .r-chip, [role="button"]';
  document.addEventListener('pointerdown', function (e) {
    if (REDUCE || RUN || !e.target.closest) return;
    var el = e.target.closest(RIPPLE); if (!el) return;
    var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    var s = document.createElement('span'); s.className = 'r-ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left) + 'px;top:' + (e.clientY - r.top) + 'px';
    el.appendChild(s); setTimeout(function () { s.remove(); }, 600);
  }, { passive: true });
  document.addEventListener('click', function (e) {
    if (REDUCE || RUN || !e.target.closest) return;
    var el = e.target.closest(POP); if (!el || el.disabled) return;
    var sig = el.getAttribute('onclick');
    requestAnimationFrame(function () {
      var t = el;
      // 클릭 뒤 목록을 다시 그려 버튼이 바뀐 경우: 같은 onclick을 가진 새 버튼을 찾는다
      if (!t.isConnected && sig) t = Array.prototype.find.call(document.querySelectorAll('[onclick]'), function (x) { return x.getAttribute('onclick') === sig; });
      if (!t) return;
      t.classList.remove('r-pop'); void t.offsetWidth; t.classList.add('r-pop');
      setTimeout(function () { t.classList.remove('r-pop'); }, 400);
    });
  }, true);


  /* ---- 새 테마의 누르는 반응: 누르는 동안 .press, 떼면 .go (이동은 늦추지 않는다) ---- */
  if (RUN) (function () {
    var TAP = '.run-it, .run-tap, .sbtn, .cmd-bar button, .pick button, .r-brand, .r-tabs a, .r-tabs button, .r-sheet-grid a, .r-btn, .r-chip, .r-more-btn';
    var cur = null, t0 = 0;
    function up(ok) {
      var el = cur; cur = null; if (!el) return;
      setTimeout(function () {
        el.classList.remove('press'); if (!ok) return;
        el.classList.add('go'); setTimeout(function () { el.classList.remove('go'); }, 400);
      }, Math.max(0, 90 - (performance.now() - t0)));
    }
    document.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest(TAP); up(false); if (!el || el.disabled || e.button) return;
      cur = el; t0 = performance.now(); el.classList.add('press');
    }, { passive: true });
    document.addEventListener('pointerup', function (e) { up(!!cur && cur.contains(e.target)); });
    document.addEventListener('pointercancel', function () { up(false); });
    window.addEventListener('pageshow', function () { document.querySelectorAll('.press,.go').forEach(function (x) { x.classList.remove('press', 'go'); }); });
  })();

  function mount() {
    var m = document.querySelector('[data-r-nav]');
    if (!m) { m = document.createElement('div'); m.setAttribute('data-r-nav', ''); document.body.insertBefore(m, document.body.firstChild); }
    state.mount = m;
    state.tabsOnly = m.getAttribute('data-r-nav') === 'tabs-only';
    render();
    fetch(SUPA, { headers: { apikey: ANON } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { (rows || []).forEach(function (r) { state.disabled[r.key] = true; }); if (rows && rows.length) render(); })
      .catch(function () {});
  }

  /* ---------- 휴대폰 알림 (Supabase 함수 push) ---------- */
  var PUSH_FN = 'https://hycwzggbgnimuuhporwf.supabase.co/functions/v1/push';
  var PUSH_LABEL = { off: '휴대폰 알림 받기', on: '휴대폰 알림 끄기', busy: '설정하는 중…', denied: '알림이 차단됨 (휴대폰 설정에서 허용)', na: '', ios: '휴대폰 알림은 홈 화면 앱에서 켤 수 있어요' };
  var PUSH_OK = ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window) && !!BASE;
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  state.push = PUSH_OK ? 'off' : (IOS && !STANDALONE ? 'ios' : 'na');
  state.pushMsg = '';
  function pushCall(body, t) {
    return fetch(PUSH_FN, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, t ? { Authorization: 'Bearer ' + t } : {}), body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || r.status); return d; }); });
  }
  function b64key(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function myCell() {
    var n = state.user && state.user.name;
    try { if (n && typeof TEACHERS !== 'undefined' && TEACHERS.find) { var t = TEACHERS.find(function (x) { return x.name === n; }); return (t && t.cell) || null; } } catch (e) {}
    try { return localStorage.getItem('push_cell') || null; } catch (e) { return null; }
  }
  function saveSub(sub) {
    var cell = myCell();
    try { if (cell) localStorage.setItem('push_cell', cell); if (cell || typeof TEACHERS !== 'undefined') localStorage.setItem('push_sync', new Date().toDateString()); } catch (e) {} // 반을 모르는 화면이면 Home에서 다시 맞춘다
    return token().then(function (t) { return pushCall({ action: 'subscribe', subscription: sub.toJSON(), cell: cell }, t); });
  }
  function pushState() {
    if (!PUSH_OK) return;
    if (Notification.permission === 'denied') { state.push = 'denied'; render(); return; }
    navigator.serviceWorker.getRegistration(BASE).then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) {
      state.push = sub ? 'on' : 'off'; render();
      // 하루 한 번 이름·반 정보를 최신으로 맞춘다 (반 정보가 있는 Home에서 주로)
      var synced = ''; try { synced = localStorage.getItem('push_sync') || ''; } catch (e) {}
      if (sub && state.user && synced !== new Date().toDateString() && (myCell() || typeof TEACHERS !== 'undefined')) saveSub(sub).catch(function () {});
    }).catch(function () {});
  }
  function togglePush() {
    if (!PUSH_OK || state.push === 'busy') return;
    if (state.push !== 'on' && !stored()) { state.pushMsg = '카카오로 로그인하면 알림을 켤 수 있어요.'; render(); return; }
    var was = state.push; state.push = 'busy'; state.pushMsg = ''; render();
    navigator.serviceWorker.register(BASE + 'sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (was === 'on' && sub) {
          var ep = sub.endpoint;
          return sub.unsubscribe().then(function () { return pushCall({ action: 'unsubscribe', endpoint: ep }); }).then(function () { state.push = 'off'; });
        }
        return Notification.requestPermission().then(function (perm) {
          if (perm !== 'granted') { state.push = perm === 'denied' ? 'denied' : 'off'; return; }
          return pushCall({ action: 'key' }).then(function (d) {
            return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64key(d.key) });
          }).then(function (s) {
            return saveSub(s).then(function () { state.push = 'on'; state.pushMsg = '알림을 켰어요. 시험 알림이 곧 와요.'; return pushCall({ action: 'test', endpoint: s.endpoint }).catch(function () {}); });
          });
        });
      });
    }).catch(function () {
      state.push = was === 'busy' ? 'off' : was;
      state.pushMsg = '알림을 켜지 못했어요. 홈 화면에 추가한 앱에서 다시 눌러 주세요.';
    }).then(render);
  }

  window.RunnersNav = {
    isPastor: isPastor,
    setUser: function (u) { state.user = u ? { name: u.name || '', admin: !!u.admin } : null; render(); if (state.user) pushState(); },
    auth: auth, setAlarm: setAlarm, readAlarm: function (what) { return alarmCall('hs_inbox_read', what); },
    open: open, close: close, icon: ic, base: BASE, onLogout: null
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  // 오프라인 기본 화면(서비스 워커) — 사이트 루트의 sw.js
  if ('serviceWorker' in navigator && BASE && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register(BASE + 'sw.js').catch(function () {}); });
  }
})();
