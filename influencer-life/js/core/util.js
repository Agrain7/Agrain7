/* 공용 유틸리티 */
(function (g) {
  const IL = (g.IL = g.IL || {});
  const U = (IL.U = {});
  U.rnd = function () { return Math.random(); };
  U.rr = function (a, b) { return a + Math.random() * (b - a); };
  U.ri = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  U.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  U.gauss = function () { let s = 0; for (let i = 0; i < 4; i++) s += Math.random(); return (s - 2) / 0.58; };
  /* 가중치 선택: wfn(item) → 가중치 */
  U.wpick = function (arr, wfn) {
    let tot = 0; const ws = arr.map(function (x) { const w = Math.max(0, wfn(x)); tot += w; return w; });
    if (tot <= 0) return null;
    let r = Math.random() * tot;
    for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r <= 0) return arr[i]; }
    return arr[arr.length - 1];
  };
  U.shuffle = function (a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  U.comma = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* 한국식 축약: 12,340 → 1.2만 */
  U.fmt = function (n) {
    n = Math.round(n); const a = Math.abs(n);
    if (a < 10000) return U.comma(n);
    if (a < 1e8) { const v = n / 1e4; return (a < 1e6 ? v.toFixed(1).replace(/\.0$/, '') : U.comma(Math.round(v))) + '만'; }
    return (n / 1e8).toFixed(1).replace(/\.0$/, '') + '억';
  };
  U.won = function (n) { return U.fmt(n) + '원'; };
  U.sign = function (n) { return (n >= 0 ? '+' : '') + U.fmt(n); };
  U.fill = function (str, map) { return String(str).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; }); };
  U.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  let uid = 0;
  U.id = function (p) { uid++; return (p || 'x') + Date.now().toString(36) + uid.toString(36) + Math.floor(Math.random() * 1296).toString(36); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
