/* 부트스트랩 */
(function (g) {
  const IL = g.IL, G = IL.G, UI = IL.UI;

  UI.boot = function () {
    UI.closeAllPages();
    if (G.s && G.s.ended) { UI.setup = null; UI.render(); UI.showEnding(G.report(), !!G.s.flags.collapsed); return; }
    UI.render(); UI.syncNotifs(true); UI.drain();
  };

  const save = IL.Store.load();
  UI.setup = { step: 'start' };
  UI.render();
  void save;

  /* 저장해 둔 게시물 사진을 다 읽으면 화면을 한 번 더 그린다 */
  IL.Img.ready.then(function () { if (G.s && !UI.setup) UI.refresh(); });

  /* 앱이 가려지거나 종료될 때 저장 */
  const flush = function () { try { G.save(); } catch (e) { /* 무시 */ } };
  g.document.addEventListener('visibilitychange', function () { if (g.document.visibilityState === 'hidden') flush(); });
  g.addEventListener('pagehide', flush);

  /* 예기치 못한 오류가 나도 진행 데이터는 지킨다 */
  g.addEventListener('error', function () { flush(); });

  /* PWA 서비스 워커 */
  if ('serviceWorker' in g.navigator && /^https?:$/.test(g.location.protocol)) {
    g.addEventListener('load', function () { g.navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시 없이도 동작 */ }); });
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
