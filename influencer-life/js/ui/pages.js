/* 상세 페이지: 게시물·댓글, 라이벌, 광고·공구, 상점, 통계, 업적, 보상 광고, 설정 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;
  const top = function () { return UI.stack[UI.stack.length - 1]; };
  const rerender = function () { const p = top(); if (p) UI.renderPage(p); };

  /* ═════════ 게시물 상세 + 댓글/답글 ═════════ */
  let replyOpen = null;
  UI.pages.post = {
    title: '게시물',
    render: function (pr) {
      const p = G.post(pr.id);
      if (!p) return '<div class="empty">게시물을 찾을 수 없어요.</div>';
      let h = UI.postCard(p, 'full');
      if (p.deleted) h += '<div class="card sub">🗑️ 삭제한 게시물이에요.</div>';
      if (p.viral) h += '<div class="viralbox' + (p.viral.neg ? ' neg' : '') + '" style="animation:none"><div class="k">' + p.viral.tier + '단계 · ' + p.viral.name + '</div><h3>' + p.viral.emoji + ' ' + esc(p.viral.head) + '</h3><div style="font-size:14px">' + esc(p.viral.msg) + '</div></div>';
      h += '<div class="card"><div class="kv"><span>' + G.plat().unit + ' 증가</span><b class="' + (p.gain >= 0 ? 'pos' : 'neg') + '">' + U.sign(p.gain) + '명</b></div>' + (p.rev ? '<div class="kv"><span>콘텐츠 수익</span><b>' + U.won(p.rev) + '</b></div>' : '') +
        '<div class="kv"><span>업로드</span><b>' + G.timeLabel(p.t) + '</b></div>' + (p.tail && p.tail.left > 0 && !p.deleted ? '<div class="kv"><span>상태</span><b class="pos">아직 조회수가 오르는 중 📈</b></div>' : '') + '</div>';
      if (!p.deleted) h += '<details class="fold-in"><summary>게시물 관리</summary><div class="btns"><button class="btn ghost sm" style="flex:1" data-a="pclose" data-id="' + p.id + '">' + (p.closed ? '🔓 댓글창 열기' : '🔒 댓글창 닫기') + '</button><button class="btn ghost sm" style="flex:1" data-a="pdelete" data-id="' + p.id + '">🗑️ 게시물 삭제</button></div></details>';
      h += '<div class="sec-title">댓글 ' + U.fmt(p.comments) + '<select class="sel mini" data-ch="csort" aria-label="댓글 정렬"><option value="new"' + (UI.cmtSort !== 'top' ? ' selected' : '') + '>최신순</option><option value="top"' + (UI.cmtSort === 'top' ? ' selected' : '') + '>인기순</option></select></div>';
      if (p.closed) return h + '<div class="card empty"><span class="big">🔒</span>댓글창을 닫아 둔 게시물이에요.</div>';
      if (!p.cmts.length) return h + '<div class="card empty">오래된 게시물이라 댓글을 불러올 수 없어요.</div>';
      const list = p.cmts.slice().sort(UI.cmtSort === 'top' ? function (a, b) { return b.likes - a.likes; } : function (a, b) { return (b.t - a.t) || (b.likes - a.likes); });
      h += '<div class="card" style="padding:4px 14px">' + list.map(function (c) {
        let r = '';
        if (c.reply) r = '<div class="reply"><b>' + esc(G.s.profile.nick) + '</b> ' + esc(c.reply.text) + '</div>' + (c.reply.back ? '<div class="reply"><b>' + esc(c.nick) + '</b> ' + esc(c.reply.back) + '</div>' : '');
        else if (replyOpen === c.id) r = '<div class="reply-tones"><button data-a="reply" data-p="' + p.id + '" data-c="' + c.id + '" data-t="kind">🥰 다정하게</button><button data-a="reply" data-p="' + p.id + '" data-c="' + c.id + '" data-t="wit">😜 재치 있게</button><button data-a="reply" data-p="' + p.id + '" data-c="' + c.id + '" data-t="firm">😐 단호하게</button></div><div class="tinrow"><input class="tin" id="rin" maxlength="80" placeholder="직접 답글 쓰기" autocomplete="off"><button class="btn sm" data-a="replytxt" data-p="' + p.id + '" data-c="' + c.id + '">등록</button></div>';
        if (c.sub) r += c.sub.map(function (x) { return '<div class="reply sub"><b>' + esc(x.nick) + '</b> ' + esc(x.text) + '</div>'; }).join('');
        if (c.liked && c.heartBack) r += '<div class="reply"><b>' + esc(c.nick) + '</b> ' + esc(c.heartBack) + '</div>';
        return '<div class="cmt' + (c.tone === 'n' ? ' neg' : '') + '">' + UI.vnAv(c.nick) + '<div class="grow"><div class="who">' + esc(c.nick) + (c.reg >= 3 ? '<span class="fanb reg">단골 ' + c.reg + '</span>' : c.fan ? '<span class="fanb">팬</span>' : '') + ' <span class="tiny">' + G.ago(c.t) + '</span></div><div class="body">' + esc(c.text) + '</div>' +
          '<div class="acts"><button class="' + (c.liked ? 'on' : '') + '" data-a="clike" data-p="' + p.id + '" data-c="' + c.id + '" data-quiet="1">' + (c.liked ? '♥' : '♡') + ' ' + U.fmt(c.likes + (c.liked ? 1 : 0)) + '</button>' + (c.reply ? '<span>답글 ' + c.rc + '</span>' : '<button data-a="ropen" data-c="' + c.id + '">답글 달기' + (c.rc ? ' · ' + c.rc : '') + '</button>') + '</div>' + r + '</div></div>';
      }).join('') + '</div>';
      if (p.comments > p.cmts.length) h += '<div class="tiny center" style="margin-top:8px">외 ' + U.fmt(p.comments - p.cmts.length) + '개의 댓글</div>';
      return h;
    }
  };
  UI.on('csort', function (d) { UI.cmtSort = d.v; rerender(); });
  UI.on('ropen', function (d) { replyOpen = replyOpen === d.c ? null : d.c; rerender(); });
  UI.on('clike', function (d) { G.likeComment(d.p, d.c); IL.Sfx.play('pop'); rerender(); });
  UI.on('reply', function (d) {
    const r = G.replyComment(d.p, d.c, d.t); replyOpen = null;
    if (r) { IL.Sfx.play(r.good ? 'pop' : 'bad'); UI.toast(r.good ? '답글을 남겼어요 💬' : '답글이 역효과를 냈어요…'); }
    rerender(); UI.syncNotifs(); UI.drain(true);
  });
  UI.on('replytxt', function (d) {
    const el = UI.$('#rin'), text = el ? el.value.trim() : ''; if (!text) { UI.toast('답글을 입력해 주세요'); return; }
    const r = G.replyComment(d.p, d.c, 'kind', text); replyOpen = null;
    if (r) { IL.Sfx.play(r.good ? 'pop' : 'bad'); UI.toast(r.tone === 'rude' ? '말이 좀 셌어요… 캡처될 수도 있어요' : !r.back ? '답글을 남겼어요. 상대는 반응이 없네요' : r.good ? '답글을 남겼어요' : '답글이 역효과를 냈어요…'); }
    rerender(); UI.syncNotifs(); UI.drain(true);
  });
  UI.on('pclose', function (d) { G.togglePostComments(d.id); rerender(); });
  UI.on('pdelete', function (d) {
    UI.confirm({ icon: '🗑️', title: '게시물을 삭제할까요?', desc: '삭제하면 더 이상 조회수가 오르지 않아요.', yes: '삭제', danger: true }).then(function (ok) { if (ok) { G.deletePost(d.id); rerender(); } });
  });

  /* ═════════ 라이벌 ═════════ */
  UI.pages.rivals = {
    title: '라이벌 인플루언서',
    render: function () {
      const s = G.s, list = G.rivalList();
      const fr = G.friends();
      let h = '<div class="card"><div class="row between"><b>친구와 겨루기</b><button class="btn sm" data-a="frshare">내 코드 보내기</button></div><div class="sub" style="margin:6px 0 10px">친구가 보낸 코드를 붙여 넣으면 친구의 기록이 순위에 나타나요. 서로 코드를 다시 주고받으면 최신 기록으로 바뀝니다.</div><div class="tinrow"><input class="tin" id="frIn" placeholder="친구 코드 붙여 넣기 (IL1.…)" autocomplete="off"><button class="btn sm ghost" data-a="fradd">추가</button></div>' +
        (fr.length ? fr.map(function (f) { const diff = f.f - s.f; return '<div class="frrow">' + UI.av({ npc: 1, emoji: f.emoji, bg: f.bg }, 'sm') + '<span class="grow"><b>' + esc(f.nick) + '</b> <span class="chip">친구</span><span class="tiny" style="display:block">' + D.platforms[f.plat].name + ' · ' + f.day + '일차 · 업적 ' + f.ach + '개 · ' + friendAgo(f.at) + ' 기록</span></span><span style="text-align:right"><b>' + U.fmt(f.f) + '</b><span class="tiny ' + (diff > 0 ? 'neg' : 'pos') + '" style="display:block">' + (diff > 0 ? U.fmt(diff) + ' 뒤짐' : U.fmt(-diff) + ' 앞섬') + '</span></span><button class="chip" data-a="frdel" data-id="' + f.id + '" aria-label="친구 삭제">✕</button></div>'; }).join('') : '') + '</div>';
      h += '<div class="sub" style="margin-bottom:10px">같은 세계에서 활동하는 인플루언서들이에요. 매일 스스로 성장합니다.</div>', meShown = false, rank = 0;
      const me = function () { meShown = true; rank++; return '<div class="rival me"><span class="rank">' + rank + '</span>' + UI.myAv('sm') + '<span class="grow"><span class="bold">' + UI.myName() + ' <span class="chip pc">나</span></span></span><b>' + U.fmt(s.f) + '</b></div>'; };
      list.forEach(function (r) {
        if (!meShown && s.f >= r.f) h += me();
        rank++;
        const rel = r.rel, cat = D.cats[r.cats[0]];
        h += '<button class="rival" data-a="rival" data-id="' + r.id + '"><span class="rank">' + rank + '</span>' + UI.av(Object.assign({ npc: 1 }, r)) + '<span class="grow"><span class="bold">@' + r.nick + '</span> ' + (r.mood > 0 ? '<span class="chip hot">🔥 상승세</span>' : r.mood < 0 ? '<span class="chip bad">📉 구설수</span>' : '') +
          '<span class="tiny" style="display:block">' + cat[1] + ' ' + cat[0] + ' · ' + r.style + '</span><span class="tiny">' + relLabel(rel) + '</span></span><span style="text-align:right"><b>' + U.fmt(r.f) + '</b>' + (r.d ? '<span class="tiny ' + (r.d > 0 ? 'pos' : 'neg') + '" style="display:block">' + U.sign(r.d) + '</span>' : '') + '</span></button>';
      });
      if (!meShown) h += me();
      return h;
    }
  };
  function friendAgo(at) { const d = Math.floor((Date.now() - at) / 864e5); return d <= 0 ? '오늘' : d + '일 전'; }
  UI.on('frshare', function () {
    const code = G.myCode();
    UI.modal('<h3>내 친구 코드</h3><p class="desc">이 코드를 메신저로 친구에게 보내세요. 지금 내 기록(' + G.plat().unit + ' ' + U.fmt(G.s.f) + '명)이 담겨 있어요. 사진·대화 내용은 들어가지 않아요.</p><div class="field"><textarea id="expTxt" rows="4" readonly style="font-size:11px">' + esc(code) + '</textarea></div><div class="btns"><button class="btn ghost" data-a="m">닫기</button><button class="btn" data-a="copysave">복사하기</button></div>', { center: true });
  });
  UI.on('fradd', function () {
    const el = UI.$('#frIn'), r = G.addFriend(el ? el.value : '');
    if (r.error) { UI.toast(r.error); return; }
    IL.Sfx.play('up');
    UI.toast(r.updated ? r.friend.nick + '님의 기록을 갱신했어요' + (r.diff ? ' (' + U.sign(r.diff) + '명)' : '') : r.friend.nick + '님과 친구가 됐어요!', '', '🤝');
    rerender();
  });
  UI.on('frdel', function (d) { G.removeFriend(d.id); rerender(); });
  function relLabel(rel) { return rel >= 50 ? '💛 절친' : rel >= 20 ? '🙂 우호적' : rel > -20 ? '😐 서먹한 사이' : rel > -50 ? '😒 견제 중' : '⚔️ 앙숙'; }
  UI.on('rival', function (d) {
    const r = G.rivalList().find(function (x) { return x.id === d.id; }); if (!r) return;
    const pct = (r.rel + 100) / 2;
    UI.modal('<div class="row">' + UI.av(Object.assign({ npc: 1 }, r), 'lg') + '<div class="grow"><h3 style="margin:0">@' + r.nick + '</h3><div class="sub">' + r.name + ' · ' + r.style + '</div><div class="bold" style="margin-top:2px">' + G.plat().unit + ' ' + U.fmt(r.f) + '명</div></div></div>' +
      '<div class="chips" style="margin:12px 0">' + r.cats.map(function (c) { return '<span class="chip">' + D.cats[c][1] + ' ' + D.cats[c][0] + '</span>'; }).join('') + '<span class="chip">호감 ' + r.like + '</span><span class="chip">화제성 ' + r.buzz + '</span></div>' +
      '<div class="row between tiny"><span>나와의 관계</span><b>' + relLabel(r.rel) + ' (' + Math.round(r.rel) + ')</b></div><div class="relbar"><i style="left:0;width:' + pct + '%;background:' + (r.rel >= 0 ? 'var(--mint)' : 'var(--red)') + '"></i></div>' +
      '<div class="btns col" style="margin-top:16px"><button class="choice" data-a="m" data-v="cheer">👏 응원 메시지 보내기 <span class="tiny">관계 ↑</span></button><button class="choice" data-a="m" data-v="collab">🤝 합방 제안하기 <span class="tiny">관계·규모에 따라 성사</span></button><button class="choice" data-a="m" data-v="snipe">🎯 저격하기 <span class="tiny">화제성 ↑ · 관계 ↓↓ · 논란 위험</span></button><button class="btn ghost" data-a="m" data-v="no">닫기</button></div>')
      .then(function (v) {
        if (!v || v === 'no') return;
        UI.composeRival(d.id, v);
      });
  });

  /* ═════════ 광고 · 공동구매 ═════════ */
  UI.pages.biz = {
    title: '광고 · 공동구매',
    render: function () {
      const s = G.s, P = G.plat();
      let h = '<div class="card"><div class="row between"><div><div class="tiny">보유 자산</div><div class="bold" style="font-size:22px">' + U.won(s.money) + '</div></div><div style="text-align:right"><div class="tiny">브랜드 평판</div><div class="bold">' + Math.round(s.brandRep) + ' / 100</div></div></div>' +
        '<div class="tiny" style="margin-top:8px">광고 피로도 ' + UI.dots(Math.min(5, Math.round(s.adFatigue))) + ' ' + (s.adFatigue >= 3 ? '<span class="neg">팔로워들이 광고에 지쳤어요</span>' : '적당해요') + '</div></div>';
      if (s.peakF < P.offerMinF) return h + '<div class="card empty"><span class="big">🔒</span>' + P.unit + ' ' + U.fmt(P.offerMinF) + '명이 되면<br>브랜드에서 협찬 제안이 오기 시작해요.</div>';
      if (!s.offers.length) return h + '<div class="card empty"><span class="big">📭</span>지금은 도착한 제안이 없어요.<br>하루가 지나면 새 제안이 올 수 있어요.</div>';
      s.offers.forEach(function (o) {
        const d = G.offerData(o), left = o.exp - G.day();
        if (o.type === 'ad') {
          const b = d.b;
          h += '<div class="offer"><div class="row"><span class="oe">' + b.emoji + '</span><div class="grow"><div class="tiny">광고 제안 · ' + (left <= 0 ? '오늘 마감' : left + '일 남음') + '</div><div class="bold" style="font-size:17px">' + b.brand + '</div><div class="sub">' + b.item + '</div></div></div>' +
            '<div class="chips" style="margin:10px 0">' + (d.fit ? '<span class="chip good">내 분야와 잘 맞음</span>' : '<span class="chip">분야 무관</span>') + (b.big ? '<span class="chip gold">대형 브랜드</span>' : '') + (b.risky ? '<span class="chip bad">⚠️ 평판 위험 업종</span>' : '') + '</div>' +
            '<div class="row between"><span class="sub">광고료</span><span class="pay">' + U.won(o.pay) + '</span></div><div class="btns" style="margin-top:12px"><button class="btn ghost" style="flex:0 0 96px" data-a="oreject" data-id="' + o.uid + '">거절</button><button class="btn" data-a="oad" data-id="' + o.uid + '">제안 수락</button></div></div>';
        } else {
          const p = d.p;
          h += '<div class="offer"><div class="row"><span class="oe">' + p.emoji + '</span><div class="grow"><div class="tiny">공동구매 제안 · ' + (left <= 0 ? '오늘 마감' : left + '일 남음') + '</div><div class="bold" style="font-size:17px">' + p.item + '</div></div></div>' +
            '<div style="margin:10px 0"><div class="kv"><span>판매 가격</span><b>' + U.comma(p.price) + '원</b></div><div class="kv"><span>예상 판매량</span><b>' + U.comma(d.est.sales) + '개</b></div><div class="kv"><span>예상 수익</span><b>' + U.won(d.est.profit) + '</b></div></div>' +
            '<div class="chips" style="margin-bottom:10px">' + (d.fit ? '<span class="chip good">내 계정과 잘 맞는 제품</span>' : '<span class="chip">분야 무관</span>') + '</div>' +
            (o.hint ? '<div class="card" style="background:var(--soft);box-shadow:none;margin-bottom:10px;padding:12px">🧪 ' + esc(o.hint) + '</div>' : '') +
            (o.sampled ? '' : '<button class="btn line" style="margin-bottom:8px" data-a="osample" data-id="' + o.uid + '">🧪 샘플 먼저 써보기 (6시간)</button>') +
            '<div class="btns"><button class="btn ghost" style="flex:0 0 96px" data-a="oreject" data-id="' + o.uid + '">거절</button><button class="btn" data-a="ogb" data-id="' + o.uid + '">공구 진행</button></div></div>';
        }
      });
      return h;
    }
  };
  UI.on('oreject', function (d) { G.rejectOffer(d.id); UI.toast('제안을 거절했어요'); rerender(); UI.drain(); });
  UI.on('osample', function (d) {
    const hint = G.sampleGB(d.id);
    if (hint) UI.alert({ icon: '🧪', title: '6시간 동안 직접 써봤어요', desc: hint }).then(function () { rerender(); UI.syncNotifs(); UI.drain(); });
  });
  UI.on('oad', function (d) {
    const o = G.s.offers.find(function (x) { return x.uid === d.id; }); if (!o) return;
    const data = G.offerData(o);
    UI.modal('<h3>' + data.b.emoji + ' ' + data.b.brand + ' 광고, 어떻게 올릴까요?</h3><p class="desc">진행 방식에 따라 신뢰도와 브랜드 만족도가 달라져요.</p>' +
      D.adStyles.map(function (st) { return '<button class="choice" data-a="m" data-v="' + st.id + '">' + st.emoji + ' ' + st.name + '<span class="tiny" style="display:block;margin-top:2px;font-weight:500">' + st.desc + '</span></button>'; }).join('') + '<button class="btn ghost" data-a="m" data-v="no">취소</button>')
      .then(function (v) {
        if (!v || v === 'no') return;
        const f0 = G.s.f, res = G.acceptAd(d.id, v);
        if (!res) return;
        UI.closeAllPages();
        IL.Sfx.play('coin');
        UI.showResult(res.post, f0, { label: '광고 콘텐츠 제작 중…', done: '광고 게시 완료! · ' + res.style.name, pay: res.pay });
      });
  });
  UI.on('ogb', function (d) {
    const o = G.s.offers.find(function (x) { return x.uid === d.id; }); if (!o) return;
    const data = G.offerData(o);
    UI.confirm({ icon: data.p.emoji, title: '공동구매를 열까요?', desc: data.p.item + '\n예상 수익 ' + U.won(data.est.profit) + (o.sampled ? '' : '\n\n아직 제품을 써보지 않았어요. 품질이 나쁘면 신뢰를 잃을 수 있어요.'), yes: '공구 오픈' }).then(function (ok) {
      if (!ok) return;
      const r = G.runGB(d.id); if (!r) return;
      IL.Sfx.play('coin');
      UI.modal('<div class="ico">' + (r.success ? '🎉' : '😅') + '</div><h3 class="center">' + (r.success ? '공구 대성공!' : '기대보다 덜 팔렸어요') + '</h3>' +
        '<div class="card" style="background:var(--soft);box-shadow:none;margin-top:10px"><div class="kv"><span>판매량</span><b><span id="gbS">0</span>개 <span class="tiny">(예상 ' + U.comma(r.est.sales) + ')</span></b></div><div class="kv"><span>내 수익</span><b id="gbP">0원</b></div></div>' +
        '<p class="desc">' + (r.good ? '😊 ' : '😰 ') + esc(r.after) + '</p>' + UI.fxChips(r.effects) + '<button class="btn" data-a="m">확인</button>', { center: true, dismiss: false, after: function (el) { UI.count(UI.$('#gbS', el), 0, r.sales, 1200); UI.count(UI.$('#gbP', el), 0, r.profit, 1200, function (n) { return U.comma(n) + '원'; }); } })
        .then(function () { rerender(); UI.refresh(); UI.syncNotifs(); UI.drain(); });
    });
  });

  /* ═════════ 상점 ═════════ */
  UI.pages.shop = {
    title: '상점',
    render: function () {
      const s = G.s; let h = '<div class="card row between"><span class="sub">보유 자산</span><b style="font-size:20px">' + U.won(s.money) + '</b></div><div class="sub" style="margin-bottom:6px">장비는 성과에 소소한 보너스를 줘요. 없어도 충분히 성장할 수 있어요.</div>';
      let cat = '';
      D.shop.forEach(function (it) {
        if (it.cat !== cat) { cat = it.cat; h += '<div class="sec-title">' + cat + '</div>'; }
        const own = G.hasItem(it.id) && !it.consumable, lock = it.minF && s.peakF < it.minF;
        const eq = it.frame && s.profile.frame === it.frame;
        h += '<div class="item' + (own ? ' owned' : '') + '"><span class="ie">' + it.emoji + '</span><div class="grow"><div class="bold">' + it.name + '</div><div class="tiny">' + it.desc + '</div></div>' +
          (own ? (it.frame ? '<button class="btn sm ' + (eq ? 'ghost' : '') + '" data-a="frame" data-f="' + (eq ? '' : it.frame) + '">' + (eq ? '해제' : '착용') + '</button>' : '<span class="chip good">보유 중</span>') :
            '<button class="btn sm" data-a="buy" data-id="' + it.id + '"' + (s.money < it.price || lock ? ' disabled' : '') + '>' + U.won(it.price) + '</button>') + '</div>';
      });
      return h;
    }
  };
  UI.on('buy', function (d) {
    const r = G.buy(d.id);
    if (r.error) { UI.toast(r.error); return; }
    IL.Sfx.play('coin'); UI.toast(r.item.name + ' 구매 완료!', '', r.item.emoji); rerender(); UI.drain();
  });
  UI.on('frame', function (d) { G.setFrame(d.f || null); rerender(); });

  /* ═════════ 성장 통계 ═════════ */
  function chart(data) {
    if (data.length < 2) return '<div class="empty" style="padding:20px">하루가 지나면 성장 그래프가 그려져요.</div>';
    const W = 320, H = 140, pad = 6, max = Math.max.apply(null, data.map(function (d) { return d.f; })) || 1;
    const pts = data.map(function (d, i) { return [pad + i * (W - pad * 2) / (data.length - 1), H - pad - (d.f / max) * (H - pad * 2)]; });
    const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--pc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--pc)" stop-opacity="0"/></linearGradient></defs><path d="' + line + ' L' + pts[pts.length - 1][0] + ' ' + H + ' L' + pts[0][0] + ' ' + H + ' Z" fill="url(#cg)"/><path d="' + line + '" fill="none" stroke="var(--pc)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><div class="row between tiny"><span>' + data[0].d + '일차</span><span>최고 ' + U.fmt(max) + '명</span><span>' + data[data.length - 1].d + '일차</span></div>';
  }
  UI.pages.stats = {
    title: '성장 통계',
    render: function () {
      const s = G.s, st = s.stats, P = G.plat();
      const data = s.chart.concat([{ d: G.day(), f: s.f }]);
      let h = '<div class="card"><div class="bold" style="margin-bottom:8px">' + P.unit + ' 추이</div>' + chart(data) + '</div>';
      h += '<div class="numgrid"><div><b>' + U.fmt(s.f) + '</b><span>현재 ' + P.unit + '</span></div><div><b>' + U.fmt(s.peakF) + '</b><span>최고 기록</span></div><div><b>' + U.fmt(s.totalViews) + '</b><span>누적 조회수</span></div><div><b>' + U.won(s.totalMoney) + '</b><span>누적 수익</span></div>' +
        '<div><b>' + s.hist.virals + '회</b><span>바이럴 성공</span></div><div><b>' + s.hist.contros + '회</b><span>논란</span></div><div><b>' + s.hist.lives + '회</b><span>라이브 방송</span></div><div><b>' + (s.hist.ads + s.hist.gbs) + '건</b><span>광고·공구</span></div></div>';
      h += '<div class="sec-title">계정 성향 <span class="chip pc">' + G.accountType() + '</span></div><div class="card">';
      const hidden = { loyal: !G.unlocked('fan'), contro: s.peakF < 1000 };
      [['like', '💗'], ['exp', '🎓'], ['buzz', '🔥'], ['friend', '🤗'], ['trust', '🤝'], ['loyal', '💕'], ['contro', '🌶️']].forEach(function (x) {
        const k = x[0], v = Math.round(st[k]);
        if (hidden[k]) h += '<div class="statline"><div class="row between"><span>' + x[1] + ' ' + G.STAT_NAMES[k] + '</span><span class="sub">???</span></div><div class="bar"><i style="width:0"></i></div><div class="tiny">' + (k === 'loyal' ? '100명을 달성하면 공개돼요' : '1,000명을 달성하면 공개돼요') + '</div></div>';
        else h += '<div class="statline"><div class="row between"><span>' + x[1] + ' ' + G.STAT_NAMES[k] + '</span><span>' + v + '</span></div><div class="bar"><i style="width:' + v + '%;' + (k === 'contro' ? 'background:var(--red)' : '') + '"></i></div></div>';
      });
      h += '</div><div class="sec-title">해금 현황</div><div class="card">' + D.unlocks.map(function (u) { const ok = s.peakF >= u.f; return '<div class="kv"><span>' + (ok ? '✅' : '🔒') + ' ' + u.name + '</span><b class="' + (ok ? 'pos' : 'sub') + '">' + U.fmt(u.f) + '명</b></div>'; }).join('') + '</div>';
      h += '<div class="sec-title">주요 사건 기록</div><div class="card">' + (s.log.length ? s.log.slice(0, 20).map(function (l) { return '<div class="logline"><span class="tiny">' + G.timeLabel(l.t) + '</span><br>' + esc(l.text) + '</div>'; }).join('') : '<div class="sub">아직 기록된 사건이 없어요.</div>') + '</div>';
      return h;
    }
  };

  /* ═════════ 업적 · 칭호 ═════════ */
  UI.pages.ach = {
    title: function () { return '업적 · 칭호 (' + G.s.ach.length + '/' + D.achievements.length + ')'; },
    render: function () {
      const s = G.s; let h = '<div class="card"><div class="row between"><span class="sub">장착한 칭호</span><b>' + (s.profile.title ? '🏅 ' + esc(s.profile.title) : '없음') + '</b></div><div class="bar" style="margin-top:10px"><i style="width:' + (s.ach.length / D.achievements.length * 100) + '%"></i></div><div class="tiny" style="margin-top:6px">달성한 업적을 누르면 칭호를 장착할 수 있어요.</div></div>';
      let grp = '';
      D.achievements.forEach(function (a) {
        if (a.g !== grp) { grp = a.g; const all = D.achievements.filter(function (x) { return x.g === grp; }); h += '<div class="sec-title">' + grp + ' 업적 <span class="cnt">' + all.filter(function (x) { return s.ach.indexOf(x.id) >= 0; }).length + '/' + all.length + '</span></div>'; }
        const done = s.ach.indexOf(a.id) >= 0, eq = done && s.profile.title === a.title;
        h += '<button class="ach ' + (done ? 'done' : 'locked') + (eq ? ' equipped' : '') + '" data-a="title" data-id="' + a.id + '"><span class="ae">' + (done ? a.emoji : '❔') + '</span><span class="grow"><span class="bold">' + a.name + '</span><span class="tiny" style="display:block">' + a.desc + '</span>' + (done ? '<span class="chip gold" style="margin-top:4px">칭호: ' + a.title + '</span>' : '') + '</span>' + (eq ? '<span class="chip good">장착 중</span>' : '') + '</button>';
      });
      return h;
    }
  };
  UI.on('title', function (d) {
    const s = G.s; if (s.ach.indexOf(d.id) < 0) { UI.toast('아직 달성하지 못한 업적이에요'); return; }
    const a = D.achievements.find(function (x) { return x.id === d.id; });
    G.setTitle(s.profile.title === a.title ? null : d.id);
    UI.toast(s.profile.title ? '칭호 "' + s.profile.title + '" 장착!' : '칭호를 해제했어요'); rerender();
  });

  /* ═════════ 보상 광고 ═════════ */
  UI.pages.adreward = {
    title: '보상 광고',
    render: function () {
      const s = G.s, left = G.adLimit() - s.adsToday;
      let h = '<div class="card"><div class="bold">짧은 광고를 보고 보너스를 받을 수 있어요</div><div class="sub" style="margin-top:4px">광고는 선택 사항이에요. 보지 않아도 게임 진행에 아무 문제가 없습니다.</div><div class="chips" style="margin-top:10px"><span class="chip ' + (left ? 'pc' : 'bad') + '">오늘 남은 횟수 ' + left + ' / ' + G.adLimit() + '</span></div></div>';
      D.adRewards.forEach(function (r) {
        const lock = r.id === 'live2x' && !G.unlocked('live');
        h += '<div class="item"><span class="ie">' + r.emoji + '</span><div class="grow"><div class="bold">' + r.name + '</div><div class="tiny">' + r.desc + (r.boost && s.boosts[r.boost] ? ' · 보유 ×' + s.boosts[r.boost] : '') + '</div></div><button class="btn sm" data-a="watchad" data-id="' + r.id + '"' + (left <= 0 || lock ? ' disabled' : '') + '>▶ 광고 보기</button></div>';
      });
      return h;
    }
  };
  UI.on('watchad', function (d) {
    if (G.s.adsToday >= G.adLimit()) return;
    IL.Ads.showRewarded().then(function (ok) {
      if (!ok) { UI.toast('광고를 끝까지 봐야 보상을 받을 수 있어요'); return; }
      const r = G.claimAdReward(d.id);
      if (r.error) { UI.toast(r.error); return; }
      IL.Sfx.play('coin'); UI.toast('보상 획득: ' + r.text, '', '🎁'); rerender(); UI.refresh(); UI.drain();
    });
  });

  /* ═════════ 설정 ═════════ */
  UI.pages.settings = {
    title: '게임 설정',
    render: function () {
      const m = IL.Store.meta(), C = IL.CONFIG, s = G.s;
      const tg = function (k, name, on) { return '<div class="kv" style="align-items:center"><span>' + name + '</span><button class="btn sm ' + (on ? '' : 'ghost') + '" data-a="toggle" data-k="' + k + '">' + (on ? '켜짐' : '꺼짐') + '</button></div>'; };
      return '<div class="card">' + tg('sound', '🔊 효과음', m.sound !== false) + tg('vibe', '📳 진동', m.vibe !== false) + '</div>' +
        '<div class="sec-title">게임</div><div class="card"><div class="kv"><span>진행 시간</span><b>' + G.timeLabel() + '</b></div><div class="kv"><span>자동 저장</span><b class="pos">켜짐</b></div><div class="kv"><span>수집한 엔딩</span><b>' + (m.endings || []).length + ' / ' + D.endings.length + '</b></div></div>' +
        '<div class="btns col"><button class="btn line" data-a="retire">🎬 은퇴하고 엔딩 보기</button><button class="btn line" data-a="exportsave">📤 세이브 내보내기</button><button class="btn line" data-a="importsave">📥 세이브 불러오기</button><button class="btn line" data-a="tostart">🏠 시작 화면으로</button><button class="btn red" data-a="wipe">🗑️ 데이터 초기화</button></div>' +
        '<div class="sec-title">스토어</div><div class="card"><div class="kv"><span>광고 제거</span><b>' + (G.noAds() ? '적용 중' : '미구매') + '</b></div><div class="kv"><span>크리에이터 패스</span><b>' + (G.hasPass() ? '이용 중' : '미구매') + '</b></div><button class="btn ghost" style="margin-top:10px" data-a="open" data-p="store">스토어 열기</button></div>' +
        '<p class="tiny center" style="margin-top:14px">인플루언서 되기 v' + C.version + '<br>이 게임에 등장하는 플랫폼·인물·브랜드는 모두 가상입니다.</p>';
    }
  };
  UI.on('toggle', function (d) { const m = IL.Store.meta(); const o = {}; o[d.k] = m[d.k] === false; IL.Store.setMeta(o); rerender(); if (d.k === 'sound') IL.Sfx.play('pop'); });
  UI.on('buyfull', function () { UI.paywall().then(function () { rerender(); }); });
  UI.on('tostart', function () { G.save(); UI.closeAllPages(); UI.beginSetup(); });
  UI.on('wipe', function () {
    UI.confirm({ icon: '⚠️', title: '정말 초기화할까요?', desc: '진행 중인 계정이 완전히 삭제돼요.\n(구매 정보와 수집한 엔딩은 유지됩니다)', yes: '초기화', danger: true }).then(function (ok) { if (ok) { G.reset(); UI.closeAllPages(); UI.beginSetup(); } });
  });
  UI.on('retire', function () {
    const e = G.evalEnding();
    UI.confirm({ icon: '🎬', title: '여기서 은퇴할까요?', desc: '지금까지의 선택으로 엔딩이 결정돼요.\n엔딩을 본 뒤에도 이어서 플레이할 수 있어요.', yes: '엔딩 보기' }).then(function (ok) { if (ok) { UI.closeAllPages(); UI.showEnding(G.finish()); } });
    void e;
  });
  UI.on('exportsave', function () {
    G.save(); const txt = IL.Store.exportText();
    UI.modal('<h3>세이브 내보내기</h3><p class="desc">아래 내용을 복사해서 안전한 곳에 보관하세요.</p><div class="field"><textarea id="expTxt" rows="5" readonly style="font-size:11px">' + esc(txt) + '</textarea></div><div class="btns"><button class="btn ghost" data-a="m">닫기</button><button class="btn" data-a="copysave">복사하기</button></div>', { center: true });
  });
  UI.on('copysave', function () {
    const t = UI.$('#expTxt'); if (!t) return; t.select();
    const done = function () { UI.toast('복사했어요!'); };
    if (g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(t.value).then(done, function () { try { g.document.execCommand('copy'); done(); } catch (e) { UI.toast('직접 길게 눌러 복사해 주세요'); } });
    else { try { g.document.execCommand('copy'); done(); } catch (e) { UI.toast('직접 길게 눌러 복사해 주세요'); } }
  });
  UI.on('importsave', function () {
    UI.modal('<h3>세이브 불러오기</h3><p class="desc">내보낸 세이브 내용을 붙여 넣으세요. 현재 진행 상황은 덮어씌워집니다.</p><div class="field"><textarea id="impTxt" rows="5" style="font-size:11px" placeholder="여기에 붙여 넣기"></textarea></div><div class="btns"><button class="btn ghost" data-a="m">취소</button><button class="btn" data-a="doimport">불러오기</button></div>', { center: true });
  });
  UI.on('doimport', function () {
    const t = UI.$('#impTxt'); if (!t) return;
    if (IL.Store.importText(t.value.trim())) { UI.closeModal(); G.load(); UI.closeAllPages(); UI.setup = null; UI.boot(); UI.toast('세이브를 불러왔어요!'); }
    else UI.toast('올바른 세이브 데이터가 아니에요');
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
