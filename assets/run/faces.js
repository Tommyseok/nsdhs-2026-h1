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
})();
