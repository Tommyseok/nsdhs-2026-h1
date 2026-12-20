/**
 * 라인업 스튜디오 저장소 — Apps Script 백엔드 (Supabase 정지 중 임시)
 *
 * 모든 요청은 POST { action, pin, by, ... }.
 *   pin = 교사 사이트 접근 코드, by = 로그인한 선생님 이름.
 *   접근 코드 · 선생님 명단 · 교육국장단(ADMINS)은 따로 저장하지 않고 사이트 페이지를 읽어 맞춘다 (30분 캐시).
 *
 * 권한
 *   읽기(초안 목록 · 초안 · 확정본 · 단계): 로그인한 선생님
 *   교사 지망 전체 보기, 초안 저장 · 확정, 단계 바꾸기: 교육국장단(ADMINS)
 *   내 지망 읽기 · 제출: 본인
 * GET 은 아무 데이터도 돌려주지 않는다 (연결 확인용).
 *
 * 저장 위치: '2027 라인업' 구글 시트 — drafts / stages / apps / teachers / 기록 탭
 *   teachers 탭 = 사이트 명단 밖에서 추가로 들어올 수 있는 선생님 (새로 오신 분). 이름만 공개 조회(list_teachers) 가능.
 * 처음 한 번 setup() 실행. 같은 프로젝트에 seed.gs(로컬 전용, 저장소에 올리지 않음)가 있으면 첫 초안을 넣는다.
 */
const SITE_BASE = 'https://tommyseok.github.io/nsdhs-2026-h1/';
const STAGE_KEYS = ['1', '2', '3·4', '5', '6', '7'];
// 단계별로 확정·확정 취소를 할 수 있는 사람을 따로 정한다 (없으면 국장단 누구나)
const STAGE_OWNERS = { '1': ['석준원'] };

function setup() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  try { ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID')); } catch (e) { ss = null; }
  if (!ss) {
    ss = SpreadsheetApp.create('2027 라인업');
    props.setProperty('SHEET_ID', ss.getId());
    ss.getSheets()[0].setName('drafts');
  }
  tab_(ss, 'drafts', ['id', 'name', 'status', 'active', 'updated_by', 'updated_at', 'data']);
  const st = tab_(ss, 'stages', ['key', 'status', 'updated_by', 'updated_at']);
  if (st.getLastRow() < 2) {
    const init = { '1': 'done', '2': 'now' };
    st.getRange(2, 1, STAGE_KEYS.length, 4).setValues(STAGE_KEYS.map(function (k) { return [k, init[k] || 'future', 'setup', new Date().toISOString()]; }));
  }
  tab_(ss, 'apps', ['teacher', 'updated_at', 'json']);
  tab_(ss, '기록', ['시각', '선생님', '동작', '내용']);
  const tt = tab_(ss, 'teachers', ['name', 'role', 'added_by', 'added_at']);
  if (tt.getLastRow() < 2 && typeof SEED_TEACHERS !== 'undefined') {
    tt.getRange(2, 1, SEED_TEACHERS.length, 4).setValues(SEED_TEACHERS.map(function (x) { return [x[0], x[1], 'setup', new Date().toISOString()]; }));
  }
  const d = ss.getSheetByName('drafts');
  if (d.getLastRow() < 2 && typeof SEED_DRAFT !== 'undefined') {
    d.appendRow([SEED_DRAFT.id, SEED_DRAFT.name, 'draft', true, 'setup', new Date().toISOString(), JSON.stringify(SEED_DRAFT.data)]);
  }
  const site = site_(true);
  Logger.log('준비 완료. 시트: ' + ss.getUrl() + ' / 사이트 확인: ' + (site ? '선생님 ' + site.names.length + '명, 국장단 ' + site.admins.length + '명' : '실패'));
}

function tab_(ss, name, head) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() < 1) { sh.getRange(1, 1, 1, head.length).setValues([head]); sh.setFrozenRows(1); }
  return sh;
}
function ss_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function log_(by, act, text) { ss_().getSheetByName('기록').appendRow([new Date().toISOString(), by, act, String(text || '').slice(0, 300)]); }

