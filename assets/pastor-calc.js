/* ==========================================================
   목회자 화면 계산 (pastor.html, dashboard.html 목사님 요약)
   - 데이터 조회는 페이지에서, 여기는 계산만 한다
   - 날짜는 로컬 시간 'YYYY-MM-DD' 문자열
   ========================================================== */
(function (root) {
  var CELL_ORDER = ['1반', '2반', '3반', '4반', '5반', '6반', '고3-1', '고3-2', '고3-3', '고3-4'];

  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); }

  function baseSunday(today) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    d.setDate(d.getDate() - d.getDay());
    return ymd(d);
  }
  function recentWeeks(base, n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) out.push(addDays(base, -7 * i));
    return out;
  }
  function cellEntered(att, cell, week) {
    var wk = att[week];
    if (!wk) return false;
    for (var k in wk) if (wk[k] && wk[k].status && wk[k].cell === cell) return true;
    return false;
  }
  function absentStreak(att, student, cell, weeks) {
    var n = 0;
    for (var i = weeks.length - 1; i >= 0; i--) {
      var w = weeks[i];
      if (!cellEntered(att, cell, w)) continue;
      var rec = (att[w] || {})[student];
      if (!rec || !rec.status) continue;
      if (rec.status === 'absent') n++;
      else break;
    }
    return n;
  }
  function cellRank(c) { var i = CELL_ORDER.indexOf(c); return i < 0 ? 99 : i; }
  function byCell(a, b) { return cellRank(a.cell) - cellRank(b.cell) || (a.cell < b.cell ? -1 : a.cell > b.cell ? 1 : 0) || (a.name < b.name ? -1 : 1); }

  function careList(o) {
    var roster = o.roster, att = o.att || {}, base = o.base;
    var weeks6 = recentWeeks(base, 6);
    var urgentFrom = addDays(base, -21), newFrom = addDays(base, -13);
    var seen = {}, urgent = [], absent = [], fresh = [];

    // 긴급: 가장 최근 글
    var latest = {};
    (o.prayers || []).forEach(function (p) {
      if (!p || p.active === false || !p.urgent || p.type === 'teacher') return;
      if (!roster[p.student] || !p.date || p.date < urgentFrom || p.date > base) return;
      if (!latest[p.student] || p.date > latest[p.student].date) latest[p.student] = p;
    });
    Object.keys(latest).forEach(function (name) {
      seen[name] = 1;
      urgent.push({ name: name, cell: roster[name].c, reason: 'urgent', text: latest[name].text || '' });
    });

    Object.keys(roster).forEach(function (name) {
      if (seen[name] || roster[name].la) return;
      var w = absentStreak(att, name, roster[name].c, weeks6);
      if (w >= 2) { seen[name] = 1; absent.push({ name: name, cell: roster[name].c, reason: 'absent', weeks: w }); }
    });

    (o.notes || []).forEach(function (n) {
      if (!n || n.active === false || !roster[n.name] || seen[n.name] || roster[n.name].la) return;
      var d = n.created_at ? ymd(new Date(n.created_at)) : '';
      if (!d || d < newFrom || d > addDays(base, 6)) return;
      seen[n.name] = 1;
      fresh.push({ name: n.name, cell: roster[n.name].c, reason: 'new' });
    });

    urgent.sort(byCell);
    absent.sort(function (a, b) { return b.weeks - a.weeks || byCell(a, b); });
    fresh.sort(byCell);
    return urgent.concat(absent, fresh);
  }

  function cellRows(o) {
    var roster = o.roster, att = o.att || {}, base = o.base, care = o.care || [];
    var cells = {};
    Object.keys(roster).forEach(function (name) { var c = roster[name].c; if (c) (cells[c] = cells[c] || []).push(name); });
    var weeks4 = recentWeeks(base, 4);
    return Object.keys(cells).sort(function (a, b) { return cellRank(a) - cellRank(b) || (a < b ? -1 : 1); }).map(function (cell) {
      var names = cells[cell];
      var entered = cellEntered(att, cell, base);
      var present = null, absentNames = [];
      if (entered) {
        present = 0;
        names.forEach(function (n) {
          var r = (att[base] || {})[n];
          if (!r) return;
          if (r.status === 'full' || r.status === 'partial') present++;
          else if (r.status === 'absent') absentNames.push(n);
        });
      }
      var sum = 0, cnt = 0;
      weeks4.forEach(function (w) {
        if (!cellEntered(att, cell, w)) return;
        names.forEach(function (n) {
          var r = (att[w] || {})[n];
          if (!r || !r.status) return;
          cnt++;
          if (r.status === 'full') sum += 1; else if (r.status === 'partial') sum += 0.5;
        });
      });
      return {
        cell: cell, total: names.length, present: present, entered: entered, absent: absentNames,
        rate4: cnt ? Math.round(sum / cnt * 100) : null,
        careN: care.filter(function (x) { return x.cell === cell; }).length
      };
    });
  }

  function longAbsentCount(roster) {
    return Object.keys(roster).filter(function (n) { return roster[n].la; }).length;
  }

  var api = { baseSunday: baseSunday, recentWeeks: recentWeeks, cellEntered: cellEntered, absentStreak: absentStreak, careList: careList, cellRows: cellRows, longAbsentCount: longAbsentCount, ymd: ymd, addDays: addDays, CELL_ORDER: CELL_ORDER };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PastorCalc = api;
})(this);
