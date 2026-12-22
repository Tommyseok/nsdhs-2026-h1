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
    /* 누름 효과: 눌리는 느낌 → 그림마다 다른 동작. 배너마다 처음 한 번은 배너 색이 화면을 채우고 넘어감 */
    '.bn-s{transition:transform .22s cubic-bezier(.3,1.6,.5,1),filter .22s;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}a.bn-s{cursor:pointer}a.bn-s:active,.bn-s.dn{transform:scale(.9);filter:brightness(.8);transition-duration:.07s}a.bn-s:focus-visible{outline:3px solid #1F72A3;outline-offset:-5px}' +
    '.bn-s u{position:absolute;z-index:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:currentColor;opacity:0;pointer-events:none}' +
    '.bn-w{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;cursor:pointer}.bn-w b{padding:0 24px;font-size:27px;line-height:1.3;letter-spacing:-.045em;font-weight:700;word-break:keep-all}.bn-w i{display:flex;align-items:flex-end;justify-content:center}.bn-w img{height:170px;width:auto}.bn-w img+img{margin-left:-8px}' +
    '@media(prefers-reduced-motion:no-preference){.bn-s.go{animation:bn-card .9s ease-out}.bn-s.go u{animation:bn-rip 1.3s ease-out}.go .tg{animation:bn-tag .9s cubic-bezier(.3,1.7,.5,1)}' +
    '.go.p-point img{animation:bn-jump 1.1s cubic-bezier(.3,.8,.4,1)}.go i img{animation-delay:.2s!important}.go i img+img{animation-delay:.32s!important}.go.p-point img+img{animation-delay:.16s}.go.p-wave img{transform-origin:50% 100%;animation:bn-wave 1.2s ease-in-out}.go.p-wave img+img{animation-direction:reverse}.go.p-run img{animation:bn-dash 1.2s cubic-bezier(.5,-.35,.75,.6) forwards}.go.p-run img+img{animation-delay:.1s}.go.p-pastor img{transform-origin:30% 100%;animation:bn-lean 1.1s cubic-bezier(.3,1.4,.5,1)}.go.p-pray img,.go.p-trio img{animation:bn-jump 1.1s cubic-bezier(.3,.8,.4,1)}' +
    '.bn-w{animation:bn-fill 1s cubic-bezier(.5,0,.3,1) both}.bn-w b,.bn-w i{animation:bn-up .7s .5s cubic-bezier(.3,1.5,.5,1) both}.bn-w b{animation-delay:.7s}.bn-w img{animation:bn-hop .6s 1.3s ease-in-out infinite alternate}.bn-w img+img{animation-delay:1.5s}}' +
    '@keyframes bn-card{0%{transform:scale(.94);filter:brightness(.88)}10%,26%{transform:scale(.88);filter:brightness(.76)}50%{transform:scale(1.05);filter:none}72%{transform:scale(.98)}100%{transform:none}}@keyframes bn-rip{0%{transform:scale(1);opacity:.5}100%{transform:scale(46);opacity:0}}@keyframes bn-tag{0%{transform:scale(.7)}55%{transform:scale(1.18)}}' +
    '@keyframes bn-jump{0%{transform:scale(1.06,.9)}40%{transform:translateY(-26px) scale(.97,1.05)}75%{transform:translateY(0) scale(1.05,.93)}}@keyframes bn-wave{20%{transform:rotate(-9deg)}45%{transform:rotate(9deg)}70%{transform:rotate(-7deg)}}@keyframes bn-dash{30%{transform:translateX(-16px) skewX(5deg)}100%{transform:translateX(230px) skewX(-9deg)}}@keyframes bn-lean{45%{transform:translateX(9px) rotate(9deg) scale(1.07)}}' +
    '@keyframes bn-fill{from{clip-path:circle(0 at var(--x) var(--y))}to{clip-path:circle(150vmax at var(--x) var(--y))}}@keyframes bn-up{from{transform:translateY(34px) scale(.85);opacity:0}}@keyframes bn-hop{to{transform:translateY(-12px)}}' +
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
  /* 누르면: 물결과 그림 동작을 보여 주고 연다. 배너마다 이 휴대폰에서 처음 누를 때만 배너 색으로 화면을 채운다. 뒤로 돌아오면 걷어 낸다 */
  var SEEN = 'nsdhs-hs-bn-seen';
  function seen() { try { var v = JSON.parse(localStorage.getItem(SEEN)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function mark(u) { try { var v = seen(); if (v.indexOf(u) < 0) localStorage.setItem(SEEN, JSON.stringify(v.concat(u).slice(-40))); } catch (e) { } }
  function tap(e) {
    var a = e.target.closest('a.bn-s'); if (!a || a.classList.contains('go')) { if (a) { e.preventDefault(); if (a._go) a._go(); } return; }
    var q = a.getBoundingClientRect(), key = !e.clientX && !e.clientY, x = key ? q.left + q.width / 2 : e.clientX, y = key ? q.top + q.height / 2 : e.clientY, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    a.classList.remove('dn'); if (!calm && !key && navigator.vibrate) try { navigator.vibrate(18); } catch (x) { } // 안드로이드는 짧게 떨린다
    var u = el('u'); u.style.left = x - q.left + 'px'; u.style.top = y - q.top + 'px'; a.append(u); a.classList.add('go'); setTimeout(function () { u.remove(); if (a.target || calm) a.classList.remove('go'); }, 1500);
    if (calm || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // 새 창으로 여는 것은 바로
    e.preventDefault(); var id = a.getAttribute('href'), first = seen().indexOf(id) < 0, go = function () { clearTimeout(n); location.href = a.href; }, n = setTimeout(go, first ? 3600 : 1500);
    setTimeout(clear, 9000); if (!first) { a._go = go; return; } // 두 번째부터는 배너 안의 반응만. 기다리기 싫으면 한 번 더 누르면 바로
    var w = el('div', 'bn-w'), b = el('b', '', a.querySelector('b').textContent); w.setAttribute('aria-hidden', 'true'); w.style.background = a.style.background; w.style.color = a.style.color; w.style.setProperty('--x', x + 'px'); w.style.setProperty('--y', y + 'px'); w.append(a.querySelector('i').cloneNode(true), b);
    w.onclick = go; setTimeout(function () { mark(id); document.body.append(w); }, 1200); // 그림 동작 1.2초 → 색이 차오름 1초 → 제목을 보여 주고 넘어감
  }
  function clear() { document.querySelectorAll('.bn-w').forEach(function (w) { w.remove(); }); document.querySelectorAll('.bn-s.go').forEach(function (a) { a.classList.remove('go'); a._go = null; }); }
  addEventListener('pageshow', function (e) { if (e.persisted) clear(); });
  /* 손이 닿는 순간 쑥 들어간다. 옆으로 밀거나 떼면 풀린다 */
  function down(e) { var a = e.target.closest('a.bn-s'); if (!a || e.button) return; a.classList.add('dn'); var up = function () { a.classList.remove('dn'); ['pointerup', 'pointercancel'].forEach(function (k) { removeEventListener(k, up); }); }; ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, up); }); }
  function ahead(e) { var a = e.target.closest('a.bn-s'); if (!a || a.target || a.dataset.ahead) return; a.dataset.ahead = 1; var l = el('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); } // 손이 닿을 때 미리 받아 둔다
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
    t.addEventListener('click', tap); t.addEventListener('pointerdown', ahead, { passive: true }); t.addEventListener('pointerdown', down, { passive: true });
    box._t = setInterval(function () { if (!stop && !t.querySelector('.go') && !document.hidden && list.length > 1 && t.scrollWidth > t.clientWidth + 2) go((at + 1) % list.length, true); }, 5000);
  }
  return { PICS: PICS, TONES: TONES, show: show, card: card, style: style, when: when, safe: safe };
})();