/* 사이트에서 접근 코드 · 선생님 명단 · 국장단을 읽는다 (값은 로그에 남기지 않음) */
function site_(fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) { const c = cache.get('site'); if (c) return JSON.parse(c); }
  try {
    const home = UrlFetchApp.fetch(SITE_BASE + 'dashboard.html', { muteHttpExceptions: true }).getContentText();
    let studio = UrlFetchApp.fetch(SITE_BASE + '2027-1/lineup-studio.html', { muteHttpExceptions: true }).getContentText();
    if (studio.indexOf('const ADMINS') < 0) studio = UrlFetchApp.fetch(SITE_BASE + 'lineup-studio.html', { muteHttpExceptions: true }).getContentText();
    const pin = (home.match(/const PRIVATE_KEY\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '';
    const i = home.indexOf('const TEACHERS'), j = home.indexOf('];', i);
    const names = [];
    if (i >= 0 && j > i) home.slice(i, j).replace(/name:\s*'([^']+)'/g, function (m, n) { names.push(n); return m; });
    const a = (studio.match(/const ADMINS\s*=\s*\[([^\]]*)\]/) || [])[1] || '';
    const admins = [];
    a.replace(/'([^']+)'/g, function (m, n) { admins.push(n); return m; });
    if (!pin || !names.length || !admins.length) return null;
    const site = { pin: pin, names: names, admins: admins };
    cache.put('site', JSON.stringify(site), 1800);
    return site;
  } catch (e) { return null; }
}

function dbTeachers_() {
  const sh = ss_().getSheetByName('teachers');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }).filter(String);
}
function rows_(name) {
  const sh = ss_().getSheetByName(name);
  const n = sh.getLastRow();
  return { sh: sh, vals: n < 2 ? [] : sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues() };
}
function draftObj_(r, full) {
  const o = { id: String(r[0]), name: String(r[1]), status: String(r[2]), active: r[3] === true || r[3] === 'TRUE', updated_by: String(r[4]), updated_at: String(r[5]) };
  if (full) o.data = JSON.parse(r[6] || '{}');
  return o;
}

