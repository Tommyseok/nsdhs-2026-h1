/* 학생 정보·수련회 화면 잠금: 카카오로 로그인하고 총무가 승인한 분에게만 화면을 연다.
   <html class="rg-on">가 화면을 가리고 있고, 승인을 확인하면 여기서 푼다. 확인하지 못하면 계속 가린다.
   supabase-js, runners-auth.js 다음에 <body> 맨 앞에서 부른다 */
window.RunnersGate = (function () {
  var open, ready = new Promise(function (ok) { open = ok; });
  var A = window.RunnersAuth, box = document.createElement('main'), page = location.pathname.split('/').pop() || 'students.html';
  box.id = 'rg'; box.className = 'r-wrap'; box.setAttribute('role', 'status');
  box.innerHTML = '<div class="rg-in"><h1></h1><p></p><a class="r-btn r-btn-accent r-btn-block" hidden></a><button class="r-btn r-btn-accent r-btn-block" type="button" hidden>다시 확인</button><a class="r-btn r-btn-soft r-btn-block" href="dashboard.html">Home으로</a></div>';
  var h = box.querySelector('h1'), t = box.querySelector('p'), go = box.querySelector('a'), again = box.querySelector('button');
  document.body.prepend(box);
  var wait;
  function say(title, text, link, retry) {
    clearTimeout(wait);
    h.textContent = title; t.textContent = text; go.hidden = !link; again.hidden = !retry;
    if (link) { go.textContent = link; go.href = 'login.html?next=' + encodeURIComponent(page); }
  }
  async function check() {
    // 대개 금방 끝난다. 안내 글이 번쩍이지 않게 오래 걸릴 때만 보여 준다
    wait = setTimeout(function () { say('확인하고 있어요', '잠시만 기다려 주세요.'); }, 700);
    try {
      var got = await A.client.auth.getSession();
      // 인터넷이 잠깐 끊겨 로그인을 이어가지 못한 것은 로그아웃이 아니다. 다시 확인하게 한다
      if (got.error && got.error.name === 'AuthRetryableFetchError') throw got.error;
      if (!got.data.session) return say('승인받은 선생님만 볼 수 있어요', '이 화면은 카카오로 로그인하고 총무가 승인한 분에게만 보여요.', '카카오로 로그인');
      var me = await A.me();
      if (me.linked && document.documentElement.dataset.need === 'staff' && !(me.admin || me.pastor || me.invite)) return say('관리자만 볼 수 있어요', '국장단·목사·총무만 들어올 수 있는 화면이에요.', '');
      if (me.linked) { clearTimeout(wait); document.documentElement.classList.remove('rg-on'); box.remove(); open(me); return; }
      if (me.pending) return say('승인을 기다리고 있어요', '총무가 승인하면 이 화면을 볼 수 있어요.', '', true);
      say('승인받은 선생님만 볼 수 있어요', '이 카카오 계정은 아직 승인되지 않았어요. 단톡방에 있는 링크로 신청해 주세요.', '로그인 화면으로');
    } catch (e) { console.warn('gate', e); say('확인하지 못했어요', '인터넷을 확인하고 다시 눌러 주세요.', '', true); }
  }
  again.onclick = function () { location.reload(); }; // 로그인 부품이 조금 전 실패를 기억하므로 화면을 새로 연다
  check();
  return {
    ready: ready, // 승인을 확인하면 내 정보와 함께 끝난다
    /* 저장소에 로그인한 선생님으로 요청한다 */
    headers: async function (base) {
      var s = await A.session(); if (!s) throw new Error('login');
      return Object.assign({}, base, { Authorization: 'Bearer ' + s.access_token });
    }
  };
})();
