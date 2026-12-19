/* 시작 화면 → 플랫폼 선택 → 계정 생성 → 분야·콘셉트 선택 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;

  UI.beginSetup = function () {
    UI.setup = { step: 'start', plat: null, nick: '', bio: '', emoji: D.avatars[0], bg: D.avatarBgs[0], call: '님', cat: null, concept: 'warm' };
    UI.closeAllPages(); UI.render();
  };

  UI.renderSetup = function () {
    const st = UI.setup || (UI.setup = { step: 'start' });
    if (st.step === 'start') return startScreen();
    if (st.step === 'plat') return platScreen();
    if (st.step === 'account') return accountScreen();
    return catScreen();
  };

  function startScreen() {
    const save = IL.Store.load(), meta = IL.Store.meta(), seen = (meta.endings || []).length;
    const fl = ['💬', '❤️', '🔔', '📸', '🎬', '⭐', '🔥', '👥'].map(function (e, i) { return '<span style="left:' + (6 + i * 12) + '%;top:' + [12, 70, 30, 82, 18, 60, 44, 8][i] + '%;animation-delay:' + (i * 0.7) + 's">' + e + '</span>'; }).join('');
    return '<div class="floaters">' + fl + '</div><div class="start"><div class="logo"><svg viewBox="0 0 24 24" width="46" height="46" fill="#fff"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.100 20.6l1.3-6.6L2.500 9.400l6.600-.8z"/></svg></div><h1>인플루언서 되기</h1><div class="en">INFLUENCER LIFE</div>' +
      '<p class="sub" style="max-width:280px;margin:6px 0 18px">팔로워 0명에서 시작하는<br>나만의 인터넷 유명인 인생</p>' +
      '<div class="btns col" style="width:100%;max-width:300px">' +
      (save && !save.ended ? '<button class="btn" data-a="continue">이어하기 · ' + esc(save.profile.nick) + ' (' + U.fmt(save.f) + '명)</button><button class="btn line" data-a="newgame">새 게임</button>' :
        '<button class="btn" data-a="newgame">게임 시작</button>' + (save ? '<button class="btn line" data-a="continue">지난 엔딩 다시 보기</button>' : '')) +
      '</div><p class="tiny" style="margin-top:22px">' + (seen ? '수집한 엔딩 ' + seen + ' / ' + D.endings.length + ' · ' : '') + 'v' + IL.CONFIG.version + '</p></div>';
  }
  function platScreen() {
    return '<div class="step-head"><div class="n">STEP 1 / 3</div><h2>어디에서 시작할까요?</h2><p class="sub">플랫폼마다 콘텐츠도, 뜨는 방식도, 돈 버는 법도 달라요.</p></div>' +
      Object.keys(D.platforms).map(function (k) {
        const p = D.platforms[k];
        return '<button class="plat-card" data-a="pickplat" data-id="' + k + '"><div class="row"><span class="pe" style="background:' + p.color + '">' + p.emoji + '</span><div class="grow"><h3>' + p.name + ' <span class="tiny">' + p.en + '</span></h3><div class="sub">' + p.tagline + '</div></div></div>' +
          '<p style="margin:12px 0 10px;font-size:14px;color:#5a5370">' + p.desc + '</p><div class="chips">' + p.traits.map(function (t) { return '<span class="chip">' + t + '</span>'; }).join('') + '</div></button>';
      }).join('') + '<button class="btn ghost" data-a="setupback">처음으로</button>';
  }
  function accountScreen() {
    const st = UI.setup, p = D.platforms[st.plat];
    return '<div class="step-head"><div class="n">STEP 2 / 3 · ' + p.name + '</div><h2>계정을 만들어요</h2></div>' +
      '<div class="center" style="margin-bottom:14px">' + UI.av({ emoji: st.emoji, bg: st.bg, img: st.img }, 'xl') + '<div style="margin-top:10px"><label class="btn line sm">갤러리에서 사진 선택<input type="file" accept="image/*" data-file="setupav" hidden></label>' + (st.img ? ' <button class="btn ghost sm" data-a="clearav">사진 지우기</button>' : '') + '</div></div>' +
      '<div class="field"><label>프로필 이미지</label><div class="pick-grid">' + D.avatars.map(function (e) { return '<button data-a="pickav" data-e="' + e + '" class="' + (e === st.emoji ? 'on' : '') + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div class="swatches">' + D.avatarBgs.map(function (c) { return '<button data-a="pickbg" data-c="' + c + '" class="' + (c === st.bg ? 'on' : '') + '" style="background:' + c + '" aria-label="배경색"></button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>닉네임</label><input id="inNick" maxlength="12" placeholder="예: 말랑복숭아" value="' + esc(st.nick) + '" autocomplete="off"></div>' +
      '<div class="field"><label>자기소개</label><input id="inBio" maxlength="40" placeholder="예: 평범한 일상을 특별하게 ✨" value="' + esc(st.bio) + '" autocomplete="off"></div>' +
      '<div class="field"><label>팬들이 나를 부르는 호칭</label><div class="seg">' + D.calls.map(function (c) { return '<button data-a="pickcall" data-c="' + c + '" class="' + (c === st.call ? 'on' : '') + '">' + c + '</button>'; }).join('') + '</div></div>' +
      '<div class="sticky-b btns"><button class="btn ghost" style="flex:0 0 90px" data-a="setupback">이전</button><button class="btn" data-a="accountnext">다음</button></div>';
  }
  function catScreen() {
    const st = UI.setup, p = D.platforms[st.plat];
    return '<div class="step-head"><div class="n">STEP 3 / 3 · ' + p.name + '</div><h2>어떤 계정인가요?</h2><p class="sub">분야에 맞는 콘텐츠를 올리면 성과가 좋아져요.</p></div>' +
      '<div class="field"><label>활동 분야</label><div class="opt-grid">' + D.platCats[st.plat].map(function (c) { const d = D.cats[c]; return '<button class="opt' + (st.cat === c ? ' on' : '') + '" data-a="pickcat" data-c="' + c + '"><span class="e">' + d[1] + '</span><span class="t">' + d[0] + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>계정 콘셉트</label>' + D.concepts.map(function (c) { return '<button class="opt' + (st.concept === c.id ? ' on' : '') + '" style="display:block;width:100%;margin-bottom:8px" data-a="pickconcept" data-c="' + c.id + '"><span class="e">' + c.emoji + '</span> <span class="t" style="display:inline">' + c.name + '</span><span class="d">' + c.desc + '</span></button>'; }).join('') + '</div>' +
      '<div class="sticky-b btns"><button class="btn ghost" style="flex:0 0 90px" data-a="setupback">이전</button><button class="btn" data-a="creategame"' + (st.cat ? '' : ' disabled') + '>계정 만들기</button></div>';
  }
  function keep() { const st = UI.setup, n = UI.$('#inNick'), b = UI.$('#inBio'); if (n) st.nick = n.value.trim(); if (b) st.bio = b.value.trim(); }

  UI.on('newgame', function () {
    const save = IL.Store.load();
    const go = function () { UI.setup = { step: 'plat', plat: null, nick: '', bio: '', emoji: D.avatars[0], bg: D.avatarBgs[0], call: '님', cat: null, concept: 'warm' }; UI.render(); };
    if (save && !save.ended) UI.confirm({ icon: '⚠️', title: '새 게임을 시작할까요?', desc: '지금 진행 중인 ' + save.profile.nick + ' 계정은 삭제됩니다.', yes: '새로 시작', danger: true }).then(function (ok) { if (ok) go(); });
    else go();
  });
  UI.on('continue', function () { if (G.load()) { UI.setup = null; UI.boot(); } });
  UI.on('pickplat', function (d) { UI.setup.plat = d.id; UI.setup.step = 'account'; UI.setup.cat = null; G_theme(d.id); UI.render(); });
  function G_theme(plat) { const c = D.platforms[plat].color; g.document.documentElement.style.setProperty('--pc', c); g.document.documentElement.style.setProperty('--pc-soft', 'color-mix(in srgb, ' + c + ' 14%, #fff)'); }
  UI.on('setupback', function () { keep(); const st = UI.setup; st.step = st.step === 'cat' ? 'account' : st.step === 'account' ? 'plat' : 'start'; UI.render(); if (st.plat && st.step !== 'start') G_theme(st.plat); });
  UI.on('pickav', function (d) { keep(); UI.setup.emoji = d.e; UI.refreshSetup(); });
  UI.on('clearav', function () { keep(); UI.setup.img = null; UI.refreshSetup(); });
  UI.keepSetup = keep;
  UI.on('pickbg', function (d) { keep(); UI.setup.bg = d.c; UI.refreshSetup(); });
  UI.on('pickcall', function (d) { keep(); UI.setup.call = d.c; UI.refreshSetup(); });
  UI.on('pickcat', function (d) { UI.setup.cat = d.c; UI.refreshSetup(); });
  UI.on('pickconcept', function (d) { UI.setup.concept = d.c; UI.refreshSetup(); });
  UI.refreshSetup = function () { const scr = UI.$('#screen'), y = scr.scrollTop; scr.innerHTML = UI.renderSetup(); scr.scrollTop = y; };
  UI.on('accountnext', function () {
    keep(); const st = UI.setup;
    if (!st.nick) { UI.toast('닉네임을 입력해 주세요'); const n = UI.$('#inNick'); if (n) n.focus(); return; }
    st.step = 'cat'; UI.render();
  });
  UI.on('creategame', function () {
    const st = UI.setup; if (!st.cat) return;
    G.reset();
    G.newGame({ plat: st.plat, nick: st.nick, bio: st.bio, avatar: { emoji: st.emoji, bg: st.bg, img: st.img || null }, call: st.call, cat: st.cat, concept: st.concept });
    UI.setup = null; UI.tab = 'home';
    UI.boot();
    IL.Sfx.play('up');
    UI.alert({ icon: '🎉', title: '계정이 만들어졌어요!', desc: '지금은 팔로워 0명의 무명 계정.\n아래 ＋ 버튼으로 첫 콘텐츠를 올려 보세요.\n게시물을 올리고, 댓글을 읽고, 선택하는 모든 것이\n당신의 인플루언서 인생을 바꿉니다.', btn: '시작하기' });
    if (G.dailyReady && G.dailyReady()) { const d = G.claimDaily(); if (d) UI.toast('출석 보상 다이아 +' + d.gems, '', '💎'); }
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
