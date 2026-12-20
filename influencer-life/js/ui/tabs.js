/* 하단 탭 화면: 홈 · 커뮤니티 · 콘텐츠 제작 · 알림 · 프로필 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;

  /* ═════════ 홈(메인 대시보드) ═════════ */
  /* ═════════ 홈 = 피드 ═════════
     켜면 다른 사람들의 글이 먼저 보이고, 내 글은 그 사이에 섞여 있다. 숫자와 관리 도구는 스튜디오에 둔다. */
  UI.tabs.home = function () {
    const s = G.s, P = G.plat(), today = s.f - s.daily.f, dmN = G.dmUnread();
    let h = '<div class="fhead"><div class="brand"><i>' + P.emoji + '</i>' + P.name + '</div><div class="row" style="gap:4px"><button class="hbtn" data-a="timemenu" aria-label="시간 보내기">' + UI.icons.clock + '</button><button class="hbtn" data-a="open" data-p="dm" aria-label="메시지">' + UI.icons.send + (dmN ? '<span class="badge">' + dmN + '</span>' : '') + '</button></div></div>';
    /* 내 계정 요약: 누르면 스튜디오 */
    const alerts = (s.offers.length ? 1 : 0) + (G.missions && s.hist.posts >= 1 ? G.missions().filter(function (m) { return m.done && !m.claimed; }).length : 0) + (G.guideLeft() ? G.guideSteps().filter(function (x) { return x.done && !x.claimed; }).length : 0);
    h += '<button class="mybar" data-a="open" data-p="studio">' + UI.myAv('sm') + '<span class="grow"><b id="heroF">' + U.comma(s.f) + '</b> <span class="tiny">' + P.unit + '</span> <span class="tiny ' + (today >= 0 ? 'pos' : 'neg') + '">오늘 ' + U.sign(today) + '</span></span><span class="mystudio">스튜디오' + (alerts ? '<span class="badge">' + alerts + '</span>' : '') + ' ›</span></button>';
    if (s.crisis) { const c = G.crisisData(); h += '<button class="crisis-banner" data-a="crisis"><span class="e">🚨</span><span class="grow"><b>논란 진행 중 · ' + esc(c.kind) + '</b><br><span style="font-size:13px;opacity:.95">' + (s.crisis.responded ? '대응 완료 — 가라앉는 중' : '눌러서 대응하기') + '</span></span><span>›</span></button>'; }
    const sg = G.surge();
    if (sg) h += '<button class="surge" data-a="tab" data-t="create"><span class="se">⚡</span><span class="grow"><b>떡상 타임 · 노출 ' + sg.mult + '배</b><span style="display:block;font-size:13px;opacity:.9">' + (sg.label ? '"' + sg.label + '" 콘텐츠 · ' : '') + (sg.until - s.t) + '시간 남음</span></span><span>›</span></button>';
    const rolling = s.posts.filter(function (p) { return p.roll; });
    if (rolling.length) { const rp = rolling[0], pct = Math.round((1 - G.rollLeft(rp) / rp.roll.h) * 100);
      h += '<div class="rollbar"><span class="dotlive"></span><button class="grow" style="text-align:left" data-a="open" data-p="post" data-id="' + rp.id + '"><b>내 글에 반응이 들어오는 중</b><span class="bar" style="margin-top:6px;display:block"><i style="width:' + pct + '%"></i></span></button><button class="chip" data-a="rush">바로 보기</button></div>'; }
    /* 누가 보낸 게 아닌 일은 피드 위에 카드로 보여 준다(팝업으로 끼어들지 않는다) */
    G.pendingCards().forEach(function (d) { h += '<button class="evcard" data-a="open" data-p="dmthread" data-id="' + d.id + '"><span class="tiny">오늘 생긴 일</span><b>' + esc(d.title) + '</b><span class="sub">눌러서 어떻게 할지 정하기 ›</span></button>'; });
    if (!s.posts.length) h += '<button class="card firstpost" data-a="tab" data-t="create"><b>아직 올린 게시물이 없어요</b><span class="sub" style="display:block;margin-top:4px">아래 ＋ 버튼으로 첫 글을 올려 보세요. 다른 사람 글에 댓글을 달아도 사람들이 찾아와요.</span></button>';
    h += '<div class="feed">' + G.feed().map(function (x) { return x.mine ? '<div class="fmine"><div class="tiny" style="margin:0 0 6px">내 게시물</div>' + UI.postCard(x.post) + '</div>' : UI.feedCard(x.f); }).join('') + '</div>';
    return h;
  };
  /* 다른 사람의 글 카드 */
  UI.feedCard = function (f) {
    const plat = G.s.plat, r = f.rid ? D.rivals.find(function (x) { return x.id === f.rid; }) : null;
    const av = r ? UI.av(Object.assign({ npc: 1 }, r), 'sm') : UI.vnAv(f.nick);
    const fol = r ? '<button class="folbtn' + (G.s.following[f.rid] ? ' on' : '') + '" data-a="ffollow" data-id="' + f.rid + '">' + (G.s.following[f.rid] ? '팔로잉' : '팔로우') + '</button>' : '';
    const head = '<div class="fch">' + av + '<div class="grow"><b>' + esc(f.nick) + '</b>' + (r && r.tier >= 3 ? '<span class="verified">✓</span>' : '') + '<div class="vm">' + (r ? G.plat().unit + ' ' + U.fmt(G.s.rivals[f.rid].f) + '명 · ' : '') + G.ago(f.t) + '</div></div>' + fol + '</div>';
    const acts = '<div class="fca"><button class="' + (f.liked ? 'on' : '') + '" data-a="flike" data-id="' + f.id + '" data-quiet="1">' + (f.liked ? UI.icons.heartOn : UI.icons.heart) + '<span>' + U.fmt(f.likes) + '</span></button><button data-a="fcmt" data-id="' + f.id + '">' + UI.icons.cmt + '<span>' + U.fmt(f.cm) + '</span></button>' + (plat === 'text' ? '<span class="vm" style="margin-left:auto">조회 ' + U.fmt(f.views) + '</span>' : '') + '</div>';
    const mine = f.mine ? '<div class="fmy"><b>' + esc(G.s.profile.nick) + '</b> ' + esc(f.mine.text) + (f.mine.back ? '<div class="fback"><b>' + esc(f.nick) + '</b> ' + esc(f.mine.back) + '</div>' : '') + '</div>' : '';
    if (plat === 'text') return '<div class="fcard tw">' + head + '<div class="ftxt">' + esc(f.text) + '</div>' + acts + mine + '</div>';
    const thumb = '<div class="fthumb' + (plat === 'video' ? ' wide' : '') + '" style="background:' + UI.grad(f.id) + '">' + UI.scene(f.topic, f.id) + (plat === 'video' ? '<span class="dur">' + (6 + f.text.length % 12) + ':' + ('0' + f.text.length * 7 % 60).slice(-2) + '</span>' : '') + '</div>';
    if (plat === 'video') return '<div class="fcard">' + thumb + head.replace('<div class="vm">', '<div class="ftitle">' + esc(f.text) + '</div><div class="vm">조회수 ' + U.fmt(f.views) + '회 · ') + acts + mine + '</div>';
    return '<div class="fcard">' + head + thumb + acts + '<div class="ftxt"><b>' + esc(f.nick) + '</b> ' + esc(f.text) + '</div>' + mine + '</div>';
  };
  UI.on('flike', function (d) { const r = G.feedLike(d.id); if (!r) return; IL.Sfx.play('pop'); if (r.note) UI.toast(r.note); UI.refresh(); });
  UI.on('ffollow', function (d) { const r = G.feedFollow(d.id); if (!r) return; IL.Sfx.play(r.back ? 'up' : 'tap'); if (r.back) UI.toast('맞팔 성공!', '', '🤝'); UI.refresh(); UI.syncNotifs(); });
  UI.on('fcmt', function (d) {
    const f = G.feedPost(d.id); if (!f) return;
    const list = G.feedComments(f).map(function (c) { return '<div class="cmt" style="padding:8px 0">' + UI.vnAv(c.nick) + '<div class="grow"><div class="who">' + esc(c.nick) + '</div><div class="body">' + esc(c.text) + '</div></div></div>'; }).join('');
    UI.modal('<div class="row">' + (f.rid ? UI.av(Object.assign({ npc: 1 }, D.rivals.find(function (x) { return x.id === f.rid; })), 'sm') : UI.vnAv(f.nick)) + '<div class="grow"><b>' + esc(f.nick) + '</b><div class="sub">' + esc(f.text) + '</div></div></div><div style="margin:10px 0">' + list + '</div>' +
      (f.mine ? '<div class="fmy" style="margin-bottom:12px"><b>' + esc(G.s.profile.nick) + '</b> ' + esc(f.mine.text) + (f.mine.back ? '<div class="fback"><b>' + esc(f.nick) + '</b> ' + esc(f.mine.back) + '</div>' : '<div class="tiny" style="margin-top:4px">아직 답이 없어요</div>') + '</div><button class="btn ghost" data-a="m">닫기</button>' :
        '<div class="tinrow"><input class="tin" id="fcIn" maxlength="80" placeholder="댓글 달기…" autocomplete="off"><button class="btn sm" data-a="fcsend" data-id="' + f.id + '">게시</button></div><div class="tiny" style="margin:8px 2px 12px">남의 글에 좋은 댓글을 달면 그 글을 본 사람들이 내 계정으로 넘어오기도 해요.</div><button class="btn ghost" data-a="m">닫기</button>'));
  });
  UI.on('fcsend', function (d) {
    const el = UI.$('#fcIn'), text = el ? el.value.trim() : ''; if (text.length < 2) { UI.toast('댓글을 써 주세요'); return; }
    const r = G.feedComment(d.id, text); if (!r) return;
    UI.closeModal(); IL.Sfx.play(r.tone === 'rude' ? 'bad' : 'pop');
    UI.toast(r.tone === 'rude' ? '말이 좀 셌어요…' : r.gain > 0 ? '댓글을 보고 ' + r.gain + '명이 넘어왔어요' : '댓글을 남겼어요');
    UI.afterAction();
  });

  /* ═════════ 크리에이터 스튜디오(예전 홈 대시보드) ═════════ */
  UI.pages.studio = { title: '크리에이터 스튜디오', render: function () { return UI.studioHtml(); } };
  UI.studioHtml = function () {
    const s = G.s, P = G.plat(), lv = G.level(), nx = G.nextLevel();
    const today = s.f - s.daily.f;
    const prog = nx ? Math.min(100, (s.f - lv.min) / (nx.min - lv.min) * 100) : 100;
    const cat = D.cats[s.profile.cat];
    let h = '<div class="topbar"><div class="brand"><i>' + P.emoji + '</i>' + P.name + '</div><div class="chips"><span class="chip">🗓 ' + G.timeLabel() + '</span><span class="chip">💎 ' + (s.gems || 0) + '</span><span class="chip gold">' + U.won(s.money) + '</span></div></div>';

    if (s.crisis) {
      const c = G.crisisData();
      h += '<button class="crisis-banner" data-a="crisis"><span class="e">🚨</span><span class="grow"><b>논란 진행 중 · ' + esc(c.kind) + '</b><br><span style="font-size:13px;opacity:.95">' + (s.crisis.responded ? '대응 완료 — 여론이 가라앉는 중' : '아직 대응하지 않았어요. 눌러서 대응하기') + ' · 열기 ' + Math.round(Math.max(0, s.crisis.heat)) + '</span></span><span>›</span></button>';
    }

    h += '<div class="hero"><div class="row">' + UI.myAv('lg') + '<div class="grow"><div class="bold" style="font-size:18px">' + UI.myName() + '</div>' +
      '<div class="chips" style="margin-top:4px"><span class="chip pc">' + cat[1] + ' ' + cat[0] + '</span><span class="chip">' + lv.emoji + ' ' + lv.name + '</span>' + (s.profile.title ? '<span class="chip gold">🏅 ' + esc(s.profile.title) + '</span>' : '') + (s.form >= 2 ? '<span class="chip hot">🔥 연속 흥행 ' + s.form + ' · 노출 +' + s.form * 4 + '%</span>' : '') + '</div></div></div>' +
      '<div style="margin-top:14px" class="row between"><div><div class="tiny">' + P.unit + '</div><div class="fnum" id="heroF">' + U.comma(s.f) + '</div></div>' +
      '<div style="text-align:right"><div class="tiny">오늘</div><div class="bold ' + (today >= 0 ? 'pos' : 'neg') + '" style="font-size:18px">' + U.sign(today) + '</div></div></div>' +
      (nx ? '<div class="bar" style="margin-top:10px"><i style="width:' + prog + '%"></i></div><div class="tiny" style="margin-top:4px">다음 등급 ' + nx.emoji + ' ' + nx.name + '까지 ' + U.fmt(nx.min - s.f) + '명</div>' : '<div class="tiny" style="margin-top:8px">최고 등급에 도달했어요 💎</div>') +
      '<div class="stats3"><div><b>' + U.fmt(s.totalViews) + '</b><span>누적 조회수</span></div><div><b>' + U.fmt(s.daily.views) + '</b><span>오늘 조회수</span></div><div><b>' + s.hist.posts + '</b><span>게시물</span></div></div></div>';

    const tr = G.trend(), peek = G.trendPeek();
    if (tr) h += '<div class="trend"><span class="e">' + tr.emoji + '</span><div class="grow"><div class="bold">지금 트렌드 · ' + tr.name + '</div><div class="tiny">' + tr.desc + (peek ? ' · 다음 예보: ' + peek.emoji + ' ' + peek.name : '') + '</div></div></div>';

    const boosts = Object.keys(s.boosts).filter(function (k) { return s.boosts[k] > 0; });
    if (boosts.length) h += '<div class="chips" style="margin-bottom:12px">' + boosts.map(function (k) { return '<span class="chip gold">⚡ ' + G.boostName(k) + ' ×' + s.boosts[k] + '</span>'; }).join('') + '</div>';

    /* 등급 달성 기념 패키지(24시간 한정) */
    const of = G.offer();
    if (of) h += '<button class="offerbar" data-a="open" data-p="store"><span style="font-size:24px">🎉</span><span class="grow"><b>' + esc(of.label) + ' 패키지</b><span class="tiny" style="display:block">다이아 150 + 부스트 4개 · ' + (of.until - s.t) + '시간 뒤 사라져요</span></span><span class="chip gold">2,500원</span></button>';
    /* 떡상 타임 */
    const sg = G.surge();
    if (sg) h += '<button class="surge" data-a="tab" data-t="create"><span class="se">⚡</span><span class="grow"><b>떡상 타임 · 노출 ' + sg.mult + '배</b><span style="display:block;font-size:13px;opacity:.9">' + (sg.label ? '"' + sg.label + '" 콘텐츠를 ' : '지금 ') + '올리기 시작하면 적용 · ' + (sg.until - s.t) + '시간 남음</span></span><span>›</span></button>';
    /* 오늘의 미션 */
    if (s.hist.posts >= 1) {
      const ms = G.missions(), left = ms.filter(function (m) { return !m.claimed; }).length;
      h += '<div class="card guide"><div class="row between"><b>오늘의 미션</b><span class="tiny">' + (left ? '모두 끝내면 바이럴 2배 + 💎5' : '오늘 미션 완료!') + '</span></div>' + ms.map(function (m) {
        const rw = m.reward.gems ? '💎 ' + m.reward.gems : U.won(m.reward.money);
        return '<div class="grow-row"><span class="gck' + (m.done ? ' on' : '') + '">' + (m.done ? '✓' : '') + '</span><span class="grow">' + m.label + ' <span class="tiny">' + U.fmt(m.cur) + '/' + U.fmt(m.n) + '</span></span>' + (m.claimed ? '<span class="tiny">받음</span>' : m.done ? '<button class="btn sm" data-a="mission" data-id="' + m.id + '">' + rw + ' 받기</button>' : '<span class="tiny">' + rw + '</span>') + '</div>'; }).join('') + '</div>';
    }
    /* 첫 걸음 안내 */
    if (G.guideLeft()) {
      const gs = G.guideSteps(), dn = gs.filter(function (x) { return x.claimed; }).length;
      h += '<div class="card guide"><div class="row between"><b>첫 걸음</b><span class="tiny">' + dn + ' / ' + gs.length + '</span></div>' + gs.filter(function (x) { return !x.claimed; }).slice(0, 3).map(function (x) {
        return '<div class="grow-row"><span class="gck' + (x.done ? ' on' : '') + '">' + (x.done ? '✓' : '') + '</span><span class="grow">' + x.label + '</span>' + (x.done ? '<button class="btn sm" data-a="guide" data-id="' + x.id + '">💎 5 받기</button>' : '<span class="tiny">💎 5</span>') + '</div>'; }).join('') + '</div>';
    }
    const rolling = s.posts.filter(function (p) { return p.roll; });
    if (rolling.length) { const rp = rolling[0], pct = Math.round((1 - G.rollLeft(rp) / rp.roll.h) * 100);
      h += '<button class="rollbar" data-a="open" data-p="post" data-id="' + rp.id + '"><span class="dotlive"></span><span class="grow"><b>반응이 들어오는 중</b><span class="tiny ell" style="display:block">' + esc(rp.title) + '</span><span class="bar" style="margin-top:6px;display:block"><i style="width:' + pct + '%"></i></span></span><span class="tiny">' + U.fmt(rp.views) + '회</span></button>'
      h += '<button class="btn ghost sm" style="width:100%;margin:-4px 0 12px" data-a="rush">⏩ 기다리지 않고 지금 반응 다 보기</button>'; }
    h += '<div class="btns" style="margin-bottom:12px"><button class="btn" data-a="tab" data-t="create">콘텐츠 올리기</button><button class="btn ghost" style="flex:0 0 124px;white-space:nowrap;padding:0 10px" data-a="timemenu">시간 보내기</button></div>';

    const q = function (page, e, name, badge, lock) { return '<button data-a="open" data-p="' + page + '" class="' + (lock ? 'locked' : '') + '"><span class="e">' + e + '</span>' + name + (badge ? '<span class="badge">' + badge + '</span>' : '') + '</button>'; };
    h += '<div class="quick">' + q('dm', '✉️', 'DM', G.dmUnread()) + q('live', '📡', '라이브', 0, !G.unlocked('live')) + q('biz', '💼', '광고·공구', s.offers.length, s.peakF < P.offerMinF) + q('rivals', '⚔️', '라이벌') +
      q('life', '🏠', '라이프') + q('shop', '🎥', '장비') + q('store', '💎', '스토어', G.dailyReady() ? 'N' : 0) + q('ach', '🏅', '업적') + '</div>';

    /* 최근 게시물 */
    h += '<div class="sec-title">최근 게시물' + (s.posts.length > 3 ? '<button data-a="tab" data-t="me">전체 보기</button>' : '') + '</div>';
    if (!s.posts.length) h += '<div class="card empty"><span class="big">📭</span>아직 게시물이 없어요.<br>첫 콘텐츠를 올려 보세요!</div>';
    else h += s.posts.slice(0, 3).map(function (p) { return UI.postCard(p, 'mini'); }).join('');

    /* 최근 댓글 */
    const rc = [];
    s.posts.slice(0, 4).forEach(function (p) { if (p.deleted) return; p.cmts.slice(-3).forEach(function (c) { rc.push({ p: p, c: c }); }); });
    rc.sort(function (a, b) { return b.c.t - a.c.t; });
    if (rc.length) {
      h += '<div class="sec-title">최근 댓글</div><div class="card" style="padding:4px 14px">' + rc.slice(0, 4).map(function (x) {
        return '<button class="cmt' + (x.c.tone === 'n' ? ' neg' : '') + '" style="width:100%;text-align:left" data-a="open" data-p="post" data-id="' + x.p.id + '">' + UI.vnAv(x.c.nick) + '<span class="grow"><span class="who">' + esc(x.c.nick) + (x.c.fan ? '<span class="fanb">팬</span>' : '') + '</span><span class="body" style="display:block">' + esc(x.c.text) + '</span><span class="tiny ell" style="display:block">' + esc(x.p.title) + '</span></span></button>';
      }).join('') + '</div>';
    }

    /* 라이벌 소식 */
    const rl = G.rivalList().map(function (r) { return { r: r, d: Math.abs(Math.log((r.f + 500) / (s.f + 500))) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 2);
    const du = G.duel();
    h += '<div class="sec-title">라이벌 소식<button data-a="open" data-p="rivals">전체 보기</button></div>' + (du ? duelCard(du) : '') + rl.map(function (x) {
      const r = x.r;
      return '<button class="rival" data-a="open" data-p="rivals">' + UI.av(Object.assign({ npc: 1 }, r), 'sm') + '<span class="grow"><span class="bold">@' + r.nick + '</span><span class="tiny" style="display:block">' + r.style + '</span></span><span style="text-align:right"><b>' + U.fmt(r.f) + '</b><span class="tiny" style="display:block">' + (r.f > s.f ? '나보다 ' + U.fmt(r.f - s.f) + ' 많음' : '내가 ' + U.fmt(s.f - r.f) + ' 앞섬') + '</span></span></button>';
    }).join('');

    /* 커뮤니티 바로가기 */
    const about = s.comm.filter(function (c) { return c.about; })[0];
    h += '<div class="sec-title">커뮤니티<button data-a="tab" data-t="comm">바로가기</button></div>';
    h += about ? cpostRow(about) : '<div class="card sub">아직 아무도 내 얘기를 하지 않아요. 유명해지면 달라지겠죠?</div>';
    return h;
  };
  UI.on('rush', function () {
    const gems = G.s.gems || 0;
    UI.modal('<h3>반응 바로 보기</h3><p class="desc">남은 반응을 기다리지 않고 한 번에 받아요.</p><button class="choice" data-a="m" data-v="ad">' + (G.noAds() ? '바로 받기 (광고 제거 적용)' : '광고 보고 받기') + ' <span class="tiny">오늘 ' + (G.adLimit() - G.s.adsToday) + '회 남음</span></button><button class="choice" data-a="m" data-v="gem">💎 5개로 받기 <span class="tiny">보유 ' + gems + '</span></button><button class="btn ghost" data-a="m" data-v="no">그냥 기다릴게요</button>')
      .then(function (v) {
        if (v === 'gem') { if (gems < 5) { UI.toast('다이아가 부족해요'); return; } G.s.gems -= 5; G.rushRoll(); IL.Sfx.play('up'); UI.afterAction(); }
        else if (v === 'ad') IL.Ads.showRewarded().then(function (ok) { if (!ok) return; const r = G.claimAdReward('rush'); if (r.error) { UI.toast(r.error); return; } IL.Sfx.play('up'); UI.afterAction(); });
      });
  });
  UI.on('mission', function (d) { const t = G.claimMission(d.id); if (t) { IL.Sfx.play('coin'); UI.toast('미션 완료! ' + t, '', '🎯'); if (/올클리어/.test(t)) UI.confetti(null, 18); UI.refresh(); } });
  UI.on('guide', function (d) { const n = G.claimGuide(d.id); if (n) { IL.Sfx.play('coin'); UI.toast('다이아 +' + n, '', '💎'); UI.refresh(); } });
  function duelCard(du) {
    const max = Math.max(1, du.me, du.rv), w = function (v) { return Math.max(4, Math.round(Math.max(0, v) / max * 100)); };
    return '<div class="card duel"><div class="row between"><b>🥊 주간 대결</b><span class="chip ' + (du.lead ? 'good' : 'bad') + '">' + (du.lead ? '앞서는 중' : '뒤지는 중') + ' · ' + (du.left ? du.left + '일 남음' : '오늘 마감') + '</span></div>' +
      '<div class="drow"><span class="dn">나</span><span class="bar"><i style="width:' + w(du.me) + '%"></i></span><b>' + du.me.toFixed(1) + '%</b></div>' +
      '<div class="drow"><span class="dn">@' + du.r.nick + '</span><span class="bar"><i style="width:' + w(du.rv) + '%;background:#8b95a1"></i></span><b>' + du.rv.toFixed(1) + '%</b></div><div class="tiny" style="margin-top:6px">7일간 성장률이 높은 쪽이 이겨요. 이기면 상금과 다이아 8개.</div></div>';
  }
  UI.on('timemenu', function () {
    UI.modal('<h3>시간 보내기</h3><p class="desc">지금은 ' + G.timeLabel() + '. 시간이 흐르면 조회수가 더 쌓이고, 새 소식이 도착해요.</p><button class="choice" data-a="m" data-v="1">1시간 뒤로</button><button class="choice" data-a="m" data-v="6">6시간 뒤로</button><button class="choice" data-a="m" data-v="next">다음 날 아침으로</button><button class="btn ghost" data-a="m" data-v="no">닫기</button>')
      .then(function (v) { if (v && v !== 'no' && v !== true) UI.acts.adv({ h: v }); });
  });
  UI.on('adv', function (d) {
    const hrs = d.h === 'next' ? 24 - G.hour() + 8 : Number(d.h);
    const sum = G.advance(hrs);
    UI.toast((d.h === 'next' ? '다음 날 아침이 됐어요' : hrs + '시간이 지났어요') + ' · ' + G.plat().unit + ' ' + U.sign(sum.df) + (sum.dmoney > 0 ? ' · +' + U.won(sum.dmoney) : ''));
    UI.afterAction();
  });
  /* 엔진 상태가 바뀐 뒤 공통 후처리 */
  UI.afterAction = function () { UI.refresh(); UI.syncNotifs(); UI.drain(); };

  /* ═════════ 커뮤니티 ═════════ */
  UI.commBoard = 'all';
  function cpostRow(c) {
    const b = D.boards[c.board];
    return '<button class="cpost' + (!c.read && c.about ? ' unread' : '') + '" data-a="open" data-p="commpost" data-id="' + c.id + '"><div class="ct">' + esc(c.title) + '</div><div class="row between" style="margin-top:6px"><span class="tiny">' + b[1] + ' ' + b[0] + ' · ' + esc(c.author) + ' · ' + G.ago(c.t) + '</span><span class="tiny">👁 ' + U.fmt(c.views) + ' · 👍 ' + U.fmt(c.up) + ' · 💬 ' + c.cmts.length + '</span></div>' +
      (c.about ? '<div class="chips" style="margin-top:6px"><span class="chip ' + (c.tone === 'n' ? 'bad' : c.tone === 'p' ? 'good' : '') + '">내 이야기</span></div>' : '') + '</button>';
  }
  UI.tabs.comm = function () {
    const s = G.s;
    let h = '<div class="topbar"><div class="brand"><i>📢</i>커뮤니티</div><span class="chip">' + G.timeLabel() + '</span></div>';
    const bopt = function (v, name) { return '<option value="' + v + '"' + (UI.commBoard === v ? ' selected' : '') + '>' + name + '</option>'; };
    h += '<select class="sel" data-ch="board" aria-label="게시판 선택" style="margin-bottom:10px">' + bopt('all', '전체 게시판') + bopt('me', '내 이야기만') + Object.keys(D.boards).map(function (k) { return bopt(k, D.boards[k][0]); }).join('') + '</select>';
    const list = s.comm.filter(function (c) { return UI.commBoard === 'all' || (UI.commBoard === 'me' ? c.about : c.board === UI.commBoard); });
    h += list.length ? list.map(cpostRow).join('') : '<div class="card empty"><span class="big">🦗</span>이 게시판은 조용하네요.</div>';
    return h;
  };
  UI.on('board', function (d) { UI.commBoard = d.v || d.b; UI.refresh(); });
  UI.pages.commpost = {
    title: function (p) { const c = G.s.comm.find(function (x) { return x.id === p.id; }); return c ? D.boards[c.board][0] : '커뮤니티'; },
    render: function (p) {
      const c = G.s.comm.find(function (x) { return x.id === p.id; });
      if (!c) return '<div class="empty">삭제된 게시물이에요.</div>';
      if (!c.read) { c.read = true; G.save(); }
      return '<div class="card"><h3 style="font-size:18px;font-weight:800">' + esc(c.title) + '</h3><div class="tiny" style="margin-top:6px">' + esc(c.author) + ' · ' + G.ago(c.t) + ' · 조회 ' + U.fmt(c.views) + ' · 추천 ' + U.fmt(c.up) + '</div><div class="cbody">' + esc(c.body) + '</div>' +
        (c.postId && G.post(c.postId) ? '<button class="btn ghost sm" data-a="open" data-p="post" data-id="' + c.postId + '">언급된 내 게시물 보기</button>' : '') + '</div>' +
        '<div class="sec-title">댓글 ' + c.cmts.length + '</div><div class="card" style="padding:4px 14px">' + c.cmts.map(function (m) { return '<div class="ccmt"><div class="w"><span>' + esc(m.nick) + '</span><span>👍 ' + m.up + '</span></div>' + esc(m.text) + '</div>'; }).join('') + '</div>';
    }
  };

  /* ═════════ 콘텐츠 제작 ═════════ */
  /* 콘텐츠 올리기 = 직접 쓰기. 글과 사진을 쓰고 소재만 고르면 된다. */
  UI.cs = { format: null };
  UI.draft = { text: '', img: null, free: true, topic: 'daily' };
  UI.tabs.create = function () {
    const s = G.s, P = G.plat(), d = UI.draft, plat = s.plat;
    if (!UI.cs.format || !P.formats.some(function (f) { return f.id === UI.cs.format; })) UI.cs.format = P.formats[0].id;
    const fmt = P.formats.find(function (f) { return f.id === UI.cs.format; });
    const fat = G.fatigue(), tb = G.timeBoost(), tr = G.trend();
    const mine = function (t) { return t[3].indexOf(s.profile.cat) >= 0; }, hot = function (t) { return tr && tr.tags.indexOf(t[0]) >= 0; };
    const cur = D.freeTopics.find(function (t) { return t[0] === d.topic; }) || D.freeTopics[0];
    const topicSel = function (label) { return '<label class="frow"><span>' + label + '</span><select class="sel bare" data-ch="ftopic">' + D.freeTopics.map(function (t) { return '<option value="' + t[0] + '"' + (d.topic === t[0] ? ' selected' : '') + '>' + t[2] + (mine(t) ? ' · 내 분야' : '') + (hot(t) ? ' · 트렌드' : '') + '</option>'; }).join('') + '</select></label>'; };
    const sg = G.surge(), sgOn = sg && (!sg.topic || sg.topic === d.topic);
    const info = '<div class="chips" style="margin:12px 0">' + (sg ? '<span class="chip ' + (sgOn ? 'hot' : '') + '">⚡ 떡상 타임 ' + (sgOn ? '적용 · 노출 ' + sg.mult + '배' : '· "' + sg.label + '" 소재만 적용') + '</span>' : '') + (s.form >= 2 ? '<span class="chip hot">🔥 연속 흥행 +' + s.form * 4 + '%</span>' : '') + (mine(cur) ? '<span class="chip good">내 분야 +25%</span>' : '') + (hot(cur) ? '<span class="chip hot">트렌드 ' + tr.name + '</span>' : tr ? '<span class="chip">지금 트렌드: ' + tr.name + '</span>' : '') +
      '<span class="chip ' + (tb > 1 ? 'good' : tb < 1 ? 'bad' : '') + '">' + (tb > 1.1 ? '황금 시간대' : tb > 1 ? '점심 시간대' : tb < 1 ? '새벽 · 노출 ↓' : '보통 시간대') + '</span>' +
      (fat < 1 ? '<span class="chip bad">너무 자주 올렸어요 · 노출 ' + Math.round(fat * 100) + '%</span>' : '') + (s.crisis ? '<span class="chip bad">논란 중 · 사과나 해명은 입장문으로 읽혀요</span>' : '') + '<span class="chip">제작 ' + fmt.h + '시간</span></div>';
    const file = '<input type="file" accept="image/*" data-file="postimg" hidden>';
    const len = d.text.length;

    /* 영상: 썸네일 → 세부정보(제목·설명·카테고리·공개 상태) → 업로드 */
    if (plat === 'video') {
      return '<div class="uhead"><b>동영상 업로드</b><button class="ubtn" data-a="freego">업로드</button></div>' +
        '<label class="vpick" style="' + (d.img ? '' : 'background:' + UI.grad(d.topic)) + '">' + (d.img ? '<img src="' + d.img + '" alt="">' : '<span class="vp-ic">▶</span><span>썸네일 이미지 선택</span>') + file + '<span class="dur">0:00</span></label>' +
        (d.img ? '<div class="row between" style="margin-top:8px"><span class="tiny">썸네일이 클릭률을 좌우해요</span><button class="chip" data-a="draftclear">썸네일 지우기</button></div>' : '') +
        '<div class="usec">세부정보</div><label class="frow col"><span>제목 (필수)</span><textarea id="capIn" rows="2" maxlength="100" placeholder="동영상을 설명하는 제목을 추가하세요">' + esc(d.text) + '</textarea><em id="capCnt">' + len + '/100</em></label>' +
        '<label class="frow col"><span>설명</span><textarea id="descIn" rows="3" maxlength="200" placeholder="시청자에게 동영상에 대해 이야기해 주세요">' + esc(d.desc || '') + '</textarea></label>' +
        topicSel('카테고리') + info +
        '<button class="btn" data-a="freego">업로드</button>';
    }

    /* 사진: 사진 고르기 → 문구 입력 → 공유. 아래에서 게시물/릴스/스토리 전환 */
    if (plat === 'photo') {
      const label = fmt.id === 'short' ? '새 릴스' : fmt.id === 'story' ? '스토리에 추가' : '새 게시물';
      return '<div class="uhead"><b>' + label + '</b><button class="ulink" data-a="freego">공유</button></div>' +
        '<label class="ipick' + (fmt.id === 'photo' ? '' : ' tall') + '" style="' + (d.img ? '' : 'background:' + UI.grad(d.topic)) + '">' + (d.img ? '<img src="' + d.img + '" alt="">' : '<span class="vp-ic">＋</span><span>갤러리에서 ' + (fmt.id === 'photo' ? '사진' : '영상 커버') + ' 선택</span>') + file + '</label>' +
        (d.img ? '<div style="text-align:right;margin-top:6px"><button class="chip" data-a="draftclear">사진 지우기</button></div>' : '') +
        '<div class="icap-row">' + UI.myAv('sm') + '<textarea id="capIn" rows="3" maxlength="140" placeholder="문구를 입력하세요...">' + esc(d.text) + '</textarea></div>' +
        topicSel('주제 추가') + info +
        '<button class="btn" data-a="freego">공유</button>' +
        '<div class="fmtbar">' + P.formats.map(function (f) { return '<button data-a="fmt" data-f="' + f.id + '" class="' + (f.id === fmt.id ? 'on' : '') + '">' + (f.id === 'photo' ? '게시물' : f.id === 'short' ? '릴스' : '스토리') + '</button>'; }).join('') + '</div>';
    }

    /* 글: 취소 / 게시하기, 아바타 옆 입력, 아래 도구 줄과 글자 수 */
    const quote = fmt.id === 'quote';
    return '<div class="uhead tw"><button class="ulink plain" data-a="tab" data-t="home">취소</button><button class="ubtn" data-a="freego">게시하기</button></div>' +
      '<div class="tcomp">' + UI.myAv() + '<div class="grow"><textarea id="capIn" rows="5" maxlength="140" placeholder="' + (quote ? '이 글에 한마디 얹어 보세요' : '무슨 일이 일어나고 있나요?') + '">' + esc(d.text) + '</textarea>' +
      (quote ? '<div class="quote">화제의 글을 인용합니다. 올리면 어떤 글인지 정해져요.</div>' : '') + (d.img ? '<div class="cphoto"><img src="' + d.img + '" alt=""><button data-a="draftclear" aria-label="사진 지우기">✕</button></div>' : '') + '</div></div>' +
      '<div class="ttools"><label class="tt-ic" aria-label="사진 추가">' + UI.icons.img + file + '</label><button class="tt-ic' + (quote ? ' on' : '') + '" data-a="fmt" data-f="' + (quote ? 'post' : 'quote') + '" aria-label="인용">' + UI.icons.rt + '</button><span class="grow"></span><em id="capCnt">' + len + '/140</em></div>' +
      topicSel('주제') + info;
  };
  function keepDraft() { const el = UI.$('#capIn'), ds = UI.$('#descIn'); if (el) UI.draft.text = el.value; if (ds) UI.draft.desc = ds.value; }
  g.document.addEventListener('input', function (ev) { if (ev.target.id !== 'capIn') return; const c = UI.$('#capCnt'); if (c) c.textContent = ev.target.value.length + '/' + ev.target.maxLength; });
  UI.keepDraftPost = keepDraft;
  /* 사진을 고르거나 소재를 바꿀 때는 입력 중이어도 다시 그려야 하므로 포커스를 먼저 푼다 */
  UI.resheet = function () { keepDraft(); if (g.document.activeElement && g.document.activeElement.blur) g.document.activeElement.blur(); UI.refresh(); };
  UI.on('fmt', function (d) { UI.cs.format = d.f; UI.resheet(); });
  UI.on('ftopic', function (d) { UI.draft.topic = d.v; UI.resheet(); });
  UI.on('draftclear', function () { UI.draft.img = null; UI.resheet(); });
  UI.on('freego', function () {
    keepDraft();
    if (UI.draft.text.trim().length < 2) { UI.toast('내용을 두 글자 이상 써 주세요'); const el = UI.$('#capIn'); if (el) el.focus(); return; }
    const d = UI.draft; UI.draft = { text: '', img: null, free: true, topic: d.topic };
    UI.upload(null, UI.cs.format, {}, d);
  });
  UI.on('tab', (function (prev) { return function (d, el, ev) { keepDraft(); prev(d, el, ev); }; })(UI.acts.tab));

  /* 업로드 → 결과 연출 */
  UI.upload = function (tplId, format, opts, draft) {
    draft = draft || {};
    const text = (draft.text || '').trim();
    const go = function () {
      const f0 = G.s.f;
      const res = draft.free ? G.freePost(text, format, {}, !!draft.img, draft.topic, (draft.desc || '').trim()) : G.createPost(tplId, format, opts, null, { caption: text || null, hasImg: !!draft.img });
      if (res.error) { UI.toast(res.error); return; }
      if (draft.img) { IL.Img.put(res.post.id, draft.img); IL.Img.prune(G.s.posts.map(function (p) { return p.id; })); }
      UI.showResult(res.post, f0, { label: '업로드 중…', read: res.read });
    };
    if (UI.needLicense()) UI.paywall().then(function (ok) { if (ok) go(); });
    else go();
  };
  /* 업로드 직후 화면: 지금은 반응이 한두 개뿐이고, 이후 3시간 동안 알림으로 들어온다 */
  UI.showResult = function (post, f0, o) {
    o = o || {};
    const P = G.plat(), plat = G.s.plat;
    const el = g.document.createElement('div'); el.className = 'result';
    el.innerHTML = '<div class="uploading"><div class="spinner"></div><b>' + esc(o.label || '업로드 중…') + '</b><span class="sub">' + esc(post.title) + '</span></div>';
    UI.$('#app').appendChild(el);
    setTimeout(function () {
      if (!el.isConnected) return;
      const chips = [];
      if (o.pay) chips.push('<span class="chip gold">광고료 +' + U.won(o.pay) + '</span>');
      if (o.read) chips.push('<span class="chip">' + G.toneLabel(o.read.tone) + ' 말투 · ' + o.read.topic + ' · ' + o.read.arche + '</span>');
      if (post.ci && post.ci.mis) chips.push('<span class="chip bad">소재와 글 내용이 딴판이에요</span>');
      if (post.img) chips.push('<span class="chip good">내 사진 +8%</span>');
      (post.used || []).forEach(function (u) { chips.push('<span class="chip gold">' + u + '</span>'); });
      if (post.repeat) chips.push('<span class="chip bad">같은 소재 반복</span>');
      if (G.matchTrend({ tags: post.tags })) chips.push('<span class="chip hot">트렌드 효과</span>');
      const first = post.cmts[0];
      el.innerHTML = '<div class="center" style="margin-top:8px"><div style="font-size:44px">✅</div><h2 style="font-size:22px;font-weight:800;margin:8px 0 4px">' + (o.done || '게시했어요') + '</h2><p class="sub">이제 반응을 기다릴 시간이에요.</p></div>' +
        '<div class="rprev">' + (UI.pimg(post) ? '<span class="pprev lg">' + UI.pimg(post) + '</span>' : '') + '<div class="grow">' + esc(post.title) + '</div></div>' +
        '<div class="statrow"><div><b>' + U.fmt(post.views) + '</b><span>' + (plat === 'text' ? '노출' : '조회수') + '</span></div><div><b>' + U.fmt(post.likes) + '</b><span>좋아요</span></div><div><b>' + U.fmt(post.comments) + '</b><span>댓글</span></div></div>' +
        (first ? '<div class="card"><div class="cmt" style="border:0;padding:0">' + UI.vnAv(first.nick) + '<div class="grow"><div class="who">' + esc(first.nick) + ' <span class="tiny">첫 댓글</span></div><div class="body">' + esc(first.text) + '</div></div></div></div>' : '<div class="card sub center">아직 조용해요. 곧 누군가 볼 거예요.</div>') +
        '<div class="card"><b>앞으로 ' + G.ROLL_HOURS + '시간 동안 반응이 들어와요</b><div class="sub" style="margin-top:4px">댓글·좋아요·새 ' + P.unit + ' 소식이 알림으로 도착해요. 기다리기 지루하면 홈에서 시간을 보내거나, 보상 광고로 한 번에 받을 수 있어요.</div>' + (post.note ? '<div class="sub" style="margin-top:8px">' + esc(post.note) + '</div>' : '') + (chips.length ? '<div class="chips" style="margin-top:10px">' + chips.join('') + '</div>' : '') + '</div>' +
        '<div class="btns col"><button class="btn" data-a="resultcmt" data-id="' + post.id + '">게시물 보러 가기</button><button class="btn ghost" data-a="resultclose">홈으로</button></div>';
      IL.Sfx.play('pop');
    }, 900);
  };
  function closeResult() { const el = UI.$('.result'); if (el) el.remove(); }
  UI.on('resultclose', function () { closeResult(); UI.tab = 'home'; UI.afterAction(); });
  UI.on('resultcmt', function (d) { closeResult(); UI.tab = 'home'; UI.refresh(); UI.syncNotifs(); UI.open('post', { id: d.id }); UI.drain(true); });

  /* ═════════ 알림 센터 ═════════ */
  UI.tabs.notif = function () {
    const s = G.s;
    let h = '<div class="topbar"><div class="brand"><i>🔔</i>알림</div>' + (G.unread() ? '<button class="chip pc" data-a="readall">모두 읽음</button>' : '') + '</div>';
    if (!s.notifs.length) return h + '<div class="card empty"><span class="big">🔕</span>아직 알림이 없어요.</div>';
    return h + s.notifs.map(function (n) {
      return '<button class="notif' + (n.read ? '' : ' unread') + (n.big ? ' big' : '') + '" data-a="notif" data-id="' + n.id + '"><span class="ni">' + n.icon + '</span><span class="grow"><span class="nt" style="display:block">' + esc(n.text) + '</span><span class="tiny">' + G.ago(n.t) + '</span></span></button>';
    }).join('');
  };
  UI.on('readall', function () { G.s.notifs.forEach(function (n) { n.read = true; }); G.save(); UI.refresh(); });
  UI.on('notif', function (d) {
    const n = G.s.notifs.find(function (x) { return x.id === d.id; }); if (!n) return;
    n.read = true; G.save();
    const l = n.link;
    if (!l) { UI.refresh(); return; }
    if (l.s === 'post') { if (G.post(l.id)) UI.open('post', { id: l.id }); else UI.toast('삭제된 게시물이에요'); }
    else if (l.s === 'comm') { if (l.id && G.s.comm.some(function (c) { return c.id === l.id; })) UI.open('commpost', { id: l.id }); else UI.go('comm'); }
    else if (l.s === 'crisis') { if (G.s.crisis) UI.showCrisis(); else UI.toast('이미 지나간 논란이에요'); }
    else if (l.s === 'create') UI.go('create');
    else if (UI.pages[l.s]) UI.open(l.s, {});
    UI.renderTabbar();
  });

  /* ═════════ 내 프로필 ═════════ */
  UI.tabs.me = function () {
    const s = G.s, P = G.plat(), lv = G.level(), cat = D.cats[s.profile.cat];
    const concept = D.concepts.find(function (c) { return c.id === s.profile.concept; });
    let h = '<div class="topbar"><div class="brand"><i>👤</i>내 프로필</div><button class="chip" data-a="open" data-p="settings">⚙️ 설정</button></div>';
    /* 프로필 머리: 플랫폼마다 다른 구성 */
    const titleChip = s.profile.title ? '<span class="chip gold">' + esc(s.profile.title) + '</span>' : '';
    const tags = '<div class="chips" style="margin-top:10px">' + titleChip + '<span class="chip">' + cat[1] + ' ' + cat[0] + '</span><span class="chip">' + concept.emoji + ' ' + concept.name + '</span><span class="chip">' + lv.emoji + ' ' + lv.name + '</span></div>';
    const bio = '<div class="pbio">' + esc(s.profile.bio || '자기소개가 없어요') + '</div>';
    const following = 12 + s.profile.nick.length * 7;
    if (s.plat === 'video') {
      h += '<div class="phead ch"><div class="banner"></div><div class="row" style="align-items:flex-start;margin-top:12px">' + UI.myAv('lg') + '<div class="grow"><div class="pname">' + UI.myName() + '</div><div class="vm">@' + esc(s.profile.nick) + '</div><div class="vm">' + P.unit + ' ' + U.fmt(s.f) + '명 · 동영상 ' + s.hist.posts + '개</div></div></div>' + bio + tags + '<div class="ptabs"><span class="on">동영상</span><span>조회수 ' + U.fmt(s.totalViews) + '</span><span>수익 ' + U.won(s.totalMoney) + '</span></div></div>';
    } else if (s.plat === 'photo') {
      h += '<div class="phead ig"><div class="row">' + UI.myAv('xl') + '<div class="pnums"><div><b>' + s.hist.posts + '</b><span>게시물</span></div><div><b>' + U.fmt(s.f) + '</b><span>' + P.unit + '</span></div><div><b>' + following + '</b><span>팔로잉</span></div></div></div><div class="pname" style="margin-top:10px">' + UI.myName() + '</div>' + bio + tags + '</div>';
    } else {
      h += '<div class="phead tw"><div class="banner"></div><div class="tav">' + UI.myAv('lg') + '</div><div class="pname">' + UI.myName() + '</div><div class="vm">@' + esc(s.profile.nick) + '</div>' + bio + '<div class="vm" style="margin-top:8px"><b class="ink">' + following + '</b> 팔로잉 &nbsp; <b class="ink">' + U.fmt(s.f) + '</b> ' + P.unit + ' &nbsp; 노출 <b class="ink">' + U.fmt(s.totalViews) + '</b></div>' + tags + '</div>';
    }
    h += '<div class="btns" style="margin-bottom:12px"><button class="btn sm" style="flex:1" data-a="open" data-p="studio">스튜디오</button><button class="btn ghost sm" style="flex:1" data-a="open" data-p="stats">📊 성장 통계</button><button class="btn ghost sm" style="flex:1" data-a="open" data-p="ach">🏅 업적·칭호</button><button class="btn ghost sm" style="flex:1" data-a="editbio">프로필 편집</button></div>';
    h += '<div class="card"><div class="kv"><span>팬 애칭</span><b>' + (s.profile.fandom ? esc(s.profile.fandom) + ' <button class="chip" data-a="fanname">변경</button>' : s.peakF >= 10000 ? '<button class="chip pc" data-a="fanname">지어 주기</button>' : '<span class="sub">1만 명부터</span>') + '</b></div><div class="kv"><span>자산 등급</span><b>' + G.wealthTier() + ' · ' + U.won(G.wealth()) + '</b></div></div>';
    h += '<div class="sec-title">' + (s.plat === 'video' ? '동영상 ' : s.plat === 'text' ? '게시글 ' : '게시물 ') + s.hist.posts + '</div>';
    if (!s.posts.length) h += '<div class="card empty"><span class="big">📭</span>아직 게시물이 없어요.</div>';
    else if (s.plat === 'photo') h += '<div class="grid3">' + s.posts.map(function (p) { return '<button data-a="open" data-p="post" data-id="' + p.id + '" style="background:' + UI.grad(p.id) + (p.deleted ? ';opacity:.4' : '') + '">' + (UI.pimg(p) || p.emoji) + '<small>' + (p.viral ? '🔥 ' : '') + '♥ ' + U.fmt(p.likes) + '</small></button>'; }).join('') + '</div>';
    else h += s.posts.map(function (p) { return UI.postCard(p, 'mini'); }).join('');
    return h;
  };
  UI.on('editbio', function () {
    UI.modal('<h3>프로필 편집</h3><div class="center" style="margin-bottom:12px">' + UI.myAv('lg') + '<div style="margin-top:8px"><label class="btn line sm">갤러리에서 사진 선택<input type="file" accept="image/*" data-file="profileav" hidden></label>' + (G.s.profile.avatar.img ? ' <button class="btn ghost sm" data-a="clearmyav">기본 이미지로</button>' : '') + '</div></div><div class="field"><label>자기소개</label><input id="bioEdit" maxlength="40" value="' + esc(G.s.profile.bio) + '" placeholder="나를 한 줄로 소개해 보세요"></div><div class="btns"><button class="btn ghost" data-a="m" data-v="no">취소</button><button class="btn" data-a="savebio">저장</button></div>', { center: true });
  });
  UI.on('savebio', function () { const v = UI.$('#bioEdit'); if (v && v.value.trim() !== G.s.profile.bio) G.noteAction('bio'); if (v) { G.s.profile.bio = v.value.trim(); G.save(); } UI.closeModal(); UI.refresh(); });
})(typeof globalThis !== 'undefined' ? globalThis : window);
