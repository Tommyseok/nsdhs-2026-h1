/* 사진 없는 학생의 얼굴 그림. 반 명단 순서대로 하나씩 나눠 줘서 서로 겹치지 않고, 어느 페이지에서나 같은 얼굴이 나온다.
   RunFaces.url(이름, [[이름, '여'|'남'], ...]) — 명단은 CELL_STUDENTS 순서 */
(function () {
  var map = null, MAX = { f: 56, m: 40 };
  var NONE = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#E9EFF2"/><circle cx="32" cy="25" r="11" fill="#B4C1C9"/><path d="M13 58c0-11 8.5-18 19-18s19 7 19 18z" fill="#B4C1C9"/></svg>');
  window.RunFaces = { url: function (name, roster) {
    if (!map) {
      map = {}; var n = { f: 0, m: 0 };
      roster.forEach(function (s) { var g = s[1] === '여' ? 'f' : s[1] === '남' ? 'm' : ''; if (g) map[s[0]] = g + String(n[g]++ % MAX[g]).padStart(2, '0'); });
    }
    return map[name] ? 'assets/run/faces/' + map[name] + '.webp' : NONE;
  } };
  // 명단 없이: RunFaces.by(이름, 성별). 아래 표의 열쇠는 이름을 바꿔 적은 값이다
  var T = {"9e8c35d0":"f00","4cbdd79a":"f01","69c809ae":"f02","4b2a0728":"m00","729189c7":"f03","a960a26a":"f04","d6a7e8c1":"f05","b3269b23":"f06","ccc57d89":"m01","a62e2006":"m02","6868db70":"m03","dca4dcc4":"f07","a26e88ea":"m04","9359365f":"f08","a4991534":"m05","a50be6da":"f09","4525674c":"m06","d59651e3":"f10","752b419a":"m07","164cb1a6":"f11","7c8445df":"m08","90f27795":"f12","73aaf90d":"f13","f07bbe18":"m09","f427afaf":"f14","ac368f6a":"f15","fa61dcf8":"f16","f7aa54f5":"f17","6269c241":"m10","79094e5d":"f18","204c5b49":"f19","497baab1":"m11","7f89c3bc":"m12","973d0270":"m13","f7b2084e":"m14","1d4d7c5":"m15","b22a2b44":"m16","33d5070d":"f20","fe1e636b":"f21","c25088d3":"m17","7016d96":"f22","c8e1eed9":"f23","ac4e46a9":"m18","9d07668b":"f24","38a934c":"m19","16290871":"m20","4a8dcc2":"f25","cb35e08d":"f26","83ffbff1":"f27","412654ae":"f28","28ad1f7f":"m21","72bf0721":"m22","c0d47186":"m23","9e48e860":"m24","f65379bc":"m25","3d780b0a":"m26","b0759c8a":"f29","558df2f":"f30","14e1f4ff":"f31","8a618eb0":"m27","74712160":"f32","7a0ef917":"f33","b5900a9c":"m28","4d338c9f":"m29","eaa50b6e":"m30","7ea12ffc":"f34","abe602cc":"m31","596ed5f3":"f35","21349f80":"f36","2634a633":"f37","569a52f3":"m32","a86041ff":"f38","4d0e6b8":"m33","5a55d09a":"m34","281fa1a7":"m35","b50dce60":"f39","8c70d31d":"m36","17e49809":"f40","eb372361":"f41","584dc523":"f42","6f4f71c2":"f43","2f440fb1":"f44","a76efd27":"f45","27b7026d":"f46","b6010bd9":"m37"};
  function hash(s) { var v = 0x811c9dc5, b = new TextEncoder().encode(s); for (var i = 0; i < b.length; i++) v = Math.imul(v ^ b[i], 0x01000193) >>> 0; return v; }
  window.RunFaces.by = function (name, gender) {
    var v = hash(String(name || '')), k = T[v.toString(16)], g = gender === '여' ? 'f' : gender === '남' ? 'm' : '';
    if (!k && g) k = g + String(v % MAX[g]).padStart(2, '0');
    return k ? 'assets/run/faces/' + k + '.webp' : NONE;
  };
})();
