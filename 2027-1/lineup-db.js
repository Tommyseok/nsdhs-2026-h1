/* ============================================================
 * 라인업 저장소 — 편성 초안 · 단계 상태 · 교사 지망
 * lineup-studio / lineup-apply / lineup-board 가 같이 쓴다.
 *
 * LINEUP_BACKEND
 *   'supabase' : Supabase 2027 전용 테이블 (lineup27_drafts / lineup27_stages / lineup27_applications / lineup27_teachers)
 *                2026 기록(lineup_*)과 섞이지 않게 따로 둔다. 권한은 DB 트리거가 이름으로 확인 (국장단 · 1단계는 석준원)
 *   'gas'      : 개인 Gmail Apps Script(lineup_backend.gs) + 구글 시트 (2026-12 Supabase 정지 때 임시로 쓴 것)
 * ============================================================ */
const LINEUP_BACKEND = 'supabase';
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
    const t = await r.text();
    if (!r.ok) {
      let m = '', d = '';
      try { const j = JSON.parse(t); m = j.message || ''; d = j.details || ''; } catch (_) {}
      if (m === 'keep_apart') { const e = new Error(m); e.pair = d.split(','); throw e; }   // 같은 반에 넣을 수 없는 학생. 이름은 저장소가 알려 준다
      throw new Error(/^(owner_only|admin_only)$/.test(m) ? m : 'supabase ' + r.status);
    }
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
  const me = () => localStorage.getItem('mock_teacher') || '';
  const T = { d: '/lineup27_drafts', s: '/lineup27_stages', a: '/lineup27_applications', t: '/lineup27_teachers' };
  const appOut = r => Object.assign({}, r.data || {}, { teacher: r.teacher, updated_at: r.updated_at });
  const S = {
    listDrafts: () => sb(T.d + '?active=eq.true&select=id,name,status,updated_at,updated_by&order=updated_at.desc'),
    listDraftsFull: () => sb(T.d + '?active=eq.true&select=id,name,status,data,updated_at&order=updated_at.desc'),
    getDraft: async id => ((await sb(T.d + '?id=eq.' + encodeURIComponent(id) + '&active=eq.true&select=*')) || [])[0] || null,
    getFinal: async id => ((await sb(id
      ? T.d + '?id=eq.' + encodeURIComponent(id) + '&select=id,name,status,data,updated_at'
      : T.d + '?active=eq.true&status=eq.final&select=id,name,status,data,updated_at&order=updated_at.desc&limit=1')) || [])[0] || null,
    saveDraft: async (row, base) => {
      const id = String(row.id || ''), t = now();
      const v = { name: String(row.name || '').slice(0, 60), data: row.data || {}, updated_by: me(), updated_at: t };
      if (base) {
        const hit = await sb(T.d + '?id=eq.' + encodeURIComponent(id) + '&active=eq.true&updated_at=eq.' + encodeURIComponent(base) + '&select=id',
          { method: 'PATCH', headers: Object.assign({ 'Prefer': 'return=representation' }, SBH()), body: JSON.stringify(v) });
        return hit && hit.length ? { id, updated_at: t } : null;
      }
      await sb(T.d, { method: 'POST', headers: minimal(), body: JSON.stringify(Object.assign({ id, status: 'draft', active: true }, v)) });
      return { id, updated_at: t };
    },
    setFinal: async id => {
      const by = me(), t = now();
      // 새 발행이 막히면 지금 발행본이 그대로 남도록 새것을 먼저 올린다
      await sb(T.d + '?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: minimal(), body: JSON.stringify({ status: 'final', updated_by: by, updated_at: t }) });
      await sb(T.d + '?status=eq.final&id=neq.' + encodeURIComponent(id), { method: 'PATCH', headers: minimal(), body: JSON.stringify({ status: 'draft', updated_by: by }) });
      return t;
    },
    getStages: () => sb(T.s + '?select=key,status'),
    setStage: async (key, status) => {
      await sb(T.s + '?on_conflict=key', { method: 'POST', headers: minimal('resolution=merge-duplicates'),
        body: JSON.stringify({ key: String(key), status, updated_by: me(), updated_at: now() }) });
      return true;
    },
    getApps: async () => ((await sb(T.a + '?active=eq.true&select=*')) || []).map(appOut),
    getMyApp: async () => { const r = ((await sb(T.a + '?teacher=eq.' + encodeURIComponent(me()) + '&active=eq.true&select=*')) || [])[0]; return r ? appOut(r) : null; },
    saveApp: async row => {
      const t = now(), by = me();
      const data = Object.assign({}, row || {}, { teacher: by, updated_at: t });
      await sb(T.a + '?on_conflict=teacher', { method: 'POST', headers: minimal('resolution=merge-duplicates'),
        body: JSON.stringify({ teacher: by, data, active: true, updated_at: t }) });
      return true;
    },
    listTeachers: async () => ((await sb(T.t + '?select=name&order=added_at.asc')) || []).map(r => r.name),
    addTeacher: async (name, role) => {
      const n = String(name || '').trim();
      if (!/^[가-힣]{2,4}$/.test(n)) throw new Error('bad_name');
      await sb(T.t + '?on_conflict=name', { method: 'POST', headers: minimal('resolution=ignore-duplicates'),
        body: JSON.stringify({ name: n, role: String(role || '2027 교사').slice(0, 30), added_by: me(), added_at: now() }) });
      return true;
    },
  };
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
    keep_apart: '같은 반에 넣을 수 없는 학생이 있습니다. 이유는 목사님과 총무에게 문의해 주세요',
  })[m] || m;
}
