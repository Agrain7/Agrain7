/* 부트스트랩 */
(function (g) {
  const IL = g.IL, G = IL.G, UI = IL.UI;

  (function stripDraftEmoji() {
    const re = /\s*\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/gu, D = IL.D;
    const clean = function (o) { Object.keys(o).forEach(function (k) { if (Array.isArray(o[k])) o[k] = o[k].map(function (x) { return typeof x === 'string' ? x.replace(re, '') : x; }); else if (o[k] && typeof o[k] === 'object') clean(o[k]); }); };
    [D.dmCanned, D.rivalDrafts, D.myReplies].forEach(function (o) { if (o) clean(o); });
  })();

  UI.boot = function () {
    UI.closeAllPages();
    if (G.s && G.s.ended) { UI.setup = null; UI.render(); UI.showEnding(G.report(), !!G.s.flags.collapsed); return; }
    /* 앱을 꺼 둔 동안 들어온 반응 따라잡기 */
    if (G.s && G.rolling() && G.s.savedAt) { const h = (Date.now() - G.s.savedAt) / 1000 / IL.CONFIG.secondsPerGameHour; if (h > 0.02) { G.tickRoll(Math.min(G.ROLL_HOURS, h)); G.save(); } }
    UI.render(); UI.syncNotifs(true); UI.drain();
  };

  /* 실시간 반응: 게시 후 몇 초마다 조금씩 반응이 들어오고 알림이 뜬다 */
  const TICK = 4; let ticks = 0;
  setInterval(function () {
    if (!G.s || UI.setup || G.s.ended || g.document.hidden || UI.$('.live') || UI.$('.ending') || !G.rolling()) return;
    G.tickRoll(TICK / IL.CONFIG.secondsPerGameHour);
    if (++ticks % 6 === 0 || !G.rolling()) G.save();
    UI.syncNotifs(); UI.renderTabbar();
    /* 입력 중이거나 창이 떠 있을 땐 화면을 다시 그리지 않는다 */
    const ae = g.document.activeElement, typing = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
    if (!typing && !UI.modalOpen() && !UI.$('.result')) {
      const top = UI.stack[UI.stack.length - 1];
      if (top) { if (top.name === 'post' || top.name === 'studio') UI.renderPage(top); }
      else if (UI.tab === 'home' && G.rolling()) {
        /* 피드를 통째로 다시 그리면 스크롤과 터치가 끊기므로 숫자와 진행 막대만 고친다 */
        const hf = UI.$('#heroF'); if (hf && UI.prevF !== G.s.f) { UI.count(hf, UI.prevF == null ? G.s.f : UI.prevF, G.s.f, 700); UI.prevF = G.s.f; }
        const rp = G.s.posts.find(function (p) { return p.roll; }), bar = UI.$('.rollbar .bar > i');
        if (rp && bar) bar.style.width = Math.round((1 - G.rollLeft(rp) / rp.roll.h) * 100) + '%'; else UI.refresh();
      } else if (UI.tab === 'home') UI.refresh();
    }
    /* 다른 화면을 보고 있거나 입력 중이면 끼어드는 팝업은 미룬다(업적·논란만 처리) */
    UI.drain(UI.stack.length > 0 || typing || UI.tab === 'create');
  }, TICK * 1000);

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
