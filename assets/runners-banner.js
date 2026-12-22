/* Home 배너: 주요 행사와 소식 카드. 내용은 저장소(hs_banners)에 있고 관리자 화면에서 고친다. Home과 관리자가 함께 쓴다 */
window.RunnersBanner = (function () {
  var R = 'assets/run/', PICS = { point: ['손가락으로 가리키기', ['ask/point-boy', 'ask/point-girl']], wave: ['인사하기', ['ask/glasses', 'ask/bun']], run: ['달리기', ['ask/run-bob', 'ask/run-boy']], pastor: ['어른', ['pastor']], pray: ['기도하기', ['pray']], trio: ['세 사람', ['trio']] };
  var TONES = { blue: ['파랑', '#1F72A3', '#fff'], sky: ['하늘', '#E3EEF5', '#17171A'], coral: ['산호', '#FBE4DD', '#17171A'], navy: ['남색', '#1E2F4D', '#fff'] };
  var CSS = '.bn{margin:16px 0 6px}.bn[hidden]{display:none}.bn-t{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 20px;padding:9px 20px;margin:-9px 0;scrollbar-width:none}.bn-t::-webkit-scrollbar{display:none}' +
    '.bn-s{display:block;flex:0 0 calc(100% - 34px);max-width:356px;scroll-snap-align:start;position:relative;height:150px;border-radius:20px;overflow:hidden;box-sizing:border-box;padding:16px 18px;text-decoration:none;text-align:left}.bn-s:only-child{flex-basis:100%}' +
    '.bn-s span{position:relative;z-index:1;display:block;max-width:62%}.bn-s .tg{width:max-content;margin-bottom:7px;padding:3px 9px;border-radius:7px;font-size:12.5px;line-height:1.45;font-weight:700;background:rgba(255,255,255,.22)}.bn-s.l .tg{background:#fff}' +
    '.bn-s b{position:relative;z-index:1;display:block;max-width:62%;font-size:20px;line-height:1.28;letter-spacing:-.04em;font-weight:700;word-break:keep-all;overflow-wrap:anywhere}.bn-s .sb{margin-top:3px;font-size:14px;font-weight:600;line-height:1.4;word-break:keep-all}.bn-s .dt{margin-top:4px;font-size:13.5px;line-height:1.45;opacity:.9;word-break:keep-all}' +
    '.bn-s i{position:absolute;right:8px;bottom:0;display:flex;align-items:flex-end}.bn-s img{height:114px;width:auto;display:block}.bn-s img+img{margin-left:-6px}.bn-s.w i{right:12px;bottom:12px}.bn-s.w img{height:92px}.bn-s.w img+img{margin-left:-14px}.bn-s.t img{height:88px}' +
    '.bn-n{display:flex;justify-content:center;height:30px;margin-top:2px}.bn-n button{width:26px;height:30px;padding:0;border:0;background:none;cursor:pointer}.bn-n button::before{content:"";display:block;width:6px;height:6px;margin:auto;border-radius:9px;background:#1F72A3;opacity:.25;transition:width .25s,opacity .25s}.bn-n .on::before{width:18px;opacity:1}' +
    /* 누름: 손이 닿는 순간 쑥 들어가며 어두워지고, 떼면 튀어 오른다. 화면이 열릴 때까지 조금 어둡게 둔다 */
    '.bn-s{transition:transform .22s cubic-bezier(.3,1.6,.5,1),filter .22s;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}a.bn-s{cursor:pointer}a.bn-s:active,.bn-s.dn{transform:scale(.9);filter:brightness(.8);transition-duration:.07s}a.bn-s:focus-visible{outline:3px solid #1F72A3;outline-offset:-5px}.bn-s.go{filter:brightness(.88)}' +
    '.bn-s u{position:absolute;z-index:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:currentColor;opacity:0;pointer-events:none}' +
    '@media(prefers-reduced-motion:no-preference){.bn-s.go{animation:bn-card .42s ease-out}.bn-s.go u{animation:bn-rip .5s ease-out}}@keyframes bn-card{0%,22%{transform:scale(.89);filter:brightness(.76)}62%{transform:scale(1.04);filter:none}100%{transform:none}}@keyframes bn-rip{0%{transform:scale(1);opacity:.5}100%{transform:scale(46);opacity:0}}' +
    '@media(min-width:880px){.bn{max-width:1120px;margin:22px auto 0;padding:0 20px;box-sizing:border-box}.bn-t{padding:9px 6px;margin:-9px -6px;scroll-padding:0 6px;gap:14px}.bn-s{flex:1 0 258px;max-width:none}.bn-s:only-child{max-width:420px}.bn-s img{height:98px}.bn-n{display:none}}';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function day(s) { var a = s.split('-').map(Number), w = new Date(a[0], a[1] - 1, a[2]).getDay(); return a[1] + '월 ' + a[2] + '일(' + (w ? '일월화수목금토'[w] : '주일') + ')'; }
  function when(b) { if (!b.starts) return ''; return day(b.starts) + (b.ends && b.ends !== b.starts ? ' ~ ' + (b.ends.slice(0, 7) === b.starts.slice(0, 7) ? day(b.ends).replace(/^\d+월 /, '') : day(b.ends)) : ''); }
  function left(b) { // 남은 날
    if (!b.starts) return ''; var n = new Date(), t = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), d = Math.round((Date.parse(b.starts) - t) / 86400000);
    return d > 0 ? 'D-' + d : d === 0 ? '오늘' : Date.parse(b.ends || b.starts) >= t ? '진행 중' : '';
  }
  function safe(u) { return /^(https:\/\/|(2027-1\/)?[a-z0-9-]+\.html([?#]|$))/.test(u || '') ? u : ''; }
  function card(b) {
    var t = TONES[b.tone] || TONES.blue, p = PICS[b.pic] || PICS.run, u = safe(b.link), a = el(u ? 'a' : 'div', 'bn-s' + (t[2] === '#fff' ? '' : ' l') + (b.pic === 'run' ? ' w' : b.pic === 'trio' ? ' t' : '') + ' p-' + b.pic), n = left(b);
    if (u) { a.href = u; if (/^https/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
    a.style.background = t[1]; a.style.color = t[2];
    if (n) a.append(el('span', 'tg', n)); a.append(el('b', '', b.title)); if (b.sub) a.append(el('span', 'sb', b.sub)); if (b.starts) a.append(el('span', 'dt', when(b)));
    var i = el('i'); i.setAttribute('aria-hidden', 'true'); p[1].forEach(function (x) { var m = el('img'); m.src = R + x + '.webp'; m.alt = ''; i.append(m); }); a.append(i); return a;
  }
  function style() { if (document.getElementById('bn-css')) return; var s = el('style'); s.id = 'bn-css'; s.textContent = CSS; document.head.append(s); }
  /* 누르면 반응을 보여 주고 곧바로 연다. 돌아오거나 화면이 안 열리면 원래대로 */
  function tap(e) {
    var a = e.target.closest('a.bn-s'); if (!a) return; if (a.classList.contains('go')) { e.preventDefault(); return; } // 두 번 눌러도 한 번만 연다
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, key = !e.clientX && !e.clientY;
    if (!calm && !key && navigator.vibrate) try { navigator.vibrate(18); } catch (x) { } // 안드로이드는 짧게 떨린다
    var q = a.getBoundingClientRect(), u = el('u'); u.style.left = (key ? q.width / 2 : e.clientX - q.left) + 'px'; u.style.top = (key ? q.height / 2 : e.clientY - q.top) + 'px'; a.append(u); a.classList.remove('dn'); a.classList.add('go'); setTimeout(clear, a.target ? 600 : 4000);
    if (calm || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // 새 창으로 여는 것은 그대로
    e.preventDefault(); setTimeout(function () { location.href = a.href; }, 160); // 눌린 것이 눈에 들어올 만큼만
  }
  function clear() { document.querySelectorAll('.bn-s.go').forEach(function (a) { a.classList.remove('go'); a.querySelectorAll('u').forEach(function (u) { u.remove(); }); }); }
  addEventListener('pageshow', function (e) { if (e.persisted) clear(); });
  /* 손이 닿는 순간 쑥 들어간다. 옆으로 밀거나 떼면 풀린다 */
  function down(e) { var a = e.target.closest('a.bn-s'); if (!a || e.button) return; a.classList.add('dn'); var up = function () { a.classList.remove('dn'); ['pointerup', 'pointercancel'].forEach(function (k) { removeEventListener(k, up); }); }; ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, up); }); }
  function ahead(t) { t.querySelectorAll('a.bn-s:not([target])').forEach(function (a) { var l = el('link'); l.rel = 'prefetch'; l.href = a.href; if (![].some.call(document.head.querySelectorAll('link[rel=prefetch]'), function (x) { return x.href === l.href; })) document.head.append(l); }); } // 다음 화면을 미리 받아 둔다
  /* box를 채운다. 5초마다 다음 장으로 넘어가고, 손을 대면 멈춘다 */
  function show(box, list) {
    style(); clearInterval(box._t); box.hidden = !list.length; if (!list.length) { box.replaceChildren(); return; }
    var t = el('div', 'bn-t'), n = el('div', 'bn-n'), at = 0, stop = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.forEach(function (b, i) { t.append(card(b)); var d = el('button', i ? '' : 'on'); d.type = 'button'; d.setAttribute('aria-label', (i + 1) + '번째 소식 ' + b.title); d.onclick = function () { stop = true; go(i, true); }; n.append(d); });
    n.hidden = list.length < 2; if (n.hidden) n.style.display = 'none'; box.replaceChildren(t, n);
    function go(i, soft) { t.scrollTo({ left: t.children[i].offsetLeft - t.children[0].offsetLeft, behavior: soft ? 'smooth' : 'auto' }); }
    t.addEventListener('scroll', function () {
      var i = 0, best = 1e9, end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 2; [].forEach.call(t.children, function (c, k) { var d = Math.abs(c.offsetLeft - t.children[0].offsetLeft - t.scrollLeft); if (d < best) { best = d; i = k; } }); if (end && t.scrollLeft > 0) i = list.length - 1;
      if (i !== at) { n.children[at].className = ''; n.children[i].className = 'on'; at = i; }
    }, { passive: true });
    ['pointerdown', 'wheel', 'focusin'].forEach(function (e) { t.addEventListener(e, function () { stop = true; }, { passive: true }); });
    t.addEventListener('click', tap); setTimeout(ahead, 1200, t); t.addEventListener('pointerdown', down, { passive: true });
    box._t = setInterval(function () { if (!stop && !t.querySelector('.go') && !document.hidden && list.length > 1 && t.scrollWidth > t.clientWidth + 2) go((at + 1) % list.length, true); }, 5000);
  }
  return { PICS: PICS, TONES: TONES, show: show, card: card, style: style, when: when, safe: safe };
})();
