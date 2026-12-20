/* 엔진 확장: 말투 판별, 박제, DM, 팬 애칭, 라이프(지출), 다이아·스토어 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const S = function () { return G.s; };

  /* ───── 직접 입력한 문장의 톤 판별(규칙 기반) ───── */
  G.readTone = function (text) {
    const t = String(text || '').toLowerCase();
    if (t.replace(/\s/g, '').length < 2) return 'plain';
    const sc = {}; let best = 'plain', bs = 0;
    ['rude', 'sorry', 'firm', 'kind', 'wit'].forEach(function (k) {
      sc[k] = D.toneWords[k].reduce(function (n, w) { return n + (t.indexOf(w) >= 0 ? 1 : 0); }, 0);
      if (sc[k] > bs) { bs = sc[k]; best = k; }
    });
    if (sc.rude > 0 && sc.rude >= sc.kind) return 'rude';
    /* "죄송하지만 어렵습니다"는 사과가 아니라 정중한 거절이다 */
    if (sc.firm > 0 && sc.sorry > 0) return 'firm';
    return best;
  };
  G.toneLabel = function (k) { return { rude: '거친 말', sorry: '사과', firm: '단호함', kind: '다정함', wit: '재치', plain: '담백함' }[k]; };

  /* ───── 박제: 내 말이 캡처되어 커뮤니티에 올라간다 ───── */
  G.expose = function (tone, quote) {
    const s = S(), tp = D.exposeTpl[tone];
    const pool = D.commCmts, mix = tone === 'p' ? ['p', 'p', 'p', 'x', 'p', 'n'] : ['n', 'n', 'x', 'n', 'p', 'n'];
    const post = {
      id: U.id('m'), board: tp.board, trig: 'expose', tone: tone, title: G.fill(U.pick(tp.t)), body: '"' + quote + '"\n\n' + U.pick(tp.b), author: U.pick(D.commAuthors),
      views: Math.round(Math.max(300, s.f * U.rr(0.1, 0.5))), up: Math.round(Math.max(10, s.f * U.rr(0.004, 0.02))),
      cmts: mix.map(function (k) { return { nick: U.pick(D.commAuthors), text: U.pick(pool[k]), up: U.ri(1, 60) }; }), t: s.t, read: false, about: true, postId: null
    };
    s.comm.unshift(post); if (s.comm.length > 50) s.comm.length = 50;
    s.hist.exposed++;
    const scale = Math.min(1, 0.3 + s.f / 50000);
    if (tone === 'n') { G.addF(-s.f * U.rr(0.005, 0.02) * scale); G.fx({ contro: 3, like: -1.5 }); }
    else { G.addF(s.f * U.rr(0.005, 0.015) * scale + 3); G.fx({ like: 2, trust: 1 }); }
    G.notify('comm', tone === 'n' ? '📸' : '💗', (tone === 'n' ? '내 답장이 박제됐어요: "' : '내 답장이 미담으로 퍼지고 있어요: "') + post.title + '"', { s: 'comm', id: post.id }, true);
    return post;
  };

  /* ───── DM ───── */
  function dmNick(type) {
    if (type === 'press') return U.pick(['이슈체크 김기자', '데일리픽 편집부', '캠퍼스타임즈', '커뮤니티 운영진']);
    if (type === 'biz') return U.pick(['글로벌마케팅 팀장', 'VIP 제휴 담당', '성공멘토 J', 'brand_official_kr']);
    return U.pick(D.nickA) + U.pick(D.nickB) + (U.rnd() < 0.3 ? U.ri(1, 99) : '');
  }
  G.spawnDM = function () {
    const s = S();
    if (s.dms.some(function (x) { return x.type !== 'event' && x.type !== 'offer' && !x.reply && !x.ignored && s.t - x.t < 2; })) { /* 연달아 쏟아지지 않게 */ }
    const cand = D.dms.filter(function (d) { return s.f >= D.dmTypes[d[0]].minF && !s.dms.some(function (x) { return x.text === G.fill(d[1]); }); });
    const d = U.wpick(cand, function (x) { const T = D.dmTypes[x[0]]; let w = T.w; if (x[0] === 'hater' || x[0] === 'creep') w *= 0.5 + s.stats.contro / 40 + (s.f > 50000 ? 0.6 : 0); if (x[0] === 'fan') w *= 0.5 + s.stats.loyal / 50; if (x[0] === 'loan') w *= 0.6 + Math.min(3, s.f / 100000) + Math.min(2, s.money / 5e7); return w; });
    if (!d) return null;
    const dm = { id: U.id('d'), type: d[0], nick: dmNick(d[0]), text: G.fill(d[1]), t: s.t, read: false, reply: null };
    s.dms.unshift(dm); if (s.dms.length > 30) s.dms.length = 30;
    G.notify('dm', '✉️', dm.nick + '님이 DM을 보냈어요: "' + (dm.text.length > 26 ? dm.text.slice(0, 26) + '…' : dm.text) + '"', { s: 'dm' });
    return dm;
  };
  G.dmUnread = function () { return S().dms.filter(function (d) { return !d.reply && !d.ignored; }).length; };
  /* tone: K/W/F/R/I, text가 있으면 직접 입력 */
  G.replyDM = function (id, tone, text) {
    const s = S(), dm = s.dms.find(function (x) { return x.id === id; });
    if (!dm || dm.reply || dm.ignored || !D.dmTypes[dm.type]) return null;
    const T = D.dmTypes[dm.type];
    let read = null;
    if (text) {
      read = G.readTone(text); tone = read === 'rude' ? 'R' : read === 'wit' ? 'W' : read === 'firm' ? 'F' : 'K';
      /* 부탁·제안에 "미안"이라고만 답하면 거절로 본다 */
      if (read === 'sorry' && ['loan', 'ask', 'biz', 'creep'].indexOf(dm.type) >= 0) tone = 'F';
    }
    if (tone === 'I') { dm.ignored = true; G.fx(T.I.e); G.save(); return { ignored: true }; }
    const R = T[tone], mine = text || U.pick(D.dmCanned[tone]);
    const e = Object.assign({}, R.e), out = [];
    /* 사과로 읽힌 직접 입력은 악플러·기자에게 더 잘 통한다 */
    if (read === 'sorry' && (dm.type === 'hater' || dm.type === 'press')) e.trust = (e.trust || 0) + 1.5;
    if (e.moneyPct) { const loss = Math.round(Math.min(s.money, Math.max(50000, s.money * -e.moneyPct))); s.money -= loss; if (loss) out.push({ label: R.loan ? '빌려준 돈' : '사기 피해', v: -loss, won: 1, bad: true }); if (R.loan && loss) { s.loans = s.loans || []; s.loans.push({ amt: loss, nick: dm.nick, due: s.t + U.ri(72, 168) }); } delete e.moneyPct; }
    if (e.money) { const pay = Math.min(s.money, -e.money); s.money -= pay; if (pay) out.push({ label: '지출', v: -pay, won: 1, bad: true }); delete e.money; }
    Object.keys(e).forEach(function (k) { out.push({ label: G.STAT_NAMES[k], v: e[k], bad: k === 'contro' ? e[k] > 0 : e[k] < 0 }); });
    G.fx(e);
    let exposed = null;
    if (R.ex && s.f >= 300 && U.rnd() < R.ex[0]) exposed = G.expose(R.ex[1], mine);
    const sk = G.sizeKey ? G.sizeKey() : 'big';
    const backLine = dm.type === 'fan' && (tone === 'K' || tone === 'W') && D.dmFanBack[sk] ? U.pick(D.dmFanBack[sk]) : U.pick(R.back);
    dm.reply = { text: mine, tone: tone, read: read, back: backLine, exposed: exposed ? { id: exposed.id, tone: exposed.tone, title: exposed.title } : null, fx: out };
    s.hist.dms++;
    if (tone === 'K' && dm.type === 'fan') G.addF(U.ri(0, 3));
    G.checkAch(); G.save();
    return dm.reply;
  };

  /* ───── 팬 애칭 ───── */
  G.setFandom = function (name) {
    const s = S(); name = String(name || '').trim().slice(0, 8); if (!name) return false;
    const first = !s.profile.fandom; s.profile.fandom = name;
    if (first) { G.fx({ loyal: 6, friend: 3 }); G.notify('fan', '💞', '팬 애칭이 "' + name + '"(으)로 정해졌어요. 팬들이 벌써 닉네임에 달고 다녀요!', { s: 'comm' }, true); G.commPost('fan'); }
    G.save(); return true;
  };

  /* ───── 라이프: 집·차·직원·사업·기부 ───── */
  G.lifeBonus = function (key) {
    const s = S(); if (!s || !s.life) return 0; const L = s.life; let v = 0;
    const add = function (it) { if (it && it.fx && it.fx[key]) v += it.fx[key]; };
    add(D.life.house[L.house]); add(D.life.car[L.car]);
    D.life.staff.forEach(function (st) { if (L.staff[st.id]) add(st); });
    return v;
  };
  G.wealth = function () {
    const s = S(), L = s.life; let v = s.money;
    for (let i = 1; i <= L.house; i++) v += D.life.house[i].price;
    for (let i = 1; i <= L.car; i++) v += D.life.car[i].price * 0.6;
    D.life.biz.forEach(function (b) { if (L.biz[b.id]) v += b.price; });
    return Math.round(v);
  };
  G.wealthTier = function () { const w = G.wealth(); let t = D.wealthTiers[0][1]; D.wealthTiers.forEach(function (x) { if (w >= x[0]) t = x[1]; }); return t; };
  G.dailyWage = function () { const L = S().life; return D.life.staff.reduce(function (n, st) { return n + (L.staff[st.id] ? st.wage : 0); }, 0); };
  G.lifeBuy = function (kind, id) {
    const s = S(), L = s.life;
    if (kind === 'house' || kind === 'car') {
      const next = D.life[kind][L[kind] + 1]; if (!next) return { error: '더 올라갈 곳이 없어요' };
      if (s.money < next.price) return { error: '돈이 부족해요' };
      s.money -= next.price; L[kind]++;
      if (next.buzz) G.fx({ buzz: next.buzz, contro: next.buzz / 4 });
      if (L[kind] >= 2) G.commPost('famous');
      G.noteAction(kind);
      G.notify('sys', next.emoji, next.name + (kind === 'house' ? '(으)로 이사했어요!' : '을(를) 뽑았어요!'), { s: 'life' });
      G.save(); return { ok: true, item: next };
    }
    if (kind === 'staff') {
      const st = D.life.staff.find(function (x) { return x.id === id; });
      if (L.staff[id]) { delete L.staff[id]; G.noteAction('fire'); G.save(); return { ok: true, fired: true, item: st }; }
      if (st.minF && s.peakF < st.minF) return { error: U.fmt(st.minF) + '명부터 고용할 수 있어요' };
      if (s.money < st.wage) return { error: '첫날 급여도 없어요' };
      s.money -= st.wage; L.staff[id] = 1; G.noteAction('staff_' + id);
      G.notify('sys', st.emoji, st.name + '을(를) 고용했어요. 내일부터 효과가 보일 거예요.', { s: 'life' });
      G.save(); return { ok: true, item: st };
    }
    if (kind === 'biz') {
      const b = D.life.biz.find(function (x) { return x.id === id; });
      if (L.biz[id]) return { error: '이미 운영 중이에요' };
      if (b.minF && s.peakF < b.minF) return { error: U.fmt(b.minF) + '명부터 시작할 수 있어요' };
      if (s.money < b.price) return { error: '돈이 부족해요' };
      s.money -= b.price; L.biz[id] = 1; G.noteAction('biz_' + id); if (s.f >= 10000) G.commPost('famous'); G.notify('sys', b.emoji, b.name + ' 오픈! 매일 수익이 정산돼요.', { s: 'life' }); G.save(); return { ok: true, item: b };
    }
    if (kind === 'donate') {
      const amt = Number(id); if (s.money < amt) return { error: '돈이 부족해요' };
      s.money -= amt; L.donated += amt;
      const k = Math.min(6, Math.log10(amt) - 4);
      G.fx({ like: k, trust: k * 0.8 });
      if (amt >= 1000000 && U.rnd() < 0.5) G.commPost('famous');
      if (amt >= 1000000) G.noteAction('donate');
      G.save(); return { ok: true, donated: amt };
    }
    return { error: '알 수 없는 항목' };
  };

  /* 하루가 지날 때: DM 도착, 급여, 사업 수익, 패스 보상 */
  G.onNewDay = function () {
    const s = S(), L = s.life;
    const n = s.f < 100 ? 0 : s.f < 1000 ? U.ri(0, 1) : s.f < 10000 ? U.ri(1, 2) : s.f < 100000 ? U.ri(1, 3) : U.ri(2, 4);
    const open = s.dms.filter(function (d) { return !d.reply && !d.ignored; });
    open.forEach(function (d) { if (s.t - d.t > 72) { d.ignored = true; if (D.dmTypes[d.type]) G.fx(D.dmTypes[d.type].I.e); } });
    for (let i = 0; i < n && G.dmUnread() < 8; i++) G.spawnDM();
    /* 빌려준 돈: 갚는 사람도 있고 잠수 타는 사람도 있다 */
    (s.loans || []).slice().forEach(function (ln) {
      if (s.t < ln.due) return;
      s.loans.splice(s.loans.indexOf(ln), 1);
      if (U.rnd() < 0.4) { s.money += ln.amt; G.fx({ trust: 0.5, friend: 1 }); G.notify('dm', '💸', ln.nick + '님이 빌려 간 ' + U.won(ln.amt) + '을 갚았어요. "덕분에 살았어, 고마워"', { s: 'dm' }, true); }
      else G.notify('dm', '👻', ln.nick + '님이 돈을 갚지 않고 연락이 끊겼어요. (' + U.won(ln.amt) + ')', { s: 'dm' });
    });
    /* 급여 */
    D.life.staff.forEach(function (st) {
      if (!L.staff[st.id]) return;
      if (s.money >= st.wage) s.money -= st.wage;
      else { delete L.staff[st.id]; G.notify('sys', '😢', '급여를 못 줘서 ' + st.name + '이(가) 그만뒀어요.', { s: 'life' }, true); }
    });
    /* 사업 수익 */
    let inc = 0;
    D.life.biz.forEach(function (b) {
      if (!L.biz[b.id]) return;
      let v = U.rr(b.income[0], b.income[1]);
      if (b.id === 'goods') v *= 0.4 + s.stats.loyal / 60; if (b.id === 'brand') v *= 0.3 + s.stats.trust / 70;
      if (s.crisis) v *= 0.5;
      inc += v;
    });
    inc = Math.round(inc);
    if (inc > 0) G.earn(inc); else if (inc < 0) s.money = Math.max(0, s.money + inc);
    if (inc) G.notify('sys', inc > 0 ? '🏪' : '📉', '사업 정산: ' + (inc > 0 ? '+' : '') + U.won(inc), { s: 'life' });
  };

  /* ───── 다이아 · 스토어 ───── */
  G.spendGems = function (id) {
    const s = S(), it = D.gemShop.find(function (x) { return x.id === id; }); if (!it) return { error: '없는 상품' };
    if ((s.gems || 0) < it.cost) return { error: '다이아가 부족해요' };
    if (it.calm && !s.crisis) return { error: '진행 중인 논란이 없어요' };
    if (it.frame && s.profile.frame === it.frame) return { error: '이미 착용 중이에요' };
    s.gems -= it.cost; let text = it.name;
    if (it.boost) Object.keys(it.boost).forEach(function (k) { s.boosts[k] = (s.boosts[k] || 0) + it.boost[k]; });
    if (it.cash) { const v = Math.round((s.f * 14 + 30000) * it.cash); G.earn(v); text = '게임머니 +' + U.won(v); }
    if (it.calm) { s.crisis.heat = Math.max(1, s.crisis.heat - it.calm); text = '논란 열기 -' + it.calm; }
    if (it.flag) s.flags[it.flag] = 1;
    if (it.frame) s.profile.frame = it.frame;
    G.save(); return { ok: true, text: text, item: it };
  };
  /* 결제 완료 후 지급(실결제 검증은 Pay.provider 쪽 책임) */
  G.grantIAP = function (id) {
    const s = S(), p = D.iap.find(function (x) { return x.id === id; }); if (!p) return null;
    const meta = IL.Store.meta(), owned = meta.iap || {};
    if (p.gems) s.gems = (s.gems || 0) + p.gems;
    if (p.money) G.earn(p.money);
    if (p.id === 'noads') owned.noads = 1;
    if (p.once) owned[p.id] = 1;
    if (p.days) owned.passUntil = Math.max(Date.now(), owned.passUntil || 0) + p.days * 864e5;
    IL.Store.setMeta({ iap: owned }); G.save();
    return p;
  };
  G.hasPass = function () { return ((IL.Store.meta().iap || {}).passUntil || 0) > Date.now(); };
  G.noAds = function () { return !!(IL.Store.meta().iap || {}).noads; };
  /* 실제 날짜 기준 출석 보상 */
  G.dailyReady = function () { return IL.Store.meta().lastDaily !== new Date().toDateString(); };
  G.claimDaily = function () {
    if (!G.dailyReady()) return null;
    const meta = IL.Store.meta(), y = new Date(Date.now() - 864e5).toDateString();
    const streak = meta.lastDaily === y ? (meta.streak || 0) + 1 : 1;
    const gems = Math.min(10, 2 + streak) + (G.hasPass() ? 15 : 0);
    IL.Store.setMeta({ lastDaily: new Date().toDateString(), streak: streak });
    S().gems = (S().gems || 0) + gems; G.save();
    return { gems: gems, streak: streak };
  };
  const baseLimit = G.AD_LIMIT;
  G.adLimit = function () { return baseLimit * (G.hasPass() ? 2 : 1); };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 라이브에서 직접 말하기 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  G.liveSay = function (sess, text) {
    if (sess.ended || (sess.cd.say || 0) > sess.tick) return null;
    sess.cd.say = sess.tick + 2;
    const tone = G.readTone(text), s = G.s, out = { chats: [], tone: tone };
    const add = function (k, v) { sess.fx[k] = (sess.fx[k] || 0) + v; };
    let key = 'answer', n = Math.min(4, 2 + Math.floor(Math.log10(sess.viewers + 1))), hate = 0;
    if (tone === 'kind') { key = 'thanks'; sess.mood += 0.04; add('loyal', 0.4); }
    else if (tone === 'wit') { key = 'joke'; sess.mood += 0.06; add('buzz', 0.5); }
    else if (tone === 'rude') { key = 'jokeBad'; hate = 2; sess.mood -= 0.15; sess.bad++; add('like', -1); add('contro', 1); }
    else if (tone === 'sorry' || tone === 'firm') {
      key = 'address';
      if (s.crisis && !sess.addressed) { sess.addressed = true; sess.mood += 0.3; out.note = '논란에 대해 직접 말했어요. 시청자가 몰려듭니다.'; }
      else if (tone === 'firm') add('trust', 0.3);
    } else sess.mood += 0.02;
    if (s.profile.fandom && text.indexOf(s.profile.fandom) >= 0) { key = 'fandom'; sess.mood += 0.05; add('loyal', 0.6); }
    const pool = D.liveChat[key];
    for (let i = 0; i < n; i++) out.chats.push({ nick: U.pick(D.nickA) + U.pick(D.nickB), text: G.fill(U.pick(pool)), cls: '' });
    for (let i = 0; i < hate; i++) out.chats.push({ nick: U.pick(D.nickAnon) + U.ri(1, 99), text: U.pick(D.liveChat.hater), cls: 'hate' });
    return out;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 직접 쓰기: 템플릿 없이 내가 쓴 글(과 사진)로 게시물을 올린다 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  G.readTopic = function (text) {
    const t = String(text || '').toLowerCase(); let best = null, bs = 0;
    D.topicWords.forEach(function (row) { const n = row[2].reduce(function (c, w) { return c + (t.indexOf(w) >= 0 ? 1 : 0); }, 0); if (n > bs) { bs = n; best = row; } });
    return best;
  };
  /* 직접 쓴 글의 소재가 고른 소재와 분명히 다를 때만 true */
  G.topicMismatch = function (text, tags) {
    const det = G.readTopic(text); if (!det) return false;
    const S = D.subjectTopics, chosen = (tags || []).filter(function (t) { return S.indexOf(t) >= 0; });
    return S.indexOf(det[0]) >= 0 && chosen.length > 0 && chosen.indexOf(det[0]) < 0;
  };
  G.freePost = function (title, formatId, opts, hasImg, topicId, desc) {
    /* 제목과 설명을 함께 읽어 말투·의도를 판단한다 */
    const text = desc ? title + ' ' + desc : title;
    const s = G.s, tone = G.readTone(text);
    const ft = D.freeTopics.find(function (x) { return x[0] === topicId; }) || D.freeTopics[0];
    const topic = [ft[0], ft[1], [], ft[3]];
    const ci = G.readText(text);
    let arche = tone === 'rude' ? 'spicy' : ci.intent === 'rant' || ci.intent === 'bitter' || ci.intent === 'furious' ? 'drama' : ci.intent === 'sad' || ci.intent === 'wry' ? 'emo' : ci.intent === 'question' ? 'fan' : tone === 'wit' ? 'humor' : tone === 'sorry' ? (s.crisis ? 'sorry' : 'emo') : tone === 'kind' || ci.intent === 'brag' ? 'emo' : (topic && topic[0] === 'info' ? 'info' : topic && topic[0] === 'humor' ? 'humor' : 'safe');
    if (/\?\s*$/.test(text.trim()) && arche === 'safe') arche = 'fan';
    const tags = [topic[0]]; if (arche === 'spicy') tags.push('spicy'); if (arche === 'fan') tags.push('qna'); if (arche === 'sorry') tags.push('apology');
    const tpl = Object.assign({}, D.archetypes[arche], {
      id: 'free_' + arche + '_' + tags[0], emoji: topic ? topic[1] : '✍️', title: title, hook: title, arche: arche,
      cats: topic ? topic[3].concat(['daily']) : null, tags: tags, minF: 0, cost: 0, fx: Object.assign({}, D.archetypes[arche].fx)
    });
    const res = G.createPost(null, formatId, opts, { tpl: tpl, title: title, reach: 1 }, { caption: title, analysis: text, desc: desc || '', hasImg: hasImg, mis: G.topicMismatch(text, [ft[0]]), topicLabel: ft[2] });
    if (res.post) { res.post.free = true; res.read = { tone: tone, topic: ft[2], arche: D.archetypes[arche].label }; G.save(); }
    return res;
  };
  const reset0 = G.reset;
  G.reset = function () { if (IL.Img) IL.Img.clear(); reset0(); };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 라이벌에게 직접 쓴 메시지 보내기: 말투와 정성이 결과에 반영된다 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  G.rivalMessage = function (id, act, text) {
    const s = G.s, rs = s.rivals[id], r = D.rivals.find(function (x) { return x.id === id; });
    if (!rs || !r) return null;
    if (rs.actT != null && s.t - rs.actT < 24) return { text: '오늘은 이미 @' + r.nick + '에게 연락했어요. 내일 다시 시도해 보세요.', ok: false, limited: true };
    let tone = G.readTone(text); const effort = text.trim().length >= 25 ? 0.05 : 0;
    /* "갑작스러운 연락 죄송합니다" 같은 인사말은 사과가 아니라 예의로 읽는다 */
    if (act !== 'snipe' && tone === 'sorry' && rs.rel >= 0) tone = 'kind';
    /* 응원·합방 제안에 막말을 쓰면 그 자체로 사고 */
    if (tone === 'rude' && act !== 'snipe') {
      rs.actT = s.t; rs.rel = U.clamp(rs.rel - 18, -100, 100); G.fx({ contro: 2, like: -1 });
      let exposed = null; if (s.f >= 1000 && U.rnd() < 0.5) exposed = G.expose('n', text);
      G.save();
      return { ok: false, tone: tone, reply: U.pick(D.rivalReplies.rude), text: '무례한 메시지에 @' + r.nick + '이(가) 크게 불쾌해했어요.' + (exposed ? ' 메시지가 캡처되어 퍼지고 있습니다.' : ''), exposed: !!exposed };
    }
    let mod = effort;
    if (act === 'collab') mod += tone === 'kind' ? 0.1 : tone === 'wit' ? (rs.rel >= 20 ? 0.14 : 0.03) : tone === 'firm' ? -0.06 : tone === 'sorry' ? (rs.rel < 0 ? 0.08 : -0.02) : 0.04;
    G._msgMod = mod;
    const res = G.rivalAction(id, act);
    G._msgMod = 0;
    if (!res) return null;
    if (act === 'cheer' && tone === 'kind') rs.rel = U.clamp(rs.rel + 3, -100, 100);
    if (act === 'collab' && tone === 'sorry' && rs.rel < 0) rs.rel = U.clamp(rs.rel + 8, -100, 100);
    if (act === 'snipe') { const cp = s.comm.find(function (c) { return c.trig === 'rivalwar' && c.t === s.t; }); if (cp) cp.body = '"' + text + '"\n\n' + cp.body; }
    res.tone = tone;
    res.reply = G.fill(U.pick(D.rivalReplies[act === 'collab' ? (res.ok ? 'yes' : 'no') : act]));
    G.save();
    return res;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 직접 쓴 글 읽기: 의도·핵심 단어를 뽑아, 그 글에 어울리는 댓글만 달리게 한다 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const JOSA = ['에서', '으로', '이랑', '한테', '까지', '부터', '에게', '은', '는', '을', '를', '에', '도', '만', '의', '랑'];
  const VERBISH = /(다|요|음|함|네|지|까|어|아|고|서|면|데|었|았|했|게|죠|니|며|든|라|자|줘|봐|임|듯|은|는|을|한|할|하|된|될|던|인|져|해|러|려|ㅁ)$/;
  G.readText = function (text) {
    const t = String(text || ''), low = t.toLowerCase();
    const hit = function (k) { return D.intentWords[k].reduce(function (n, w) { return n + (low.indexOf(w) >= 0 ? 1 : 0); }, 0); };
    const tone = G.readTone(t), topic = G.readTopic(t);
    const sc = { question: hit('question') + (/\?\s*$/.test(t.trim()) ? 2 : 0), sad: hit('sad'), brag: hit('brag'), rant: hit('rant') };
    let intent = 'plain', bs = 0;
    Object.keys(sc).forEach(function (k) { if (sc[k] > bs) { bs = sc[k]; intent = k; } });
    /* 감정의 결: 웃음이 섞인 분노는 헛웃음(bitter), 웃으며 하는 하소연은 씁쓸함(wry), 느낌표·욕설 없는 격한 분노는 furious */
    const laugh = /ㅋ{2,}|ㅎ{2,}/.test(t), loud = (t.match(/!{2,}|ㅡㅡ|;;|\.{3,}|…/g) || []).length;
    if (intent === 'rant') { if (laugh) intent = 'bitter'; else if (sc.rant + loud >= 3) intent = 'furious'; }
    else if (intent === 'sad' && laugh) intent = 'wry';
    if (tone === 'rude') intent = 'rude';
    else if (bs === 0 && tone === 'wit') intent = 'joke';
    /* 핵심 단어: 조사만 떼고, 동사·부사처럼 보이는 건 버린다 */
    const kws = [];
    t.split(/[\s,.!?~…"'()\[\]:;\/]+/).forEach(function (w) {
      if (!/^[가-힣A-Za-z0-9]+$/.test(w)) return;
      for (let i = 0; i < JOSA.length; i++) { const j = JOSA[i]; if (w.length - j.length >= 2 && w.slice(-j.length) === j) { w = w.slice(0, -j.length); break; } }
      if (w.length >= 4 && w.slice(-1) === '가') w = w.slice(0, -1); /* 고양이가 → 고양이 */
      if (w.length < 2 || w.length > 7 || D.kwStop.indexOf(w) >= 0 || VERBISH.test(w) || kws.indexOf(w) >= 0) return;
      kws.push(w);
    });
    /* 소재 사전에 걸린 단어를 앞으로 */
    if (topic) kws.sort(function (a, b) { const f = function (w) { return topic[2].some(function (x) { return w.indexOf(x) >= 0; }) ? 0 : 1; }; return f(a) - f(b); });
    return { intent: intent, tone: tone, topic: topic ? topic[0] : null, kw: kws.slice(0, 3) };
  };
  function fresh(pool) {
    const s = G.s, cand = pool.filter(function (x) { return s.usedCmt.indexOf(x) < 0; });
    const line = U.pick(cand.length ? cand : pool);
    s.usedCmt.push(line); if (s.usedCmt.length > 320) s.usedCmt.splice(0, s.usedCmt.length - 320);
    return line;
  }
  G.customComment = function (p, ctx) {
    const ci = ctx.ci, C = D.cmtCustom, safe = D.safePersonas.indexOf(p.id) >= 0, r = U.rnd();
    const s = G.s, kw = ci.kw.length ? (U.rnd() < 0.65 ? ci.kw[0] : U.pick(ci.kw)) : null;
    const done = function (line) { return G.fill(line, { kw: kw || '', cap: ctx.cap ? (ctx.cap.length > 16 ? ctx.cap.slice(0, 16) + '…' : ctx.cap) : '', rival: '' }); };
    if (ci.mis && U.rnd() < (p.tone === 'p' ? 0.3 : 0.55)) return G.fill(fresh(D.cmtMismatch), { topic: ci.label || '' });
    /* 바이럴·논란 같은 상황 댓글은 기존 로직에 가끔 맡긴다 */
    if ((ctx.viral || (s.crisis && s.crisis.heat > 20)) && U.rnd() < 0.22) return null;
    if (p.tone === 'n') {
      if (ci.intent === 'rude' && r < 0.55) return done(fresh(C.rudeNeg));
      if (kw && !ctx.echo && r < 0.12) { ctx.echo = 1; return done(fresh(C.kw.n)); }
      if (safe && r < 0.65 && p.id !== 'grammar') return done(fresh(D.cmtPersona[p.id]));
      return done(fresh(C.neutral.n));
    }
    if (ci.intent === 'rude') return done(fresh(r < 0.6 ? C.rudePos : C.neutral.x));
    const soft = ci.intent === 'sad' || ci.intent === 'wry';
    if (ci.intent !== 'plain' && r < 0.5) {
      if (ci.intent === 'question' && ci.topic === 'food' && U.rnd() < 0.7) return done(fresh(C.questionFood));
      return done(fresh(C[ci.intent]));
    }
    /* 고른 소재가 글과 맞으면 그 소재다운 댓글을 가장 많이 단다 */
    const tp = ctx.tags[0];
    if (!ci.mis && !soft && D.cmtTag[tp] && U.rnd() < 0.42) return done(fresh(D.cmtTag[tp]));
    /* 내 말을 되받는 댓글은 게시물당 많아야 하나 */
    const canEcho = !ctx.echo && ctx.texts.length >= 2;
    if (canEcho && kw && U.rnd() < 0.1) { ctx.echo = 1; return done(fresh(soft ? C.kw.soft : C.kw.p)); }
    if (canEcho && ctx.cap && ctx.cap.length >= 4 && U.rnd() < 0.06) { ctx.echo = 1; return done(fresh(soft ? D.cmtQuote.filter(function (x) { return x.indexOf('ㅋ') < 0 && x.indexOf('명언') < 0; }) : D.cmtQuote)); }
    /* 사진 반응은 고른 소재에 맞는 말로. 소재와 글이 어긋나면 어떤 사진에도 맞는 말만 쓴다 */
    if (ctx.img && U.rnd() < 0.2) return done(fresh((!ci.mis && !soft && D.cmtPhotoBy[tp]) || (soft ? D.cmtPhotoBy.sad : D.cmtPhoto)));
    if (safe && p.tone === 'p' && ci.intent !== 'sad' && U.rnd() < 0.5) return done(fresh(D.cmtPersona[p.id]));
    if (soft) return done(fresh(C.sad));
    return done(fresh(C.neutral[p.tone === 'x' ? 'x' : 'p']));
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 장비 수준과 계정 규모를 비교해 긁는(또는 알아봐 주는) 댓글을 고른다 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const tier = function (ids) { let t = 0; ids.forEach(function (id, i) { if (G.hasItem(id)) t = i + 1; }); return t; };
  G.gearState = function () {
    const s = G.s, f = s.f, need = f < 300 ? 0 : f < 20000 ? 1 : f < 300000 ? 2 : 3;
    return {
      need: need,
      cam: tier(['cam1', 'cam2', 'cam3']), bg: tier(['bg1', 'bg2']), edit: tier(['edit1', 'edit2']) + (s.life.staff.editor ? 2 : 0), house: s.life.house,
      live: tier(['live1', 'live2', 'live3'])
    };
  };
  G.gearLine = function (p) {
    const s = G.s; if (s.plat === 'text' || p.tone === undefined) return null;
    const gs = G.gearState(), lack = [], have = [];
    [['cam', 3], ['bg', 2], ['edit', 2], ['house', 4]].forEach(function (x) {
      const k = x[0], want = Math.min(x[1], k === 'house' ? gs.need : gs.need);
      if (gs[k] < want) lack.push([k, want - gs[k]]); else if (gs[k] >= 1 && gs[k] >= want) have.push(k);
    });
    if (p.tone !== 'p' && lack.length) {
      const pick = U.wpick(lack, function (x) { return x[1]; });
      /* 부족할수록 자주 */
      if (U.rnd() < 0.1 + pick[1] * 0.12) return U.pick(D.cmtGear[pick[0]].bad);
    }
    if (p.tone === 'p' && have.length && U.rnd() < 0.08) return U.pick(D.cmtGear[U.pick(have)].good);
    return null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 계정 규모에 맞는 반응, 내 행동 기록 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  G.sizeKey = function () { const f = G.s.f; return f < 3000 ? 'small' : f < 50000 ? 'mid' : 'big'; };
  /* 내 답글에 대한 상대의 반응. 작은 계정일수록 담백하고, 아예 답이 없는 경우도 많다. */
  G.replyBack = function (c) {
    const k = G.sizeKey(), silent = { small: 0.45, mid: 0.3, big: 0.15 }[k] * (c.fan ? 0.6 : 1);
    if (U.rnd() < silent) return null;
    return G.fill(U.pick(D.replyBack[k]));
  };
  G.heartBack = function (c) {
    const k = G.sizeKey(), p = { small: 0.12, mid: 0.2, big: 0.35 }[k] * (c.fan ? 1.5 : 1);
    return c.tone !== 'n' && U.rnd() < p ? U.pick(D.heartBack[k]) : null;
  };
  /* 내가 한 행동을 적어 두면 다음 게시물 댓글에서 누군가 알아본다 */
  G.noteAction = function (k) {
    const s = G.s; s.recent = (s.recent || []).filter(function (x) { return x.k !== k && s.t - x.t < 72; });
    s.recent.push({ k: k, t: s.t, n: 0 }); G.save();
  };
  G.actionLine = function (post) {
    const s = G.s, done = post.actDone || (post.actDone = []);
    const cand = (s.recent || []).filter(function (x) { return s.t - x.t < 72 && x.n < 2 && done.indexOf(x.k) < 0 && D.cmtAction[x.k]; });
    if (!cand.length) return null;
    const a = U.pick(cand); done.push(a.k); a.n++;
    return U.pick(D.cmtAction[a.k]);
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 첫 걸음 안내: 기본 흐름을 따라 하면 다이아를 준다 */
(function (g) {
  const IL = g.IL, G = IL.G;
  const STEPS = [
    ['g1', '첫 게시물 올리기', function (s) { return s.hist.posts >= 1; }],
    ['g2', '댓글에 답글 달기', function (s) { return s.hist.replies >= 1; }],
    ['g3', '커뮤니티에서 내 이야기 읽기', function (s) { return s.comm.some(function (c) { return c.about && c.read; }); }],
    ['g4', G_UNIT_100, function (s) { return s.peakF >= 100; }],
    ['g5', 'DM에 답장하기', function (s) { return (s.hist.dms || 0) >= 1; }],
    ['g6', '라이브 방송 해보기', function (s) { return s.hist.lives >= 1; }]
  ];
  function G_UNIT_100() { return G.plat().unit + ' 100명 모으기'; }
  G.guideSteps = function () {
    const s = G.s; return STEPS.map(function (x) { return { id: x[0], label: typeof x[1] === 'function' ? x[1]() : x[1], done: !!x[2](s), claimed: !!s.flags[x[0]] }; });
  };
  G.guideLeft = function () { return G.guideSteps().some(function (x) { return !x.claimed; }); };
  G.claimGuide = function (id) {
    const st = G.guideSteps().find(function (x) { return x.id === id; });
    if (!st || !st.done || st.claimed) return 0;
    G.s.flags[id] = 1; G.s.gems = (G.s.gems || 0) + 5; G.save(); return 5;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
