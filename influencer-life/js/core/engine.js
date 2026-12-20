/* 게임 엔진 — DOM에 의존하지 않는 규칙 기반 시뮬레이션.
   상태(S)는 순수 JSON이라 그대로 저장/복원/서버 동기화가 가능하다. */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U;
  const G = (IL.G = {});
  let S = null;
  Object.defineProperty(G, 's', { get: function () { return S; } });

  const STAT_KEYS = ['like', 'exp', 'buzz', 'friend', 'contro', 'loyal', 'trust'];
  G.STAT_NAMES = { like: '호감도', exp: '전문성', buzz: '화제성', friend: '친근함', contro: '논란도', loyal: '팬덤 충성도', trust: '신뢰도' };

  /* ═════════ 생성 / 로드 / 저장 ═════════ */
  G.newGame = function (cfg) {
    const stats = { like: 40, exp: 12, buzz: 12, friend: 30, contro: 0, loyal: 15, trust: 50 };
    const concept = D.concepts.find(function (c) { return c.id === cfg.concept; }) || D.concepts[0];
    Object.keys(concept.fx).forEach(function (k) { stats[k] = U.clamp(stats[k] + concept.fx[k], 0, 100); });
    S = {
      v: 1, created: Date.now(), plat: cfg.plat,
      profile: { nick: cfg.nick, avatar: cfg.avatar, bio: cfg.bio || '', concept: concept.id, cat: cfg.cat, call: cfg.call || '님', title: null, frame: null, badge: false },
      t: 9, f: 0, peakF: 0, money: 0, totalMoney: 0, totalViews: 0, stats: stats,
      posts: [], notifs: [], comm: [], rivals: {}, offers: [], crisis: null, queue: [],
      hist: { posts: 0, virals: 0, hot: 0, bigVirals: 0, megaVirals: 0, memes: 0, flops: 0, contros: 0, reversals: 0, greatResp: 0, ads: 0, hiddenAds: 0, gbs: 0, lives: 0, replies: 0, collabs: 0, overtakes: 0, adRejects: 0, donations: 0, events: 0 },
      log: [], inv: [], boosts: {}, adsToday: 0, adFatigue: 0, brandRep: 50,
      ach: [], flags: {}, trend: null, trendNext: null, usedCmt: [], usedComm: [], usedEvt: [],
      daily: { day: 1, f: 0, views: 0, money: 0 }, chart: [{ d: 1, f: 0 }], lastPostT: -99, lastEvtT: 0, level: 0, ended: null
    };
    D.rivals.forEach(function (r) { S.rivals[r.id] = { f: r.f, rel: 0, mood: 0 }; });
    rotateTrend(true);
    notify('sys', '🎉', D.platforms[S.plat].name + '에 오신 걸 환영해요! 첫 게시물을 올려 보세요.', { s: 'create' });
    commPost('world');
    commPost('world');
    migrate();
    G.save();
    return S;
  };
  G.load = function () { const s = IL.Store.load(); if (s) { S = s; migrate(); } return S; };
  G.save = function () { if (S) return IL.Store.save(S); };
  G.reset = function () { S = null; IL.Store.clear(); };
  function migrate() {
    S.usedEvt = S.usedEvt || []; S.queue = S.queue || []; S.flags = S.flags || {};
    S.dms = S.dms || []; S.gems = S.gems || 0; S.hist.dms = S.hist.dms || 0; S.hist.exposed = S.hist.exposed || 0;
    S.life = S.life || { house: 0, car: 0, staff: {}, biz: {}, donated: 0 };
  }

  /* ═════════ 기본 접근자 ═════════ */
  G.plat = function () { return D.platforms[S.plat]; };
  G.day = function () { return Math.floor(S.t / 24) + 1; };
  G.hour = function () { return S.t % 24; };
  G.timeLabel = function (t) { if (t == null) t = S.t; return (Math.floor(t / 24) + 1) + '일차 ' + (t % 24) + '시'; };
  G.ago = function (t) { const d = S.t - t; if (d <= 0) return '방금 전'; if (d < 24) return d + '시간 전'; return Math.floor(d / 24) + '일 전'; };
  G.levelIdx = function (f) { if (f == null) f = S.f; let i = 0; D.levels.forEach(function (l, k) { if (f >= l.min) i = k; }); return i; };
  G.level = function () { return D.levels[G.levelIdx()]; };
  G.nextLevel = function () { return D.levels[G.levelIdx() + 1] || null; };
  G.unlocked = function (key) { const u = D.unlocks.find(function (x) { return x.key === key; }); return !!u && S.peakF >= u.f; };
  G.call = function () { return S.profile.call === '님' ? S.profile.nick + '님' : S.profile.call; };
  G.hasItem = function (id) { return S.inv.indexOf(id) >= 0; };
  G.equip = function (key) { let v = 0; D.shop.forEach(function (it) { if (it.fx && it.fx[key] && G.hasItem(it.id)) v += it.fx[key]; }); return v + (G.lifeBonus ? G.lifeBonus(key) : 0); };
  G.post = function (id) { return S.posts.find(function (p) { return p.id === id; }); };
  function vars(extra) {
    const p = G.plat();
    return Object.assign({ nick: S.profile.nick, call: G.call(), plat: p.name, unit: p.unit, F: U.fmt(S.f), fans: S.profile.fandom || '팬들' }, extra || {});
  }
  G.fill = function (str, extra) { return U.fill(str, vars(extra)); };

  /* ═════════ 상태 변경 헬퍼 ═════════ */
  function fx(e, scale) {
    if (!e) return;
    STAT_KEYS.forEach(function (k) {
      if (!e[k]) return;
      let d = e[k] * (scale || 1);
      /* 높아질수록 올리기 어려워지는 체감 구조 (논란도 제외) */
      if (d > 0 && k !== 'contro') d *= Math.max(0.12, 1 - S.stats[k] / 108) * 0.75;
      S.stats[k] = U.clamp(S.stats[k] + d, 0, 100);
    });
  }
  G.fx = fx;
  function notify(type, icon, text, link, big) {
    S.notifs.unshift({ id: U.id('n'), type: type, icon: icon, text: text, t: S.t, read: false, link: link || null, big: !!big });
    if (S.notifs.length > 80) S.notifs.length = 80;
  }
  G.notify = notify;
  G.unread = function () { return S.notifs.filter(function (n) { return !n.read; }).length; };
  function queue(p) { S.queue.push(p); }
  function log(text) { S.log.unshift({ t: S.t, text: text }); if (S.log.length > 60) S.log.length = 60; }
  function earn(n, src) {
    n = Math.round(n); if (!n) return 0;
    S.money += n; if (n > 0) { S.totalMoney += n; S.daily.money += n; }
    return n;
  }
  G.earn = earn;
  function payScale() { return S.f * 14 + 30000; }

  function addF(n) {
    n = Math.round(n);
    const before = S.f;
    S.f = Math.max(0, S.f + n);
    if (S.f > S.peakF) {
      const prevPeak = S.peakF; S.peakF = S.f;
      D.unlocks.forEach(function (u) {
        if (prevPeak < u.f && S.peakF >= u.f) {
          queue({ kind: 'unlock', key: u.key, name: u.name, desc: u.desc, f: u.f });
          notify('sys', '🔓', '새 기능 해금: ' + u.name, null, true);
          if (u.key === 'fandom') fanAccount();
          if (u.key === 'celeb') queue({ kind: 'celeb' });
          if (u.key === 'gb' && !S.profile.fandom) queue({ kind: 'fanname' });
        }
      });
      const li = G.levelIdx(S.peakF);
      if (li > S.level) { S.level = li; queue({ kind: 'level', idx: li }); log('등급 상승: ' + D.levels[li].name); commPost(li >= 4 ? 'famous' : 'growth'); }
      D.rivals.forEach(function (r) {
        const rs = S.rivals[r.id];
        if (!rs.passed && before < rs.f && S.f >= rs.f && rs.f >= 1000) {
          rs.passed = 1; S.hist.overtakes++;
          notify('rival', '🏁', '@' + r.nick + '의 ' + G.plat().unit + ' 수를 추월했어요!', { s: 'rivals' });
        }
      });
    }
    if (S.peakF >= 5000 && S.f < S.peakF * 0.7) S.flags.bigDrop = 1;
    return S.f - before;
  }
  G.addF = addF;
  function fanAccount() {
    S.flags.fanAccount = 1;
    notify('fan', '🏰', G.fill(U.pick(D.notifTpl.fanacc)), { s: 'comm' }, true);
    commPost('fandom'); fx({ loyal: 5 });
  }

  /* ═════════ 가상 유저 & 댓글 ═════════ */
  function vnick(persona) {
    if (persona && (persona.id === 'hater' || persona.id === 'troll' || persona.id === 'passer' || persona.id === 'indifferent') && U.rnd() < 0.5) {
      const a = U.pick(D.nickAnon); return a === 'user' ? 'user' + U.ri(1000, 99999) : a + (U.rnd() < 0.5 ? U.ri(1, 999) : '');
    }
    if (persona && persona.id === 'fandom' && S.profile.fandom && U.rnd() < 0.5) return S.profile.fandom + U.ri(1, 99) + '호';
    if (persona && persona.id === 'fandom') return S.profile.nick.slice(0, 6) + U.pick(['사랑단', '지킴이', '_팬', '덕후', '러버', '최애']);
    if (persona && persona.id === 'rivalfan') return U.pick(['only_', 'love_', '찐']) + (pickRival() || D.rivals[0]).name;
    return U.pick(D.nickA) + U.pick(D.nickB) + (U.rnd() < 0.25 ? U.ri(1, 99) : '');
  }
  function stage() { return S.f < 1000 ? 'early' : S.f < 30000 ? 'mid' : S.f < 300000 ? 'late' : 'famous'; }
  function freshLine(pool) {
    if (!pool || !pool.length) return null;
    const cand = pool.filter(function (x) { return S.usedCmt.indexOf(x) < 0; });
    const line = U.pick(cand.length ? cand : pool);
    S.usedCmt.push(line); if (S.usedCmt.length > 320) S.usedCmt.splice(0, S.usedCmt.length - 320);
    return line;
  }
  function personaWeight(p, ctx) {
    if (S.f < p.minF && !(ctx.viral && p.tone !== 'n' && p.minF <= 3000)) return 0;
    let w = p.w;
    const st = S.stats, heat = S.crisis ? S.crisis.heat : 0;
    if (p.tone === 'n') {
      const scale = S.f < 1000 ? 0.15 : S.f < 10000 ? 0.5 : S.f < 100000 ? 0.9 : 1.2;
      w *= scale * (0.35 + ctx.hate * 5 + st.contro / 45 + heat / 35) * (1.3 - st.like / 100);
      if (ctx.viral) w *= 1.4;
    } else if (p.tone === 'p') {
      w *= (0.7 + st.like / 100) * (1 - Math.min(0.6, heat / 160));
    }
    if (p.fan) w *= 0.4 + st.loyal / 50;
    if (p.crisis) w = heat > 0 ? 7 * heat / 50 : 0;
    if (p.tags) w = p.tags.some(function (t) { return ctx.tags.indexOf(t) >= 0; }) || ctx.ad ? (ctx.ad ? 9 : 3) * (0.5 + st.trust / 100) : 0;
    if (p.id === 'expert' && ctx.tags.indexOf('info') < 0 && ctx.tags.indexOf('review') < 0) w *= 0.3;
    if (p.id === 'grammar' && S.plat === 'text') w *= 2;
    if (p.id === 'stalker' && st.friend > 60) w *= 1.5;
    if (p.id === 'cynic' && ctx.ad) w *= 3;
    if (p.id === 'oldfan' && S.f > 30000) w *= 1.6;
    return w;
  }
  function commentText(p, ctx) {
    /* 최근에 내가 한 행동(프사 변경, 글 삭제, 이사 등)을 알아보는 댓글 */
    if (G.actionLine && p.tone !== 'n' && ctx.texts.length >= 1 && U.rnd() < 0.22) { const gp0 = G.post(ctx.pid); const al = gp0 ? G.actionLine(gp0) : null; if (al) return al; }
    /* 장비가 계정 규모에 못 미치면 화질·소품을 긁는 댓글이 가끔 달린다 */
    if (!ctx.gear && G.gearLine && U.rnd() < 0.5) { const gl = G.gearLine(p); if (gl) { ctx.gear = 1; const gp = G.post(ctx.pid); if (gp) gp.gearDone = 1; return gl; } }

    if (ctx.opts && !ctx.free && U.rnd() < 0.16) {
      const ids = Object.keys(ctx.opts).map(function (k) { return ctx.opts[k]; }).filter(function (id) { return D.cmtOpt[id] && D.cmtOpt[id][p.tone === 'n' ? 'n' : 'p']; });
      if (ids.length && p.tone !== 'x') { const ln = freshLine(D.cmtOpt[U.pick(ids)][p.tone === 'n' ? 'n' : 'p']); if (ln) return G.fill(ln); }
    }
    if (ctx.ci && G.customComment) { const own = G.customComment(p, ctx); if (own) return own; }
    const rival = (pickRival() || D.rivals[0]).name;
    let pool = null; const r = U.rnd();
    if (p.tone === 'n') {
      if (S.crisis && S.crisis.heat > 20 && r < 0.5) pool = D.cmtSit.crisisNeg;
      else if (ctx.adOver && r < 0.5) pool = D.cmtSit.adOver;
      else if (ctx.repeat && r < 0.35) pool = D.cmtSit.repeat;
      else if (ctx.aggro && r < 0.3) pool = D.cmtSit.aggro;
    } else {
      if (ctx.reversal && r < 0.5) pool = D.cmtSit.reversal;
      else if (S.crisis && S.crisis.heat > 20 && r < 0.3) pool = D.cmtSit.crisisPos;
      else if (ctx.cap && ctx.cap.length >= 4 && U.rnd() < 0.14) pool = D.cmtQuote;
      else if (ctx.img && U.rnd() < 0.14) pool = D.cmtPhoto;
      else if (ctx.viral && r < 0.3) pool = D.cmtSit.viral;
      else if (ctx.ad && r < 0.4) pool = D.cmtSit.ad;
      else if (ctx.flop && r < 0.3) pool = D.cmtSit.flop;
      else if (r < 0.62 && ctx.tags.length && !p.tags && ['fan', 'follower', 'passer', 'praiser', 'joker', 'empath', 'immersed', 'asker', 'moved', 'memer', 'oldfan'].indexOf(p.id) >= 0 && U.rnd() < 0.55) pool = D.cmtTag[U.pick(ctx.tags)];
      else if (r > 0.86 && ['follower', 'passer', 'oldfan', 'praiser'].indexOf(p.id) >= 0) pool = D.cmtStage[stage()];
    }
    if (!pool && p.fan && S.profile.fandom && U.rnd() < 0.3) pool = D.cmtFandom;
    const line = freshLine(pool) || freshLine(D.cmtPersona[p.id]);
    return G.fill(line, { rival: rival, cap: ctx.cap ? (ctx.cap.length > 16 ? ctx.cap.slice(0, 16) + '…' : ctx.cap) : '' });
  }
  /* 한 게시물 안에서는 같은 문장이 두 번 나오지 않게 다시 뽑는다 */
  function uniqueText(p, ctx) {
    let text = '';
    for (let i = 0; i < 8; i++) { text = commentText(p, ctx); if (ctx.texts.indexOf(text) < 0) break; }
    ctx.texts.push(text);
    return text;
  }
  function makeComment(ctx, t) {
    const p = U.wpick(D.personas, function (x) { return personaWeight(x, ctx); }) || D.personas[1];
    const likeBase = Math.max(1, Math.sqrt(ctx.views || 50));
    if (p.fan && !S.flags.firstFan) { S.flags.firstFan = 1; }
    if (p.tone === 'n' && !S.flags.firstHate) { S.flags.firstHate = 1; }
    const cm = {
      id: U.id('c'), nick: vnick(p), p: p.id, tone: p.tone, fan: !!p.fan, text: uniqueText(p, ctx),
      likes: Math.floor(Math.pow(U.rnd(), 2.2) * likeBase * (p.tone === 'n' ? 0.5 : 1)), rc: U.rnd() < 0.3 ? U.ri(1, Math.max(1, Math.floor(likeBase / 6))) : 0,
      t: t == null ? S.t : t, liked: false, reply: null
    };
    if (G.regularize) G.regularize(cm, ctx);
    return cm;
  }
  function commentCtx(post, extra) {
    return Object.assign({
      pid: post.id, gear: post.gearDone ? 1 : 0, texts: post.cmts.map(function (c) { return c.text; }), echo: post.cmts.filter(function (c) { return c.text.indexOf('"') >= 0; }).length,
      tags: post.tags || [], hate: post.hateP || 0.05, viral: !!post.viral, ad: !!post.ad, views: post.views,
      cap: post.custom ? post.title : null, img: post.img, ci: post.ci || null, free: post.free, opts: post.ad ? null : post.opts,
      adOver: post.ad && S.adFatigue >= 3, flop: post.grade === 'flop', repeat: post.repeat, aggro: post.aggro, reversal: S.flags.reversalGlow > S.t
    }, extra || {});
  }
  function addComments(post, n, t) {
    const ctx = commentCtx(post);
    for (let i = 0; i < n; i++) post.cmts.push(makeComment(ctx, t));
  }

  /* 내 답글 */
  G.replyComment = function (postId, cmtId, tone, text) {
    const post = G.post(postId); if (!post) return null;
    const c = post.cmts.find(function (x) { return x.id === cmtId; }); if (!c || c.reply) return null;
    let rude = false;
    if (text) { const rt = G.readTone(text); rude = rt === 'rude'; tone = rt === 'wit' ? 'wit' : rt === 'firm' ? 'firm' : 'kind'; }
    const mine = text || U.pick(D.myReplies[tone]);
    let back, good = true;
    if (rude) {
      /* 직접 쓴 막말: 가끔은 사이다, 대개는 박제 */
      if (c.tone === 'n') { good = U.rnd() < 0.3; back = good ? U.pick(['…', '(댓글을 삭제했습니다)', '헐 세다']) : U.pick(D.cmtSit.replyNeg); fx(good ? { buzz: 2 } : { contro: 2.5, like: -1.5 }); }
      else { good = false; back = U.pick(['헐… 팬이었는데 실망이에요', '이렇게 말할 줄은 몰랐네요', '캡처했습니다']); fx({ like: -2.5, loyal: -2, contro: 2 }); }
      if (!good && S.f >= 500 && U.rnd() < 0.55) G.expose('n', mine);
      tone = 'rude';
    } else if (c.tone === 'n') {
      const p = tone === 'firm' ? 0.5 + S.stats.trust / 400 : tone === 'wit' ? 0.62 : 0.55;
      good = U.rnd() < p;
      back = U.rnd() < (good ? 0.4 : 0.25) ? null : U.pick(good ? D.cmtSit.replySoft : D.cmtSit.replyNeg); /* 대꾸 없이 사라지는 사람도 있다 */
      if (tone === 'firm') { fx(good ? { trust: 0.6 } : { contro: 1.2, buzz: 0.6 }); }
      else if (tone === 'wit') { fx(good ? { buzz: 1, like: 0.4 } : { contro: 0.6 }); }
      else { fx(good ? { like: 0.7 } : { like: 0.1 }); }
      if (tone === 'firm' && !good && S.f >= 1500 && !S.crisis && U.rnd() < 0.06) startCrisis('c16', { postId: postId });
    } else {
      back = G.replyBack ? G.replyBack(c) : G.fill(U.pick(D.cmtSit.reply));
      fx(tone === 'kind' ? { friend: 0.4, loyal: 0.5 } : tone === 'wit' ? { friend: 0.5, buzz: 0.5 } : { friend: -0.3, trust: 0.2 });
      if (tone === 'firm') { back = U.pick(['아… 넵 ㅠ', '앗 죄송해요', '그냥 한 말인데…']); good = false; }
      else if (c.fan || U.rnd() < 0.3) addF(U.ri(0, 2));
    }
    c.reply = { tone: tone, text: mine, back: back, good: good };
    c.rc++; S.hist.replies++;
    G.checkAch(); G.save();
    return c.reply;
  };
  G.likeComment = function (postId, cmtId) {
    const post = G.post(postId); if (!post) return;
    const c = post.cmts.find(function (x) { return x.id === cmtId; }); if (!c) return;
    c.liked = !c.liked;
    if (c.liked && !c.likedOnce) { c.likedOnce = 1; if (c.tone !== 'n') fx({ friend: 0.2 }); if (G.heartBack) c.heartBack = G.heartBack(c); }
    G.save();
  };

  /* ═════════ 트렌드 ═════════ */
  function rotateTrend(init) {
    const day = G.day();
    const cur = S.trendNext || U.pick(D.trends).id;
    S.trend = { id: cur, until: day + U.ri(2, 3) };
    let nx; do { nx = U.pick(D.trends).id; } while (nx === cur);
    S.trendNext = nx;
    const tr = G.trend();
    if (!init) notify('trend', tr.emoji, '새 트렌드: ' + tr.name + ' — ' + tr.desc, { s: 'create' });
  }
  G.trend = function () { return S.trend ? D.trends.find(function (t) { return t.id === S.trend.id; }) : null; };
  G.trendPeek = function () { return (S.boosts.trendPeek || 0) > 0 ? D.trends.find(function (t) { return t.id === S.trendNext; }) : null; };
  G.matchTrend = function (tpl) { const tr = G.trend(); return !!tr && tpl.tags.some(function (t) { return tr.tags.indexOf(t) >= 0; }); };

  /* ═════════ 콘텐츠 제작 ═════════ */
  G.availableTemplates = function () {
    return D.contentList[S.plat].map(function (tpl) {
      let lock = null;
      if (S.peakF < tpl.minF) lock = U.fmt(tpl.minF) + '명부터';
      else if (tpl.crisis && !S.crisis) lock = '논란 중에만';
      return { tpl: tpl, lock: lock, fit: !tpl.cats ? 0 : tpl.cats.indexOf(S.profile.cat) >= 0 ? 1 : -1, trend: G.matchTrend(tpl) };
    });
  };
  function postsWithin(h) { return S.posts.filter(function (p) { return S.t - p.t < h && !p.story; }).length; }
  G.fatigue = function () { const free = G.plat().fatigueFree + Math.round(G.equip('free')), n = postsWithin(24); return n < free ? 1 : Math.pow(0.8, n - free + 1); };
  G.timeBoost = function () { const h = G.hour(); return h >= 18 && h <= 23 ? 1.15 : h < 6 ? 0.8 : h >= 12 && h <= 13 ? 1.05 : 1; };

  /* 게시물 업로드: 성과 계산의 중심 */
  /* adCtx: 광고 또는 직접 쓰기용 임시 템플릿, extra: { caption 직접 쓴 문구, hasImg 내 사진 첨부 } */
  G.createPost = function (tplId, formatId, opts, adCtx, extra) {
    extra = extra || {}; const isAd = !!(adCtx && adCtx.offer);
    const P = G.plat();
    const tpl = adCtx ? adCtx.tpl : D.contents[tplId];
    const fmt = P.formats.find(function (f) { return f.id === formatId; }) || P.formats[0];
    if (tpl.cost) { if (S.money < tpl.cost) return { error: '제작비가 부족해요 (' + U.won(tpl.cost) + ' 필요)' }; S.money -= tpl.cost; }
    /* 떡상 타임·연속 흥행 보너스는 만들기 시작한 시점 기준으로 적용한다 */
    const funM = G.funMult ? G.funMult(tpl) : 1;
    /* 만드는 데 걸리는 시간이 먼저 흐르고, 그다음 게시된다 */
    let instant = false, workH = fmt.h;
    if (S.boosts.instant > 0) { S.boosts.instant--; instant = true; workH = 0; }
    const happened = workH ? G.advance(workH, { fromPost: true }) : null;
    const st = S.stats, F = S.f;

    /* 선택 옵션 합산 */
    let oReach = 1, oViral = 1, oConv = 1, oHate = 1, oRisk = 1, likeR = 1, saveR = 1, shareR = 1, trendRide = false; const oFx = {};
    const chosen = {};
    P.opts.forEach(function (o) {
      const it = o.items.find(function (x) { return x.id === (opts || {})[o.key]; }) || o.items[0];
      chosen[o.key] = it.id;
      oReach *= it.reach || 1; oViral *= it.viral || 1; oConv *= it.conv || 1; oHate *= it.hate || 1; oRisk *= it.risk || 1;
      likeR *= it.likeR || 1; saveR *= it.saveR || 1; shareR *= it.shareR || 1; if (it.trendRide) trendRide = true;
      if (it.fx) Object.keys(it.fx).forEach(function (k) { oFx[k] = (oFx[k] || 0) + it.fx[k]; });
    });

    /* 직접 쓴 문구의 말투와 정성 보너스 */
    const capSrc = extra.analysis || extra.caption;
    const capTone = capSrc ? G.readTone(capSrc) : null;
    if (capTone === 'rude') { oHate *= 3; oRisk *= 2; oReach *= 1.1; }
    else if (capTone === 'wit') oViral *= 1.12;
    else if (capTone === 'kind') oFx.like = (oFx.like || 0) + 0.5;
    const careR = 1 + (extra.caption ? 0.05 : 0) + (extra.hasImg ? 0.08 : 0);
    /* 고른 소재와 직접 쓴 글이 딴판이면 반응이 나빠진다 */
    const mis = extra.caption && !isAd ? (extra.mis != null ? extra.mis : (G.topicMismatch ? G.topicMismatch(capSrc, tpl.tags) : false)) : false;
    if (mis) { oReach *= 0.7; oHate *= 2.2; oConv *= 0.7; oFx.like = (oFx.like || 0) - 1; oFx.trust = (oFx.trust || 0) - 0.5; }

    /* 분야 적합도, 트렌드, 피로도, 반복 */
    const fit = !tpl.cats ? 1 : tpl.cats.indexOf(S.profile.cat) >= 0 ? 1.25 : 0.85;
    const tMatch = G.matchTrend(tpl);
    let trendR = tMatch ? 1.35 : 1, trendV = tMatch ? 1.6 : 1;
    if (trendRide) { trendR = tMatch ? 1.65 : 0.85; trendV = tMatch ? 2.2 : 0.9; }
    const fatigue = fmt.id === 'story' ? 1 : G.fatigue();
    const repeatN = S.posts.slice(0, 4).filter(function (p) { return p.tpl === tpl.id; }).length;
    const repeat = Math.max(0.4, Math.pow(0.72, repeatN));
    const heat = S.crisis ? S.crisis.heat : 0;

    /* 부스트 */
    let boost = 1, vBoost = 1; const used = [];
    if (S.boosts.reach3 > 0) { boost *= 3; S.boosts.reach3--; used.push('노출 3배'); }
    if (S.boosts.quality > 0) { boost *= 1.4; S.boosts.quality--; used.push('퀄리티 UP'); }
    if (S.boosts.viral2 > 0) { vBoost *= 2; S.boosts.viral2--; used.push('바이럴 2배'); }

    /* 기본 노출 */
    const base = 300 + 0.55 * F + 6 * Math.pow(F, 0.8);
    const statMod = 1 + (st.buzz - 30) / 220 + (st.like - 50) / 400 + heat / 250;
    const vari = Math.exp(U.gauss() * 0.3 * (fmt.vari || 1));
    const expected = base * tpl.reach * (fmt.reach || 1);
    let views = expected * oReach * fit * trendR * G.timeBoost() * fatigue * repeat * (1 + G.equip('reach')) * statMod * boost * vari * (adCtx ? adCtx.reach : 1) * careR * funM;

    /* 바이럴 판정 */
    let viral = null;
    let vp = tpl.viral * (fmt.viral == null ? 1 : fmt.viral) * oViral * (1 + st.buzz / 150) * trendV * (1 + G.equip('viral')) * vBoost * (isAd ? 0.4 : 1);
    if (!G.unlocked('viral')) vp *= 0.35;
    const vroll = U.rnd();
    if (vp > 0 && vroll < Math.min(0.6, vp)) {
      const maxTier = S.peakF < 500 ? 1 : S.peakF < 3000 ? 3 : S.peakF < 30000 ? 4 : 5;
      let tier = 1; while (tier < maxTier && U.rnd() < 0.3 + st.buzz / 600) tier++;
      const T = D.viralTiers[tier];
      const mult = 1 + (T.mult - 1) / (1 + F / 150000);
      const spicy = tpl.hate >= 0.14;
      const ev = U.wpick(D.virals, function (v) {
        if (v.plat && v.plat !== S.plat) return 0;
        if (v.minF && F < v.minF) return 0;
        if (v.minTier && tier < v.minTier) return 0;
        if (v.neg && !spicy) return 0;
        let w = v.w; if (v.tags) w *= v.tags.some(function (t) { return tpl.tags.indexOf(t) >= 0; }) ? 2.5 : 0.25;
        if (v.neg) w *= 1 + st.contro / 40; if (v.minTier) w *= 2.5;
        return w;
      }) || D.virals[0];
      views *= mult;
      viral = { tier: tier, name: T.name, emoji: T.emoji, id: ev.id, kind: ev.kind, head: ev.head, msg: ev.msg, neg: !!ev.neg, meme: !!ev.meme };
    }
    views = Math.max(U.ri(8, 30), Math.round(views));

    /* 반응 수치 */
    const neg = viral && viral.neg;
    const likeRate = U.rr(0.06, 0.11) * (0.7 + st.like / 160) * likeR * (1 + G.equip('like')) * (neg ? 0.5 : 1) * (S.plat === 'text' ? 0.6 : 1);
    const hateP = tpl.hate * oHate * (1 + st.contro / 60);
    const post = {
      id: U.id('p'), tpl: tpl.id, emoji: tpl.emoji, arche: tpl.arche, format: fmt.id, formatName: fmt.name, opts: chosen, tags: tpl.tags,
      title: '', t: S.t, views: 0, likes: 0, comments: 0, shares: 0, saves: 0, quotes: 0, gain: 0, rev: 0,
      viral: viral, cmts: [], ad: isAd ? adCtx.offer.brand : null, img: !!extra.hasImg, custom: !!extra.caption, hateP: hateP, repeat: repeatN > 0, aggro: chosen.title === 'aggro' || chosen.thumb === 'shock' || chosen.tone === 'hot',
      story: fmt.id === 'story', closed: false, deleted: false, used: used
    };
    /* 제목 */
    let title = U.rnd() < 0.5 || chosen.title === 'curious' ? tpl.hook : tpl.title;
    if (chosen.title === 'honest') title = tpl.title;
    if (chosen.title === 'aggro') title = tpl.hook + ' ' + U.pick(D.aggroDeco);
    if (tpl.quote || fmt.id === 'quote') { post.quoteOf = U.pick(D.quoteTargets); }
    if (adCtx) title = adCtx.title;
    if (extra.caption && !isAd) { title = extra.caption; if (extra.desc) post.desc = extra.desc; if (G.readText) { post.ci = G.readText(capSrc); post.ci.mis = !!mis; post.ci.label = extra.topicLabel || tpl.title; } post.free = !!(adCtx && !isAd); }
    post.title = title;
    /* 아깝게 바이럴을 놓친 경우를 기억해 둔다 */
    post.near = !viral && vp > 0.03 && vroll < Math.min(0.6, vp) * 1.7;

    const tailShare = P.tailShare * (viral ? 0.7 : 1);
    const now = Math.round(views * (1 - tailShare));
    post.tail = { left: views - now, hours: P.tailHours };
    /* 3시간 동안 들어올 반응의 총량 */
    const T = { views: now, likes: Math.round(now * likeRate), shares: 0, saves: 0, quotes: 0, gain: 0, rev: 0 };
    T.cmt = Math.max(viral ? 5 : now >= 25 ? 1 : 0, Math.round(now * U.rr(0.007, 0.013) * tpl.cmt * (1 + hateP)));
    T.shares = Math.round(now * U.rr(0.006, 0.014) * shareR * (viral ? 2.5 : 1) * (S.plat === 'text' ? 2.2 : 1));
    if (S.plat === 'photo') T.saves = Math.round(now * U.rr(0.01, 0.025) * saveR * (tpl.arche === 'info' || tpl.arche === 'pro' ? 2.2 : 1));
    if (S.plat === 'text') T.quotes = Math.round(T.shares * U.rr(0.08, 0.2) * (hateP > 0.15 ? 2 : 1));

    /* 팔로워 전환 */
    const conv = tpl.conv * (fmt.conv || 1) * oConv * (1 + G.equip('conv')) * (0.55 + st.like / 200 + st.friend / 500)
      * (1 + 2 / (1 + F / 300)) / (1 + Math.pow(F / 30000, 0.5)) * (1 - Math.min(0.8, heat / 130)) * (1 - st.contro / 220) * (neg ? 0.35 : 1) * (isAd ? 0.5 : 1) * (extra.hasImg ? 1.06 : 1);
    let gain = Math.round(now * conv);
    if (F === 0 && gain < 3) gain = U.ri(3, 8);
    post.conv = conv;
    post.grade = viral ? 'viral' : views < expected * 0.55 ? 'flop' : views > expected * 1.6 ? 'hit' : 'ok';
    if (post.grade === 'flop') { S.hist.flops++; }

    /* 수익 */
    if (P.revPerView > 0 && F >= P.revMinF) T.rev = Math.round(now * P.revPerView * tpl.rev * U.rr(0.8, 1.2));

    /* 성향 변화 */
    fx(tpl.fx); fx(oFx); fx(fmt.fx);
    if (fit > 1) fx({ exp: 0.5 });
    if (fatigue < 1) fx({ loyal: -0.5, like: -0.3 });
    if (repeatN >= 2) fx({ like: -0.5 });
    if (post.grade === 'flop') fx({ buzz: -1 }); else if (post.grade === 'hit') fx({ buzz: 1 });
    /* 사과/입장문 */
    if (tpl.arche === 'sorry' && S.crisis) {
      if (S.crisis.sorryPost) { fx({ trust: -3 }); S.crisis.heat += 5; post.note = '사과문이 반복되자 진정성을 의심받고 있어요.'; }
      else { S.crisis.sorryPost = 1; S.crisis.heat -= S.crisis.guilty ? 28 : 14; fx({ trust: S.crisis.guilty ? 4 : 1 }); post.note = S.crisis.guilty ? '직접 입을 열자 여론이 조금 누그러졌어요.' : '억울한 부분까지 사과한 셈이 되어 반응이 미묘해요.'; }
    }

    S.posts.unshift(post);
    if (S.posts.length > 40) { S.posts.slice(40).forEach(function (p) { p.cmts = []; }); S.posts.length = 90 > S.posts.length ? S.posts.length : 90; }
    if (S.hist.posts > 3 && S.t - S.lastPostT > 72 && G.noteAction) G.noteAction('quiet');
    S.hist.posts++; S.lastPostT = S.t;
    /* 올리자마자는 한두 개의 반응만 보이고, 나머지는 3시간에 걸쳐 들어온다 */
    T.gain = gain;
    post.viral = null; post.vpend = viral; post.total = { views: now, cmt: T.cmt };
    const vis = Math.min(T.cmt, 18), first = Math.min(vis, T.cmt >= 3 ? U.ri(1, 2) : T.cmt >= 1 ? 1 : 0);
    post.roll = { h: G.ROLL_HOURS, left: G.ROLL_HOURS, views: T.views, likes: T.likes, shares: T.shares, saves: T.saves, quotes: T.quotes, gain: T.gain, rev: T.rev, cmt: T.cmt - first, vis: vis - first, fN: 0, lm: 0 };
    post.comments = first; addComments(post, first);
    releaseRoll(post, 0.03, true);
    const top = post.cmts[0];
    if (top) notify('cmt', '💬', top.nick + '님이 댓글을 남겼어요: "' + top.text + '"', { s: 'post', id: post.id });
    if (!viral && S.f >= 1000 && U.rnd() < 0.12) commPost('growth');

    /* 콘텐츠발 논란 */
    const risk = tpl.risk * oRisk * (1 + st.contro / 50) * (neg ? 2.5 : 1);
    if (!S.crisis && S.f >= 1500 && U.rnd() < risk) {
      const kinds = tpl.tags.indexOf('flex') >= 0 ? ['c22', 'c32'] : tpl.id.match(/v32|t10/) ? ['c18', 'c19'] : ['c04', 'c05', 'c06', 'c16', 'c24'];
      startCrisis(U.pick(kinds), { postId: post.id });
    }

    /* 시간 경과 */
    if (instant) used.push('제작 부스트');
    G.checkAch(); G.save();
    return { post: post, happened: happened, expected: expected };
  };
  /* ───── 반응 롤아웃: 게시 후 ROLL_HOURS 시간에 걸쳐 조회·좋아요·댓글·팔로워가 들어온다 ───── */
  G.ROLL_HOURS = 3;
  const LIKE_MARKS = [10, 30, 100, 300, 1000, 3000, 10000, 30000, 100000, 300000, 1000000];
  function revealViral(post) {
    const viral = post.vpend; if (!viral) return;
    post.viral = viral; post.vpend = null;
    const neg = viral.neg;
    fx({ buzz: 2 + viral.tier * 2 }); if (neg) fx({ contro: 3 + viral.tier * 2, like: -2 }); else fx({ like: viral.tier * 0.6 });
    S.hist.virals++; if (viral.tier >= 3) S.hist.hot++; if (viral.tier >= 4) S.hist.bigVirals++; if (viral.tier >= 5) S.hist.megaVirals++;
    if (viral.meme) S.hist.memes++;
    log('바이럴: "' + post.title + '" (' + viral.name + ')');
    notify('viral', viral.emoji, (viral.tier >= 3 ? '인기 게시물 진입! ' : '바이럴 발생! ') + '"' + post.title + '" — ' + viral.name, { s: 'post', id: post.id }, true);
    if (viral.tier >= 2 || U.rnd() < 0.4) commPost(neg ? 'contro' : 'viral', { title: post.title, postId: post.id });
    if (viral.tier >= 4) commPost('viral', { title: post.title, postId: post.id });
    queue({ kind: 'viral', id: post.id });
    if (viral.tier >= 2 && !neg) queue({ kind: 'event', src: 'life', id: 'vf' });
  }
  function releaseRoll(p, frac, silent) {
    const r = p.roll; if (!r) return false;
    if (p.deleted) { delete p.roll; p.vpend = null; return false; }
    const last = r.left - frac <= 1e-6, share = last ? 1 : frac / r.left;
    r.left = Math.max(0, r.left - frac);
    const take = function (k) { let v; if (last) v = r[k]; else { const x = r[k] * share; v = Math.floor(x) + (U.rnd() < x % 1 ? 1 : 0); v = Math.min(v, r[k]); } r[k] -= v; return v; };
    /* 바이럴은 올린 지 1시간쯤 지나서 터진다 */
    const boostNow = p.vpend && r.left <= r.h - 1;
    const v = take('views'); p.views += v; S.totalViews += v; S.daily.views += v;
    const before = p.likes; p.likes += take('likes'); p.shares += take('shares'); p.saves += take('saves'); p.quotes += take('quotes');
    const gn = take('gain'); if (gn) { p.gain += addF(gn); r.fN += gn; }
    const rv = take('rev'); if (rv) p.rev += earn(rv);
    if (!silent) p.comments += take('cmt');
    let nv = 0; if (!p.closed) { const x = last ? r.vis : r.vis * share; nv = last ? r.vis : Math.min(r.vis, Math.floor(x) + (U.rnd() < x % 1 ? 1 : 0)); r.vis -= nv; if (nv) addComments(p, nv, S.t); }
    if (!silent) {
      if (nv === 1 || nv === 2) { const c = p.cmts[p.cmts.length - 1]; notify('cmt', '💬', c.nick + '님이 댓글을 남겼어요: "' + c.text + '"', { s: 'post', id: p.id }); }
      else if (nv > 2) notify('cmt', '💬', '새 댓글 ' + nv + '개가 달렸어요.', { s: 'post', id: p.id });
      const mark = LIKE_MARKS.filter(function (m) { return before < m && p.likes >= m; }).pop();
      if (mark) notify('like', '❤️', '"' + (p.title.length > 14 ? p.title.slice(0, 14) + '…' : p.title) + '" 좋아요가 ' + U.fmt(mark) + '개를 넘었어요.', { s: 'post', id: p.id });
      if (r.fN >= Math.max(3, S.f * 0.004) || (last && r.fN > 0)) {
        const old = S.notifs.find(function (n) { return n.type === 'follow' && !n.read && n.link && n.link.id === p.id; });
        if (old) { old.cnt = (old.cnt || 0) + r.fN; old.text = '새로운 ' + G.plat().unit + ' ' + U.fmt(old.cnt) + '명이 생겼어요.'; old.t = S.t; S.notifs.splice(S.notifs.indexOf(old), 1); S.notifs.unshift(old); old.id = U.id('n'); }
        else { notify('follow', '👥', '새로운 ' + G.plat().unit + ' ' + U.fmt(r.fN) + '명이 생겼어요.', { s: 'post', id: p.id }); S.notifs[0].cnt = r.fN; }
        r.fN = 0;
      }
    }
    if (boostNow) revealViral(p);
    if (last) { if (p.vpend) revealViral(p); delete p.roll; if (G.onRollEnd && !silent) G.onRollEnd(p); }
    return true;
  }
  G.rolling = function () { return !!S && S.posts.some(function (p) { return p.roll; }); };
  /* 실시간으로 흐르는 시간(frac: 게임 시간 단위). 반응이 들어오는 동안에만 시계가 함께 간다. */
  G.tickRoll = function (frac) {
    if (!G.rolling()) return false;
    S.posts.forEach(function (p) { releaseRoll(p, frac); });
    S.tf = (S.tf || 0) + frac;
    while (S.tf >= 1) { S.tf -= 1; G.advance(1, { noRoll: true, noSave: true }); }
    G.checkAch();
    return true;
  };
  /* 남은 반응을 지금 한꺼번에 받기(보상 광고·다이아) */
  G.rushRoll = function () { if (!G.rolling()) return false; S.posts.forEach(function (p) { if (p.roll) releaseRoll(p, p.roll.left); }); G.checkAch(); G.save(); return true; };
  G.rollLeft = function (p) { return p.roll ? Math.max(0, p.roll.left) : 0; };
  function stagesOf(v) { return [Math.max(1, Math.round(v * U.rr(0.01, 0.03))), Math.round(v * U.rr(0.08, 0.15)), Math.round(v * U.rr(0.35, 0.5)), v]; }

  /* 게시물 관리 */
  G.togglePostComments = function (id) { const p = G.post(id); if (p) { p.closed = !p.closed; if (p.closed) { fx({ friend: -1 }); if (G.noteAction && p.views > 300) G.noteAction('closed'); } G.save(); } };
  G.deletePost = function (id) { const p = G.post(id); if (p) { p.deleted = true; p.tail.left = 0; fx({ trust: -0.5 }); if (G.noteAction && p.views > 300) G.noteAction('del'); G.save(); } };

  /* ═════════ 커뮤니티 ═════════ */
  function commPost(trig, ctx) {
    ctx = ctx || {};
    let cands = D.commPosts.filter(function (c) { return c.trig === trig && (!c.minF || S.f >= c.minF); });
    if (!cands.length) return null;
    const fresh = cands.filter(function (c) { return S.usedComm.indexOf(c.t) < 0; });
    const tpl = U.pick(fresh.length ? fresh : cands);
    S.usedComm.push(tpl.t); if (S.usedComm.length > 30) S.usedComm.shift();
    const rv = ctx.rival || (pickRival() || D.rivals[0]).name;
    const v = { title: ctx.title || (S.posts[0] ? S.posts[0].title : '그 게시물'), rival: rv, brand: ctx.brand || '그 브랜드' };
    const mix = tpl.tone === 'p' ? [0.7, 0.9] : tpl.tone === 'n' ? [0.15, 0.35] : [0.3, 0.7];
    const usedC = {};
    const cm = tpl.c.map(function (x) { return { nick: U.pick(D.commAuthors), text: G.fill(x, v), up: U.ri(3, 90) }; });
    const extra = U.ri(3, 6);
    for (let i = 0; i < extra; i++) {
      const r = U.rnd(); const tone = r < mix[0] ? 'p' : r < mix[1] ? 'x' : 'n';
      let line, guard = 0; do { line = U.pick(D.commCmts[tone]); guard++; } while (usedC[line] && guard < 8);
      usedC[line] = 1;
      cm.push({ nick: U.pick(D.commAuthors), text: line, up: U.ri(0, 40), tone: tone });
    }
    const scale = trig === 'world' ? U.ri(200, 4000) : Math.max(120, S.f * U.rr(0.05, 0.4));
    const post = {
      id: U.id('m'), board: tpl.board, trig: trig, tone: tpl.tone, title: G.fill(tpl.t, v), body: G.fill(tpl.b, v), author: U.pick(D.commAuthors),
      views: Math.round(scale), up: Math.round(scale * U.rr(0.02, 0.08)), cmts: cm, t: S.t, read: false, about: trig !== 'world', postId: ctx.postId || null
    };
    S.comm.unshift(post); if (S.comm.length > 50) S.comm.length = 50;
    if (trig !== 'world') notify('comm', '📢', '커뮤니티에 내 이야기가 올라왔어요: "' + post.title + '"', { s: 'comm', id: post.id }, trig === 'contro' || trig === 'reversal');
    return post;
  }
  G.commPost = commPost;
  G.commUnread = function () { return S.comm.filter(function (c) { return !c.read && c.about; }).length; };

  /* ═════════ 라이벌 ═════════ */
  function pickRival(near) {
    const myCat = S.profile.cat;
    return U.wpick(D.rivals, function (r) {
      const rs = S.rivals[r.id]; if (!rs) return 0;
      const ratio = (rs.f + 500) / (S.f + 500);
      let w = ratio > 0.2 && ratio < 8 ? 4 : 0.4;
      if (r.cats.indexOf(myCat) >= 0) w *= 3;
      if (near && (ratio < 0.1 || ratio > 20)) w = 0.05;
      return w;
    });
  }
  G.rivalList = function () {
    return D.rivals.map(function (r) { return Object.assign({}, r, S.rivals[r.id], { f0: r.f }); }).sort(function (a, b) { return b.f - a.f; });
  };
  function rivalsDaily() {
    D.rivals.forEach(function (r) {
      const rs = S.rivals[r.id];
      const before = rs.f;
      let rate = r.growth * U.rr(0.2, 1.5) / (1 + rs.f / 400000);
      const ratio = (rs.f + 500) / (S.f + 500);
      const near = ratio > 0.25 && ratio < 6;
      const roll = U.rnd();
      if (roll < 0.06) { rate += U.rr(0.08, 0.2) / (1 + rs.f / 300000); rs.mood = 1;
        if (near) notify('rival', '📈', '경쟁 계정 ' + U.fill(U.pick(D.rivalNews), { rival: '@' + r.nick }), { s: 'rivals' }); }
      else if (roll < 0.08) { rate = -U.rr(0.03, 0.1); rs.mood = -1;
        if (near) notify('rival', '📉', U.fill(U.pick(D.rivalBad), { rival: '@' + r.nick }), { s: 'rivals' }); }
      else rs.mood = 0;
      rs.f = Math.max(100, Math.round(rs.f * (1 + rate)));
      rs.d = rs.f - before;
      if (rs.passed && rs.f > S.f * 1.02) { rs.passed = 0; if (near) notify('rival', '😤', '@' + r.nick + '이(가) 다시 나를 앞질렀어요!', { s: 'rivals' }); }
      if (near && rs.d > 20000 && U.rnd() < 0.3) notify('rival', '👀', '경쟁 계정 @' + r.nick + '의 팔로워가 ' + U.fmt(rs.d) + '명 증가했습니다.', { s: 'rivals' });
    });
    if (S.f >= 5000 && U.rnd() < 0.12) commPost('rivalcmp');
  }
  /* 라이벌에게 직접 행동 */
  G.rivalAction = function (id, act) {
    const r = D.rivals.find(function (x) { return x.id === id; }), rs = S.rivals[id];
    if (!r || !rs) return null;
    if (rs.actT != null && S.t - rs.actT < 24) return { text: '오늘은 이미 @' + r.nick + '에게 연락했어요. 내일 다시 시도해 보세요.', ok: false };
    rs.actT = S.t; let text, ok = true;
    if (act === 'cheer') { rs.rel = U.clamp(rs.rel + U.ri(4, 8), -100, 100); fx({ like: 0.5 }); text = '@' + r.nick + '의 게시물에 응원 댓글을 남겼어요. 관계가 조금 가까워졌습니다.'; }
    else if (act === 'collab') {
      const ratio = (S.f + 1000) / (rs.f + 1000);
      const p = U.clamp(0.15 + rs.rel / 120 + Math.min(0.4, ratio * 0.3) + (G._msgMod || 0), 0.02, 0.95);
      const ticket = !!S.flags.collabTicket; if (ticket) S.flags.collabTicket = 0;
      if (ticket || U.rnd() < p) {
        const gain = Math.round(Math.min(rs.f, S.f * 3 + 2000) * U.rr(0.02, 0.05));
        rs.rel = U.clamp(rs.rel + 12, -100, 100); S.hist.collabs++; addF(gain); if (G.noteAction) G.noteAction('collab'); fx({ buzz: 4, like: 1 });
        commPost('rival', { rival: r.name });
        text = '@' + r.nick + '와(과) 합방 성사! ' + G.plat().unit + ' +' + U.fmt(gain) + '명';
        G.advance(4, { quiet: true });
      } else { ok = false; rs.rel = U.clamp(rs.rel - 2, -100, 100); text = '@' + r.nick + ': "지금은 스케줄이 안 되네요 ㅠㅠ" — 관계를 더 쌓거나 규모를 키워 보세요.'; }
    } else if (act === 'snipe') {
      rs.rel = U.clamp(rs.rel - U.ri(18, 30), -100, 100); fx({ buzz: 6, contro: 5, like: -2 });
      const gain = Math.round(S.f * U.rr(0.005, 0.03)); addF(gain);
      commPost('rivalwar', { rival: r.name });
      text = '@' + r.nick + '을(를) 저격했어요. 구경꾼이 몰려와 ' + G.plat().unit + ' +' + U.fmt(gain) + '명. 하지만 여론이 좋지만은 않아요.';
      if (!S.crisis && S.f >= 3000 && U.rnd() < 0.3) startCrisis('c18', { rival: r.name });
    }
    G.checkAch(); G.save();
    return { text: text, ok: ok };
  };

  /* ═════════ 이벤트 ═════════ */
  function eligible(e) { return S.f >= (e.minF || 0) && (!e.maxF || S.f <= e.maxF) && S.usedEvt.indexOf(e.id) < 0; }
  function rollEvent() {
    const r = U.rnd();
    const contP = S.f < 1500 ? 0 : 0.05 + S.stats.contro / 220 + (S.flags.hiddenPending ? 0.12 : 0) + (S.adFatigue >= 3 ? 0.08 : 0) + (S.f > 100000 ? 0.05 : 0);
    if (!S.crisis && r < contP) { if (startCrisis()) return true; }
    const isRival = U.rnd() < 0.32;
    const pool = (isRival ? D.rivalEvents : D.events).filter(eligible);
    const ev = U.wpick(pool, function (e) { return e.w; });
    if (!ev) return false;
    S.usedEvt.push(ev.id); if (S.usedEvt.length > 26) S.usedEvt.shift();
    const p = { kind: 'event', src: isRival ? 'rival' : 'life', id: ev.id };
    if (isRival) {
      const rv = ev.id === 'r09' ? D.rivals[D.rivals.length - 1] : pickRival(true) || D.rivals[0];
      p.rivalId = rv.id;
      notify('rival', ev.icon, G.fill(ev.title, { rival: '@' + rv.nick }), null);
    }
    if (G.inboxEvent) G.inboxEvent(p); else queue(p);
    S.lastEvtT = S.t; S.hist.events++;
    return true;
  }
  G.eventData = function (p) {
    const list = p.src === 'rival' ? D.rivalEvents : D.events;
    const ev = list.find(function (e) { return e.id === p.id; });
    const rv = p.rivalId ? D.rivals.find(function (r) { return r.id === p.rivalId; }) : null;
    const v = { rival: rv ? rv.name : '' };
    return { ev: ev, rival: rv, icon: ev.icon, title: G.fill(ev.title, v), desc: G.fill(ev.desc, v), choices: ev.choices.map(function (c) { return G.fill(c.l, v); }) };
  };
  /* 효과 적용 + 사람이 읽을 수 있는 요약 반환 */
  function applyEffects(e, ctx) {
    const out = []; if (!e) return out; ctx = ctx || {};
    STAT_KEYS.forEach(function (k) { if (e[k]) { fx((function () { const o = {}; o[k] = e[k]; return o; })()); out.push({ label: G.STAT_NAMES[k], v: e[k], bad: k === 'contro' ? e[k] > 0 : e[k] < 0 }); } });
    if (e.fp) { const d = addF(S.f * e.fp / 100 * (e.fp > 0 ? 0.7 / (1 + S.f / 400000) : 1)); if (d) out.push({ label: G.plat().unit, v: d, bad: d < 0, num: 1 }); }
    if (e.fa) { const d = addF(e.fa); out.push({ label: G.plat().unit, v: d, bad: d < 0, num: 1 }); }
    if (e.money) { S.money = Math.max(0, S.money + e.money); out.push({ label: '자산', v: e.money, bad: e.money < 0, won: 1 }); }
    if (e.m) { const d = earn(payScale() * e.m * U.rr(0.8, 1.2)); out.push({ label: '수익', v: d, won: 1 }); }
    if (e.rel && ctx.rivalId) { const rs = S.rivals[ctx.rivalId]; rs.rel = U.clamp(rs.rel + e.rel, -100, 100); out.push({ label: '관계', v: e.rel, bad: e.rel < 0 }); }
    if (e.collab) S.hist.collabs++;
    if (e.boost) Object.keys(e.boost).forEach(function (k) { S.boosts[k] = (S.boosts[k] || 0) + e.boost[k]; out.push({ label: G.boostName(k), v: e.boost[k], tag: 1 }); });
    if (e.flag) S.flags[e.flag] = 1;
    if (e.comm) commPost(e.comm, { rival: ctx.rivalName });
    if (e.heat && S.crisis) S.crisis.heat += e.heat;
    if (e.rest) { S.t += e.rest; S.lastPostT += e.rest; out.push({ label: '휴식', v: e.rest + '시간', tag: 1 }); }
    return out;
  }
  G.boostName = function (k) { return { viral2: '바이럴 확률 2배', reach3: '노출 3배', quality: '퀄리티 UP', instant: '제작 시간 0', live2: '라이브 시청자 2배', trendPeek: '트렌드 예보' }[k] || k; };
  G.resolveEvent = function (p, idx) {
    const d = G.eventData(p), c = d.ev.choices[idx];
    const win = c.p == null || U.rnd() < c.p;
    const v = { rival: d.rival ? d.rival.name : '' };
    const effects = applyEffects(win ? c.e : c.e2, { rivalId: p.rivalId, rivalName: v.rival });
    log(d.title + ' → ' + G.fill(c.l, v));
    G.checkAch(); G.save();
    return { text: G.fill(win ? c.r : c.r2, v), effects: effects, win: win };
  };

  /* ═════════ 논란 ═════════ */
  function startCrisis(id, ctx) {
    if (S.crisis) return false; ctx = ctx || {};
    let ev;
    if (id) ev = D.contros.find(function (c) { return c.id === id; });
    else {
      ev = U.wpick(D.contros, function (c) {
        if (S.f < c.minF) return 0;
        if (c.needs === 'ads' && !S.hist.ads) return 0;
        if (c.needs === 'gbs' && !S.hist.gbs) return 0;
        if (c.needs === 'hiddenAds') return S.flags.hiddenPending ? 14 : 0;
        if (c.needs === 'adFatigue') return S.adFatigue >= 3 ? 10 : 0;
        if (c.kind === 'adprod' && S.flags.badAd) return 6;
        return (S.usedEvt.indexOf(c.id) >= 0 ? 0.2 : 1) * (4 - c.sev);
      });
    }
    if (!ev) return false;
    const kind = D.controKinds[ev.kind];
    const pg = ev.pg != null ? ev.pg : kind.pg;
    const rv = ctx.rival || (pickRival(true) || D.rivals[0]).name;
    S.crisis = { id: ev.id, kind: ev.kind, sev: ev.sev, guilty: ev.needs === 'hiddenAds' ? true : U.rnd() < pg, heat: 30 + ev.sev * 22, t0: S.t, responded: false, resp: null, lost: 0, rival: rv, postId: ctx.postId || null, f0: S.f };
    if (ev.needs === 'hiddenAds') S.flags.hiddenPending = 0;
    if (ev.kind === 'adprod') S.flags.badAd = 0;
    S.usedEvt.push(ev.id);
    fx({ contro: ev.sev * 4 + 2, buzz: ev.sev * 2 });
    S.hist.contros++;
    notify('contro', '🚨', '논란 발생! ' + G.fill(ev.title, { rival: rv }), { s: 'crisis' }, true);
    commPost(ev.kind === 'hidden' ? 'hidden' : 'contro', { rival: rv });
    log('논란 발생: ' + G.fill(ev.title, { rival: rv }));
    queue({ kind: 'crisis' });
    return true;
  }
  G.startCrisis = startCrisis;
  G.crisisData = function () {
    if (!S.crisis) return null;
    const c = S.crisis, ev = D.contros.find(function (x) { return x.id === c.id; });
    const v = { rival: c.rival };
    return { ev: ev, title: G.fill(ev.title, v), desc: G.fill(ev.desc, v), hint: G.fill(c.guilty ? ev.gh : (ev.ih || ev.gh), v), kind: D.controKinds[ev.kind].name, c: c };
  };
  G.respondCrisis = function (respId) {
    const c = S.crisis; if (!c || c.responded) return null;
    const kind = D.controKinds[c.kind];
    const idx = D.responses.findIndex(function (r) { return r.id === respId; });
    const st = S.stats;
    let score = (c.guilty ? kind.g : kind.i)[idx] + (st.trust - 50) / 40 + (st.like - 50) / 80 + U.rr(-1.1, 1.1);
    if (respId === 'fans') score += (st.loyal - 40) / 35;
    if (respId === 'humor') score += (st.buzz - 40) / 60 + (st.friend - 40) / 80;
    if (respId === 'apology' && S.hist.contros >= 4) score -= 0.5;
    if (S.t - c.t0 > 36) score -= 0.6;
    const tier = score >= 1.2 ? 0 : score >= -0.2 ? 1 : 2;
    const e = Object.assign({}, D.responseFx[respId][tier]);
    if (e.fp < 0) e.fp *= 0.6 + c.sev * 0.4;
    const heat = e.heat; delete e.heat;
    c.heat = Math.max(0, c.heat + heat * (tier === 2 ? 1 : 1));
    c.responded = true; c.resp = respId; c.tier = tier;
    const effects = applyEffects(e);
    if (tier === 0) S.hist.greatResp++;
    if (tier === 2) commPost('contro', { rival: c.rival });
    if (respId === 'close' && c.postId) { const p = G.post(c.postId); if (p) p.closed = true; }
    if (respId === 'delete' && c.postId) { const p = G.post(c.postId); if (p) { p.deleted = true; p.tail.left = 0; } }
    log('논란 대응: ' + D.responses[idx].name + ' → ' + ['대성공', '무난', '악화'][tier]);
    if (c.heat <= 0) endCrisis();
    G.checkAch(); G.save();
    return { tier: tier, text: D.responseText[respId][tier], effects: effects, resolved: !S.crisis };
  };
  function endCrisis() {
    const c = S.crisis; if (!c) return;
    S.crisis = null;
    const lost = Math.max(0, c.f0 - S.f);
    notify('contro', '🕊️', '논란이 잠잠해졌어요.' + (lost > 0 ? ' (이번 논란으로 ' + U.fmt(lost) + '명이 떠났어요)' : ''), null);
    fx({ contro: -3 });
    /* 여론 반전: 억울한 경우에만 */
    if (!c.guilty && c.resp !== 'apology' && c.resp !== 'delete' && U.rnd() < (c.tier === 0 ? 0.75 : c.tier === 1 ? 0.5 : 0.25)) {
      const back = Math.round(lost * U.rr(0.8, 1.3) + S.f * U.rr(0.03, 0.07));
      addF(back); fx({ like: 8, trust: 8, contro: -8, loyal: 4 });
      S.hist.reversals++; S.flags.reversalGlow = S.t + 48;
      commPost('reversal');
      notify('contro', '🔄', '여론 반전! 논란이 사실이 아닌 것으로 밝혀졌어요.', { s: 'comm' }, true);
      queue({ kind: 'reversal', back: back });
      log('여론 반전 성공');
    }
  }
  function crisisTick() {
    const c = S.crisis; if (!c) return;
    const loss = Math.round(S.f * (c.heat / 100) * 0.0011 * (0.5 + c.sev / 2) * (1.2 - S.stats.loyal / 160));
    if (loss > 0) { addF(-loss); c.lost += loss; }
    c.heat -= (c.responded ? 2.4 : 0.55) * (1 + G.equip('calm'));
    if (!c.responded && (S.t - c.t0) % 24 === 23) { fx({ trust: -2 }); notify('contro', '⏰', '논란에 아직 대응하지 않았어요. 실망한 사람들이 떠나고 있습니다.', { s: 'crisis' }, true); }
    if (c.lost > 300 && (S.t - c.t0) % 12 === 6) notify('unfollow', '💔', G.plat().unit + ' ' + U.fmt(c.lost) + '명이 떠났어요.', { s: 'crisis' });
    /* 몰락 판정 */
    if (S.peakF >= 10000 && S.stats.contro >= 90 && S.f < S.peakF * 0.45) { S.flags.collapsed = 1; queue({ kind: 'ending', forced: true }); }
    if (c.heat <= 0) endCrisis();
  }

  /* ═════════ 광고 · 공동구매 ═════════ */
  function fitScore(o) { return o.fit.indexOf(S.profile.cat) >= 0 ? 1.2 : 0.85; }
  function genOffers() {
    const P = G.plat(), day = G.day();
    S.offers = S.offers.filter(function (o) { if (o.exp < day) { if (o.type === 'ad') S.brandRep = Math.max(0, S.brandRep - 1); return false; } return true; });
    if (S.offers.length >= 3 || S.crisis && S.crisis.heat > 40) return;
    if (S.peakF >= P.offerMinF && U.rnd() < 0.3 + S.brandRep / 300 + (S.flags.agency ? 0.12 : 0)) {
      const b = U.wpick(D.brands, function (x) {
        if (x.big && !G.unlocked('bigad')) return 0;
        if (S.offers.some(function (o) { return o.ref === x.id; })) return 0;
        return (x.fit.indexOf(S.profile.cat) >= 0 ? 5 : 1) * (x.big ? 1.5 : 1);
      });
      if (b) {
        const pay = Math.round(b.pay * P.payMult * payScale() * (0.7 + S.stats.trust / 160) * (0.8 + S.brandRep / 200) * (S.flags.agency ? 1.2 : 1) * (1 + G.equip('pay')) * fitScore(b) * U.rr(0.85, 1.15) / 1000) * 1000;
        S.offers.push({ uid: U.id('o'), type: 'ad', ref: b.id, pay: pay, exp: day + 3 });
        if (G.inboxOffer) G.inboxOffer(S.offers[S.offers.length - 1]);
        notify('offer', '💼', '광고 제안 도착! ' + b.brand + ' — ' + b.item + ' (' + U.won(pay) + ')', { s: 'biz' }, true);
      }
    }
    if (G.unlocked('gb') && S.offers.length < 3 && U.rnd() < 0.2 + S.stats.trust / 500) {
      const pr = U.wpick(D.products, function (x) { return S.offers.some(function (o) { return o.ref === x.id; }) ? 0 : (x.fit.indexOf(S.profile.cat) >= 0 ? 5 : 1); });
      if (pr) {
        S.offers.push({ uid: U.id('o'), type: 'gb', ref: pr.id, exp: day + 3, sampled: false });
        if (G.inboxOffer) G.inboxOffer(S.offers[S.offers.length - 1]);
        notify('offer', '🛒', '공동구매 제안 도착! ' + pr.item, { s: 'biz' }, true);
      }
    }
  }
  G.offerData = function (o) {
    if (o.type === 'ad') { const b = D.brands.find(function (x) { return x.id === o.ref; }); return { o: o, b: b, fit: b.fit.indexOf(S.profile.cat) >= 0 }; }
    const p = D.products.find(function (x) { return x.id === o.ref; });
    return { o: o, p: p, fit: p.fit.indexOf(S.profile.cat) >= 0, est: gbEstimate(p, 1) };
  };
  function gbEstimate(p, rand) {
    const st = S.stats;
    const sales = S.f * 0.004 * (st.trust / 50) * (0.6 + st.loyal / 100) * fitScore(p) / (1 + S.adFatigue * 0.25) * (22000 / p.price + 0.3) * rand;
    return { sales: Math.max(3, Math.round(sales)), profit: Math.round(Math.max(3, Math.round(sales)) * p.price * p.margin) };
  }
  G.rejectOffer = function (uid) {
    const i = S.offers.findIndex(function (o) { return o.uid === uid; }); if (i < 0) return;
    const o = S.offers[i]; S.offers.splice(i, 1);
    if (o.type === 'ad') { S.hist.adRejects++; const b = D.brands.find(function (x) { return x.id === o.ref; }); if (b.risky) fx({ trust: 1 }); }
    G.checkAch(); G.save();
  };
  G.acceptAd = function (uid, styleId) {
    const i = S.offers.findIndex(function (o) { return o.uid === uid; }); if (i < 0) return null;
    const o = S.offers[i], b = D.brands.find(function (x) { return x.id === o.ref; });
    const style = D.adStyles.find(function (x) { return x.id === styleId; });
    S.offers.splice(i, 1);
    const tpl = Object.assign({}, D.archetypes.pro, { id: 'ad_' + b.id, emoji: b.emoji, title: '', hook: '', arche: 'pro', cats: b.fit, tags: ['ad', 'review'], minF: 0, cost: 0, fx: {}, hate: 0.08 + (b.risky ? 0.12 : 0) + S.adFatigue * 0.03, risk: 0 });
    const title = style.disclose ? '[광고] ' + b.brand + ' ' + b.item + (styleId === 'honest' ? ' 솔직 리뷰' : ' 써봤어요') : '요즘 내가 푹 빠진 ' + b.item + ' (내돈내산)';
    const res = G.createPost(null, null, {}, { tpl: tpl, offer: b, title: title, reach: style.reach * (1 / (1 + S.adFatigue * 0.12)) });
    let pay = o.pay; if (style.bonus) pay += Math.round(o.pay * style.bonus * (0.5 + S.stats.loyal / 100));
    earn(pay);
    fx(style.fx);
    if (b.risky) fx({ trust: -4, contro: 3 });
    if (!style.disclose) { S.flags.hiddenPending = (S.flags.hiddenPending || 0) + 1; S.hist.hiddenAds++; }
    if (U.rnd() > b.q && styleId !== 'honest') S.flags.badAd = 1;
    if (styleId === 'honest' && b.q < 0.5) { fx({ trust: 3 }); }
    S.brandRep = U.clamp(S.brandRep + style.brand + (res.post.grade === 'flop' ? -4 : res.post.grade === 'ok' ? 1 : 5), 0, 100);
    S.adFatigue += 1; S.hist.ads++;
    if (S.adFatigue >= 3) { fx({ loyal: -2, like: -1.5, trust: -1 }); if (U.rnd() < 0.5) commPost('adover', { brand: b.brand }); }
    else if (U.rnd() < 0.5) commPost('ad', { brand: b.brand });
    log('광고 진행: ' + b.brand + ' (' + style.name + ') +' + U.won(pay));
    G.checkAch(); G.save();
    return { post: res.post, pay: pay, brand: b, style: style, happened: res.happened };
  };
  G.sampleGB = function (uid) {
    const o = S.offers.find(function (x) { return x.uid === uid; }); if (!o || o.sampled) return null;
    const p = D.products.find(function (x) { return x.id === o.ref; });
    o.sampled = true;
    const seen = U.clamp(p.q + U.rr(-0.12, 0.12), 0, 1);
    o.hint = seen >= 0.65 ? '직접 써보니 품질이 꽤 좋아요. 자신 있게 추천할 수 있겠어요. 👍' : seen >= 0.45 ? '나쁘진 않은데… 가격만큼의 값어치인지는 애매해요. 🤔' : '솔직히 별로예요. 이걸 팔면 원망을 들을 것 같아요. 👎';
    G.advance(6, { quiet: true }); G.save();
    return o.hint;
  };
  G.runGB = function (uid) {
    const i = S.offers.findIndex(function (o) { return o.uid === uid; }); if (i < 0) return null;
    const o = S.offers[i], p = D.products.find(function (x) { return x.id === o.ref; });
    S.offers.splice(i, 1);
    const est = gbEstimate(p, 1), real = gbEstimate(p, U.rr(0.6, 1.5));
    earn(real.profit);
    const good = U.rnd() < p.q + 0.1;
    const success = real.sales >= est.sales * 0.8;
    const effects = [];
    S.adFatigue += 1.5;
    if (success) S.hist.gbs++;
    let after;
    if (good) { after = '구매자들의 후기가 좋아요! "믿고 사는 ' + S.profile.nick + ' 공구"라는 말이 생겼습니다.'; effects.push.apply(effects, applyEffects({ trust: 3, loyal: 2 })); if (U.rnd() < 0.6) commPost('gb'); }
    else { after = '제품 품질에 대한 불만 후기가 올라오고 있어요… 팔로워들의 신뢰가 흔들립니다.'; effects.push.apply(effects, applyEffects({ trust: -8, like: -4, loyal: -3, contro: 4 })); commPost('gbbad'); S.flags.badAd = 1; if (!S.crisis && U.rnd() < 0.45) startCrisis('c11'); }
    if (S.adFatigue >= 4) fx({ loyal: -2, like: -1 });
    notify('offer', '🛒', p.item + ' 공동구매 마감! ' + U.comma(real.sales) + '개 판매, 수익 ' + U.won(real.profit), { s: 'biz' });
    log('공동구매: ' + p.item + ' ' + U.comma(real.sales) + '개 +' + U.won(real.profit));
    G.advance(12, { quiet: true });
    G.checkAch(); G.save();
    return { p: p, est: est, sales: real.sales, profit: real.profit, success: success, good: good, after: after, effects: effects };
  };

  /* ═════════ 상점 ═════════ */
  G.buy = function (id) {
    const it = D.shop.find(function (x) { return x.id === id; }); if (!it) return { error: '없는 아이템' };
    if (!it.consumable && G.hasItem(id)) return { error: '이미 보유 중이에요' };
    if (it.minF && S.peakF < it.minF) return { error: U.fmt(it.minF) + '명부터 구매할 수 있어요' };
    if (S.money < it.price) return { error: '돈이 부족해요' };
    S.money -= it.price;
    if (it.consumable) {
      if (it.use.boost) S.boosts[it.use.boost] = (S.boosts[it.use.boost] || 0) + it.use.n;
      if (it.use.fx) fx(it.use.fx);
      S.flags.bought = (S.flags.bought || 0) + 1;
    }
    if (S.inv.indexOf(id) < 0) S.inv.push(id);
    if (it.badge) S.profile.badge = true;
    if (it.frame) S.profile.frame = it.frame;
    G.checkAch(); G.save();
    return { ok: true, item: it };
  };
  G.setFrame = function (frame) { S.profile.frame = frame; G.save(); };

  /* ═════════ 광고 시청 보상 ═════════ */
  G.AD_LIMIT = 5;
  G.claimAdReward = function (id) {
    if (S.adsToday >= (G.adLimit ? G.adLimit() : G.AD_LIMIT)) return { error: '오늘은 더 볼 수 없어요' };
    const r = D.adRewards.find(function (x) { return x.id === id; }); if (!r) return { error: '없는 보상' };
    S.adsToday++;
    let text = r.name;
    if (r.boost) S.boosts[r.boost] = (S.boosts[r.boost] || 0) + r.n;
    if (r.gems) S.gems = (S.gems || 0) + r.gems;
    if (r.rush) { if (!G.rolling()) { S.adsToday--; return { error: '지금 반응이 들어오는 게시물이 없어요' }; } G.rushRoll(); text = '남은 반응을 한 번에 받았어요'; }
    if (r.followers) { const n = Math.round(15 + S.f * U.rr(0.008, 0.016)); addF(n); text = G.plat().unit + ' +' + U.fmt(n) + '명'; }
    G.save();
    return { ok: true, text: text };
  };

  /* ═════════ 시간 진행 ═════════ */
  G.advance = function (hours, opt) {
    opt = opt || {};
    const sum = { f0: S.f, views: 0, money0: S.money, events: 0, hours: hours };
    for (let i = 0; i < hours; i++) {
      S.t++;
      if (!opt.noRoll) S.posts.forEach(function (p) { releaseRoll(p, 1); });
      /* 기존 게시물 조회수 꼬리 */
      S.posts.forEach(function (p) {
        if (!p.tail || p.tail.left <= 0 || p.deleted) return;
        const age = S.t - p.t;
        let v = Math.ceil(p.tail.left * (2.2 / p.tail.hours));
        if (age > p.tail.hours * 2) v = p.tail.left;
        v = Math.min(v, p.tail.left);
        p.tail.left -= v; p.views += v; S.totalViews += v; S.daily.views += v; sum.views += v;
        p.likes += Math.round(v * 0.07); p.comments += Math.round(v * 0.006);
        const gain = Math.round(v * (p.conv || 0.02) * 0.35);
        if (gain > 0) { addF(gain); p.gain += gain; }
        if (G.plat().revPerView > 0 && S.f >= G.plat().revMinF) p.rev += earn(v * G.plat().revPerView);
      });
      crisisTick();
      if (G.onHour) G.onHour();
      /* 활동이 끊기면 이탈 */
      const idle = S.t - S.lastPostT;
      if (idle > 72 && S.f > 200) { const d = Math.round(S.f * 0.0003); if (d) addF(-d); }
      /* 최근 게시물에 추가 댓글 */
      const lp = S.posts[0];
      if (lp && !lp.roll && !lp.closed && !lp.deleted && S.t - lp.t < 30 && U.rnd() < U.clamp(lp.views / 5000, 0.02, 0.28)) {
        const n = lp.views > 3000 ? U.ri(1, 2) : 1; addComments(lp, n, S.t); lp.comments += n;
        if (U.rnd() < 0.35) { const c = lp.cmts[lp.cmts.length - 1]; notify('cmt', '💬', c.nick + '님이 댓글을 남겼어요: "' + c.text + '"', { s: 'post', id: lp.id }); }
      }
      /* 랜덤 이벤트 */
      if (!opt.quiet && S.queue.every(function (q) { return q.kind !== 'event' && q.kind !== 'crisis'; }) && !(S.dms || []).some(function (d) { return d.type === 'event' && !d.reply && !d.ignored; }) && S.t - S.lastEvtT >= 9 && S.hist.posts >= 2) {
        const p = (opt.fromPost ? 0.05 : 0.03) * (S.f >= 1000 ? 1.2 : 0.8);
        if (U.rnd() < p) { if (rollEvent()) sum.events++; S.lastEvtT = S.t; }
      }
      if (S.t % 24 === 0) newDay();
    }
    sum.df = S.f - sum.f0; sum.dmoney = S.money - sum.money0;
    if (!opt.fromPost && !opt.noSave) { G.checkAch(); G.save(); }
    return sum;
  };
  function newDay() {
    const day = G.day(), st = S.stats;
    S.daily = { day: day, f: S.f, views: 0, money: 0 };
    S.adsToday = 0;
    S.chart.push({ d: day, f: S.f }); if (S.chart.length > 120) S.chart.shift();
    /* 성향의 자연 변화 */
    st.buzz = Math.max(0, st.buzz - (st.buzz > 40 ? 1.2 : 0.4));
    st.contro = Math.max(0, st.contro - (S.crisis ? 0 : 0.8));
    if (S.t - S.lastPostT > 48) { st.loyal = Math.max(0, st.loyal - 1); st.friend = Math.max(0, st.friend - 0.5); }
    S.adFatigue = Math.max(0, S.adFatigue - 0.5);
    if (S.boosts.trendPeek > 0) S.boosts.trendPeek--;
    if (S.trend && day > S.trend.until) rotateTrend();
    rivalsDaily();
    genOffers();
    if (U.rnd() < 0.5) commPost('world');
    if (S.t - S.lastPostT > 72 && S.f >= 3000 && U.rnd() < 0.5) commPost('idle');
    if (S.flags.fanAccount && U.rnd() < 0.08) { notify('fan', '🏰', G.fill(U.pick(D.notifTpl.fanacc)), { s: 'comm' }); commPost('fan'); }
    if (G.unlocked('fan') && S.stats.loyal > 50 && U.rnd() < 0.1) commPost('fan');
    if (G.onNewDay) G.onNewDay();
  }

  /* ═════════ 라이브 방송 ═════════ */
  G.liveTypes = function () {
    return D.liveTypes.map(function (t) {
      let lock = null;
      if (!G.unlocked('live')) lock = '1,000명부터';
      else if (t.minF && S.peakF < t.minF) lock = U.fmt(t.minF) + '명부터';
      else if (t.crisis && !S.crisis) lock = '논란 중에만';
      return { t: t, lock: lock, fit: t.cats && t.cats.indexOf(S.profile.cat) >= 0 };
    });
  };
  G.liveStart = function (typeId) {
    const t = D.liveTypes.find(function (x) { return x.id === typeId; });
    const st = S.stats;
    let base = (5 + S.f * 0.018 * (0.5 + st.loyal / 100 + st.friend / 200)) * t.view * (1 + G.equip('live')) * G.timeBoost();
    if (t.cats && t.cats.indexOf(S.profile.cat) >= 0) base *= 1.25;
    if (S.boosts.live2 > 0) { base *= 2; S.boosts.live2--; }
    if (S.crisis) base *= 1 + S.crisis.heat / 120;
    const lastLive = S.flags.lastLiveT; if (lastLive != null && S.t - lastLive < 20) base *= 0.6;
    return {
      type: t, tick: 0, viewers: Math.max(2, Math.round(base * 0.3)), target: Math.max(3, base), peak: 0, total: Math.max(3, Math.round(base * 0.5)), donate: 0, mood: 0,
      fx: {}, fBonus: 0, cd: {}, incidents: 0, usedInc: [], addressed: false, sold: 0, bad: 0, ended: false, nextInc: U.ri(8, 14), usedChat: [], rivalId: null
    };
  };
  function liveLine(sess, key, v) {
    const pool = D.liveChat[key] || D.liveChat.general;
    const cand = pool.filter(function (x) { return sess.usedChat.indexOf(x) < 0; });
    const line = U.pick(cand.length ? cand : pool);
    sess.usedChat.push(line); if (sess.usedChat.length > 45) sess.usedChat.shift();
    return G.fill(line, v);
  }
  function liveMsg(sess, key, cls) { return { nick: vnick(cls === 'hate' ? { id: 'hater' } : null), text: liveLine(sess, key), cls: cls || '' }; }
  /* 한 틱(약 1초) 진행: 채팅·시청자·후원·돌발 이벤트 */
  G.liveTick = function (sess) {
    if (sess.ended) return null;
    sess.tick++;
    const out = { chats: [], donation: null, incident: null };
    const ramp = Math.min(1, sess.tick / 12);
    const goal = sess.target * (0.3 + 0.7 * ramp) * (1 + sess.mood);
    sess.viewers = Math.max(1, Math.round(sess.viewers + (goal - sess.viewers) * 0.25 + U.rr(-0.04, 0.04) * goal));
    sess.peak = Math.max(sess.peak, sess.viewers);
    sess.total += Math.max(0, Math.round(sess.viewers * U.rr(0.01, 0.05)));
    sess.mood *= 0.93;
    const n = sess.viewers < 20 ? (U.rnd() < 0.6 ? 1 : 0) : sess.viewers < 500 ? U.ri(1, 2) : U.ri(2, 3);
    const heat = S.crisis ? S.crisis.heat : 0;
    for (let i = 0; i < n; i++) {
      const r = U.rnd();
      const hateP = (S.f < 3000 ? 0.01 : 0.04) + S.stats.contro / 500 + heat / 250 + sess.bad * 0.08;
      if (G.gearState && U.rnd() < 0.05 && G.gearState().live < Math.min(3, G.gearState().need)) out.chats.push(liveMsg(sess, 'gearBad'));
      else if (r < hateP) out.chats.push(liveMsg(sess, 'hater', 'hate'));
      else if (r < hateP + 0.4) out.chats.push(liveMsg(sess, sess.type.id));
      else out.chats.push(liveMsg(sess, 'general'));
    }
    /* 후원 */
    if (S.f >= 300 && U.rnd() < 0.16 + sess.mood * 0.3) {
      const amt = Math.max(1000, Math.round(sess.viewers * U.rr(4, 40) * sess.type.donate * (1 + G.equip('donate')) * (0.5 + S.stats.loyal / 80) / 1000) * 1000);
      sess.donate += amt; out.donation = { nick: vnick(D.personas[0]), amt: amt, text: liveLine(sess, 'donate') };
    }
    /* 돌발 이벤트 */
    if (sess.tick >= sess.nextInc && sess.incidents < 3) {
      const inc = U.wpick(D.liveIncidents, function (x) { return sess.usedInc.indexOf(x.id) >= 0 || S.f < (x.minF || 0) ? 0 : (x.hater ? 1 + S.stats.contro / 30 : 1); });
      if (inc) {
        sess.usedInc.push(inc.id); sess.incidents++; sess.nextInc = sess.tick + U.ri(12, 18);
        const rv = pickRival(true) || D.rivals[0]; sess.rivalId = rv.id;
        if (inc.donate) { const amt = Math.max(10000, Math.round(sess.viewers * 60 * inc.donate / 1000) * 1000); sess.donate += amt; out.donation = { nick: vnick(D.personas[0]), amt: amt, text: '항상 응원합니다!!', big: 1 }; }
        if (inc.surge) for (let k = 0; k < 3; k++) out.chats.push(liveMsg(sess, 'surge'));
        if (inc.hater) for (let k = 0; k < 3; k++) out.chats.push(liveMsg(sess, 'hater', 'hate'));
        out.incident = { id: inc.id, icon: inc.icon, title: G.fill(inc.title, { rival: rv.name }), desc: inc.desc, choices: inc.choices.map(function (c) { return c.l; }) };
        sess.pending = inc;
      }
    }
    return out;
  };
  G.liveAct = function (sess, actId) {
    const a = D.liveActions.find(function (x) { return x.id === actId; });
    if (!a || (sess.cd[actId] || 0) > sess.tick) return null;
    sess.cd[actId] = sess.tick + a.cd;
    const out = { chats: [], text: '' };
    let key = actId;
    Object.keys(a.fx).forEach(function (k) { sess.fx[k] = (sess.fx[k] || 0) + a.fx[k]; });
    sess.mood += a.view;
    if (actId === 'joke' && U.rnd() < a.risk * (1.3 - S.stats.friend / 100)) { key = 'jokeBad'; sess.mood -= 0.12; sess.fx.like = (sess.fx.like || 0) - 0.5; out.text = '농담이 살짝 미끄러졌어요…'; }
    else if (actId === 'joke') out.text = '채팅창이 웃음바다가 됐어요!';
    if (actId === 'answer') out.text = '질문을 읽고 성심껏 답했어요.';
    if (actId === 'thanks') { out.text = '팬들에게 고마운 마음을 전했어요.'; if (S.f >= 300 && U.rnd() < 0.6) { const amt = Math.max(1000, Math.round(sess.viewers * U.rr(15, 50) * a.donate * sess.type.donate / 1000) * 1000); sess.donate += amt; out.donation = { nick: vnick(D.personas[0]), amt: amt, text: liveLine(sess, 'donate') }; } }
    if (actId === 'address') {
      if (S.crisis && !sess.addressed) { sess.addressed = true; out.text = '논란에 대해 직접 입을 열었어요. 시청자가 몰려듭니다.'; sess.mood += 0.3; }
      else if (S.crisis) { out.text = '같은 해명을 반복했어요.'; }
      else { out.text = '"요즘 별일 없어요~" 근황을 전했어요.'; key = 'answer'; sess.mood -= 0.1; }
    }
    if (actId === 'product') {
      const amt = Math.round(sess.viewers * U.rr(20, 60) * (S.stats.trust / 60) / 1000) * 1000; sess.sold += amt; sess.donate += 0;
      out.text = amt > 0 ? '제품을 소개했어요. 판매 수수료 +' + U.won(amt) : '제품을 소개했지만 반응이 없어요.';
      sess.productN = (sess.productN || 0) + 1; if (sess.productN >= 3) { sess.fx.trust = (sess.fx.trust || 0) - 1; sess.fx.loyal = (sess.fx.loyal || 0) - 1; out.text += ' (광고가 너무 잦다는 채팅이 보여요)'; }
    }
    const n = Math.min(4, 2 + Math.floor(Math.log10(sess.viewers + 1)));
    for (let i = 0; i < n; i++) out.chats.push(liveMsg(sess, key));
    return out;
  };
  G.liveIncident = function (sess, idx) {
    const inc = sess.pending; if (!inc) return null;
    sess.pending = null;
    const c = inc.choices[idx];
    const win = c.p == null || U.rnd() < c.p;
    const e = win ? c.e : c.e2, view = win ? c.view : c.view2;
    sess.mood += view || 0;
    if (view > 0.3) sess.target *= 1 + view * 0.5;
    const out = { text: G.fill(win ? c.r : c.r2, {}), chats: [] };
    Object.keys(e || {}).forEach(function (k) {
      if (k === 'rel') { const rs = S.rivals[sess.rivalId]; if (rs) rs.rel = U.clamp(rs.rel + e.rel, -100, 100); }
      else if (k === 'fpLive') sess.fBonus += e.fpLive;
      else sess.fx[k] = (sess.fx[k] || 0) + e[k];
    });
    if (c.donate) { const amt = Math.max(5000, Math.round(sess.viewers * 40 * c.donate / 1000) * 1000); sess.donate += amt; out.donation = { nick: vnick(D.personas[0]), amt: amt, text: '리액션 보려고 쏩니다' }; }
    if (c.bad || (!win && inc.hater)) sess.bad++;
    const key = inc.hater ? (win && !c.bad ? 'defend' : 'hater') : inc.surge ? 'surge' : 'general';
    for (let i = 0; i < 3; i++) out.chats.push(liveMsg(sess, key, key === 'hater' ? 'hate' : ''));
    return out;
  };
  G.liveEnd = function (sess) {
    if (sess.ended) return sess.result;
    sess.ended = true;
    const t = sess.type, st = S.stats;
    const len = Math.min(1.3, sess.tick / 45);
    const effects = [];
    const gainRaw = sess.total * 0.03 * (0.6 + st.like / 200) * len * (1 + sess.fBonus) / (1 + Math.pow(S.f / 30000, 0.5));
    const gain = addF(Math.round(gainRaw));
    const money = earn(sess.donate + sess.sold);
    S.hist.donations += sess.donate; S.hist.lives++;
    const allFx = Object.assign({}, sess.fx);
    Object.keys(t.fx).forEach(function (k) { allFx[k] = (allFx[k] || 0) + t.fx[k] * len; });
    Object.keys(allFx).forEach(function (k) { allFx[k] = Math.round(allFx[k] * 10) / 10; if (!allFx[k]) delete allFx[k]; });
    effects.push.apply(effects, applyEffects(allFx));
    let note = '';
    if (S.crisis && (t.crisis || sess.addressed)) {
      const c = S.crisis; const d = c.liveDone ? 6 : (c.guilty ? 26 : 32);
      c.liveDone = 1; c.heat -= d; fx({ trust: 3 });
      note = '얼굴을 보고 직접 설명하자 여론이 한결 누그러졌어요.';
      if (c.heat <= 0) endCrisis();
    }
    if (sess.bad >= 2 && !S.crisis && S.f >= 8000 && U.rnd() < 0.5) { startCrisis('c17'); commPost('livebad'); note = '방송 중 정색한 장면이 클립으로 퍼지고 있어요…'; }
    else if (sess.peak > 50 && U.rnd() < 0.45) commPost('live');
    S.totalViews += sess.total; S.daily.views += sess.total;
    S.flags.lastLiveT = S.t; if (G.noteAction && sess.peak > 20) G.noteAction('live');
    notify('live', '📡', '라이브 종료! 누적 시청자 ' + U.fmt(sess.total) + '명, 후원 ' + U.won(sess.donate), { s: 'live' });
    log('라이브(' + t.name + '): 최고 ' + U.fmt(sess.peak) + '명, +' + U.won(money));
    const happened = G.advance(2, {});
    sess.result = { gain: gain, money: money, donate: sess.donate, sold: sess.sold, peak: sess.peak, total: sess.total, effects: effects, note: note, ticks: sess.tick, happened: happened };
    G.checkAch(); G.save();
    return sess.result;
  };

  /* ═════════ 업적 · 칭호 ═════════ */
  G.checkAch = function () {
    if (!S) return;
    D.achievements.forEach(function (a) {
      if (S.ach.indexOf(a.id) >= 0) return;
      let ok = false; try { ok = a.check(S); } catch (e) { ok = false; }
      if (ok) { S.ach.push(a.id); S.gems = (S.gems || 0) + 3; queue({ kind: 'ach', id: a.id }); notify('ach', '🏅', '업적 달성: ' + a.name + ' — 칭호 "' + a.title + '" 획득', { s: 'ach' }); }
    });
  };
  G.setTitle = function (achId) { const a = D.achievements.find(function (x) { return x.id === achId; }); S.profile.title = a && S.ach.indexOf(achId) >= 0 ? a.title : null; G.save(); };

  /* ═════════ 엔딩 ═════════ */
  G.accountType = function () {
    const st = S.stats;
    const arr = [['호감형', st.like], ['전문가형', st.exp * 1.15], ['화제형', st.buzz], ['친근형', st.friend], ['논란형', st.contro * 1.2], ['팬덤형', st.loyal], ['신뢰형', st.trust * 0.95]];
    arr.sort(function (a, b) { return b[1] - a[1]; });
    return arr[0][0] + ' · ' + arr[1][0];
  };
  G.evalEnding = function () {
    let best = null, bs = -1;
    D.endings.forEach(function (e) { const sc = e.score(S); if (sc > bs) { bs = sc; best = e; } });
    return best;
  };
  G.finish = function () {
    const e = G.evalEnding();
    S.ended = { id: e.id, t: S.t, f: S.f };
    const meta = IL.Store.meta(); const seen = meta.endings || [];
    if (seen.indexOf(e.id) < 0) seen.push(e.id);
    IL.Store.setMeta({ endings: seen });
    G.save();
    return G.report();
  };
  G.report = function () {
    const e = D.endings.find(function (x) { return x.id === (S.ended ? S.ended.id : G.evalEnding().id); });
    return { ending: e, f: S.f, peakF: S.peakF, views: S.totalViews, money: S.totalMoney, virals: S.hist.virals, contros: S.hist.contros, ach: S.ach.length, achTotal: D.achievements.length, type: G.accountType(), days: G.day(), posts: S.hist.posts, level: G.level(), stats: S.stats, log: S.log.slice(0, 8) };
  };
  G.continueAfterEnding = function () { S.ended = null; S.flags.sawEnding = 1; G.save(); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
