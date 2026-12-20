/* 재미 요소: 오늘의 미션, 떡상 타임, 주간 라이벌 대결, 연속 흥행(폼)
   기존 엔진 함수를 감싸 하루치 행동을 세고, 시간 훅(onHour / onNewDay)으로 이벤트를 만든다. */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const S = function () { return G.s; };
  function ensure() {
    const s = S(); if (!s) return null;
    s.dayStat = s.dayStat || { posts: 0, replies: 0, dms: 0, lives: 0, trend: 0, img: 0, hearts: 0, rival: 0, f0: s.f };
    if (s.form == null) s.form = 0;
    return s;
  }
  const bump = function (k) { const s = ensure(); if (s) { s.dayStat[k] = (s.dayStat[k] || 0) + 1; } };
  const payScale = function () { return S().f * 14 + 30000; };

  /* ───── 행동 집계: 엔진 함수를 감싼다 ───── */
  const wrap = function (name, after) { const f = G[name]; G[name] = function () { const r = f.apply(G, arguments); try { after(r, arguments); } catch (e) { /* 집계 실패가 게임을 막지 않게 */ } return r; }; };
  wrap('createPost', function (r) {
    if (!r || !r.post) return; const s = ensure(), p = r.post;
    s.dayStat.posts++; if (p.img) s.dayStat.img++; if (G.matchTrend({ tags: p.tags })) s.dayStat.trend++;
    /* 연속 흥행: 잘되면 폼이 오르고, 망하면 꺼진다 */
    if (p.grade === 'hit' || p.grade === 'viral') s.form = Math.min(5, s.form + 1);
    else if (p.grade === 'flop') s.form = 0;
    else s.form = Math.max(0, s.form - 1);
    if (s.surge && s.surge.used === false && s.t <= s.surge.until + 12) s.surge.used = true;
    G.save();
  });
  wrap('replyComment', function (r) { if (r) bump('replies'); });
  wrap('replyDM', function (r) { if (r && !r.ignored) bump('dms'); });
  wrap('liveEnd', function (r) { if (r) bump('lives'); });
  wrap('likeComment', function () { bump('hearts'); });
  wrap('rivalMessage', function (r) { if (r && !r.limited) bump('rival'); });

  /* ───── 오늘의 미션 ───── */
  const MISSIONS = [
    { id: 'post1', label: '게시물 1개 올리기', n: 1, k: 'posts' },
    { id: 'post2', label: '게시물 2개 올리기', n: 2, k: 'posts', ok: function (s) { return s.plat !== 'video'; } },
    { id: 'trend', label: '트렌드 소재로 올리기', n: 1, k: 'trend' },
    { id: 'img', label: '내 사진을 넣어 올리기', n: 1, k: 'img' },
    { id: 'reply3', label: '댓글 3개에 답글 달기', n: 3, k: 'replies' },
    { id: 'heart5', label: '댓글 5개에 하트 누르기', n: 5, k: 'hearts' },
    { id: 'dm2', label: 'DM 2통에 답장하기', n: 2, k: 'dms', ok: function (s) { return s.f >= 1000 && G.dmUnread() >= 2; } },
    { id: 'live', label: '라이브 방송 켜기', n: 1, k: 'lives', ok: function () { return G.unlocked('live'); } },
    { id: 'rival', label: '라이벌에게 메시지 보내기', n: 1, k: 'rival', ok: function (s) { return s.f >= 2000; } },
    { id: 'gain', label: '오늘 {n}명 늘리기', k: 'gain', n: function (s) { return Math.max(20, Math.round(s.f * 0.03 / 10) * 10); } }
  ];
  function rollMissions() {
    const s = ensure();
    const pool = U.shuffle(MISSIONS.filter(function (m) { return !m.ok || m.ok(s); }));
    const pick = []; pool.forEach(function (m) { if (pick.length < 3 && !pick.some(function (x) { return x.k === m.k; })) pick.push(m); });
    s.missions = { day: G.day(), bonus: false, list: pick.map(function (m) { const n = typeof m.n === 'function' ? m.n(s) : m.n; return { id: m.id, k: m.k, n: n, label: m.label.replace('{n}', U.fmt(n)), reward: U.rnd() < 0.35 ? { gems: 3 } : { money: Math.round(payScale() * 0.4 / 1000) * 1000 }, claimed: false }; }) };
  }
  G.missions = function () {
    const s = ensure(); if (!s.missions) rollMissions();
    return s.missions.list.map(function (m) { const cur = m.k === 'gain' ? Math.max(0, s.f - s.dayStat.f0) : (s.dayStat[m.k] || 0); return Object.assign({}, m, { cur: Math.min(cur, m.n), done: cur >= m.n }); });
  };
  G.claimMission = function (id) {
    const s = ensure(), view = G.missions().find(function (x) { return x.id === id; }), m = s.missions.list.find(function (x) { return x.id === id; });
    if (!view || !view.done || m.claimed) return null;
    m.claimed = true; let text;
    if (m.reward.gems) { s.gems = (s.gems || 0) + m.reward.gems; text = '다이아 +' + m.reward.gems; } else { G.earn(m.reward.money); text = '+' + U.won(m.reward.money); }
    /* 세 개를 모두 끝내면 보너스 */
    if (!s.missions.bonus && s.missions.list.every(function (x) { return x.claimed; })) { s.missions.bonus = true; s.boosts.viral2 = (s.boosts.viral2 || 0) + 1; s.gems = (s.gems || 0) + 5; text += ' · 올클리어 보너스: 바이럴 2배 + 다이아 5'; }
    G.save(); return text;
  };

  /* ───── 떡상 타임: 알고리즘이 잠깐 밀어주는 시간 ───── */
  G.surge = function () { const s = S(); return s && s.surge && s.t < s.surge.until ? s.surge : null; };
  G.funMult = function (tpl) {
    const s = ensure(); let m = 1 + (s.form || 0) * 0.04;
    const sg = G.surge(); if (sg && (!sg.topic || tpl.tags.indexOf(sg.topic) >= 0)) m *= sg.mult;
    return m;
  };
  const prevHour = G.onHour;
  G.onHour = function () {
    if (prevHour) prevHour();
    const s = ensure();
    if (s.surge && s.t >= s.surge.until) { if (s.surge.used === false) G.notify('sys', '⌛', '떡상 타임이 지나갔어요. 다음 기회를 노려 봐요.', null); s.surge = null; }
    if (!s.surge && s.hist.posts >= 2 && s.t - (s.surgeT || -99) > 30 && U.rnd() < 0.035) {
      const ft = U.rnd() < 0.6 ? U.pick(D.freeTopics) : null;
      s.surge = { until: s.t + 4, mult: ft ? 2.2 : 1.7, topic: ft ? ft[0] : null, label: ft ? ft[2] : null, used: false }; s.surgeT = s.t;
      G.notify('sys', '⚡', '떡상 타임! 알고리즘이 지금 ' + (ft ? '"' + ft[2] + '" 콘텐츠를' : '새 게시물을') + ' 밀어주고 있어요. 4시간 안에 올리기 시작하면 노출 ' + s.surge.mult + '배', { s: 'create' }, true);
    }
  };

  /* ───── 주간 라이벌 대결 ───── */
  function startDuel() {
    const s = ensure(); if (s.f < 500) return;
    const cand = D.rivals.filter(function (r) { const rf = s.rivals[r.id].f, ratio = (rf + 500) / (s.f + 500); return ratio > 0.3 && ratio < 6; });
    const r = U.pick(cand.length ? cand : D.rivals);
    s.duel = { rid: r.id, me0: s.f, r0: s.rivals[r.id].f, end: G.day() + 7 };
    G.notify('rival', '🥊', '이번 주 대결 상대는 @' + r.nick + '! 7일 동안 누가 더 빨리 성장하는지 겨뤄요.', { s: 'rivals' }, true);
  }
  G.duel = function () {
    const s = ensure(), d = s.duel; if (!d) return null;
    const r = D.rivals.find(function (x) { return x.id === d.rid; }), rs = s.rivals[d.rid];
    const me = (s.f - d.me0) / Math.max(100, d.me0) * 100, rv = (rs.f - d.r0) / Math.max(100, d.r0) * 100;
    return { r: r, me: me, rv: rv, left: Math.max(0, d.end - G.day()), lead: me >= rv };
  };
  function endDuel() {
    const s = ensure(), v = G.duel(); if (!v) return;
    const rs = s.rivals[s.duel.rid]; s.duel = null; s.hist.duels = (s.hist.duels || 0) + 1;
    if (v.lead) {
      const prize = Math.round(payScale() * 1.5 / 1000) * 1000; G.earn(prize); s.gems = (s.gems || 0) + 8; G.fx({ buzz: 5, loyal: 2 }); s.hist.duelWins = (s.hist.duelWins || 0) + 1;
      G.notify('rival', '🏆', '주간 대결 승리! @' + v.r.nick + '을(를) 성장률 ' + v.me.toFixed(1) + '% 대 ' + v.rv.toFixed(1) + '%로 이겼어요. 상금 ' + U.won(prize) + ' · 다이아 8', { s: 'rivals' }, true);
      G.commPost('rivalcmp', { rival: v.r.name });
    } else {
      G.fx({ buzz: 1 }); rs.rel = U.clamp(rs.rel + 3, -100, 100);
      G.notify('rival', '😤', '주간 대결 패배… @' + v.r.nick + '이(가) ' + v.rv.toFixed(1) + '% 대 ' + v.me.toFixed(1) + '%로 앞섰어요. 다음 주에 설욕해요.', { s: 'rivals' }, true);
    }
  }

  const prevDay = G.onNewDay;
  G.onNewDay = function () {
    if (prevDay) prevDay();
    const s = ensure();
    s.dayStat = { posts: 0, replies: 0, dms: 0, lives: 0, trend: 0, img: 0, hearts: 0, rival: 0, f0: s.f };
    rollMissions();
    if (s.duel && G.day() >= s.duel.end) endDuel();
    if (!s.duel && s.f >= 500) startDuel();
  };

  /* 폼이 좋을 때 달리는 댓글 */
  const prevAct = G.actionLine;
  G.actionLine = function (post) {
    const s = S(); if (s.form >= 3 && !post.formDone && U.rnd() < 0.5) { post.formDone = 1; return U.pick(D.cmtForm); }
    return prevAct ? prevAct(post) : null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
