/* 고등부 선생님 로그인. assets/vendor/supabase-js-2.121.0.js 다음에 부른다.
   중등부 사이트와 브라우저 저장 공간을 함께 쓰므로 저장 이름을 따로 쓴다 */
window.RunnersAuth = (function () {
  var URL_BASE = 'https://hycwzggbgnimuuhporwf.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5Y3d6Z2diZ25pbXV1aHBvcndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0NTQzMTAsImV4cCI6MjA5NDAzMDMxMH0.NeypbxUYf5xoBagDBUPvhit3UOp6k_-_SN32JGgbEJg';
  var client = supabase.createClient(URL_BASE, ANON, { auth: { storageKey: 'nsdhs-hs-auth', flowType: 'pkce', detectSessionInUrl: false, persistSession: true, autoRefreshToken: true } });
  async function rpc(name, args) {
    var r = await client.rpc(name, args || {});
    if (r.error) { var e = new Error(r.error.message || 'rpc'); e.code = r.error.code; throw e; }
    return r.data;
  }
  async function session() { var r = await client.auth.getSession(); return r.data.session; }
  return {
    client: client, rpc: rpc, session: session,
    me: function () { return rpc('hs_me'); },
    signIn: async function () {
      var r = await client.auth.signInWithOAuth({ provider: 'custom:kakao', options: { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'login.html' } });
      if (r.error) throw r.error;
    },
    signOut: function () { return client.auth.signOut({ scope: 'local' }); }
  };
})();
