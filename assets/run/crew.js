/* 아이들 넷이 우르르 달려와 멈추고, 위에 있는 것을 손가락으로 가리킨다. 그림은 ask/*.webp (만드는 법: teacher-login/art/ask.js)
   RunCrew(칸)            칸 안에 아이들을 넣는다. 보이면 달리기 시작
   RunCheer({ lines, sub, go, onGo, later, onLater })   다 적었을 때 큰 화면 */
(function () {
  // 선 그림, 달리는 그림, 왼쪽 자리·너비(%), 출발 순서. 오른쪽 자리부터 먼저 도착한다
  var KIDS = [['glasses', 'run-boy', 1, 25, 3], ['bun', 'run-bob', 74, 24.5, 0], ['point-boy', 'run-boy', 19.5, 33.2, 2, 1], ['point-girl', 'run-girl', 51.5, 26.5, 1, 1]];
  var SIZE = { glasses: [233, 444], bun: [229, 438], 'point-boy': [310, 520], 'point-girl': [247, 506], 'run-girl': [328, 452], 'run-boy': [355, 477], 'run-bob': [346, 512] };
  var CSS = '.cw{position:relative;width:100%;max-width:400px;margin:0 auto;aspect-ratio:350/196;pointer-events:none}.cw-k{position:absolute;bottom:0;--t:calc(.15s + var(--n)*.17s)}.cw-k.pt{z-index:1}.cw img{display:block;width:100%;height:auto}' +
    '.cw-r{position:absolute;bottom:0;left:50%;visibility:hidden}.cw-s{margin-bottom:-9px;transform-origin:50% 100%;visibility:hidden}.cw-d{position:absolute;bottom:2px;width:16px;height:16px;border-radius:50%;background:#fff;border:1.8px solid #17171A;opacity:0}' +
    '.cw.on .cw-r{animation:cw-run 1s var(--t) cubic-bezier(.22,.5,.5,1) both,cw-gone .01s calc(var(--t) + 1s) forwards}.cw.on .cw-r img{animation:cw-step .13s ease-in-out infinite alternate}' +
    '.cw.on .cw-s{animation:cw-pop .5s calc(var(--t) + 1s) cubic-bezier(.3,1.6,.5,1) forwards}.cw.on .cw-s img{transform-origin:50% 100%;animation:cw-nod 2.4s calc(var(--t) + 1.7s) ease-in-out infinite}' +
    '.cw.on .pt .cw-s img{animation-name:cw-jab;animation-duration:1.9s}.cw.on .cw-d{animation:cw-puff .55s calc(var(--t) + .92s) ease-out forwards}.cw.on .cw-d.b{--dx:-26px}.cw.on .cw-d.c{--dx:30px;--dy:-6px}' +
    '@keyframes cw-run{from{visibility:visible;transform:translateX(calc(-50% - 110vw))}86%{transform:translateX(calc(-50% + 9px)) rotate(0)}94%{transform:translateX(-50%) rotate(-7deg)}to{visibility:visible;transform:translateX(-50%) rotate(-3deg)}}' +
    '@keyframes cw-gone{to{visibility:hidden}}@keyframes cw-step{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-7%) rotate(2deg)}}' +
    '@keyframes cw-pop{from{visibility:visible;transform:scale(1.12,.55)}to{visibility:visible;transform:none}}@keyframes cw-puff{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:translate(var(--dx,-6px),var(--dy,-16px)) scale(1.5)}}' +
    '@keyframes cw-jab{0%,46%,100%{transform:translateY(5px)}7%{transform:translateY(5px) scale(1.02,.96)}14%{transform:translateY(-5px) rotate(var(--a,1.5deg))}21%{transform:translateY(4px)}28%{transform:translateY(-5px) rotate(var(--a,1.5deg))}36%{transform:translateY(5px)}}' +
    '@keyframes cw-nod{0%,50%,100%{transform:none}10%{transform:rotate(-3.5deg)}20%{transform:rotate(3deg) translateY(-3px)}30%{transform:rotate(-3deg)}40%{transform:rotate(1.5deg)}}' +
    '.rc{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;background:var(--run-sky,#EFF5F8);overflow:hidden}.rc>.cw{width:min(100vw,calc(48vh*1.78));max-width:560px;z-index:1}' +
    '.rc-say{position:relative;z-index:1;margin:0 20px 12px;padding:18px 28px 19px;max-width:calc(100% - 40px);background:#fff;border:2px solid #17171A;border-radius:24px;text-align:center;animation:rc-pop .5s 1.35s cubic-bezier(.3,1.7,.5,1) both}' +
    '.rc-say h2{margin:0;font-size:clamp(23px,7vw,30px);line-height:1.35;font-weight:700;letter-spacing:-.04em;color:#17171A}.rc-say h2 span{display:block}.rc-say p{margin:7px 0 0;font-size:14.5px;line-height:1.55;color:#33383D;word-break:keep-all}' +
    '.rc-act{position:relative;z-index:2;width:100%;background:#fff;border-top:2px solid #17171A;padding:18px 20px calc(16px + env(safe-area-inset-bottom));display:grid;gap:4px;justify-items:center}.rc-act .r-btn{width:100%;max-width:440px}' +
    '.rc-later{border:0;background:none;font:inherit;font-size:14px;color:var(--r-muted,#5B6269);padding:12px 20px;cursor:pointer}.rc-bit{position:absolute;top:-20px;width:9px;height:15px;border-radius:2px;animation:rc-fall 2.6s linear both}' +
    '@keyframes rc-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}@keyframes rc-fall{to{transform:translate(var(--dx),105vh) rotate(var(--r))}}' +
    '@media (prefers-reduced-motion:reduce){.cw *,.rc *{animation:none!important}.cw-s{visibility:visible}}';
  var open = null;
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; }
  function pic(n) { var i = new Image(SIZE[n][0], SIZE[n][1]); i.alt = ''; i.src = 'assets/run/ask/' + n + '.webp'; return i; }
  function css() { if (!document.getElementById('cw-css')) { var s = el('style'); s.id = 'cw-css'; s.textContent = CSS; document.head.append(s); } }
  window.RunCrew = function (into, onStart) {
    css(); var box = el('div', 'cw'), all = [];
    KIDS.forEach(function (k) {
      var d = el('div', 'cw-k' + (k[5] ? ' pt' : '')), s = el('div', 'cw-s'), r = el('div', 'cw-r'), a = pic(k[0]), b = pic(k[1]);
      d.style.cssText = 'left:' + k[2] + '%;width:' + k[3] + '%;--n:' + k[4] + (k[0] === 'point-girl' ? ';--a:-1.5deg' : ''); 
      r.style.width = SIZE[k[1]][0] * .72 / .78 / SIZE[k[0]][0] * 100 + '%'; // 선 그림과 얼굴 크기가 같게
      s.append(a); r.append(b); d.append(r, s, el('i', 'cw-d'), el('i', 'cw-d b'), el('i', 'cw-d c')); box.append(d); all.push(a, b);
    });
    into.append(box);
    // 그림이 다 준비되고 화면에 보일 때 출발. 느려도 2.5초 뒤에는 출발한다
    Promise.race([Promise.all(all.map(function (i) { return i.decode().catch(function () {}); })), new Promise(function (r) { setTimeout(r, 2500); })]).then(function () {
      var go = function () { box.classList.add('on'); if (onStart) onStart(); };
      if (!('IntersectionObserver' in window)) return go();
      var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); go(); } }, { threshold: .35 }); io.observe(box);
    });
    return box;
  };
  window.RunCheer = function (o) {
    if (open) return;
    css(); var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, was = document.activeElement;
    var box = open = el('div', 'rc'), say = el('div', 'rc-say'), h = el('h2'), act = el('div', 'rc-act');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); h.id = 'rc-t'; box.setAttribute('aria-labelledby', 'rc-t');
    o.lines.forEach(function (x) { h.append(el('span', '', x)); }); say.append(h, el('p', '', o.sub)); box.append(say);
    function close() { open = null; box.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); if (was && was.focus) was.focus({ preventScroll: true }); }
    function key(e) {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('button'), a = f[0], z = f[f.length - 1]; // 뒤에 가려진 화면으로 넘어가지 않게
      if (!box.contains(document.activeElement) || document.activeElement === (e.shiftKey ? a : z)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
    }
    var go = el('button', 'r-btn r-btn-accent r-btn-block', o.go), l = el('button', 'rc-later', o.later); go.type = l.type = 'button';
    go.onclick = function () { close(); o.onGo(); }; l.onclick = function () { close(); o.onLater(); };
    act.append(go, l); window.RunCrew(box); box.append(act);
    if (!calm) for (var i = 0; i < 36; i++) {
      var b = el('i', 'rc-bit'); b.style.cssText = 'left:' + (i * 2.8 + Math.random() * 2) + '%;background:' + ['#1F719F', '#E0483E', '#F2C14E', '#8DB6CC'][i % 4] + ';animation-delay:' + (1.3 + Math.random() * 1.6) + 's;--dx:' + (Math.random() * 120 - 60) + 'px;--r:' + (Math.random() * 1400 - 700) + 'deg'; box.append(b);
    }
    document.body.append(box); document.body.style.overflow = 'hidden'; document.addEventListener('keydown', key); go.focus({ preventScroll: true });
  };
})();
