/* 생일·전화번호 읽기. 내 소개(my-info.html)와 관리자 붙여 넣기가 함께 쓴다 */
(function (g) {
  var two = function (n) { return String(n).padStart(2, '0'); };
  /* '1990-03-02' 또는 연도가 없으면 '03-02'. 읽을 수 없으면 '' */
  function birth(v) {
    var s = String(v == null ? '' : v).trim().replace(/\s*\(.*?\)\s*$/, ''), m, y, a, b;
    if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/)) || (m = s.match(/^(\d{4})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*[.일]?$/))) { y = +m[1]; a = +m[2]; b = +m[3]; }
    else if ((m = s.match(/^(\d{2})(\d{2})(\d{2})$/)) || (m = s.match(/^'?(\d{2})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*[.일]?$/))) { y = +m[1]; y += y > new Date().getFullYear() % 100 ? 1900 : 2000; a = +m[2]; b = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*[.일]?$/))) { a = +m[1]; b = +m[2]; }
    else return '';
    var d = new Date(y || 2000, a - 1, b);
    if (d.getMonth() !== a - 1 || d.getDate() !== b || (y && (y < 1920 || d > new Date()))) return '';
    return (y ? y + '-' : '') + two(a) + '-' + two(b);
  }
  /* 숫자만. 시트에서 맨 앞 0이 빠진 휴대폰 번호는 채운다 */
  function phone(v) {
    var s = String(v == null ? '' : v).trim();
    if (!/^[+\d][\d\s().\-]*$/.test(s)) return '';
    s = s.replace(/\D/g, '').replace(/^82(?=0?1)/, '').replace(/^1(?=[016789]\d{7,8}$)/, '01');
    return /^01[016789]\d{7,8}$|^0[2-7]\d{7,9}$/.test(s) ? s : '';
  }
  var CAL = { solar: '양력', lunar: '음력' };
  function birthText(s, cal) { var m = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(s || ''); return m ? (m[1] ? m[1] + '년 ' : '') + +m[2] + '월 ' + +m[3] + '일' + (CAL[cal] ? ' (' + CAL[cal] + ')' : '') : ''; }
  /* 생일, 양력·음력, 전화번호가 다 있는지 */
  function missing(t) { return [[t.birthday, '생일'], [!t.birthday || t.calendar, '양력·음력'], [t.phone, '전화번호']].filter(function (x) { return !x[0]; }).map(function (x) { return x[1]; }); }
  function phoneText(s) { s = s || ''; return /^02/.test(s) ? s.replace(/^(02)(\d+)(\d{4})$/, '$1-$2-$3') : s.replace(/^(\d{3})(\d+)(\d{4})$/, '$1-$2-$3'); }
  /* 시트에서 복사한 글(탭으로 나뉨, 따옴표로 싼 칸 포함)을 칸으로 */
  function cells(t) {
    var out = [], row = [], c = '', q = false; t = String(t).replace(/\r\n?/g, '\n');
    for (var i = 0; i < t.length; i++) {
      var h = t[i];
      if (q) { if (h === '"') { if (t[i + 1] === '"') { c += h; i++; } else q = false; } else c += h; }
      else if (h === '"' && c === '') q = true;
      else if (h === '\t') { row.push(c); c = ''; }
      else if (h === '\n') { row.push(c); out.push(row); row = []; c = ''; }
      else c += h;
    }
    row.push(c); out.push(row); return out;
  }
  /* 이름이 있는 줄만 골라 생일·전화번호를 찾는다. 날짜 칸이 여럿이면 제목 줄의 '생일·생년월일' 칸을 쓰고, 제목이 없으면 비워 둔다 */
  function rows(text, names) {
    var all = cells(text), known = {}, out = [], bc = -1, pc = -1, lc = -1, seen = {};
    names.forEach(function (n) { known[n] = 1; });
    all.forEach(function (r) {
      var nm = r.map(function (x) { return x.replace(/\s/g, '').replace(/(선생님|교사)$/, ''); }).filter(function (x) { return known[x]; })[0];
      if (!nm) { r.forEach(function (x, i) { if (/생일|생년/.test(x)) bc = i; if (/음력|양력|앙력/.test(x)) lc = i; if (/휴대|핸드폰|전화|연락처/.test(x)) pc = i; }); return; }
      if (seen[nm]) return; seen[nm] = 1;
      var uniq = function (f) { return r.map(f).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); };
      var bs = uniq(birth), ps = uniq(phone);
      var b = bc >= 0 ? birth(r[bc]) : bs.length === 1 ? bs[0] : '', p = pc >= 0 ? phone(r[pc]) : ps.length === 1 ? ps[0] : '';
      out.push({ name: nm, birthday: b, calendar: !b || lc < 0 ? '' : /음/.test(r[lc] || '') ? 'lunar' : /양/.test(r[lc] || '') ? 'solar' : '', phone: p, many: (!b && bs.length > 1) || (!p && ps.length > 1) });
    });
    return out;
  }
  g.RunnersContact = { birth: birth, phone: phone, birthText: birthText, phoneText: phoneText, missing: missing, rows: rows };
})(typeof window === 'undefined' ? module.exports : window);