function doGet() { return json_({ ok: true, result: 'lineup backend' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    const by = String(b.by || '').trim().slice(0, 20);
    if (String(b.action) === 'list_teachers') return json_({ ok: true, result: dbTeachers_() });
    let site = site_(false);
    if (site && b.pin !== site.pin) site = site_(true);
    if (!site) return json_({ ok: false, error: 'site_unreachable' });
    if (b.pin !== site.pin) return json_({ ok: false, error: 'bad_key' });
    if (site.names.indexOf(by) < 0 && dbTeachers_().indexOf(by) < 0) return json_({ ok: false, error: 'bad_name' });
    const admin = site.admins.indexOf(by) >= 0;
    const need = function () { if (!admin) throw new Error('admin_only'); };
    const act = String(b.action || '');

    if (act === 'list_drafts') {
      const out = rows_('drafts').vals.map(function (r) { return draftObj_(r, !!b.full); }).filter(function (d) { return d.active; });
      out.sort(function (x, y) { return x.updated_at < y.updated_at ? 1 : -1; });
      return json_({ ok: true, result: out });
    }
    if (act === 'get_draft' || act === 'get_final') {
      const all = rows_('drafts').vals.map(function (r) { return draftObj_(r, true); }).filter(function (d) { return d.active; });
      let d = null;
      if (b.id) d = all.filter(function (x) { return x.id === String(b.id); })[0] || null;
      else if (act === 'get_final') d = all.filter(function (x) { return x.status === 'final'; }).sort(function (x, y) { return x.updated_at < y.updated_at ? 1 : -1; })[0] || null;
      return json_({ ok: true, result: d });
    }
    if (act === 'get_stages') {
      return json_({ ok: true, result: rows_('stages').vals.map(function (r) { return { key: String(r[0]), status: String(r[1]) }; }) });
    }
    if (act === 'get_apps') {
      need();
      return json_({ ok: true, result: rows_('apps').vals.map(function (r) { return JSON.parse(r[2] || '{}'); }) });
    }
    if (act === 'get_my_app') {
      const r = rows_('apps').vals.filter(function (r) { return String(r[0]) === by; })[0];
      return json_({ ok: true, result: r ? JSON.parse(r[2] || '{}') : null });
    }

    lock.waitLock(10000);
    const t = new Date().toISOString();
    if (act === 'save_draft') {
      need();
      const row = b.row || {};
      const id = String(row.id || '').slice(0, 40);
      if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('bad_id');
      const text = JSON.stringify(row.data || {});
      if (text.length > 45000) throw new Error('too_large');
      const x = rows_('drafts');
      const k = x.vals.findIndex(function (r) { return String(r[0]) === id; });
      const status = k >= 0 ? String(x.vals[k][2]) : 'draft';
      const vals = [[id, String(row.name || '').slice(0, 60), status === 'final' ? 'final' : 'draft', true, by, t, text]];
      if (k >= 0) x.sh.getRange(k + 2, 1, 1, 7).setValues(vals); else x.sh.appendRow(vals[0]);
      log_(by, '초안 저장', row.name);
      return json_({ ok: true, result: { id: id, updated_at: t } });
    }
    if (act === 'set_final') {
      need();
      const x = rows_('drafts');
      let hit = false;
      x.vals.forEach(function (r, k) {
        const s = String(r[0]) === String(b.id) ? 'final' : (r[2] === 'final' ? 'draft' : String(r[2]));
        if (s === 'final') hit = true;
        if (s !== String(r[2]) || s === 'final') x.sh.getRange(k + 2, 3, 1, 4).setValues([[s, r[3], s === 'final' ? by : r[4], s === 'final' ? t : r[5]]]);
      });
      if (!hit) throw new Error('not_found');
      log_(by, '확정본 지정', b.id);
      return json_({ ok: true, result: true });
    }
    if (act === 'set_stage') {
      need();
      if (STAGE_KEYS.indexOf(String(b.key)) < 0 || ['done', 'now', 'future'].indexOf(String(b.status)) < 0) throw new Error('bad_stage');
      if (STAGE_OWNERS[String(b.key)] && STAGE_OWNERS[String(b.key)].indexOf(by) < 0) throw new Error('owner_only');
      const x = rows_('stages');
      const k = x.vals.findIndex(function (r) { return String(r[0]) === String(b.key); });
      if (k >= 0) x.sh.getRange(k + 2, 2, 1, 3).setValues([[String(b.status), by, t]]);
      else x.sh.appendRow([String(b.key), String(b.status), by, t]);
      log_(by, '단계 ' + b.key, b.status);
      return json_({ ok: true, result: true });
    }
    if (act === 'add_teacher') {
      need();
      const n = String(b.name || '').trim();
      if (!/^[가-힣]{2,4}$/.test(n)) throw new Error('bad_name');
      if (dbTeachers_().indexOf(n) < 0) ss_().getSheetByName('teachers').appendRow([n, String(b.role || '2027 교사').slice(0, 30), by, t]);
      log_(by, '선생님 추가', n);
      return json_({ ok: true, result: true });
    }
    if (act === 'save_app') {
      const row = b.row || {};
      row.teacher = by;   // 본인 지망만
      row.updated_at = t;
      const text = JSON.stringify(row);
      if (text.length > 20000) throw new Error('too_large');
      const x = rows_('apps');
      const k = x.vals.findIndex(function (r) { return String(r[0]) === by; });
      if (k >= 0) x.sh.getRange(k + 2, 1, 1, 3).setValues([[by, t, text]]); else x.sh.appendRow([by, t, text]);
      log_(by, '지망 제출', row.choice1);
      return json_({ ok: true, result: true });
    }
    return json_({ ok: false, error: 'bad_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
