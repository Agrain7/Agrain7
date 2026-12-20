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

/* ───── 심리 기반 장치 ─────
   아깝게 놓침(near-miss), 목표 직전 알림, 개인 신기록, 단골 팬, 하루 정산, 상황에 맞는 제안 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const S = function () { return G.s; };

  /* 반응이 다 들어온 뒤: 신기록·아까운 실패·목표 직전 알림 */
  G.onRollEnd = function (p) {
    const s = S(); s.best = s.best || { views: 0, likes: 0, gain: 0 };
    const rec = [];
    [['views', s.plat === 'text' ? '노출' : '조회수'], ['likes', '좋아요'], ['gain', G.plat().unit + ' 증가']].forEach(function (x) {
      if (p[x[0]] > s.best[x[0]]) { if (s.best[x[0]] > 0 && s.hist.posts >= 3) rec.push(x[1] + ' ' + U.fmt(p[x[0]])); s.best[x[0]] = p[x[0]]; }
    });
    if (rec.length) { s.gems = (s.gems || 0) + 2; s.hist.records = (s.hist.records || 0) + 1; G.notify('sys', '🏅', '개인 신기록! ' + rec.join(' · ') + ' — 다이아 +2', { s: 'post', id: p.id }, true); }
    if (p.near && !p.viral && !p.ad) G.notify('sys', '😮', '아깝다! "' + (p.title.length > 12 ? p.title.slice(0, 12) + '…' : p.title) + '"이(가) 바이럴 직전까지 갔어요. 비슷한 결로 한 번 더 올려 볼 만해요.', { s: 'create' });
    /* 목표 직전: 다음 등급·해금까지 12% 이내 */
    const nx = G.nextLevel();
    if (nx && s.f >= nx.min * 0.88 && s.nudgeLv !== nx.min) { s.nudgeLv = nx.min; G.notify('sys', '🎯', '조금만 더! ' + nx.emoji + ' ' + nx.name + '까지 ' + U.fmt(nx.min - s.f) + '명 남았어요.', { s: 'create' }, true); }
    const ul = D.unlocks.find(function (u) { return s.peakF < u.f; });
    if (ul && s.f >= ul.f * 0.85 && s.nudgeUl !== ul.f && (!nx || ul.f !== nx.min)) { s.nudgeUl = ul.f; G.notify('sys', '🔓', '"' + ul.name + '" 해금까지 ' + U.fmt(ul.f - s.f) + '명!', { s: 'create' }); }
    /* 첫 성공의 순간에 딱 한 번 스타터 팩을 보여 준다 */
    const owned = IL.Store.meta().iap || {};
    if (!owned.starter && !s.flags.starterShown && (p.viral || s.f >= 1000)) { s.flags.starterShown = 1; s.queue.push({ kind: 'starter' }); }
  };

  /* 단골 팬 */
  G.regularize = function (c, ctx) {
    const s = S(); if (!s || s.f < 100 || c.tone !== 'p' || ctx.regUsed) return;
    s.regulars = s.regulars || [];
    if (s.regulars.length && U.rnd() < (c.fan ? 0.55 : 0.12)) {
      const r = U.pick(s.regulars); ctx.regUsed = 1;
      r.n++; c.nick = r.nick; c.reg = r.n; c.fan = true;
      const ms = D.cmtRegular[r.n]; if (ms) c.text = U.pick(ms);
    } else if (c.fan && s.regulars.length < 6 && U.rnd() < 0.35) { s.regulars.push({ nick: c.nick, n: 1 }); ctx.regUsed = 1; }
  };

  /* 등급이 오르면 하루 동안만 뜨는 기념 패키지 */
  G.offer = function () { const s = S(); return s && s.offer && s.t < s.offer.until ? s.offer : null; };
  const prevHour = G.onHour;
  G.onHour = function () {
    if (prevHour) prevHour();
    const s = S(), li = G.levelIdx(s.peakF);
    if (s.offerLv == null) s.offerLv = li;
    if (li > s.offerLv) { s.offerLv = li; if (li >= 2) { s.offer = { id: 'celebrate', until: s.t + 24, label: D.levels[li].name + ' 달성 기념' }; G.notify('offer', '🎉', D.levels[li].name + ' 달성 기념 패키지가 24시간 동안 열렸어요.', { s: 'store' }); } }
  };
  const grant0 = G.grantIAP;
  G.grantIAP = function (id) {
    const p = grant0(id); if (p && p.boosts) { const s = S(); Object.keys(p.boosts).forEach(function (k) { s.boosts[k] = (s.boosts[k] || 0) + p.boosts[k]; }); if (s.offer && s.offer.id === id) s.offer = null; G.save(); }
    return p;
  };

  /* 하루 정산: 날이 바뀔 때 오늘 한 일을 보여 주고 내일을 예고한다 */
  const prevDay = G.onNewDay;
  G.onNewDay = function () {
    const s = S(), ds = s.dayStat || { f0: s.f, posts: 0 };
    const recap = { day: G.day() - 1, gain: s.f - ds.f0, posts: ds.posts || 0, views: s.totalViews - (ds.v0 != null ? ds.v0 : s.totalViews), money: s.totalMoney - (ds.m0 != null ? ds.m0 : s.totalMoney) };
    const todays = s.posts.filter(function (p) { return s.t - p.t <= 26 && !p.deleted; }).sort(function (a, b) { return b.views - a.views; })[0];
    if (todays) { recap.best = todays.title; recap.bestViews = todays.views; const bc = todays.cmts.slice().sort(function (a, b) { return b.likes - a.likes; })[0]; if (bc) recap.cmt = { nick: bc.nick, text: bc.text }; }
    if (prevDay) prevDay();
    s.dayStat.v0 = s.totalViews; s.dayStat.m0 = s.totalMoney;
    const nt = D.trends.find(function (t) { return t.id === s.trendNext; }), d = G.duel();
    recap.next = []; if (d) recap.next.push('🥊 @' + d.r.nick + '와(과)의 대결 ' + (d.left ? d.left + '일 남음' : '오늘 마감') + ' · ' + (d.lead ? '앞서는 중' : '뒤지는 중'));
    if (s.trend && G.day() >= s.trend.until && nt) recap.next.push('📈 곧 트렌드가 바뀔 조짐이 보여요');
    recap.next.push('🎯 새 미션 3개가 도착했어요');
    if (recap.posts > 0 || recap.gain !== 0) { s.queue = s.queue.filter(function (q) { return q.kind !== 'recap'; }); s.queue.push({ kind: 'recap', r: recap }); }
  };

  /* ───── 친구 코드: 서버 없이 친구와 기록을 주고받는다 ─────
     내 계정 요약을 문자열로 만들어 메신저로 보내고, 받은 코드를 붙여 넣으면 친구가 순위에 나타난다. */
  function hash(str) { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 65521; return h.toString(36); }
  function myId() { let m = IL.Store.meta(); if (!m.uid) m = IL.Store.setMeta({ uid: Math.random().toString(36).slice(2, 10) }); return m.uid; }
  G.myCode = function () {
    const s = S(); if (!s) return '';
    const o = { i: myId(), n: s.profile.nick, e: s.profile.avatar.emoji, b: s.profile.avatar.bg, p: s.plat, c: s.profile.cat, f: s.f, k: s.peakF, v: s.totalViews, d: G.day(), a: s.ach.length, t: s.profile.title || '', w: Date.now() };
    const body = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    return 'IL1.' + body + '.' + hash(body);
  };
  G.friends = function () { return (IL.Store.meta().friends || []).slice().sort(function (a, b) { return b.f - a.f; }); };
  G.addFriend = function (code) {
    try {
      const m = String(code || '').trim().match(/^IL1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/); if (!m || hash(m[1]) !== m[2]) return { error: '올바른 친구 코드가 아니에요' };
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (!o.i || typeof o.n !== 'string' || typeof o.f !== 'number') return { error: '코드를 읽을 수 없어요' };
      if (o.i === myId()) return { error: '내 코드예요. 친구가 보낸 코드를 넣어 주세요' };
      const fr = { id: o.i, nick: o.n.slice(0, 12), emoji: String(o.e || '🙂').slice(0, 4), bg: /^#[0-9a-f]{6}$/i.test(o.b) ? o.b : '#e8e3ff', plat: D.platforms[o.p] ? o.p : 'photo', cat: D.cats[o.c] ? o.c : 'daily', f: Math.max(0, Math.round(o.f)), peak: Math.round(o.k || o.f), views: Math.round(o.v || 0), day: Math.round(o.d || 1), ach: Math.round(o.a || 0), title: String(o.t || '').slice(0, 20), at: o.w || Date.now() };
      const list = (IL.Store.meta().friends || []).filter(function (x) { return x.id !== fr.id; });
      const old = (IL.Store.meta().friends || []).find(function (x) { return x.id === fr.id; });
      if (old && old.at > fr.at) return { error: '이미 더 최근 기록이 있어요' };
      list.push(fr); if (list.length > 30) list.shift();
      IL.Store.setMeta({ friends: list });
      return { ok: true, friend: fr, updated: !!old, diff: old ? fr.f - old.f : 0 };
    } catch (e) { return { error: '코드를 읽을 수 없어요' }; }
  };
  G.removeFriend = function (id) { IL.Store.setMeta({ friends: (IL.Store.meta().friends || []).filter(function (x) { return x.id !== id; }) }); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
