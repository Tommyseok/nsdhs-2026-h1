/* 예배위원 차례와 진행 단계. worship-duty.html과 Home이 함께 쓴다.
   매주 한 반씩 돌아간다. 담당이 바꾸거나 함께할 반을 더한 주는 저장된 반(worship_duty.class, 쉼표로 나눔)을 따른다.
   단계: 부탁(asked_at, 2주 전까지) → 봉사자 정함(confirmed, 1주 전까지) → 최종 확인(final_at, 1주 전부터) → 알림(told_at)
   2027년 반·학생·담임은 라인업 확정 편성에서 읽는다. 자동 알림(함수 push의 duty)도 같은 규칙을 쓰므로 고치면 함께 고친다 */
window.RunnersDuty = (function () {
  var OLD = { start: '2026-09-06', list: ['1반', '2반', '3반', '4반', '5반', '6반', '고3-1', '고3-2', '고3-3', '고3-4'] };
  var NEW = { start: '2027-01-03', list: Array.from({ length: 15 }, function (_, i) { return (i + 1) + '반'; }) };
  var ROLES = [{ label: '기도', field: 'prayer_people', need: 1 }, { label: '헌금', field: 'offering_people', need: 2 }];
  var info = {}, oldInfo = function () { return { students: [], teachers: [] }; };
  function str(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function local(s) { return new Date(s + 'T00:00:00'); }
  function add(week, n) { var d = local(week); d.setDate(d.getDate() + n); return str(d); }
  function coming() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (7 - d.getDay()) % 7); return str(d); } // 다가오는 주일. 주일에는 오늘
  function days(week) { return Math.round((Date.parse(week) - Date.parse(str(new Date()))) / 86400000); }
  function md(week) { var p = week.split('-'); return +p[1] + '/' + +p[2]; }
  function term(week) { return week >= NEW.start ? NEW : OLD; }
  function turn(week) { var t = term(week), n = Math.round((Date.parse(week) - Date.parse(t.start)) / 604800000), l = t.list.length; return ((n % l) + l) % l; }
  function rule(week) { return term(week).list[turn(week)]; }
  function classes(week, row) { var a = String(row && row.class || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); return a.length ? a : [rule(week)]; }
  function infoOf(cls, week) { return week >= NEW.start ? info[cls] || { students: [], teachers: [] } : oldInfo(cls); }
  function teachers(week, row) { // 그 주 반의 담임 [{n 이름, c 반}]
    var a = []; classes(week, row).forEach(function (c) { infoOf(c, week).teachers.forEach(function (n) { if (!a.some(function (x) { return x.n === n; })) a.push({ n: n, c: c }); }); }); return a;
  }
  function lacking(row) { return ROLES.reduce(function (s, r) { return s + Math.max(0, r.need - ((row && row[r.field]) || []).length); }, 0); }
  function use(rows) {
    var d = ((rows || [])[0] || {}).data || {}, a = (d.classes || []).filter(function (c) { return /^\d+반$/.test(c.nm); });
    if (!a.length) throw new Error('lineup empty');
    NEW.list = a.map(function (c) { return c.nm; }); info = {};
    a.forEach(function (c) { info[c.nm] = { students: c.students || [], teachers: c.teachers || [] }; });
  }
  function sundays(ym) { var a = [], w = ym + '-01', d = local(w); w = add(w, (7 - d.getDay()) % 7); while (w.slice(0, 7) === ym) { a.push(w); w = add(w, 7); } return a; }
  /* 지금 할 일. map: 주일 → 저장된 행, name: 내 이름, lead: 예배국장인지 */
  function tasks(map, name, lead) {
    var out = [], first = coming();
    for (var i = 0; i < 4; i++) {
      var w = add(first, i * 7), D = days(w); if (D > 21) break;
      var row = map[w] || {}, cls = classes(w, row).join(', '), mine = teachers(w, row).some(function (t) { return t.n === name; }), has = lacking(row) < 3, m = md(w);
      if (mine && !row.confirmed) { out.push({ week: w, kind: 'pick', mine: true, text: m + ' 우리 반 차례예요. 봉사자를 정해 주세요' }); if (!lead || !has) continue; }
      if (mine && row.confirmed && !row.final_at && D <= 7) { out.push({ week: w, kind: 'check', mine: true, text: m + ' 봉사자가 그대로 맞는지 확인해 주세요' }); continue; }
      if (!lead) continue;
      if (!row.confirmed) {
        if (has) out.push({ week: w, kind: 'short', text: m + ' ' + cls + ' ' + lacking(row) + '명이 모자라요. 함께할 반을 더해 주세요' });
        else if (!row.asked_at) out.push({ week: w, kind: 'ask', text: m + ' ' + cls + '에 부탁하기' });
        else if (D <= 10) out.push({ week: w, kind: 'ask', text: m + ' ' + cls + '이 아직 안 정했어요. 다시 부탁하기' });
      } else if (!row.final_at) { if (D <= 7) out.push({ week: w, kind: 'check', text: m + ' ' + cls + ' 최종 확인 받기' }); }
      else if (!row.told_at && D <= 7) out.push({ week: w, kind: 'tell', text: m + ' 예배위원을 선생님들께 알리기' });
    }
    if (lead) { var ym = add(first, 14).slice(0, 7); if (sundays(ym)[0] >= first && !(map['M' + ym] || {}).told_at) out.push({ ym: ym, kind: 'month', text: +ym.slice(5) + '월 라인업을 선생님들께 보내기' }); }
    return out;
  }
  return {
    start27: NEW.start, ROLES: ROLES, rule: rule, classes: classes, teachers: teachers, lacking: lacking, tasks: tasks, sundays: sundays, coming: coming, add: add, days: days, md: md, use: use,
    list: function (week) { return term(week).list; },
    // 함께할 반 추천: 지난 차례와 다음 차례에서 가장 먼 반
    helper: function (week) { var l = term(week).list; return l[(turn(week) + Math.ceil(l.length / 2)) % l.length]; },
    info: infoOf,
    setOld: function (f) { oldInfo = f; },
    isLead: function (me) { return !!me && me.name === '송진우'; }, // 예배국장. 부탁하기와 할 일은 예배국장과 그 주 담임에게만 보인다
    status: function (row) { row = row || {}; return row.final_at ? ['최종 확인', 'ok'] : row.confirmed ? ['봉사자 정함', 'ok'] : lacking(row) < 3 ? [lacking(row) + '명 모자람', 'warn'] : row.asked_at ? ['정하는 중', 'note'] : ['아직 안 정함', '']; },
    load: async function (rest, headers) {
      var r = await fetch(rest + '/lineup27_drafts?active=eq.true&status=eq.final&select=data&order=updated_at.desc&limit=1', { headers: headers });
      if (!r.ok) throw new Error('lineup ' + r.status);
      use(await r.json());
    }
  };
})();
