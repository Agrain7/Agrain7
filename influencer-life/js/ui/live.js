/* 라이브 방송: 유형 선택 → 실시간 방송 화면 → 결과 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;
  const TICK_MS = 850, MAX_TICKS = 70;

  UI.pages.live = {
    title: '라이브 방송',
    render: function () {
      const s = G.s;
      if (!G.unlocked('live')) return '<div class="card empty"><span class="big">🔒</span>' + G.plat().unit + ' 1,000명을 달성하면<br>라이브 방송을 켤 수 있어요.<div class="bar" style="margin-top:14px"><i style="width:' + Math.min(100, s.peakF / 10) + '%"></i></div></div>';
      let h = '<div class="card"><div class="bold">어떤 방송을 켤까요?</div><div class="sub" style="margin-top:4px">방송은 약 2시간(게임 시간) 진행돼요. 채팅에 반응하고, 돌발 상황에 대처해 보세요.</div>' + (s.boosts.live2 ? '<div class="chips" style="margin-top:8px"><span class="chip gold">⚡ 라이브 시청자 2배 ×' + s.boosts.live2 + '</span></div>' : '') +
        (s.flags.lastLiveT != null && s.t - s.flags.lastLiveT < 20 ? '<div class="chips" style="margin-top:8px"><span class="chip bad">방금 방송해서 시청자가 덜 모여요</span></div>' : '') + '</div>';
      G.liveTypes().forEach(function (x) {
        const t = x.t;
        h += '<button class="tpl' + (x.lock ? ' locked' : '') + '" data-a="livestart" data-id="' + t.id + '"><span class="te">' + t.emoji + '</span><span class="grow"><span class="tt">' + t.name + '</span><span class="tiny" style="display:block">' + t.desc + '</span><span class="chips" style="margin-top:4px">' + (x.fit ? '<span class="chip good">내 분야</span>' : '') + (t.donate >= 1.2 ? '<span class="chip gold">후원 ↑</span>' : '') + (t.view >= 1.15 ? '<span class="chip hot">시청자 ↑</span>' : '') + (x.lock ? '<span class="chip">🔒 ' + x.lock + '</span>' : '') + '</span></span><span class="sub">›</span></button>';
      });
      return h;
    }
  };
  UI.on('livestart', function (d) {
    const x = G.liveTypes().find(function (y) { return y.t.id === d.id; }); if (!x) return;
    if (x.lock) { UI.toast('🔒 ' + x.lock + ' 할 수 있어요'); return; }
    const go = function () { UI.closeAllPages(); startLive(d.id); };
    if (UI.needLicense()) UI.paywall().then(function (ok) { if (ok) go(); }); else go();
  });

  function startLive(typeId) {
    const sess = G.liveStart(typeId), s = G.s;
    const el = g.document.createElement('div'); el.className = 'live';
    el.innerHTML = '<div class="live-top"><span class="live-badge">LIVE</span><span class="live-pill">👁 <span id="lvV">0</span></span><span class="live-pill">⏱ <span id="lvT">00:00</span></span><span class="live-pill">누적 <span id="lvA">0</span></span><span class="live-pill">💰 <span id="lvD">0원</span></span></div>' +
      '<div class="live-stage">' + UI.myAv('lg') + '<div class="bold" style="margin-top:6px">' + esc(s.profile.nick) + ' · ' + sess.type.emoji + ' ' + sess.type.name + '</div><div class="live-say" id="lvSay">방송을 시작했어요! 시청자들이 들어오고 있어요.</div></div>' +
      '<div class="live-chat" id="lvChat"></div><div id="lvInc"></div><div class="live-in"><input id="lvIn" maxlength="60" placeholder="시청자에게 직접 말하기" autocomplete="off"><button data-a="livesay" data-quiet="1">전송</button></div>' +
      '<div class="live-acts">' + D.liveActions.map(function (a) { return '<button data-a="liveact" data-id="' + a.id + '" data-quiet="1"><span class="e">' + a.emoji + '</span>' + a.name + '</button>'; }).join('') + '<button class="end" data-a="liveend"><span class="e">⏹</span>방송 종료</button></div>';
    UI.$('#app').appendChild(el);
    const chat = UI.$('#lvChat', el);
    const addChat = function (c, delay) {
      setTimeout(function () {
        if (!el.isConnected) return;
        const d = g.document.createElement('div'); d.className = 'lc ' + (c.cls || '');
        d.innerHTML = c.html || ('<b>' + esc(c.nick) + '</b>' + esc(c.text));
        chat.appendChild(d); while (chat.children.length > 14) chat.firstChild.remove();
      }, delay || 0);
    };
    const addDonation = function (dn) { if (!dn) return; IL.Sfx.play('coin'); addChat({ cls: 'don' + (dn.big ? ' big' : ''), html: '💰 <b>' + esc(dn.nick) + '</b>님이 ' + U.comma(dn.amt) + '원 후원! "' + esc(dn.text) + '"' }, 120); };
    const say = function (t) { const e = UI.$('#lvSay', el); if (e) e.textContent = t; };
    const hud = function () {
      UI.$('#lvV', el).textContent = U.comma(sess.viewers); UI.$('#lvA', el).textContent = U.fmt(sess.total); UI.$('#lvD', el).textContent = U.won(sess.donate + sess.sold);
      const min = sess.tick * 2; UI.$('#lvT', el).textContent = ('0' + Math.floor(min / 60)).slice(-2) + ':' + ('0' + min % 60).slice(-2);
      el.querySelectorAll('.live-acts button[data-id]').forEach(function (b) { b.classList.toggle('cd', (sess.cd[b.dataset.id] || 0) > sess.tick || !!sess.pending); });
    };
    let timer = null;
    const loop = function () {
      if (!el.isConnected || sess.ended) return;
      if (!sess.pending) {
        const out = G.liveTick(sess);
        out.chats.forEach(function (c, i) { addChat(c, i * 220); });
        addDonation(out.donation);
        if (out.incident) {
          IL.Sfx.play('notif'); IL.Sfx.vibe(80);
          UI.$('#lvInc', el).innerHTML = '<div class="live-inc"><div class="row"><span style="font-size:30px">' + out.incident.icon + '</span><div class="grow"><b>' + esc(out.incident.title) + '</b><div class="tiny">' + esc(out.incident.desc) + '</div></div></div><div style="margin-top:10px">' + out.incident.choices.map(function (c, i) { return '<button class="choice" data-a="liveinc" data-i="' + i + '">' + esc(c) + '</button>'; }).join('') + '</div></div>';
        }
        hud();
        if (sess.tick >= MAX_TICKS) { addChat({ cls: 'sys', html: '⏰ 방송 시간이 다 됐어요!' }); return end(); }
      }
      timer = setTimeout(loop, TICK_MS);
    };
    const end = function () {
      if (sess.ended) return;
      clearTimeout(timer);
      const r = G.liveEnd(sess);
      IL.Sfx.play('up');
      UI.modal('<div class="ico">📡</div><h3 class="center">방송 종료!</h3><div class="statrow"><div><b>' + U.fmt(r.peak) + '</b><span>최고 시청자</span></div><div><b>' + U.fmt(r.total) + '</b><span>누적 시청자</span></div><div><b>' + ('0' + Math.floor(r.ticks * 2 / 60)).slice(-2) + ':' + ('0' + r.ticks * 2 % 60).slice(-2) + '</b><span>방송 시간</span></div></div>' +
        '<div class="card" style="background:var(--soft);box-shadow:none"><div class="kv"><span>후원 수익</span><b>' + U.won(r.donate) + '</b></div>' + (r.sold ? '<div class="kv"><span>제품 판매 수수료</span><b>' + U.won(r.sold) + '</b></div>' : '') + '<div class="kv"><span>' + G.plat().unit + '</span><b class="pos">' + U.sign(r.gain) + '명</b></div></div>' +
        (r.note ? '<p class="desc">' + esc(r.note) + '</p>' : '') + UI.fxChips(r.effects) + '<button class="btn" data-a="m">확인</button>', { center: true, dismiss: false })
        .then(function () { el.remove(); UI.live = null; UI.tab = 'home'; UI.afterAction(); });
    };
    UI.live = {
      act: function (id) {
        const out = G.liveAct(sess, id); if (!out) return;
        IL.Sfx.play('pop'); say(out.text);
        out.chats.forEach(function (c, i) { addChat(c, 150 + i * 180); });
        addDonation(out.donation); hud();
      },
      say: function () {
        const inp = UI.$('#lvIn', el), text = inp ? inp.value.trim() : ''; if (!text || sess.pending) return;
        const out = G.liveSay(sess, text); if (!out) { UI.toast('조금만 천천히!'); return; }
        inp.value = ''; IL.Sfx.play('pop');
        addChat({ cls: 'me', html: '<b>' + esc(s.profile.nick) + '</b>' + esc(text) });
        say(out.note || '"' + text + '"');
        out.chats.forEach(function (c, i) { addChat(c, 250 + i * 200); }); hud();
      },
      inc: function (i) {
        const out = G.liveIncident(sess, i); if (!out) return;
        UI.$('#lvInc', el).innerHTML = ''; say(out.text);
        out.chats.forEach(function (c, k) { addChat(c, 150 + k * 180); });
        addDonation(out.donation); hud();
      },
      end: function () {
        if (sess.tick < 12) UI.confirm({ icon: '⏹', title: '벌써 끌까요?', desc: '방송이 너무 짧으면 성과가 작아요.', yes: '종료' }).then(function (ok) { if (ok) end(); });
        else end();
      }
    };
    hud(); timer = setTimeout(loop, 600);
  }
  UI.on('liveact', function (d) { if (UI.live) UI.live.act(d.id); });
  UI.on('liveinc', function (d) { if (UI.live) UI.live.inc(Number(d.i)); });
  UI.on('livesay', function () { if (UI.live) UI.live.say(); });
  UI.on('liveend', function () { if (UI.live) UI.live.end(); });
})(typeof globalThis !== 'undefined' ? globalThis : window);
