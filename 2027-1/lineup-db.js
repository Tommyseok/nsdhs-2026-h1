/* ============================================================
 * 라인업 저장소 — 편성 초안 · 단계 상태 · 교사 지망
 * lineup-studio / lineup-apply / lineup-board 가 같이 쓴다.
 *
 * LINEUP_BACKEND
 *   'gas'      : 개인 Gmail Apps Script(lineup_backend.gs) + 구글 시트 (Supabase 정지 중 임시)
 *   'supabase' : 기존 Supabase 테이블 (lineup_drafts / lineup_stages / lineup_applications)
 * 'gas' 는 요청마다 사이트 접근 코드와 로그인한 선생님 이름을 보내고, 서버가 확인한다.
 * ============================================================ */
const LINEUP_BACKEND = 'gas';
const LINEUP_GAS_URL = 'https://script.google.com/macros/s/AKfycbwt3TS_R7X1FRP1xScPfXzRbC8tiDaOnlme3n6Wmoq0wWxkShmHn2vN_rirNiETm1tudA/exec';   // Apps Script 웹 앱 배포 URL (…/exec). 비어 있으면 저장소 연결 전 상태
const LINEUP_TERM = '2027-1';

const LDB = (function () {
  const SB = 'https://hycwzggbgnimuuhporwf.supabase.co/rest/v1';
  const SBH = () => { const k = (typeof ANON !== 'undefined') ? ANON : ''; return { 'apikey': k, 'Authorization': 'Bearer ' + k, 'Content-Type': 'application/json' }; };
  const now = () => new Date().toISOString();

  async function gas(action, args) {
    if (!LINEUP_GAS_URL) throw new Error('not_configured');
    const body = Object.assign({
      action,
      pin: localStorage.getItem('access_pin') || '',
      by: localStorage.getItem('mock_teacher') || '',
    }, args || {});
    const r = await fetch(LINEUP_GAS_URL, { method: 'POST', body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'error');
    return j.result;
  }
  async function sb(path, opt) {
    const r = await fetch(SB + path, Object.assign({ headers: SBH() }, opt || {}));
    if (!r.ok) throw new Error('supabase ' + r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const minimal = extra => Object.assign({ 'Prefer': 'return=minimal' + (extra ? ',' + extra : '') }, SBH());

  const G = {
    listDrafts: () => gas('list_drafts'),
    listDraftsFull: () => gas('list_drafts', { full: true }),
    getDraft: id => gas('get_draft', { id }),
    getFinal: id => gas('get_final', { id: id || '' }),
    saveDraft: row => gas('save_draft', { row }),
    setFinal: id => gas('set_final', { id }),
    getStages: () => gas('get_stages'),
    setStage: (key, status) => gas('set_stage', { key, status }),
    getApps: () => gas('get_apps'),
    getMyApp: () => gas('get_my_app'),
    saveApp: row => gas('save_app', { row }),
    listTeachers: () => gas('list_teachers'),
    addTeacher: (name, role) => gas('add_teacher', { name, role }),
  };
  const S = {
    listDrafts: () => sb('/lineup_drafts?active=eq.true&select=id,name,status,updated_at,updated_by&order=updated_at.desc'),
    listDraftsFull: () => sb('/lineup_drafts?active=eq.true&select=id,name,status,data,updated_at&order=updated_at.desc'),
    getDraft: async id => ((await sb('/lineup_drafts?id=eq.' + encodeURIComponent(id) + '&select=*')) || [])[0] || null,
    getFinal: async id => ((await sb(id
      ? '/lineup_drafts?id=eq.' + encodeURIComponent(id) + '&select=name,data'
      : '/lineup_drafts?active=eq.true&status=eq.final&select=name,data&order=updated_at.desc&limit=1')) || [])[0] || null,
    saveDraft: row => sb('/lineup_drafts?on_conflict=id', { method: 'POST', headers: minimal('resolution=merge-duplicates'), body: JSON.stringify(row) }),
    setFinal: async id => {
      const by = localStorage.getItem('mock_teacher') || '';
      await sb('/lineup_drafts?status=eq.final', { method: 'PATCH', headers: minimal(), body: JSON.stringify({ status: 'draft' }) });
      await sb('/lineup_drafts?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: minimal(), body: JSON.stringify({ status: 'final', updated_by: by, updated_at: now() }) });
    },
    getStages: () => sb('/lineup_stages?select=key,status'),
    setStage: (key, status) => sb('/lineup_stages?key=eq.' + encodeURIComponent(key), { method: 'PATCH', headers: minimal(),
      body: JSON.stringify({ status, updated_by: localStorage.getItem('mock_teacher') || '', updated_at: now() }) }),
    getApps: () => sb('/lineup_applications?active=eq.true&select=*'),
    getMyApp: async () => ((await sb('/lineup_applications?teacher=eq.' + encodeURIComponent(localStorage.getItem('mock_teacher') || '') + '&active=eq.true&select=*')) || [])[0] || null,
    saveApp: row => sb('/lineup_applications?on_conflict=teacher', { method: 'POST', headers: minimal('resolution=merge-duplicates'), body: JSON.stringify(row) }),
  };
  S.listTeachers = async () => [];
  S.addTeacher = async () => { throw new Error('admin_only'); };
  const api = LINEUP_BACKEND === 'supabase' ? S : G;
  api.ready = () => LINEUP_BACKEND === 'supabase' || !!LINEUP_GAS_URL;
  api.backend = LINEUP_BACKEND;
  return api;
})();

function ldbErrorText(e) {
  const m = String((e && e.message) || e);
  return ({
    not_configured: '저장소가 아직 연결되지 않았습니다 (Apps Script URL 설정 전)',
    bad_key: '접근 코드가 맞지 않습니다. 다시 로그인해 주세요',
    bad_name: '선생님 명단에 없는 이름입니다',
    admin_only: '교육국장단만 할 수 있습니다',
    owner_only: '이 단계는 담당자만 확정하거나 취소할 수 있습니다',
    site_unreachable: '교사 사이트를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요',
    too_large: '초안이 너무 큽니다',
    not_found: '초안을 찾을 수 없습니다',
  })[m] || m;
}
