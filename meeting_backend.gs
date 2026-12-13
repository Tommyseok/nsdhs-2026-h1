/**
 * 2027 교사총회 결과 공유 — Apps Script 백엔드 (Supabase 대신 임시 사용)
 *
 * - GET  : 현재 결과(JSON)를 돌려줌.
 * - POST : 바꾼 항목만 받아(patch) 합친다. 누가 언제 바꿨는지 meta 에 남기고 '기록' 탭에 한 줄씩 쌓는다.
 *
 * 누가 쓸 수 있나
 *   1) 교사 사이트에 로그인한 선생님: 사이트 접근 코드(pin) + 선생님 이름(by).
 *      접근 코드와 선생님 명단은 따로 저장하지 않고, 교사 사이트 Home(dashboard.html)을 읽어서 맞춰 본다.
 *      (사이트에서 코드나 명단이 바뀌면 여기도 30분 안에 따라감)
 *   분류 · 담당은 OWNER(석준원)만. 기한은 OWNER + 그 안건 담당으로 이름이 지정된 선생님('교사 전체'면 모두). 결정 내용은 로그인한 선생님 모두.
 *   2) 관리자 저장 코드(WRITE_KEY): setup() 이 만들어 결과 시트 '관리자' 탭에만 적는다.
 *
 * 저장 위치: '2027 교사총회 결과' 구글 시트의 첫 탭 A1 칸(JSON), '기록' 탭(변경 내역).
 * state = { cur, notes, who, due, meta:{ '03-3': { note:{by,at}, who:{by,at}, due:{by,at}, cat:{by,at} } }, by, at }
 */

const SITE_HOME = 'https://tommyseok.github.io/nsdhs-2026-h1/dashboard.html';
const FIELD_NAME = { cat: '분류', note: '결정', who: '담당', due: '기한' };
const OWNER = '석준원';   // 분류 · 담당 · 기한은 이 사람(또는 관리자 코드)만. 결정 내용은 로그인한 선생님 모두

function setup() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  try { ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID')); } catch (e) { ss = null; }
  if (!ss) {
    ss = SpreadsheetApp.create('2027 교사총회 결과');
    ss.getSheets()[0].setName('결과').getRange('A1').setValue('{}');
    props.setProperty('SHEET_ID', ss.getId());
  }
  if (!props.getProperty('WRITE_KEY')) {
    // 저장 코드는 스크립트가 직접 만들고, 이 시트의 '관리자' 탭에만 적는다 (로그에 남기지 않음)
    const code = Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
    props.setProperty('WRITE_KEY', code);
    const sh = ss.getSheetByName('관리자') || ss.insertSheet('관리자');
    sh.getRange('A1:B2').setValues([['관리자 저장 코드', code], ['안내', '비상용 관리자 코드입니다. 이 시트는 공유하지 마세요.']]);
  }
  logSheet_(ss);
  const site = site_(true);
  Logger.log('준비 완료. 교사 사이트 확인: ' + (site ? '선생님 ' + site.names.length + '명' : '실패'));
}

function ss_() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
}

