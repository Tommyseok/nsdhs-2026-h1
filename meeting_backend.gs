/**
 * 2027 교사총회 결과 공유 — Apps Script 백엔드 (Supabase 대신 임시 사용)
 *
 * - GET  : 현재 결과(JSON)를 돌려줌. 누구나 읽기 가능.
 * - POST : 결과 저장. 스크립트 속성 WRITE_KEY 와 같은 코드를 보낸 경우에만 저장.
 *
 * 저장 코드는 이 파일에 적지 않는다. Apps Script 편집기 → 프로젝트 설정 → 스크립트 속성에서
 * WRITE_KEY 를 직접 만든다. (배포 방법: project/active/2027-ministry-meeting/apps-script-setup.md)
 *
 * 저장 위치: 처음 setup() 을 실행하면 '2027 교사총회 결과' 구글 시트를 만들고 A1 칸에 JSON 을 저장한다.
 */

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHEET_ID')) {
    const ss = SpreadsheetApp.create('2027 교사총회 결과');
    ss.getSheets()[0].getRange('A1').setValue('{}');
    props.setProperty('SHEET_ID', ss.getId());
  }
  Logger.log('SHEET_ID = ' + props.getProperty('SHEET_ID'));
  if (!props.getProperty('WRITE_KEY')) Logger.log('스크립트 속성에 WRITE_KEY 를 추가해 주세요.');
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
