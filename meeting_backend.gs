/**
 * 2027 교사총회 결과 공유 — Apps Script 백엔드 (Supabase 대신 임시 사용)
 *
 * - GET  : 현재 결과(JSON)를 돌려줌. 누구나 읽기 가능.
 * - POST : 결과 저장. 스크립트 속성 WRITE_KEY 와 같은 코드를 보낸 경우에만 저장.
 *
 * 저장 코드(WRITE_KEY)는 setup() 이 무작위로 만들어 스크립트 속성과 결과 시트의 '관리자' 탭에만 적는다.
 * 코드를 바꾸려면 스크립트 속성에서 WRITE_KEY 를 지우고 setup() 을 다시 실행한다.
 *
 * 저장 위치: '2027 교사총회 결과' 구글 시트의 첫 탭 A1 칸에 JSON 을 저장한다.
 */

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
    sh.getRange('A1:B2').setValues([['관리자 저장 코드', code], ['안내', '회의 페이지의 [관리자 편집]에서 이 코드를 입력합니다. 이 시트는 공유하지 마세요.']]);
  }
  Logger.log('준비 완료. 저장 코드는 구글 드라이브의 "2027 교사총회 결과" 시트 > 관리자 탭에 있습니다.');
}

function cell_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return SpreadsheetApp.openById(id).getSheets()[0].getRange('A1');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const raw = cell_().getValue() || '{}';
    return json_({ ok: true, state: JSON.parse(raw) });
  } catch (e) {
    return json_({ ok: false, error: String(e) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents || '{}');
    const key = PropertiesService.getScriptProperties().getProperty('WRITE_KEY');
    if (!key || body.key !== key) return json_({ ok: false, error: 'bad_key' });
    const st = body.state || {};
    const state = {
      cur: st.cur || {},
      notes: st.notes || {},
      who: st.who || {},
      due: st.due || {},
      by: String(body.by || '').slice(0, 20),
      at: new Date().toISOString()
    };
    const text = JSON.stringify(state);
    if (text.length > 45000) return json_({ ok: false, error: 'too_large' });
    cell_().setValue(text);
    return json_({ ok: true, state: state });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
