/* 살아 있는 세상: 가상 인물들이 글을 올리는 피드, 남의 글에 좋아요·댓글, 맞팔, 댓글끼리의 대화 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const S = function () { return G.s; };

  /* 소재별로 가상 인물들이 올리는 글 */
  D.npcPosts = {
    daily: ['월요일인데 벌써 금요일이었으면 좋겠다', '비 오는 날 창가 자리에서 커피 한 잔', '퇴근길 하늘이 예뻐서 한참 서 있었음', '오늘은 아무것도 안 하기로 함', '이사 온 지 한 달, 아직도 박스 속에서 삼', '알람 다섯 개 맞췄는데 다 끄고 잤다', '동네 산책하다 발견한 골목', '주말 순삭… 뭐 했는지 기억이 안 남', '오랜만에 본가 왔는데 냉장고부터 열어봄'],
    food: ['여기 웨이팅 두 시간 했는데 그럴 만했음', '집에서 만든 김치볶음밥 인생 버전 나옴', '편의점 신상 다 털어 왔다', '야식은 죄가 없다', '매운 거 못 먹는데 도전했다가 눈물 흘림', '혼밥 레벨이 고깃집까지 올라감', '엄마 반찬 도착. 이번 주 식단 해결', '디저트 배는 따로 있다는 걸 증명함', '오늘 점심 이 조합 미쳤다'],
    love: ['썸 탈 때가 제일 설레는 건 과학임', '연락 문제로 또 싸웠다', '헤어지고 나서야 보이는 것들', '소개팅 다녀옴. 후기는 댓글로', '연애는 타이밍이라는 말 이제 믿는다', '좋아하면 티가 안 날 수가 없음', '오래 만난 커플의 주말은 대체로 이렇습니다', '전 애인한테 온 연락, 받아 말아'],
    fit: ['오운완. 오늘은 하체', '한 달 만에 체지방 3% 뺐다', '헬스장 등록만 하고 안 가는 사람 손', '새벽 러닝 5km 완료', '식단 2주차, 치킨이 꿈에 나옴', '운동은 가기 전이 제일 힘들다', '근육통이 훈장 같음', '오늘 스쿼트 기록 갱신'],
    travel: ['비행기표부터 끊고 생각하는 타입', '여기 풍경 실화냐', '여행 마지막 날이 제일 슬프다', '짐 싸는 건 싫은데 여행은 좋아', '혼자 여행 처음인데 생각보다 좋다', '숙소 뷰 하나 보고 왔습니다', '일정 다 틀어졌는데 오히려 좋았음', '다음 여행지 추천받아요'],
    beauty: ['요즘 이 립 하나로 버팀', '피부 뒤집어졌을 때 루틴 공유', '올해 산 것 중 제일 잘 산 쿠션', '화장 지우는 게 화장보다 귀찮다', '신상 발색 보고 가세요', '이 조합 쓰고 칭찬 세 번 들음', '세일 기간에 쟁여 둔 것들', '선크림은 진짜 배신 안 함'],
    fashion: ['오늘의 출근룩', '옷장은 터지는데 입을 옷은 없음', '이 코트 3년째 입는 중', '세일에서 건진 것들', '신발 하나 바꿨을 뿐인데', '빈티지숍 털고 옴', '꾸안꾸가 제일 어렵다', '이번 시즌 컬러 조합 이거다'],
    game: ['이 게임 접는다 해놓고 또 켬', '랭크 올리다 밤샘', '팀 운은 실력이 아니다', '신작 해봤는데 기대 이하', '오늘 컨트롤 미쳤음 클립 봐라', '고인물한테 처참히 당함', '세일하길래 또 샀다 안 한 게임만 서른 개', '같이 할 사람 구함'],
    info: ['알아 두면 쓸모 있는 것 정리', '이거 모르고 손해 본 사람 많음', '직접 해보고 쓰는 솔직 후기', '초보가 자주 하는 실수 세 가지', '요약: 결국 꾸준함이 이긴다', '자료 정리해서 올림 저장해 두세요', '이 방법으로 시간 절반 줄였음', '헷갈리는 개념 한 번에 정리'],
    sad: ['오늘은 좀 버거운 하루였다', '괜찮다고 말하는 게 습관이 됨', '어른이 된다는 건 혼자 삼키는 일', '잠이 안 오는 밤', '잘 지내냐는 말에 한참 답을 못 함', '그래도 내일은 조금 나을 거라고 믿어 봄', '다들 이런 날 있죠'],
    humor: ['엄마: 방 치워라 / 나: 이게 치운 건데', '회사에서 방귀 참다가 회의 내용 하나도 못 들음', '택배 기다리는 내 모습.jpg', '다이어트는 내일부터가 국룰', '월급: 스쳐 지나감', '알고리즘이 나보다 나를 더 잘 앎', '오늘의 실수: 전체 답장', '집에 가고 싶다 (집임)'],
    pet: ['우리 집 막내가 또 사고 침', '자는 얼굴 보면 화가 풀림', '산책 가자는 말만 알아듣는 중', '간식 봉지 소리에만 반응함', '병원 다녀와서 삐진 상태', '오늘도 내 자리를 뺏겼다', '털과 함께하는 삶', '이 표정 사람 아니냐고']
  };
  const CAT2TOPIC = { vlog: 'daily', daily: 'daily', empathy: 'sad', food: 'food', beauty: 'beauty', fashion: 'fashion', celeb: 'fashion', game: 'game', humor: 'humor', meme: 'humor', zzal: 'humor', prank: 'humor', variety: 'humor', challenge: 'fit', fitness: 'fit', story: 'love', love: 'love', talk: 'daily', info: 'info', psych: 'info', review: 'info', debate: 'info', issue: 'info', travel: 'travel', dance: 'humor', pet: 'pet' };
  const TOPIC_ICON = { daily: '☕', food: '🍜', love: '💘', fit: '💪', travel: '✈', beauty: '💄', fashion: '👗', game: '🎮', info: '📚', sad: '🌙', humor: '🤣', pet: '🐾' };
  D.topicIcon = TOPIC_ICON;
  /* 댓글끼리 주고받는 말 */
  D.subReplies = {
    agree: ['ㄹㅇ', '이거 맞음', '인정', '저도 같은 생각', '22222', '말 잘하네', 'ㅋㅋㅋ 공감'],
    defend: ['굳이 여기까지 와서 이런 말을…', '악플 달 시간에 본인 인생 사세요', '싫으면 안 보면 되잖아요', '신고했습니다', '왜 이렇게 꼬였어요'],
    fight: ['팬들 무섭네 ㅋㅋ', '내 의견인데요?', '쉴드 그만', '응 아니야'],
    ask: ['저도 궁금', '혹시 답 들으셨어요?', '이거 아는 분 댓글 좀']
  };
  D.feedBack = {
    kind: ['댓글 감사해요!', '와 주셔서 고마워요 ㅎㅎ', '응원 힘이 돼요', '자주 놀러 와요'],
    wit: ['ㅋㅋㅋ 댓글 센스', '아 웃겨 ㅋㅋ', '이 댓글 고정감이다'],
    plain: ['감사합니다', '넵 ㅎㅎ', '👍'],
    firm: ['의견 감사합니다', '그렇게 볼 수도 있겠네요'],
    rude: ['?', '말이 좀 심하시네요', '차단할게요']
  };

  function ensure() {
    const s = S(); if (!s) return null;
    if (!s.feed) { s.feed = []; for (let i = 0; i < 7; i++) addPost(U.ri(1, 30)); }
    s.following = s.following || {};
    return s;
  }
  function author() {
    const s = S();
    if (U.rnd() < 0.5) { const r = U.pick(D.rivals), rs = s.rivals[r.id]; return { rid: r.id, nick: r.nick, f: rs.f, topic: CAT2TOPIC[U.pick(r.cats)] || 'daily' }; }
    const topic = U.pick(Object.keys(D.npcPosts));
    return { nick: U.pick(D.nickA) + U.pick(D.nickB) + (U.rnd() < 0.3 ? U.ri(1, 99) : ''), f: Math.round(Math.pow(10, U.rr(1.5, 4.2))), topic: topic };
  }
  function addPost(hoursAgo) {
    const s = S(), a = author();
    const used = s.feed.map(function (x) { return x.text; });
    let text, guard = 0; do { text = U.pick(D.npcPosts[a.topic]); guard++; } while (used.indexOf(text) >= 0 && guard < 10);
    const likes = Math.max(1, Math.round(a.f * U.rr(0.01, 0.07)));
    s.feed.unshift({ id: U.id('f'), rid: a.rid || null, nick: a.nick, f: a.f, topic: a.topic, text: text, t: s.t - (hoursAgo || 0), likes: likes, cm: Math.max(0, Math.round(likes * U.rr(0.03, 0.12))), views: Math.round(likes * U.rr(8, 20)), liked: false, mine: null });
    s.feed.sort(function (x, y) { return y.t - x.t; });
    if (s.feed.length > 30) s.feed.length = 30;
  }
  /* 피드: 가상 인물의 글과 내 글을 시간순으로 섞는다 */
  G.feed = function () {
    const s = ensure();
    const mine = s.posts.filter(function (p) { return !p.deleted; }).slice(0, 8).map(function (p) { return { mine: true, t: p.t, post: p }; });
    return s.feed.map(function (f) { return { mine: false, t: f.t, f: f }; }).concat(mine).sort(function (a, b) { return b.t - a.t; }).slice(0, 26);
  };
  G.feedPost = function (id) { return ensure().feed.find(function (x) { return x.id === id; }); };
  G.feedComments = function (fp) {
    /* 글마다 늘 같은 댓글이 보이도록 id로 고정된 순서를 쓴다 */
    const pool = (D.cmtTag[fp.topic] || D.cmtTag.daily).concat(D.cmtCustom.neutral.p);
    let h = 0; for (let i = 0; i < fp.id.length; i++) h = (h * 31 + fp.id.charCodeAt(i)) >>> 0;
    const out = [], seen = {};
    for (let i = 0; i < 8 && out.length < Math.min(3, fp.cm); i++) {
      h = (h * 1103515245 + 12345) >>> 0;
      const text = pool[(h >>> 4) % pool.length]; if (seen[text]) continue; seen[text] = 1;
      out.push({ nick: D.nickA[h % D.nickA.length] + D.nickB[(h >>> 8) % D.nickB.length], text: text });
    }
    return out;
  };
  G.feedLike = function (id) {
    const s = ensure(), fp = G.feedPost(id); if (!fp) return null;
    fp.liked = !fp.liked; fp.likes += fp.liked ? 1 : -1;
    let note = null;
    if (fp.liked && !fp.likedOnce) {
      fp.likedOnce = 1;
      if (fp.rid) { const rs = s.rivals[fp.rid]; rs.rel = U.clamp(rs.rel + 1, -100, 100); }
      /* 가끔 상대가 내 계정에 놀러 온다 */
      if (U.rnd() < (fp.rid ? 0.08 : 0.2)) { G.addF(U.ri(1, 2)); note = fp.nick + '님이 내 프로필을 구경하고 갔어요'; G.notify('follow', '👀', note, null); }
    }
    G.save(); return { liked: fp.liked, note: note };
  };
  G.feedComment = function (id, text) {
    const s = ensure(), fp = G.feedPost(id); if (!fp || fp.mine) return null;
    const tone = G.readTone(text), key = tone === 'rude' ? 'rude' : tone === 'wit' ? 'wit' : tone === 'kind' ? 'kind' : tone === 'firm' ? 'firm' : 'plain';
    const rs = fp.rid ? s.rivals[fp.rid] : null;
    /* 상대가 클수록 답이 드물고, 친할수록 잘 답한다 */
    const pReply = fp.rid ? U.clamp(0.12 + rs.rel / 140 + Math.min(0.35, (s.f + 500) / (fp.f + 500) * 0.25), 0.05, 0.9) : 0.65;
    const back = U.rnd() < pReply || key === 'rude' ? U.pick(D.feedBack[key]) : null;
    fp.mine = { text: text, back: back, tone: tone }; fp.cm++;
    let gain = 0;
    if (key === 'rude') { if (rs) rs.rel = U.clamp(rs.rel - 10, -100, 100); G.fx({ contro: 1.5, like: -1 }); if (s.f >= 500 && U.rnd() < 0.35) G.expose('n', text); }
    else {
      /* 남의 글에 단 댓글을 보고 넘어오는 사람들 */
      gain = Math.min(Math.round(fp.likes * U.rr(0.001, 0.006)) + U.ri(0, 2), Math.max(3, Math.round(s.f * 0.01)));
      if (gain > 0) G.addF(gain);
      if (rs) rs.rel = U.clamp(rs.rel + (key === 'kind' ? 4 : 2), -100, 100);
      G.fx({ friend: 0.3 });
    }
    if (back && key !== 'rude') G.notify('cmt', '💬', '@' + fp.nick + '님이 내 댓글에 답했어요: "' + back + '"', null);
    s.dayStat = s.dayStat || {}; s.dayStat.feedCm = (s.dayStat.feedCm || 0) + 1;
    G.checkAch(); G.save();
    return { back: back, gain: gain, tone: tone };
  };
  G.feedFollow = function (rid) {
    const s = ensure(), rs = s.rivals[rid]; if (!rs) return null;
    const on = !s.following[rid]; if (on) s.following[rid] = 1; else delete s.following[rid];
    let back = false;
    if (on && !rs.followedOnce) {
      rs.followedOnce = 1; rs.rel = U.clamp(rs.rel + 5, -100, 100);
      const ratio = (s.f + 300) / (rs.f + 300);
      if (U.rnd() < U.clamp(ratio * 0.5 + rs.rel / 200, 0.03, 0.85)) { back = true; rs.rel = U.clamp(rs.rel + 5, -100, 100); const r = D.rivals.find(function (x) { return x.id === rid; }); G.notify('follow', '🤝', '@' + r.nick + '님이 맞팔했어요!', { s: 'rivals' }, true); G.addF(U.ri(2, 8)); }
    }
    G.save(); return { on: on, back: back };
  };

  /* 시간이 흐르면 새 글이 올라온다 */
  const prevHour = G.onHour;
  G.onHour = function () { if (prevHour) prevHour(); ensure(); if (U.rnd() < 0.4) addPost(0); };

  /* 내 댓글창에서 사람들끼리 주고받는 대화 */
  const prevReg = G.regularize;
  G.regularize = function (c, ctx) {
    if (prevReg) prevReg(c, ctx);
    const s = S(); if (!s || (ctx.views || 0) < 150 || ctx.subN >= 3 || U.rnd() > 0.2) return;
    ctx.subN = (ctx.subN || 0) + 1;
    const nk = function () { return U.pick(D.nickA) + U.pick(D.nickB); };
    if (c.tone === 'n') { c.sub = [{ nick: nk(), text: U.pick(D.subReplies.defend) }]; if (U.rnd() < 0.5) c.sub.push({ nick: c.nick, text: U.pick(D.subReplies.fight) }); }
    else if (/\?$/.test(c.text)) c.sub = [{ nick: nk(), text: U.pick(D.subReplies.ask) }];
    else c.sub = [{ nick: nk(), text: U.pick(D.subReplies.agree) }];
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 이벤트와 제안을 팝업 대신 메시지함으로 보낸다 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  /* 누군가 연락해 온 형태의 이벤트: 보낸 사람 이름 */
  const SENDER = { e01: '그림 그리는 팬', e02: '웹예능 작가', e07: '온라인 매체 기자', e09: '팬 대표', e10: '출판사 편집자', e11: '오래된 팬', e12: '소속사 캐스팅팀', e14: '광고 대행사', e17: '대학 행사 담당자', e18: '오랜 친구', e21: '팬 모임 총대', e23: '제조사 담당자', e25: '열성 팬', e26: '광고 에이전시', e30: '첫 번째 팬', e33: '동료 크리에이터', e35: '신규 플랫폼 담당자', e36: '구독자 대표', e37: '공공기관 홍보팀', e39: '팟캐스트 제작진', e41: '다큐멘터리 PD', e42: '팬 대표', e48: '광고주', e50: '방송국 작가' };
  G.inboxEvent = function (p) {
    const s = G.s, d = G.eventData(p);
    const from = p.src === 'rival' && d.rival ? '@' + d.rival.nick : SENDER[p.id] || null;
    s.dms.unshift({ id: U.id('d'), type: 'event', ev: p, nick: from || '오늘 생긴 일', card: !from, title: d.title, text: d.desc, t: s.t, reply: null, rid: d.rival ? d.rival.id : null });
    if (s.dms.length > 30) s.dms.length = 30;
    G.notify('dm', d.icon, from ? from + '님이 메시지를 보냈어요: "' + d.title + '"' : '새로운 일이 생겼어요: ' + d.title, { s: 'dm' }, true);
  };
  G.resolveDMEvent = function (id, idx) {
    const s = G.s, dm = s.dms.find(function (x) { return x.id === id; }); if (!dm || dm.reply || dm.type !== 'event') return null;
    const d = G.eventData(dm.ev), res = G.resolveEvent(dm.ev, idx);
    dm.reply = { text: d.choices[idx], back: res.text, fx: res.effects, win: res.win };
    G.save(); return dm.reply;
  };
  G.pendingCards = function () { return G.s.dms.filter(function (d) { return d.type === 'event' && d.card && !d.reply && !d.ignored; }); };
  G.inboxOffer = function (o) {
    const s = G.s, d = G.offerData(o);
    const brand = o.type === 'ad' ? d.b.brand : '공동구매 MD';
    const text = o.type === 'ad' ? '안녕하세요, ' + d.b.brand + ' 마케팅팀입니다. ' + d.b.item + ' 광고를 제안드립니다. 광고료는 ' + U.won(o.pay) + '입니다. 검토 부탁드려요.' : '안녕하세요! ' + d.p.item + ' 공동구매를 함께 진행해 보시면 어떨까요? 예상 수익은 ' + U.won(d.est.profit) + ' 정도예요.';
    s.dms.unshift({ id: U.id('d'), type: 'offer', uid: o.uid, nick: brand, text: text, t: s.t, reply: null });
    if (s.dms.length > 30) s.dms.length = 30;
  };
  G.offerAlive = function (uid) { return G.s.offers.some(function (o) { return o.uid === uid; }); };
  /* 끝난 제안의 메시지는 읽음 처리 */
  const unread0 = G.dmUnread;
  G.dmUnread = function () { G.s.dms.forEach(function (d) { if (d.type === 'offer' && !d.ignored && !G.offerAlive(d.uid)) d.ignored = true; }); return unread0(); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
