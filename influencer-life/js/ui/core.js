/* UI 코어: 라우팅, 모달, 토스트, 애니메이션, 공용 컴포넌트 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G;
  const UI = (IL.UI = { tab: 'home', stack: [], pages: {}, tabs: {}, acts: {}, setup: null });
  const $ = (UI.$ = function (s, root) { return (root || document).querySelector(s); });
  const esc = (UI.esc = U.esc);
  const doc = g.document;

  /* ───── 액션 위임 ───── */
  UI.on = function (name, fn) { UI.acts[name] = fn; };
  doc.addEventListener('click', function (ev) {
    const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
    const fn = UI.acts[el.dataset.a]; if (!fn) return;
    ev.preventDefault();
    if (!el.dataset.quiet) IL.Sfx.play('tap');
    fn(el.dataset, el, ev);
  });

  /* select 같은 입력의 change도 같은 방식으로 위임 */
  doc.addEventListener('change', function (ev) {
    const el = ev.target; if (!el || !el.dataset || !el.dataset.ch) return;
    const fn = UI.acts[el.dataset.ch]; if (fn) fn(Object.assign({}, el.dataset, { v: el.value, sel: 1 }), el, ev);
  });

  /* ───── 섹션 접기 ─────
     .sec-title 다음에 오는 내용을 묶어 접고 펼 수 있게 만든다. 열림 상태는 기기에 기억한다. */
  UI.folds = IL.Store.meta().folds || {};
  UI.foldDefaults = {
    studio: ['최근 게시물'], 'tab:me': 'all',
    stats: ['계정 성향'], life: ['집'], shop: ['제작 장비'], ach: [], store: ['다이아로 교환'], settings: 'all'
  };
  UI.autoFold = function (root, scope) {
    const def = UI.foldDefaults[scope]; if (def == null || !root) return;
    Array.prototype.slice.call(root.children).filter(function (e) { return e.classList.contains('sec-title'); }).forEach(function (h) {
      const title = (h.childNodes[0] ? h.childNodes[0].textContent : '').trim().replace(/\s*[\d(].*$/, ''), key = scope + '/' + title;
      const body = doc.createElement('div'); body.className = 'foldbody';
      let n = h.nextElementSibling;
      while (n && !n.classList.contains('sec-title')) { const nx = n.nextElementSibling; body.appendChild(n); n = nx; }
      h.after(body);
      const open = key in UI.folds ? UI.folds[key] : (def === 'all' || def.indexOf(title) >= 0);
      h.classList.add('foldable'); h.classList.toggle('closed', !open); h.dataset.fold = key; body.hidden = !open;
      h.setAttribute('role', 'button'); h.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  };
  doc.addEventListener('click', function (ev) {
    const h = ev.target.closest('.sec-title.foldable'); if (!h || ev.target.closest('button, select, a')) return;
    const open = h.classList.contains('closed');
    h.classList.toggle('closed', !open); h.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (h.nextElementSibling) h.nextElementSibling.hidden = !open;
    UI.folds[h.dataset.fold] = open; IL.Store.setMeta({ folds: UI.folds }); IL.Sfx.play('tap');
  });

  /* ───── 테마 ───── */
  UI.theme = function () {
    const s = G.s, root = doc.documentElement;
    const c = s ? D.platforms[s.plat].color : '#191f28';
    root.style.setProperty('--pc', c);
    root.style.setProperty('--pc-soft', 'color-mix(in srgb, ' + c + ' 10%, #fff)');
    doc.body.dataset.plat = s ? s.plat : (UI.setup && UI.setup.plat) || '';
  };

  /* ───── 렌더링 ───── */
  UI.render = function (keepScroll) {
    const scr = $('#screen'), bar = $('#tabbar');
    if (!G.s || UI.setup) { bar.hidden = true; scr.className = 'full'; scr.innerHTML = UI.renderSetup(); UI.theme(); return; }
    UI.theme();
    /* 입력 중인 내용은 다시 그리기 전에 항상 보관하고, 글자를 치는 도중에는 그 화면을 다시 그리지 않는다 */
    if (UI.keepDraftPost) UI.keepDraftPost();
    const ae = doc.activeElement, typing = keepScroll && ae && /^(TEXTAREA|INPUT|SELECT)$/.test(ae.tagName);
    const typingScr = typing && scr.contains(ae), typingPage = typing && !scr.contains(ae) ? ae.closest('.page') : null;
    if (typingScr) { UI.renderTabbar(); UI.stack.forEach(function (p) { UI.renderPage(p); }); return; }
    const y = scr.scrollTop;
    bar.hidden = false; scr.className = '';
    scr.innerHTML = UI.tabs[UI.tab]();
    UI.autoFold(scr, 'tab:' + UI.tab);
    /* 팔로워 숫자가 바뀌면 굴러 올라가는 연출 */
    const hf = $('#heroF');
    if (hf && UI.prevF != null && UI.prevF !== G.s.f && keepScroll) { const up = G.s.f > UI.prevF; UI.count(hf, UI.prevF, G.s.f, 700); hf.classList.remove('up', 'down'); void hf.offsetWidth; hf.classList.add(up ? 'up' : 'down'); }
    UI.prevF = G.s.f;
    scr.scrollTop = keepScroll ? y : 0;
    UI.renderTabbar();
    UI.stack.forEach(function (p) { if (p.dirty !== false && p.el !== typingPage) UI.renderPage(p); });
  };
  UI.refresh = function () { UI.render(true); };
  UI.renderTabbar = function () {
    const n = G.unread(), c = G.commUnread();
    const b = function (id, ic, name, badge) { return '<button data-a="tab" data-t="' + id + '" class="' + (UI.tab === id ? 'on' : '') + '"><span class="ic">' + ic + '</span>' + name + (badge ? '<span class="badge">' + (badge > 99 ? '99+' : badge) + '</span>' : '') + '</button>'; };
    const svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    const IC = {
      home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
      comm: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
      notif: svg('<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9z"/><path d="M10 19.5a2 2 0 0 0 4 0"/>'),
      me: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>'),
      plus: svg('<path d="M12 5v14M5 12h14"/>')
    };
    $('#tabbar').innerHTML = b('home', IC.home, '홈') + b('comm', IC.comm, '탐색', c) +
      '<button class="fab" data-a="tab" data-t="create" aria-label="콘텐츠 만들기"><span class="plus">' + IC.plus + '</span></button>' +
      b('notif', IC.notif, '알림', n) + b('me', IC.me, '프로필');
  };
  /* 알림 탭을 떠날 때 읽음 처리 */
  function leaveTab() { if (UI.tab === 'notif' && G.s) { G.s.notifs.forEach(function (n) { n.read = true; }); G.save(); } }
  UI.on('tab', function (d) { leaveTab(); UI.closeAllPages(); UI.tab = d.t; UI.render(); });
  UI.go = function (tab) { leaveTab(); UI.closeAllPages(); UI.tab = tab; UI.render(); };

  /* ───── 페이지 스택 ───── */
  UI.open = function (name, params) {
    const def = UI.pages[name]; if (!def) return;
    const el = doc.createElement('section'); el.className = 'page';
    const p = { name: name, params: params || {}, el: el };
    UI.stack.push(p); $('#pages').appendChild(el); UI.renderPage(p);
  };
  UI.renderPage = function (p) {
    const def = UI.pages[p.name];
    const body = $('.page-body', p.el), y = body ? body.scrollTop : 0;
    p.el.innerHTML = '<header class="page-head"><button class="back" data-a="back" aria-label="뒤로">‹</button><h2 class="ell">' + esc(typeof def.title === 'function' ? def.title(p.params) : def.title) + '</h2>' + (def.head ? def.head(p.params) : '') + '</header><div class="page-body">' + def.render(p.params) + '</div>';
    UI.autoFold($('.page-body', p.el), p.name);
    $('.page-body', p.el).scrollTop = y;
  };
  UI.back = function () {
    const p = UI.stack.pop(); if (!p) return;
    p.el.classList.add('out'); setTimeout(function () { p.el.remove(); }, 170);
    UI.refresh();
    if (!UI.stack.length && UI.drain) UI.drain();
  };
  UI.closeAllPages = function () { UI.stack.forEach(function (p) { p.el.remove(); }); UI.stack = []; };
  UI.on('back', function () { UI.back(); });
  UI.on('open', function (d) { UI.open(d.p, d); });

  /* ───── 모달 (한 번에 하나, 순서대로) ───── */
  let chain = Promise.resolve(), closer = null;
  UI.modal = function (html, opt) {
    opt = opt || {};
    const run = function () {
      return new Promise(function (res) {
        const m = $('#modal');
        m.className = opt.center ? 'center' : '';
        m.innerHTML = '<div class="sheet">' + html + '</div>';
        m.hidden = false;
        closer = function (v) { closer = null; m.hidden = true; m.innerHTML = ''; res(v); };
        m.onclick = function (ev) { if (ev.target === m && opt.dismiss !== false) closer(null); };
        if (opt.after) opt.after($('.sheet', m));
      });
    };
    chain = chain.then(run, run);
    return chain;
  };
  UI.closeModal = function (v) { if (closer) closer(v); };
  UI.on('m', function (d) { UI.closeModal(d.v == null ? true : d.v); });
  UI.modalOpen = function () { return !!closer; };
  UI.alert = function (o) {
    return UI.modal((o.icon ? '<div class="ico">' + o.icon + '</div>' : '') + '<h3 class="center">' + esc(o.title) + '</h3>' + (o.desc ? '<p class="desc center">' + esc(o.desc) + '</p>' : '') + (o.html || '') + '<button class="btn" data-a="m">' + esc(o.btn || '확인') + '</button>', { center: o.center !== false, dismiss: false });
  };
  UI.confirm = function (o) {
    return UI.modal((o.icon ? '<div class="ico">' + o.icon + '</div>' : '') + '<h3 class="center">' + esc(o.title) + '</h3>' + (o.desc ? '<p class="desc center">' + esc(o.desc) + '</p>' : '') + (o.html || '') +
      '<div class="btns"><button class="btn ghost" data-a="m" data-v="no">' + esc(o.no || '취소') + '</button><button class="btn ' + (o.danger ? 'red' : '') + '" data-a="m" data-v="yes">' + esc(o.yes || '확인') + '</button></div>', { center: true })
      .then(function (v) { return v === 'yes'; });
  };
  UI.choose = function (o) {
    const list = o.choices.map(function (c, i) { return '<button class="choice" data-a="m" data-v="' + i + '"><span class="n">' + (i + 1) + '</span>' + esc(c) + '</button>'; }).join('');
    return UI.modal((o.icon ? '<div class="ico">' + o.icon + '</div>' : '') + (o.tag ? '<div class="center" style="margin-bottom:6px"><span class="chip ' + (o.tagCls || 'pc') + '">' + esc(o.tag) + '</span></div>' : '') + '<h3>' + esc(o.title) + '</h3><p class="desc">' + esc(o.desc || '') + '</p>' + (o.html || '') + list + (o.later ? '<button class="btn ghost" data-a="m" data-v="-1">' + esc(o.later) + '</button>' : ''), { dismiss: false })
      .then(function (v) { return Number(v); });
  };
  UI.fxChips = function (effects) {
    if (!effects || !effects.length) return '';
    return '<div class="fxlist">' + effects.map(function (e) {
      let v;
      if (e.tag) v = typeof e.v === 'number' ? '×' + e.v : e.v;
      else if (e.won) v = (e.v >= 0 ? '+' : '') + U.won(e.v);
      else if (e.num) v = U.sign(e.v) + '명';
      else v = (e.v > 0 ? '+' : '') + (Math.round(e.v * 10) / 10);
      return '<span class="chip ' + (e.tag ? 'gold' : e.bad ? 'bad' : 'good') + '">' + esc(e.label) + ' ' + v + '</span>';
    }).join('') + '</div>';
  };

  /* ───── 토스트 / 이펙트 ───── */
  UI.toast = function (text, cls, icon) {
    const t = doc.createElement('div'); t.className = 'toast ' + (cls || '');
    t.innerHTML = (icon ? '<span class="e">' + icon + '</span>' : '') + '<span>' + esc(text) + '</span>';
    const box = $('#toast'); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(function () { t.remove(); }, cls === 'ach' ? 3600 : 2800);
  };
  UI.confetti = function (emojis, n) {
    const box = $('#fx'); emojis = emojis || ['🎉', '✨', '💖', '⭐', '🎊'];
    for (let i = 0; i < (n || 26); i++) {
      const s = doc.createElement('span'); s.className = 'confetti'; s.textContent = U.pick(emojis);
      s.style.left = U.ri(0, 96) + '%'; s.style.animationDuration = U.rr(1.6, 3.2) + 's'; s.style.animationDelay = U.rr(0, 0.6) + 's'; s.style.fontSize = U.ri(16, 30) + 'px';
      box.appendChild(s); setTimeout(function () { s.remove(); }, 4200);
    }
  };
  UI.flash = function () { const f = doc.createElement('div'); f.className = 'flash'; $('#app').appendChild(f); setTimeout(function () { f.remove(); }, 650); };
  /* 숫자 증가 애니메이션 */
  UI.count = function (el, from, to, ms, fmtFn) {
    return new Promise(function (res) {
      if (!el) return res();
      const f = fmtFn || U.comma, t0 = performance.now();
      const step = function (now) {
        const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        el.textContent = f(Math.round(from + (to - from) * e));
        if (k < 1 && el.isConnected) g.requestAnimationFrame(step); else { el.textContent = f(to); res(); }
      };
      g.requestAnimationFrame(step);
    });
  };
  UI.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ───── 공용 컴포넌트 ───── */
  /* 내 프로필: 갤러리 사진이 있으면 사진, 없으면 기본 실루엣. 라이벌처럼 그림이 지정된 계정은 그 그림을 쓴다. */
  const SIL = '<svg viewBox="0 0 24 24" class="sil" aria-hidden="true"><circle cx="12" cy="9.500" r="4.200" fill="#fff"/><path d="M3.500 22c0-5 3.800-8 8.500-8s8.500 3 8.500 8z" fill="#fff"/></svg>';
  UI.av = function (a, cls, frame) {
    const mine = !a.img && !a.npc;
    return '<span class="av ' + (cls || '') + (frame ? ' f-' + frame : '') + (mine ? ' none' : '') + '" style="background:' + (a.img ? '#eee' : mine ? '#c4cad3' : a.bg) + '">' + (a.img ? '<img src="' + a.img + '" alt="">' : mine ? SIL : a.emoji) + '</span>';
  };
  UI.myAv = function (cls) { const p = G.s.profile; return UI.av(p.avatar, cls, p.frame); };
  UI.myName = function () { const p = G.s.profile; return esc(p.nick) + (p.badge ? '<span class="verified">✓</span>' : ''); };
  const FLAT = ['#ffe3e6', '#e8e3ff', '#dcebff', '#dcf5e7', '#fff3cc', '#ffe6d5', '#f3e0f7', '#dff1f0'];
  const GRADS = [['#ffd6e0', '#ffb3c7'], ['#e0d4ff', '#b9a4ff'], ['#cfe9ff', '#9fd0ff'], ['#d3f5e4', '#9de5c4'], ['#fff1c1', '#ffd98a'], ['#ffdcc7', '#ffb38f'], ['#f8d0f0', '#e7a4dc'], ['#d9f0ee', '#a5dcd7']];
  UI.grad = function (seed) { let h = 0; seed = String(seed); for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0; return FLAT[h % FLAT.length]; };
  UI.vnAv = function (nick, cls) {
    let h = 0; for (let i = 0; i < nick.length; i++) h = (h * 17 + nick.charCodeAt(i)) >>> 0;
    const COL = ['#f28b82', '#f6ae5c', '#e6c229', '#7cc47f', '#4db6ac', '#64b5f6', '#7986cb', '#ba68c8', '#f06292', '#a1887f'];
    if (h % 5 === 0) return '<span class="av none ' + (cls || 'sm') + '" style="background:#c4cad3">' + SIL + '</span>';
    return '<span class="av ltr ' + (cls || 'sm') + '" style="background:' + COL[h % COL.length] + '">' + UI.esc(Array.from(nick.replace(/^[@_.]+/, ''))[0] || '?') + '</span>';
  };
  UI.dots = function (n, warn) { let s = '<span class="dots' + (warn ? ' warn' : '') + '">'; for (let i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return s + '</span>'; };

  /* 게시물 지표(플랫폼별) */
  UI.metrics = function (p) {
    const plat = G.s.plat, m = [];
    if (plat === 'video') m.push(['▶', p.views], ['♥', p.likes], ['💬', p.comments], ['↗', p.shares]);
    else if (plat === 'photo') m.push(['♥', p.likes], ['▶', p.views], ['🔖', p.saves], ['↗', p.shares]);
    else m.push(['👁', p.views], ['♥', p.likes], ['🔁', p.shares], ['❝', p.quotes]);
    return '<div class="metrics">' + m.map(function (x) { return '<span>' + x[0] + ' <b>' + U.fmt(x[1]) + '</b></span>'; }).join('') + '</div>';
  };
  /* ───── 게시물 카드: 플랫폼마다 그 플랫폼다운 생김새 ─────
     video: 큰 썸네일 + 제목 + 채널 줄 / photo: 계정 헤더 + 사진 + 아이콘 줄 + 캡션 / text: 아바타 옆 본문 + 반응 줄 */
  const ic = function (d, fill) { return '<svg class="ic" viewBox="0 0 24 24" fill="' + (fill || 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  const I = (UI.icons = {
    heartOn: ic('<path d="M12 20.500s-7.500-4.400-9.300-9.200C1.500 7.800 3.700 4.500 7 4.500c2 0 3.600 1.100 5 3 1.400-1.900 3-3 5-3 3.300 0 5.500 3.300 4.300 6.800C19.500 16.100 12 20.500 12 20.500z"/>', '#f04452').replace('stroke="currentColor"', 'stroke="#f04452"'),
    clock: ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
    heart: ic('<path d="M12 20.5s-7.5-4.4-9.3-9.2C1.500 7.800 3.700 4.500 7 4.500c2 0 3.600 1.100 5 3 1.400-1.900 3-3 5-3 3.300 0 5.500 3.300 4.300 6.800C19.500 16.100 12 20.500 12 20.500z"/>'),
    cmt: ic('<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/>'),
    send: ic('<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-8-8-4z"/>'),
    save: ic('<path d="M6 3.500h12V21l-6-4.500L6 21z"/>'),
    rt: ic('<path d="M7 7h10l-2.500-2.500M17 17H7l2.500 2.500M17 7v6M7 17v-6"/>'),
    views: ic('<path d="M5 20V10M12 20V4M19 20v-7"/>'),
    like: ic('<path d="M7 11v9H4v-9zM7 11l4-7.500c1.600 0 2.600 1.200 2.300 2.800L12.700 10H18c1.300 0 2.200 1.200 1.900 2.400l-1.500 6c-.2.900-1 1.600-1.900 1.600H7"/>'),
    img: ic('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),
    more: ic('<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>')
  });
  UI.pimg = function (p) { const u = p.img && IL.Img ? IL.Img.get(p.id) : null; return u ? '<img class="ph" src="' + u + '" alt="">' : ''; };
  const dur = function (p) { return (8 + p.title.length % 14) + ':' + ('0' + (p.title.length * 7 % 60)).slice(-2); };
  UI.postCard = function (p, mode) {
    const plat = G.s.plat, P = G.plat(), nick = esc(G.s.profile.nick), full = mode === 'full';
    const open = full ? '' : ' data-a="open" data-p="post" data-id="' + p.id + '"', tag = full ? 'div' : 'button';
    const cls = (p.deleted ? ' deleted' : ''), pic = UI.pimg(p);
    const vtag = p.viral ? '<span class="vtag">' + p.viral.emoji + ' ' + p.viral.name + '</span>' : '';
    const adtag = (p.ad ? '<span class="vtag ad">광고</span>' : '') + (p.roll ? '<span class="vtag rolling">반응 중</span>' : '');

    if (plat === 'video') {
      const thumb = '<span class="thumb' + (pic ? ' has-img' : '') + '" style="background:' + UI.grad(p.id) + '">' + (pic || UI.scene(p.tags[0], p.id)) + '<span class="dur">' + dur(p) + '</span></span>';
      const meta = '조회수 ' + U.fmt(p.views) + '회 · ' + G.ago(p.t);
      if (mode === 'mini') return '<button class="vrow' + cls + '"' + open + '>' + thumb + '<span class="grow"><span class="vt">' + esc(p.title) + '</span><span class="vm">' + nick + '</span><span class="vm">' + meta + '</span>' + (vtag || adtag ? '<span class="vm">' + vtag + adtag + '</span>' : '') + '</span></button>';
      return '<' + tag + ' class="vcard' + cls + '"' + open + '>' + thumb + '<div class="vinfo">' + (full ? '' : UI.myAv('sm')) + '<div class="grow"><div class="vt big">' + esc(p.title) + '</div><div class="vm">' + (full ? '' : nick + ' · ') + meta + ' ' + vtag + adtag + '</div></div></div>' +
        (full && p.desc ? '<div class="vdesc">' + esc(p.desc) + '</div>' : '') + (full ? '<div class="vchan">' + UI.myAv('sm') + '<div class="grow"><b>' + UI.myName() + '</b><div class="vm">' + P.unit + ' ' + U.fmt(G.s.f) + '명</div></div><span class="pill dark">내 채널</span></div><div class="vacts"><span class="pill">' + I.like + ' ' + U.fmt(p.likes) + '</span><span class="pill">' + I.cmt + ' ' + U.fmt(p.comments) + '</span><span class="pill">' + I.send + ' 공유 ' + U.fmt(p.shares) + '</span></div>' : '') + '</' + tag + '>';
    }

    if (plat === 'photo') {
      if (mode === 'mini') return '<button class="prow' + cls + '"' + open + '><span class="mt" style="background:' + UI.grad(p.id) + '">' + (pic || p.emoji) + '</span><span class="grow"><span class="vt">' + esc(p.title) + '</span><span class="vm">좋아요 ' + U.fmt(p.likes) + '개 · 댓글 ' + U.fmt(p.comments) + '개</span><span class="vm">' + esc(p.formatName) + ' · ' + G.ago(p.t) + ' ' + vtag + adtag + '</span></span></button>';
      const shape = p.format === 'short' || p.format === 'story' ? ' tall' : ' sq';
      return '<' + tag + ' class="icard' + cls + '"' + open + '><div class="ihead">' + UI.myAv('sm') + '<div class="grow"><b>' + UI.myName() + '</b><div class="vm">' + esc(p.formatName) + (p.ad ? ' · 유료 광고 포함' : '') + '</div></div><span class="imore">' + I.more + '</span></div>' +
        '<div class="thumb' + shape + (pic ? ' has-img' : '') + '" style="background:' + UI.grad(p.id) + '">' + (pic || UI.scene(p.tags[0], p.id)) + (p.viral ? '<span class="vbadge">' + p.viral.emoji + ' ' + p.viral.name + '</span>' : '') + (p.format === 'short' ? '<span class="dur">▶ ' + U.fmt(p.views) + '</span>' : '') + '</div>' +
        '<div class="iacts">' + I.heart + I.cmt + I.send + '<span class="grow"></span>' + I.save + '</div>' +
        '<div class="ibody"><b>좋아요 ' + U.comma(p.likes) + '개</b><div class="icap"><b>' + nick + '</b> ' + esc(p.title) + '</div><div class="vm">조회 ' + U.fmt(p.views) + ' · 저장 ' + U.fmt(p.saves) + ' · 공유 ' + U.fmt(p.shares) + '</div><div class="vm">' + G.ago(p.t) + '</div></div></' + tag + '>';
    }

    /* text */
    const acts = '<div class="tacts"><span>' + I.cmt + U.fmt(p.comments) + '</span><span>' + I.rt + U.fmt(p.shares) + '</span><span>' + I.heart + U.fmt(p.likes) + '</span><span>' + I.views + U.fmt(p.views) + '</span></div>';
    const body = '<div class="ttxt">' + esc(p.title) + '</div>' + (pic ? '<div class="twimg">' + pic + '</div>' : '') + (p.quoteOf ? '<div class="quote">' + esc(p.quoteOf) + '</div>' : '');
    if (full) return '<div class="tcard full' + cls + '"><div class="thead">' + UI.myAv() + '<div class="grow"><b>' + UI.myName() + '</b><div class="vm">@' + nick + '</div></div>' + vtag + '</div>' + body + '<div class="vm tline">' + G.timeLabel(p.t) + ' · 조회 <b>' + U.fmt(p.views) + '</b></div><div class="tstats"><span><b>' + U.fmt(p.shares) + '</b> 재게시</span><span><b>' + U.fmt(p.quotes) + '</b> 인용</span><span><b>' + U.fmt(p.likes) + '</b> 마음에 들어요</span></div>' + acts + '</div>';
    return '<button class="tcard' + cls + '"' + open + '>' + UI.myAv('sm') + '<span class="grow"><span class="thead"><b>' + UI.myName() + '</b><span class="vm">@' + nick + ' · ' + G.ago(p.t) + '</span></span>' + body + (vtag || adtag ? '<div style="margin-bottom:6px">' + vtag + adtag + '</div>' : '') + acts + '</span></button>';
  };

  /* 새 알림이 생기면 토스트로 알려 준다 */
  let lastNotif = null;
  UI.syncNotifs = function (silent) {
    const s = G.s; if (!s || !s.notifs.length) return;
    const top = s.notifs[0];
    if (lastNotif && top.id !== lastNotif && !silent) {
      const fresh = []; for (let i = 0; i < s.notifs.length && s.notifs[i].id !== lastNotif && fresh.length < 6; i++) fresh.push(s.notifs[i]);
      const pick = fresh.find(function (n) { return n.big; }) || fresh[0];
      if (pick && pick.type !== 'ach') { UI.toast(pick.text.length > 46 ? pick.text.slice(0, 46) + '…' : pick.text, 'notif', pick.icon); IL.Sfx.play('notif'); }
    }
    lastNotif = top.id;
  };

  /* 광고 시청 시뮬레이션 (실제 SDK 연결 전까지 사용) */
  UI.simulateAd = function (sec) {
    return new Promise(function (res) {
      const el = doc.createElement('div'); el.className = 'adsim';
      const ads = [['🥤', '상큼톡톡 레몬 소다'], ['👟', '구름 위를 걷는 러닝화'], ['🎮', '지금 사전 예약! 냥이 왕국'], ['🍕', '오늘 저녁은 치즈 폭탄 피자'], ['🧴', '하루 한 번, 촉촉 크림']];
      const ad = U.pick(ads);
      el.innerHTML = '<span class="cnt"></span><div class="box">' + ad[0] + '<small>' + ad[1] + '</small></div><div class="tiny" style="color:#bbb">광고 시청 시뮬레이션 · 실제 광고가 아닙니다</div><button class="btn ghost sm" data-quiet="1" style="display:none">보상 받기</button>';
      $('#app').appendChild(el);
      let left = sec; const cnt = $('.cnt', el), btn = $('button', el);
      const tick = function () {
        if (left > 0) { cnt.textContent = '보상까지 ' + left + '초'; left--; setTimeout(tick, 1000); }
        else { cnt.textContent = '시청 완료'; btn.style.display = ''; }
      };
      btn.onclick = function () { el.remove(); res(true); };
      tick();
    });
  };

  /* 결제 유도(체험판 종료) */
  UI.paywall = function () {
    const C = IL.CONFIG;
    return UI.modal('<div class="ico">💎</div><h3 class="center">체험판은 여기까지예요!</h3><p class="desc center">' + G.plat().unit + ' ' + U.comma(C.trialFollowers) + '명을 달성했어요.\n정식판에서 라이브 방송, 광고, 공동구매, 팬덤,\n그리고 ' + D.endings.length + '가지 엔딩까지 끝없이 즐겨 보세요.</p>' +
      '<div class="card" style="background:var(--soft);box-shadow:none"><div class="kv"><span>정식판 (1회 구매)</span><b>' + U.comma(C.price) + '원</b></div><div class="kv"><span>추가 결제</span><b>없음</b></div><div class="kv"><span>진행 데이터</span><b>그대로 이어서</b></div></div>' +
      '<div class="btns col"><button class="btn" data-a="m" data-v="buy">' + U.comma(C.price) + '원으로 정식판 시작하기</button><button class="btn ghost" data-a="m" data-v="no">나중에</button></div>' +
      (C.simulatedPayment ? '<p class="tiny center" style="margin-top:10px">테스트 결제 모드 — 실제로 청구되지 않습니다.</p>' : ''), { center: true, dismiss: false })
      .then(function (v) {
        if (v !== 'buy') return false;
        UI.toast('결제 처리 중…');
        return IL.Pay.purchase().then(function (ok) { if (ok) { IL.Sfx.play('ach'); UI.confetti(); UI.toast('정식판이 열렸어요! 감사합니다 💖'); } return ok; });
      });
  };
  UI.needLicense = function () { return IL.CONFIG.paywall && !IL.Pay.owned() && G.s.peakF >= IL.CONFIG.trialFollowers; };
})(typeof globalThis !== 'undefined' ? globalThis : window);
