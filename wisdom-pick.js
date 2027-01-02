/* 生活智慧：每天挑一則（首頁和生活智慧頁都用這個，挑出來的才會一樣）
 * - 同一天挑到的都一樣；全部輪過一次才會重複
 * - 標 ☆ 的會出現兩次，比較常看到
 * - 「換一則」會記在這支手機（wisdom-skip），首頁也會跟著換
 */
(function () {
  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function dayNo(d) { return Math.floor(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5); }
  function skipOf(day) {
    try { var s = JSON.parse(localStorage.getItem('wisdom-skip') || 'null'); return s && s.d === day ? +s.k || 0 : 0; } catch (e) { return 0; }
  }
  function at(es, n) {
    var L = [];
    es.forEach(function (e) { L.push([e.id, 0]); if (e.star) L.push([e.id, 1]); });
    if (!L.length) return null;
    var cy = Math.floor(n / L.length);
    L.sort(function (a, b) { return (hash(a[0] + '|' + a[1] + '|' + cy) - hash(b[0] + '|' + b[1] + '|' + cy)) || (a[0] < b[0] ? -1 : 1); });
    var id = L[((n % L.length) + L.length) % L.length][0];
    for (var i = 0; i < es.length; i++) if (es[i].id === id) return es[i];
    return null;
  }
  // 今天這一則（k = 按了幾次「換一則」）
  window.wisdomPick = function (es, day, k) {
    es = (es || []).filter(function (e) { return e && e.id && String(e.tx || '').trim(); });
    if (!es.length) return null;
    if (k == null) k = skipOf(day);
    var base = dayNo(day), e = at(es, base);
    // 換一則：每按一次就跳到另一輪裡找一則「跟現在不一樣的」（不影響之後每天的輪替）
    for (var j = 1, t = 1; j <= k && t < 400; t++) {
      var x = at(es, base + 7919 * t);
      if (x && x.id !== e.id) { e = x; j++; }
    }
    return e;
  };
  window.wisdomSkip = function (day) {
    var k = skipOf(day) + 1;
    try { localStorage.setItem('wisdom-skip', JSON.stringify({ d: day, k: k })); } catch (e) {}
    return k;
  };
})();
