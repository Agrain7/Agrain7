/* 팝업 큐 처리: 이벤트, 논란 대응, 해금, 등급 상승, 업적, 여론 반전, 엔딩 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;
  let draining = false;

  /* light=true면 업적 토스트처럼 흐름을 끊지 않는 팝업만 처리한다(게시물을 읽는 중일 때) */
  UI.drain = async function (light) {
    if (draining || !G.s) return;
    draining = true;
    try {
      while (G.s && G.s.queue.length) {
        if (UI.$('.result') || UI.$('.live') || UI.$('.ending')) break;
        if (light && G.s.queue[0].kind !== 'ach' && G.s.queue[0].kind !== 'crisis') break;
        const p = G.s.queue.shift();
        await handle(p);
        G.save();
      }
    } finally { draining = false; }
    if (G.s && !UI.setup && !UI.$('.ending')) { UI.refresh(); UI.syncNotifs(); }
  };

  async function handle(p) {
    if (p.kind === 'ach') {
      const a = D.achievements.find(function (x) { return x.id === p.id; });
      IL.Sfx.play('ach'); UI.toast('업적 달성! ' + a.name + ' · 칭호 "' + a.title + '"', 'ach', a.emoji);
      return UI.wait(500);
    }
    if (p.kind === 'level') {
      const lv = D.levels[p.idx], unl = [];
      while (G.s.queue.length && G.s.queue[0].kind === 'unlock') unl.push(G.s.queue.shift());
      IL.Sfx.play('ach'); UI.confetti(); IL.Sfx.vibe([40, 30, 80]);
      return UI.alert({ icon: lv.emoji, title: '등급 상승! ' + lv.name, desc: G.plat().unit + ' ' + U.fmt(lv.min) + '명을 돌파했어요.', html: unlockHtml(unl), btn: '좋아요!' });
    }
    if (p.kind === 'unlock') {
      const unl = [p];
      while (G.s.queue.length && G.s.queue[0].kind === 'unlock') unl.push(G.s.queue.shift());
      IL.Sfx.play('up');
      return UI.alert({ icon: '🔓', title: '새 기능 해금!', html: unlockHtml(unl) });
    }
    if (p.kind === 'viral') {
      const post = G.post(p.id); if (!post || !post.viral) return;
      const v = post.viral;
      UI.flash(); IL.Sfx.play(v.neg ? 'bad' : 'viral'); IL.Sfx.vibe([60, 40, 120]);
      if (!v.neg) UI.confetti(['🔥', '🚀', '✨'], 14 + v.tier * 6);
      return UI.modal('<div class="viralbox' + (v.neg ? ' neg' : '') + '" style="margin:0 0 14px"><div class="k">' + (v.tier >= 3 ? '실시간 인기 게시물 진입!' : '속보! 게시물이 바이럴을 탔습니다!') + '</div><h3 style="color:#fff">' + v.emoji + ' ' + esc(v.head) + '</h3><div style="font-size:14px;opacity:.95">' + esc(v.msg) + '</div><div class="chips" style="margin-top:10px"><span class="chip">' + esc(v.kind) + '</span><span class="chip">' + v.tier + '단계 · ' + v.name + '</span></div></div>' +
        '<p class="desc">"' + esc(post.title) + '"\n지금 조회수 ' + U.fmt(post.views) + '회. 반응이 폭발적으로 늘고 있어요.</p><div class="btns"><button class="btn ghost" data-a="m" data-v="no">닫기</button><button class="btn" data-a="m" data-v="go">게시물 보기</button></div>', { center: true, dismiss: false })
        .then(function (r) { if (r === 'go') UI.open('post', { id: post.id }); });
    }
    if (p.kind === 'recap') {
      const r = p.r, P = G.plat();
      IL.Sfx.play('pop');
      return UI.modal('<div class="tiny center">' + r.day + '일차 정산</div><h3 class="center" style="margin-top:2px">' + (r.gain > 0 ? '오늘도 성장했어요' : r.gain < 0 ? '쉽지 않은 하루였어요' : '조용한 하루였어요') + '</h3>' +
        '<div class="statrow"><div><b class="' + (r.gain >= 0 ? 'pos' : 'neg') + '">' + U.sign(r.gain) + '</b><span>' + P.unit + '</span></div><div><b>' + U.fmt(r.views) + '</b><span>조회</span></div><div><b>' + U.won(r.money) + '</b><span>수익</span></div></div>' +
        (r.best ? '<div class="card" style="background:var(--soft);box-shadow:none"><div class="tiny">오늘의 대표 게시물 · 조회 ' + U.fmt(r.bestViews) + '</div><div class="bold" style="margin-top:2px">' + esc(r.best) + '</div>' + (r.cmt ? '<div class="sub" style="margin-top:8px">베스트 댓글 · ' + esc(r.cmt.nick) + '<br>"' + esc(r.cmt.text) + '"</div>' : '') + '</div>' : '') +
        '<div class="card" style="background:var(--soft);box-shadow:none"><b>내일은</b>' + r.next.map(function (x) { return '<div style="margin-top:6px;font-size:14px">' + esc(x) + '</div>'; }).join('') + '</div><button class="btn" data-a="m">내일도 달려 보자</button>', { center: true, dismiss: false });
    }
    if (p.kind === 'starter') {
      const sp = D.iap.find(function (x) { return x.id === 'starter'; });
      return UI.modal('<div class="ico">🎒</div><h3 class="center">좋은 출발이에요!</h3><p class="desc center">첫 성과를 낸 크리에이터를 위한 스타터 팩이에요.\n다이아 60개와 게임머니 100만 원으로 장비부터 갖춰 보세요.\n한 번만 살 수 있어요.</p><div class="btns col"><button class="btn" data-a="m" data-v="buy">' + U.comma(sp.price) + '원으로 받기</button><button class="btn ghost" data-a="m" data-v="no">괜찮아요</button></div>' + (IL.CONFIG.simulatedPayment ? '<p class="tiny center" style="margin-top:10px">테스트 결제 — 실제 청구 없음. 이 안내는 다시 뜨지 않아요.</p>' : ''), { center: true, dismiss: false })
        .then(function (v) { if (v !== 'buy') return; return IL.Pay.buy('starter').then(function (ok) { if (ok) { IL.Sfx.play('ach'); UI.toast('스타터 팩 구매 완료!', '', '🎒'); } }); });
    }
    if (p.kind === 'fanname') return UI.askFandom(true);
    if (p.kind === 'event') return eventPopup(p);
    if (p.kind === 'crisis') { if (G.s.crisis && !G.s.crisis.responded) { IL.Sfx.play('bad'); IL.Sfx.vibe([100, 60, 100]); return UI.showCrisis(); } return; }
    if (p.kind === 'reversal') {
      IL.Sfx.play('viral'); UI.confetti(['🔄', '✨', '💖', '🎉']);
      return UI.alert({ icon: '🔄', title: '여론 반전!', desc: '논란이 사실이 아닌 것으로 밝혀졌어요.\n욕하던 사람들이 사과 댓글을 달고, 떠났던 사람들이 돌아옵니다.', html: '<div class="fxlist" style="justify-content:center"><span class="chip good">' + G.plat().unit + ' +' + U.fmt(p.back) + '명</span><span class="chip good">호감도 ↑</span><span class="chip good">신뢰도 ↑</span></div>' });
    }
    if (p.kind === 'celeb') {
      IL.Sfx.play('viral'); UI.confetti(['💎', '🎉', '👑', '✨', '🌟'], 50);
      const ok = await UI.confirm({ icon: '💎', title: '100만 달성! 셀럽 등극', desc: '팔로워 0명에서 시작한 계정이\n드디어 100만 명의 사랑을 받게 됐어요.\n\n여기서 엔딩을 볼 수도 있고,\n계속해서 인플루언서 인생을 이어갈 수도 있어요.', yes: '엔딩 보기', no: '계속 플레이' });
      if (ok) UI.showEnding(G.finish());
      return;
    }
    if (p.kind === 'ending') { UI.showEnding(G.finish(), true); }
  }
  function unlockHtml(list) {
    if (!list.length) return '';
    return '<div class="card" style="background:var(--soft);box-shadow:none">' + list.map(function (u) { return '<div class="kv" style="display:block"><b>🔓 ' + esc(u.name) + '</b><div class="tiny">' + esc(u.desc) + '</div></div>'; }).join('') + '</div>';
  }

  async function eventPopup(p) {
    const d = G.eventData(p);
    IL.Sfx.play('notif');
    const idx = await UI.choose({ icon: d.icon, tag: p.src === 'rival' ? '라이벌 이벤트' : '라이프 이벤트', title: d.title, desc: d.desc, html: d.rival ? '<div class="row" style="margin-bottom:12px">' + UI.av(Object.assign({ npc: 1 }, d.rival), 'sm') + '<span class="tiny">@' + d.rival.nick + ' · ' + U.fmt(G.s.rivals[d.rival.id].f) + '명 · ' + d.rival.style + '</span></div>' : '', choices: d.choices });
    const res = G.resolveEvent(p, idx);
    IL.Sfx.play(res.effects.some(function (e) { return e.bad; }) ? 'bad' : 'pop');
    return UI.alert({ icon: res.win ? '✨' : '😵', title: res.win ? '결과' : '이런…', desc: res.text, html: UI.fxChips(res.effects) });
  }

  /* 논란 대응 */
  UI.showCrisis = async function () {
    const d = G.crisisData(); if (!d) return;
    const s = G.s, c = d.c;
    const status = '<div class="card" style="background:#fff0f1;box-shadow:none"><div class="bold" style="margin-bottom:4px">현재 상황</div><div class="kv"><span>' + G.plat().unit + '</span><b>' + U.comma(s.f) + '명</b></div><div class="kv"><span>논란 열기</span><b class="neg">' + Math.round(Math.max(0, c.heat)) + ' / 100</b></div><div class="kv"><span>지금까지 이탈</span><b class="neg">' + (c.lost ? '-' : '') + U.comma(c.lost) + '명</b></div><div class="kv"><span>심각도</span><b>' + '🔥'.repeat(c.sev) + '</b></div></div>' +
      '<div class="card" style="background:var(--soft);box-shadow:none">💭 <b>내 속마음</b><div class="sub" style="margin-top:4px;color:#5a5370">' + esc(d.hint) + '</div></div>';
    if (c.responded) {
      const r = D.responses.find(function (x) { return x.id === c.resp; });
      return UI.alert({ icon: '🚨', title: d.title, desc: d.desc, html: status + '<p class="desc">이미 "' + r.name + '"(으)로 대응했어요. 시간이 지나면 가라앉습니다.\n입장문 콘텐츠나 해명 라이브로 더 빨리 진정시킬 수 있어요.</p>', center: false });
    }
    const idx = await UI.choose({ icon: '🚨', tag: '논란 발생! · ' + d.kind, tagCls: 'bad', title: d.title, desc: d.desc, html: status + '<button class="btn line sm" style="width:100%;margin-bottom:12px" data-a="crisisgem">🧯 위기관리 컨설팅으로 열기 -40 · 💎 40 (보유 ' + (s.gems || 0) + ')</button><div class="bold" style="margin-bottom:8px">어떻게 대응할까요?</div>', choices: D.responses.map(function (r) { return r.emoji + ' ' + r.name; }), later: '조금 더 지켜본다 (나중에 대응)' });
    if (idx < 0 || isNaN(idx)) { UI.toast('홈의 빨간 배너에서 언제든 대응할 수 있어요'); return; }
    const res = G.respondCrisis(D.responses[idx].id);
    if (!res) return;
    IL.Sfx.play(res.tier === 0 ? 'up' : res.tier === 2 ? 'bad' : 'pop');
    if (res.tier === 0) UI.confetti(['🕊️', '✨', '💖'], 14);
    return UI.alert({ icon: ['🕊️', '😮‍💨', '🔥'][res.tier], title: ['대응 대성공!', '무난하게 넘어갔어요', '상황이 악화됐어요…'][res.tier], desc: res.text, html: UI.fxChips(res.effects) + (res.resolved ? '<p class="desc center">논란이 마무리됐어요.</p>' : '<p class="tiny center" style="margin-bottom:12px">남은 열기 ' + Math.round(G.s.crisis ? G.s.crisis.heat : 0) + ' — 시간이 지나면 가라앉아요.</p>') });
  };
  UI.on('crisisgem', function () {
    const r = G.spendGems('gs_calm');
    if (r.error) { UI.toast(r.error === '다이아가 부족해요' ? '다이아가 부족해요. 스토어에서 모을 수 있어요' : r.error); return; }
    IL.Sfx.play('coin'); UI.toast('전문가가 붙어 열기가 한풀 꺾였어요', '', '🧯'); UI.closeModal(-1);
  });
  UI.on('crisis', function () { UI.showCrisis().then(function () { UI.afterAction(); }); });

  /* 엔딩 화면 */
  UI.showEnding = function (r, forced) {
    const old = UI.$('.ending'); if (old) old.remove();
    UI.closeAllPages(); UI.closeModal();
    const e = r.ending, P = G.plat(), s = G.s;
    const el = g.document.createElement('div'); el.className = 'ending';
    const meta = IL.Store.meta();
    el.innerHTML = '<div class="etop"><span class="ee">' + e.emoji + '</span><div class="k">ENDING · ' + e.type + '</div><h1>' + e.name + '</h1><div style="opacity:.85;font-size:14px">' + esc(s.profile.nick) + ' · ' + P.name + ' · ' + r.days + '일간의 기록</div></div>' +
      '<div class="card"><p class="story">' + esc(e.text) + '</p></div>' +
      '<div class="sec-title">최종 성적표</div><div class="numgrid"><div><b>' + U.fmt(r.f) + '</b><span>최종 ' + P.unit + '</span></div><div><b>' + U.fmt(r.views) + '</b><span>누적 조회수</span></div><div><b>' + U.won(r.money) + '</b><span>누적 수익</span></div><div><b>' + r.virals + '회</b><span>바이럴 성공</span></div><div><b>' + r.contros + '회</b><span>논란</span></div><div><b>' + r.ach + ' / ' + r.achTotal + '</b><span>획득 업적</span></div><div><b style="font-size:16px">' + r.type + '</b><span>최종 계정 성향</span></div><div><b style="font-size:16px">' + e.type + '</b><span>인플루언서 유형</span></div></div>' +
      '<div class="sec-title">걸어온 길</div><div class="card">' + (r.log.length ? r.log.map(function (l) { return '<div class="logline"><span class="tiny">' + G.timeLabel(l.t) + '</span><br>' + esc(l.text) + '</div>'; }).join('') : '<div class="sub">조용한 나날이었어요.</div>') + '</div>' +
      '<div class="card center"><div class="sub">수집한 엔딩</div><div class="bold" style="font-size:20px">' + (meta.endings || []).length + ' / ' + D.endings.length + '</div><div class="chips" style="justify-content:center;margin-top:8px">' + D.endings.map(function (x) { return '<span class="chip ' + ((meta.endings || []).indexOf(x.id) >= 0 ? 'gold' : '') + '">' + ((meta.endings || []).indexOf(x.id) >= 0 ? x.emoji + ' ' + x.name : '❔ ???') + '</span>'; }).join('') + '</div></div>' +
      '<div class="btns col"><button class="btn" data-a="endnew">🔁 새 게임 — 다른 플랫폼·분야로 재도전</button>' + (forced ? '' : '<button class="btn line" data-a="endcont">이 계정으로 계속 플레이</button>') + '</div>';
    UI.$('#app').appendChild(el);
    IL.Sfx.play(e.id === 'fallen' ? 'bad' : 'viral');
    if (e.id !== 'fallen') UI.confetti(['🎉', '✨', e.emoji, '🌟'], 40);
  };
  UI.on('endnew', function () { const el = UI.$('.ending'); if (el) el.remove(); G.reset(); UI.setup = { step: 'plat', plat: null, nick: '', bio: '', emoji: D.avatars[0], bg: D.avatarBgs[0], call: '님', cat: null, concept: 'warm' }; UI.render(); });
  UI.on('endcont', function () { const el = UI.$('.ending'); if (el) el.remove(); G.continueAfterEnding(); UI.tab = 'home'; UI.afterAction(); });
})(typeof globalThis !== 'undefined' ? globalThis : window);