function logSheet_(ss) {
  let sh = ss.getSheetByName('기록');
  if (!sh) {
    sh = ss.insertSheet('기록');
    sh.getRange('A1:E1').setValues([['시각', '입력한 사람', '항목', '바꾼 것', '내용']]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/* 교사 사이트 Home 에서 접근 코드와 선생님 이름 목록을 읽는다 (값은 로그에 남기지 않음) */
function site_(fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) {
    const c = cache.get('site');
    if (c) return JSON.parse(c);
  }
  try {
    const html = UrlFetchApp.fetch(SITE_HOME, { muteHttpExceptions: true }).getContentText();
    const pin = (html.match(/const PRIVATE_KEY\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '';
    const i = html.indexOf('const TEACHERS'), j = html.indexOf('];', i);
    const names = [];
    if (i >= 0 && j > i) html.slice(i, j).replace(/name:\s*'([^']+)'/g, (m, n) => { names.push(n); return m; });
    if (!pin || !names.length) return null;
    const site = { pin: pin, names: names };
    cache.put('site', JSON.stringify(site), 1800);
    return site;
  } catch (e) {
    return null;
  }
}

function cell_() {
  return ss_().getSheets()[0].getRange('A1');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function read_() {
  const st = JSON.parse(cell_().getValue() || '{}');
  ['cur', 'notes', 'who', 'due', 'meta'].forEach(function (k) { if (!st[k] || typeof st[k] !== 'object') st[k] = {}; });
  return st;
}

function doGet() {
  try {
    return json_({ ok: true, state: read_() });
  } catch (e) {
    return json_({ ok: false, error: String(e) });
  }
}

const KEY_RE = /^\d{2}-\d$/;
const CATS = ['T', 'P', 'X', 'D', 'L'];
const same_ = function (a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); };

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const by = String(body.by || '').trim().slice(0, 20);
    const adminKey = PropertiesService.getScriptProperties().getProperty('WRITE_KEY');
    const isAdmin = !!adminKey && body.key === adminKey;
    let ok = isAdmin;
    if (!ok) {
      let site = site_(false);
      if (site && body.pin !== site.pin) site = site_(true);   // 사이트 코드가 막 바뀐 경우
      if (!site) return json_({ ok: false, error: 'site_unreachable' });
      if (body.pin !== site.pin) return json_({ ok: false, error: 'bad_key' });
      if (site.names.indexOf(by) < 0) return json_({ ok: false, error: 'bad_name' });
      ok = true;
    }
    if (!by) return json_({ ok: false, error: 'bad_name' });
    const canWhoDue = isAdmin || by === OWNER;

    lock.waitLock(10000);
    const st = read_();
    const now = new Date().toISOString();
    const rows = [];
    const patch = body.patch || {};
    Object.keys(patch).slice(0, 80).forEach(function (k) {
      if (!KEY_RE.test(k)) return;
      const p = patch[k] || {};
      const changed = [];
      if ('cat' in p && canWhoDue) {
        const v = CATS.indexOf(p.cat) >= 0 ? p.cat : null;
        if (!same_(st.cur[k], v)) { if (v) st.cur[k] = v; else delete st.cur[k]; changed.push('cat'); }
      }
      if ('note' in p) {
        const v = String(p.note || '').slice(0, 1000);
        if (!same_(st.notes[k] || '', v)) { if (v.trim()) st.notes[k] = v; else delete st.notes[k]; changed.push('note'); }
      }
      if ('who' in p && canWhoDue) {
        const v = (Array.isArray(p.who) ? p.who : []).map(function (x) { return String(x).slice(0, 20); }).slice(0, 12);
        if (!same_(st.who[k] || [], v)) { if (v.length) st.who[k] = v; else delete st.who[k]; changed.push('who'); }
      }
      const mine = st.who[k] || [];
      if ('due' in p && (canWhoDue || mine.indexOf(by) >= 0 || mine.indexOf('교사 전체') >= 0)) {
        const v = /^\d{4}-\d{2}-\d{2}$/.test(p.due || '') ? p.due : '';
        if (!same_(st.due[k] || '', v)) { if (v) st.due[k] = v; else delete st.due[k]; changed.push('due'); }
      }
      if (changed.length) {
        const f = changed.map(function (c) { return FIELD_NAME[c]; });
        const m = (st.meta[k] && !st.meta[k].by) ? st.meta[k] : {};
        changed.forEach(function (c) { m[c] = { by: by, at: now }; });
        st.meta[k] = m;
        rows.push([now, by, k, f.join(', '), changed.indexOf('note') >= 0 ? (st.notes[k] || '(지움)') : '']);
      }
    });
    if (rows.length) {
      st.by = by;
      st.at = now;
      const text = JSON.stringify(st);
      if (text.length > 45000) return json_({ ok: false, error: 'too_large' });
      cell_().setValue(text);
      const sh = logSheet_(ss_());
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
    }
    return json_({ ok: true, state: st, changed: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
