/* 하단 탭 화면: 홈 · 커뮤니티 · 콘텐츠 제작 · 알림 · 프로필 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;

  /* ═════════ 홈(메인 대시보드) ═════════ */
  UI.tabs.home = function () {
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
      '<div class="chips" style="margin-top:4px"><span class="chip pc">' + cat[1] + ' ' + cat[0] + '</span><span class="chip">' + lv.emoji + ' ' + lv.name + '</span>' + (s.profile.title ? '<span class="chip gold">🏅 ' + esc(s.profile.title) + '</span>' : '') + '</div></div></div>' +
      '<div style="margin-top:14px" class="row between"><div><div class="tiny">' + P.unit + '</div><div class="fnum" id="heroF">' + U.comma(s.f) + '</div></div>' +
      '<div style="text-align:right"><div class="tiny">오늘</div><div class="bold ' + (today >= 0 ? 'pos' : 'neg') + '" style="font-size:18px">' + U.sign(today) + '</div></div></div>' +
      (nx ? '<div class="bar" style="margin-top:10px"><i style="width:' + prog + '%"></i></div><div class="tiny" style="margin-top:4px">다음 등급 ' + nx.emoji + ' ' + nx.name + '까지 ' + U.fmt(nx.min - s.f) + '명</div>' : '<div class="tiny" style="margin-top:8px">최고 등급에 도달했어요 💎</div>') +
      '<div class="stats3"><div><b>' + U.fmt(s.totalViews) + '</b><span>누적 조회수</span></div><div><b>' + U.fmt(s.daily.views) + '</b><span>오늘 조회수</span></div><div><b>' + s.hist.posts + '</b><span>게시물</span></div></div></div>';

    const tr = G.trend(), peek = G.trendPeek();
    if (tr) h += '<div class="trend"><span class="e">' + tr.emoji + '</span><div class="grow"><div class="bold">지금 트렌드 · ' + tr.name + '</div><div class="tiny">' + tr.desc + (peek ? ' · 다음 예보: ' + peek.emoji + ' ' + peek.name : '') + '</div></div></div>';

    const boosts = Object.keys(s.boosts).filter(function (k) { return s.boosts[k] > 0; });
    if (boosts.length) h += '<div class="chips" style="margin-bottom:12px">' + boosts.map(function (k) { return '<span class="chip gold">⚡ ' + G.boostName(k) + ' ×' + s.boosts[k] + '</span>'; }).join('') + '</div>';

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
    h += '<div class="sec-title">라이벌 소식<button data-a="open" data-p="rivals">전체 보기</button></div>' + rl.map(function (x) {
      const r = x.r;
      return '<button class="rival" data-a="open" data-p="rivals">' + UI.av(r, 'sm') + '<span class="grow"><span class="bold">@' + r.nick + '</span><span class="tiny" style="display:block">' + r.style + '</span></span><span style="text-align:right"><b>' + U.fmt(r.f) + '</b><span class="tiny" style="display:block">' + (r.f > s.f ? '나보다 ' + U.fmt(r.f - s.f) + ' 많음' : '내가 ' + U.fmt(s.f - r.f) + ' 앞섬') + '</span></span></button>';
    }).join('');

    /* 커뮤니티 바로가기 */
    const about = s.comm.filter(function (c) { return c.about; })[0];
    h += '<div class="sec-title">커뮤니티<button data-a="tab" data-t="comm">바로가기</button></div>';
    h += about ? cpostRow(about) : '<div class="card sub">아직 아무도 내 얘기를 하지 않아요. 유명해지면 달라지겠죠?</div>';
    return h;
  };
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
    h += '<select class="sel" data-ch="board" aria-label="게시판 선택" style="margin-bottom:10px">' + bopt('all', '전체 게시판') + bopt('me', '내 이야기만') + Object.keys(D.boards).map(function (k) { return bopt(k, D.boards[k][1] + ' ' + D.boards[k][0]); }).join('') + '</select>';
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
  UI.cs = { format: null, filter: 'rec' };
  UI.tabs.create = function () {
    const s = G.s, P = G.plat();
    if (!UI.cs.format || !P.formats.some(function (f) { return f.id === UI.cs.format; })) UI.cs.format = P.formats[0].id;
    const fmt = P.formats.find(function (f) { return f.id === UI.cs.format; });
    const fat = G.fatigue(), tb = G.timeBoost(), tr = G.trend();
    let h = '<div class="topbar"><div class="brand"><i>✨</i>콘텐츠 만들기</div><span class="chip">' + G.timeLabel() + '</span></div>';
    h += '<div class="chips" style="margin-bottom:10px">' + (tr ? '<span class="chip hot">' + tr.emoji + ' 트렌드: ' + tr.name + '</span>' : '') +
      '<span class="chip ' + (tb > 1 ? 'good' : tb < 1 ? 'bad' : '') + '">' + (tb > 1.1 ? '🌆 황금 시간대' : tb > 1 ? '🍱 점심 시간대' : tb < 1 ? '🌃 새벽 (노출 ↓)' : '☀️ 보통 시간대') + '</span>' +
      '<span class="chip ' + (fat < 1 ? 'bad' : '') + '">' + (fat < 1 ? '😵 너무 자주 올렸어요 (노출 ' + Math.round(fat * 100) + '%)' : '👌 업로드 여유 있음') + '</span></div>';
    if (P.formats.length > 1) h += '<div class="seg" style="margin-bottom:6px">' + P.formats.map(function (f) { return '<button data-a="fmt" data-f="' + f.id + '" class="' + (f.id === fmt.id ? 'on' : '') + '">' + f.emoji + ' ' + f.name + '</button>'; }).join('') + '</div>';
    h += '<div class="tiny" style="margin:0 2px 12px">' + fmt.emoji + ' ' + fmt.desc + ' · 제작 ' + fmt.h + '시간</div>';
    h += '<div class="hscroll" style="margin-bottom:8px">' + [['rec', '추천순'], ['safe', '안전한'], ['hot', '화끈한'], ['fan', '소통']].map(function (x) { return '<button class="chip ' + (UI.cs.filter === x[0] ? 'pc' : '') + '" data-a="cfilter" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';

    h += '<button class="tpl freew" data-a="freewrite"><span class="te">✍️</span><span class="grow"><span class="tt">직접 쓰기</span><span class="tiny" style="display:block">내 글과 내 사진으로, 템플릿 없이 올려요</span></span><span class="sub">›</span></button>';

    let list = G.availableTemplates().filter(function (x) {
      if (fmt.id === 'quote') return true;
      return !x.tpl.quote || s.plat !== 'text' || fmt.id === 'post';
    });
    if (UI.cs.filter === 'safe') list = list.filter(function (x) { return x.tpl.risk <= 0.012 && x.tpl.arche !== 'sorry'; });
    else if (UI.cs.filter === 'hot') list = list.filter(function (x) { return x.tpl.viral >= 0.12; });
    else if (UI.cs.filter === 'fan') list = list.filter(function (x) { return x.tpl.arche === 'fan' || x.tpl.arche === 'emo'; });
    list.sort(function (a, b) { return score(b) - score(a); });
    function score(x) { return (x.lock ? -100 : 0) + (x.tpl.crisis && !x.lock ? 50 : 0) + x.fit * 3 + (x.trend ? 4 : 0); }
    const LIMIT = 6, shown = UI.cs.all ? list : list.slice(0, LIMIT);
    h += shown.map(function (x) {
      const t = x.tpl, a = D.archetypes[t.arche];
      return '<button class="tpl' + (x.lock ? ' locked' : '') + '" data-a="tpl" data-id="' + t.id + '"><span class="te">' + t.emoji + '</span><span class="grow"><span class="tt">' + esc(t.title) + '</span><span class="chips" style="margin-top:4px"><span class="chip">' + a.label + '</span>' +
        (x.fit > 0 ? '<span class="chip good">내 분야</span>' : '') + (x.trend ? '<span class="chip hot">🔥 트렌드</span>' : '') + (t.cost ? '<span class="chip gold">' + U.won(t.cost) + '</span>' : '') + (x.lock ? '<span class="chip">🔒 ' + x.lock + '</span>' : '') + '</span></span><span class="sub">›</span></button>';
    }).join('');
    if (list.length > LIMIT) h += '<button class="btn ghost" data-a="tplmore">' + (UI.cs.all ? '접기' : '콘텐츠 ' + (list.length - LIMIT) + '개 더 보기') + '</button>';
    return h;
  };
  UI.on('tplmore', function () { UI.cs.all = !UI.cs.all; UI.refresh(); });
  UI.on('fmt', function (d) { UI.cs.format = d.f; UI.refresh(); });
  UI.on('cfilter', function (d) { UI.cs.filter = d.f; UI.cs.all = false; UI.refresh(); });

  function lvl(v, steps) { let n = 1; steps.forEach(function (s) { if (v >= s) n++; }); return n; }
  /* 내가 직접 쓰는 문구 + 내 사진 (템플릿 시트와 직접 쓰기 시트 공용) */
  UI.draft = { text: '', img: null, free: false };
  function draftBlock(free) {
    const d = UI.draft, plat = G.s.plat;
    const ph = free ? (plat === 'text' ? '지금 무슨 생각을 하고 있나요?' : plat === 'video' ? '영상 제목을 직접 써 보세요' : '사진에 붙일 글을 써 보세요') : (plat === 'video' ? '제목 직접 쓰기 (비우면 자동)' : plat === 'text' ? '글 직접 쓰기 (비우면 자동)' : '캡션 직접 쓰기 (비우면 자동)');
    const openIt = free || d.text || d.img || UI.draftOpen;
    return (free ? '<div class="optg"><b>내용</b>' : '<details class="fold-in"' + (openIt ? ' open' : '') + '><summary>내 글·내 사진으로 올리기 <span class="tiny">선택</span></summary>') + '<textarea class="tin" id="capIn" rows="' + (free ? 3 : 2) + '" maxlength="120" placeholder="' + ph + '" style="width:100%;resize:none;display:block">' + esc(d.text) + '</textarea>' +
      '<div class="row" style="margin-top:8px">' + (d.img ? '<span class="pprev"><img src="' + d.img + '" alt=""></span>' : '') + '<label class="btn line sm">' + (d.img ? '사진 바꾸기' : (plat === 'video' ? '썸네일 사진 올리기' : '내 사진 올리기')) + '<input type="file" accept="image/*" data-file="postimg" hidden></label>' + (d.img ? '<button class="btn ghost sm" data-a="draftclear">지우기</button>' : '') + '</div>' +
      '<div class="tiny" style="margin-top:6px">직접 쓴 글과 사진은 그대로 게시되고, 말투에 따라 반응이 달라져요. 사진은 이 기기에만 저장돼요.</div>' + (free ? '</div>' : '</details>');
  }
  function tplSheet(tpl, sel) {
    const P = G.plat(), fmt = P.formats.find(function (f) { return f.id === UI.cs.format; });
    let h;
    if (!tpl) {
      h = '<h3>직접 쓰기</h3><div class="chips" style="margin-bottom:12px"><span class="chip">' + fmt.emoji + ' ' + fmt.name + ' · ' + fmt.h + '시간</span><span class="chip pc">템플릿 없이 내 마음대로</span></div>' + draftBlock(true);
    } else {
      const a = D.archetypes[tpl.arche], fit = !tpl.cats ? 0 : tpl.cats.indexOf(G.s.profile.cat) >= 0 ? 1 : -1;
      h = '<div class="row"><span class="te" style="width:56px;height:56px;border-radius:14px;background:var(--soft);display:flex;align-items:center;justify-content:center;font-size:30px">' + tpl.emoji + '</span><div class="grow"><h3 style="margin:0">' + esc(tpl.title) + '</h3><div class="tiny">"' + esc(tpl.hook) + '"</div></div></div>' +
        '<div class="chips" style="margin-top:10px"><span class="chip">' + a.label + '</span><span class="chip">' + fmt.emoji + ' ' + fmt.name + ' · ' + fmt.h + '시간</span>' + (fit > 0 ? '<span class="chip good">내 분야와 찰떡 (+25%)</span>' : fit < 0 ? '<span class="chip bad">분야와 안 맞음 (-15%)</span>' : '') + (G.matchTrend(tpl) ? '<span class="chip hot">🔥 트렌드 부합</span>' : '') + '</div>' +
        '<div class="spec"><div>기본 노출' + UI.dots(lvl(tpl.reach, [0.85, 1.05, 1.25, 1.45])) + '</div><div>바이럴 확률' + UI.dots(lvl(tpl.viral, [0.04, 0.08, 0.12, 0.16])) + '</div><div>논란 위험' + UI.dots(lvl(tpl.risk + tpl.hate / 4, [0.015, 0.04, 0.08, 0.12]), true) + '</div></div>' + draftBlock(false);
    }
    if (!tpl) h += '<label class="selrow"><span>어떤 콘텐츠인가요?</span><select class="sel" data-ch="ftopic">' + D.freeTopics.map(function (t) { return '<option value="' + t[0] + '"' + (UI.draft.topic === t[0] ? ' selected' : '') + '>' + t[1] + ' ' + t[2] + '</option>'; }).join('') + '</select></label><div class="tiny" style="margin:-4px 2px 12px">고른 소재와 글 내용이 딴판이면 반응이 나빠져요.</div>';
    if (tpl) P.opts.forEach(function (o) {
      h += '<label class="selrow"><span>' + o.label + '</span><select class="sel" data-ch="copt" data-k="' + o.key + '">' + o.items.map(function (it) { return '<option value="' + it.id + '"' + (sel[o.key] === it.id ? ' selected' : '') + '>' + esc(it.name) + ' — ' + esc(it.hint) + '</option>'; }).join('') + '</select></label>';
    });
    const cost = tpl ? tpl.cost : 0;
    if (cost) h += '<div class="kv"><span>제작비</span><b class="' + (G.s.money < cost ? 'neg' : '') + '">' + U.won(cost) + '</b></div>';
    h += '<div class="btns" style="margin-top:12px"><button class="btn ghost" style="flex:0 0 90px" data-a="m" data-v="no">취소</button><button class="btn" data-a="' + (tpl ? 'm' : 'freego') + '" data-v="go"' + (cost && G.s.money < cost ? ' disabled' : '') + '>업로드</button></div>';
    return h;
  }
  let curSel = null, curTpl = null;
  function keepDraft() { const el = UI.$('#capIn'); if (el) UI.draft.text = el.value; }
  function resheet() { keepDraft(); const dt = UI.$('#modal details.fold-in'); UI.draftOpen = !!(dt && dt.open); const sh = UI.$('#modal .sheet'); if (!sh) return; const y = sh.scrollTop; sh.innerHTML = tplSheet(curTpl, curSel); sh.scrollTop = y; }
  UI.resheet = resheet;
  function openSheet(tpl) {
    UI.draftOpen = false; curTpl = tpl; curSel = {}; UI.draft = { text: '', img: null, free: !tpl, topic: 'daily' };
    G.plat().opts.forEach(function (o) { curSel[o.key] = (UI.cs.last && UI.cs.last[o.key]) || o.items[0].id; });
    UI.modal(tplSheet(curTpl, curSel)).then(function (v) {
      if (v !== 'go') return;
      UI.cs.last = Object.assign({}, curSel);
      UI.upload(tpl ? tpl.id : null, UI.cs.format, curSel, UI.draft);
    });
  }
  UI.on('tpl', function (d) {
    const x = G.availableTemplates().find(function (y) { return y.tpl.id === d.id; });
    if (!x) return;
    if (x.lock) { UI.toast('🔒 ' + x.lock + ' 올릴 수 있어요'); return; }
    openSheet(x.tpl);
  });
  UI.on('freewrite', function () { openSheet(null); });
  UI.on('freego', function () {
    keepDraft();
    if (UI.draft.text.trim().length < 2) { UI.toast('내용을 두 글자 이상 써 주세요'); return; }
    UI.closeModal('go');
  });
  UI.on('m', (function (prev) { return function (d, el, ev) { keepDraft(); prev(d, el, ev); }; })(UI.acts.m));
  UI.on('copt', function (d) { if (!curSel) return; curSel[d.k] = d.v; if (!d.sel) resheet(); });
  UI.on('ftopic', function (d) { UI.draft.topic = d.v; });
  UI.on('draftclear', function () { UI.draft.img = null; resheet(); });

  /* 업로드 → 결과 연출 */
  UI.upload = function (tplId, format, opts, draft) {
    draft = draft || {};
    const text = (draft.text || '').trim();
    const go = function () {
      const f0 = G.s.f;
      const res = draft.free ? G.freePost(text, format, {}, !!draft.img, draft.topic) : G.createPost(tplId, format, opts, null, { caption: text || null, hasImg: !!draft.img });
      if (res.error) { UI.toast(res.error); return; }
      if (draft.img) { IL.Img.put(res.post.id, draft.img); IL.Img.prune(G.s.posts.map(function (p) { return p.id; })); }
      UI.showResult(res.post, f0, { label: '업로드 중…', read: res.read });
    };
    if (UI.needLicense()) UI.paywall().then(function (ok) { if (ok) go(); });
    else go();
  };
  UI.showResult = function (post, f0, o) {
    o = o || {};
    const P = G.plat(), s = G.s, plat = s.plat;
    const el = g.document.createElement('div'); el.className = 'result';
    el.innerHTML = '<div class="uploading"><div class="spinner"></div><b>' + esc(o.label || '업로드 중…') + '</b><span class="sub">' + esc(post.title) + '</span></div>';
    UI.$('#app').appendChild(el);
    const mainLbl = plat === 'photo' ? '좋아요' : plat === 'text' ? '노출 수' : '조회수';
    const mainVal = plat === 'photo' ? post.likes : post.views;
    const subs = plat === 'video' ? [['좋아요', post.likes], ['댓글', post.comments], ['공유', post.shares]] : plat === 'photo' ? [['조회수', post.views], ['저장', post.saves], ['댓글', post.comments]] : [['좋아요', post.likes], ['재게시', post.shares], ['인용', post.quotes]];
    const gradeMsg = { flop: ['🥲', '반응이 조용해요… 다음엔 더 잘될 거예요.'], ok: ['🙂', '무난한 반응이에요.'], hit: ['😆', '반응이 좋아요! 평소보다 훨씬 잘 나왔어요.'], viral: ['🤩', '바이럴을 탔어요!'] }[post.grade];
    setTimeout(async function () {
      if (!el.isConnected) return;
      el.innerHTML = '<div class="center"><span class="chip pc">' + (o.done || '게시물 업로드 완료!') + '</span></div>' + (post.custom || post.img ? '<div class="rprev">' + (UI.pimg(post) ? '<span class="pprev lg">' + UI.pimg(post) + '</span>' : '') + (post.custom ? '<div class="grow">' + esc(post.title) + '</div>' : '') + '</div>' : '') +
        '<div class="bigstat"><div class="lbl">' + mainLbl + '</div><div class="num" id="rMain">0</div></div><div id="rViral"></div>' +
        '<div class="statrow">' + subs.map(function (x, i) { return '<div><b id="rs' + i + '">0</b><span>' + x[0] + '</span></div>'; }).join('') + '</div>' +
        '<div class="gainbox"><span style="font-size:13px;font-weight:700;opacity:.9">' + P.unit + '</span><b id="rGain">+0</b><span style="font-size:13px;opacity:.9" id="rTotal">' + U.comma(f0) + '명</span></div>' +
        '<div id="rExtra"></div><div class="btns col" id="rBtns" style="visibility:hidden;margin-top:10px"><button class="btn" data-a="resultcmt" data-id="' + post.id + '">💬 댓글 ' + U.fmt(post.comments) + '개 보러 가기</button><button class="btn ghost" data-a="resultclose">확인</button></div>';
      const main = UI.$('#rMain', el), ratio = mainVal / Math.max(1, post.views);
      const st = post.stages.map(function (v) { return Math.round(v * ratio); });
      const preViral = post.viral ? 2 : 3;
      let prev = 0;
      for (let i = 0; i <= preViral; i++) { IL.Sfx.play('tick'); await UI.count(main, prev, st[i], 520); prev = st[i]; main.classList.remove('bump'); void main.offsetWidth; main.classList.add('bump'); await UI.wait(140); if (!el.isConnected) return; }
      if (post.viral) {
        const v = post.viral;
        UI.flash(); IL.Sfx.play(v.neg ? 'bad' : 'viral'); IL.Sfx.vibe([60, 40, 120]);
        if (!v.neg) UI.confetti(['🔥', '🚀', '✨', '💥', '❤️'], 20 + v.tier * 8);
        UI.$('#rViral', el).innerHTML = '<div class="viralbox' + (v.neg ? ' neg' : '') + '"><div class="k">' + (v.tier >= 3 ? '실시간 인기 게시물 진입!' : '속보! 게시물이 바이럴을 탔습니다!') + '</div><h3>' + v.emoji + ' ' + esc(v.head) + '</h3><div style="font-size:14px;opacity:.95">' + esc(v.msg) + '</div><div class="chips" style="justify-content:center;margin-top:10px"><span class="chip">' + esc(v.kind) + '</span><span class="chip">' + v.tier + '단계 · ' + v.name + '</span></div></div>';
        await UI.wait(700);
        await UI.count(main, prev, st[3], 1500);
      }
      subs.forEach(function (x, i) { UI.count(UI.$('#rs' + i, el), 0, x[1], 800); });
      await UI.wait(450);
      IL.Sfx.play(post.gain > 0 ? 'up' : 'bad');
      UI.count(UI.$('#rGain', el), 0, post.gain, 900, function (n) { return (n >= 0 ? '+' : '') + U.comma(n); });
      await UI.count(UI.$('#rTotal', el), f0, f0 + post.gain, 900, function (n) { return U.comma(n) + '명'; });
      let ex = '<div class="card"><div class="row"><span style="font-size:26px">' + gradeMsg[0] + '</span><span class="grow">' + gradeMsg[1] + '</span></div>' + (post.note ? '<div class="sub" style="margin-top:8px">' + esc(post.note) + '</div>' : '');
      const chips = [];
      if (post.rev) chips.push('<span class="chip gold">💰 수익 +' + U.won(post.rev) + '</span>');
      if (o.pay) chips.push('<span class="chip gold">💼 광고료 +' + U.won(o.pay) + '</span>');
      (post.used || []).forEach(function (u) { chips.push('<span class="chip gold">⚡ ' + u + '</span>'); });
      if (o.read) chips.push('<span class="chip">' + G.toneLabel(o.read.tone) + ' 말투 · ' + o.read.topic + ' · ' + o.read.arche + '</span>');
      if (post.ci && post.ci.mis) chips.push('<span class="chip bad">소재와 글 내용이 딴판이에요</span>');
      if (post.img) chips.push('<span class="chip good">내 사진 +8%</span>');
      if (post.custom) chips.push('<span class="chip good">직접 쓴 글 +5%</span>');
      if (post.repeat) chips.push('<span class="chip bad">같은 소재 반복</span>');
      if (G.matchTrend({ tags: post.tags })) chips.push('<span class="chip hot">🔥 트렌드 효과</span>');
      if (chips.length) ex += '<div class="chips" style="margin-top:10px">' + chips.join('') + '</div>';
      const top = post.cmts.slice().sort(function (a, b) { return b.likes - a.likes; })[0];
      if (top) ex += '<div class="cmt" style="border:0;padding-bottom:0;margin-top:6px">' + UI.vnAv(top.nick) + '<div class="grow"><div class="who">' + esc(top.nick) + ' <span class="tiny">베스트 댓글</span></div><div class="body">' + esc(top.text) + '</div></div></div>';
      UI.$('#rExtra', el).innerHTML = ex + '</div>';
      UI.$('#rBtns', el).style.visibility = 'visible';
    }, 1100);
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
    h += '<div class="btns" style="margin-bottom:12px"><button class="btn ghost sm" style="flex:1" data-a="open" data-p="stats">📊 성장 통계</button><button class="btn ghost sm" style="flex:1" data-a="open" data-p="ach">🏅 업적·칭호</button><button class="btn ghost sm" style="flex:1" data-a="editbio">프로필 편집</button></div>';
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
  UI.on('savebio', function () { const v = UI.$('#bioEdit'); if (v) { G.s.profile.bio = v.value.trim(); G.save(); } UI.closeModal(); UI.refresh(); });
})(typeof globalThis !== 'undefined' ? globalThis : window);
