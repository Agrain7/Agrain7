/* 확장 화면: 갤러리 프로필 사진, 팬 애칭, DM, 라이프, 스토어 */
(function (g) {
  const IL = g.IL, D = IL.D, U = IL.U, G = IL.G, UI = IL.UI, esc = UI.esc;
  const doc = g.document;
  const top = function () { return UI.stack[UI.stack.length - 1]; };
  const rerender = function () { const p = top(); if (p) UI.renderPage(p); };

  /* ═════════ 갤러리에서 프로필 사진 선택 ═════════
     기기에서 고른 사진을 160px 정사각형으로 줄여 세이브에 함께 저장한다(서버 업로드 없음). */
  function readImage(file, max) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error('이미지 파일이 아니에요'));
      const fr = new FileReader();
      fr.onerror = function () { rej(new Error('사진을 읽지 못했어요')); };
      fr.onload = function () {
        const img = new Image();
        img.onerror = function () { rej(new Error('지원하지 않는 사진 형식이에요')); };
        img.onload = function () {
          const c = doc.createElement('canvas');
          if (max) { /* 게시물 사진: 비율을 유지한 채 긴 변을 max로 */
            const k = Math.min(1, max / Math.max(img.width, img.height));
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            return res(c.toDataURL('image/jpeg', 0.78));
          }
          const N = 160; c.width = c.height = N;
          const s = Math.min(img.width, img.height), x = (img.width - s) / 2, y = (img.height - s) / 2;
          c.getContext('2d').drawImage(img, x, y, s, s, 0, 0, N, N);
          res(c.toDataURL('image/jpeg', 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  doc.addEventListener('change', function (ev) {
    const el = ev.target; if (!el || !el.dataset || !el.dataset.file) return;
    const kind = el.dataset.file;
    readImage(el.files && el.files[0], kind === 'postimg' ? 720 : 0).then(function (url) {
      if (kind === 'postimg') { UI.draft.img = url; UI.resheet(); return; }
      if (kind === 'setupav') { if (UI.keepSetup) UI.keepSetup(); UI.setup.img = url; UI.refreshSetup(); }
      else if (kind === 'profileav') { G.s.profile.avatar.img = url; G.noteAction('avatar'); G.save(); UI.closeModal(); UI.refresh(); UI.toast('프로필 사진을 바꿨어요'); }
    }).catch(function (e) { UI.toast(e.message); });
  });
  UI.on('clearmyav', function () { G.s.profile.avatar.img = null; G.save(); UI.closeModal(); UI.refresh(); });

  /* ═════════ 팬 애칭 ═════════ */
  UI.askFandom = function (first) {
    const cur = G.s.profile.fandom || '';
    return UI.modal('<div class="ico">💞</div><h3 class="center">' + (first ? '팬 애칭을 지어 주세요' : '팬 애칭 변경') + '</h3><p class="desc center">' + (first ? '1만 명을 넘었어요! 이제 팬들을 부르는 이름이 필요해요.\n팬들이 댓글과 라이브에서 이 이름을 쓰기 시작합니다.' : '팬들을 부르는 이름이에요.') + '</p><div class="field"><input id="fanIn" maxlength="8" placeholder="예: 복숭아단, 말랑이들" value="' + esc(cur) + '" autocomplete="off"></div><div class="btns"><button class="btn ghost" data-a="m" data-v="no">' + (first ? '나중에' : '취소') + '</button><button class="btn" data-a="fansave">정하기</button></div>', { center: true, dismiss: false });
  };
  UI.on('fanname', function () { UI.askFandom(false); });
  UI.on('fansave', function () {
    const v = UI.$('#fanIn'), name = v ? v.value.trim() : '';
    if (!name) { UI.toast('애칭을 입력해 주세요'); return; }
    G.setFandom(name); IL.Sfx.play('up'); UI.closeModal(); UI.toast('이제 팬들은 "' + name + '"입니다'); UI.refresh(); UI.syncNotifs();
  });

  /* ═════════ DM ═════════ */
  UI.pages.dm = {
    title: 'DM',
    render: function () {
      const s = G.s;
      if (!s.dms.length) return '<div class="card empty"><span class="big">✉️</span>아직 받은 DM이 없어요.<br>팔로워가 늘면 메시지가 오기 시작해요.</div>';
      return '<div class="sub" style="margin-bottom:10px">답장은 캡처될 수 있어요. 미담이 되기도, 박제되기도 합니다.</div>' + s.dms.map(function (d) {
        const st = d.reply ? (d.type === 'event' ? '결정함' : '답장함') : d.ignored ? (d.type === 'offer' ? '종료' : d.type === 'event' ? '지나감' : '읽씹') : '';
        return '<button class="dmrow' + (!d.reply && !d.ignored ? ' unread' : '') + '" data-a="open" data-p="dmthread" data-id="' + d.id + '">' + UI.vnAv(d.nick, '') + '<span class="grow"><span class="row between"><b class="ell">' + esc(d.nick) + '</b><span class="tiny">' + G.ago(d.t) + '</span></span><span class="sub ell" style="display:block">' + esc(d.reply ? '나: ' + d.reply.text : d.text) + '</span></span>' + (st ? '<span class="chip">' + st + '</span>' : '<span class="dot"></span>') + '</button>';
      }).join('');
    }
  };
  UI.pages.dmthread = {
    title: function (p) { const d = G.s.dms.find(function (x) { return x.id === p.id; }); return d ? d.nick : 'DM'; },
    render: function (p) {
      const d = G.s.dms.find(function (x) { return x.id === p.id; });
      if (!d) return '<div class="empty">사라진 대화예요.</div>';
      /* 이벤트: 메시지 안에서 바로 선택한다 */
      if (d.type === 'event') {
        let e = '<div class="tiny center" style="margin-bottom:10px">' + G.timeLabel(d.t) + '</div><div class="bub them"><b>' + esc(d.title) + '</b><br>' + esc(d.text) + '</div>';
        if (d.reply) return e + '<div class="bub me">' + esc(d.reply.text) + '</div><div class="bub them">' + esc(d.reply.back) + '</div>' + UI.fxChips(d.reply.fx);
        if (d.ignored) return e + '<div class="tiny center" style="margin-top:14px">답하지 않고 지나간 일이에요.</div>';
        const data = G.eventData(d.ev);
        return e + '<div class="sec-title">어떻게 할까요?</div>' + data.choices.map(function (c, i) { return '<button class="choice" data-a="dmevent" data-id="' + d.id + '" data-i="' + i + '"><span class="n">' + (i + 1) + '</span>' + esc(c) + '</button>'; }).join('');
      }
      /* 광고·공구 제안 */
      if (d.type === 'offer') {
        const alive = G.offerAlive(d.uid);
        return '<div class="tiny center" style="margin-bottom:10px">' + G.timeLabel(d.t) + '</div><div class="bub them">' + esc(d.text) + '</div>' + (alive ? '<button class="btn" style="margin-top:10px" data-a="open" data-p="biz">제안 자세히 보기</button><div class="tiny center" style="margin-top:8px">수락·거절은 제안 화면에서 정해요.</div>' : '<div class="tiny center" style="margin-top:14px">이미 끝난 제안이에요.</div>');
      }
      let h = '<div class="tiny center" style="margin-bottom:10px">' + G.timeLabel(d.t) + '</div><div class="bub them">' + esc(d.text) + '</div>';
      if (d.reply) {
        const r = d.reply;
        h += '<div class="bub me">' + esc(r.text) + '</div><div class="bub them">' + esc(r.back) + '</div>';
        if (r.read) h += '<div class="tiny center" style="margin:6px 0">상대는 이 말을 <b>' + G.toneLabel(r.read) + '</b>(으)로 받아들였어요</div>';
        h += UI.fxChips(r.fx);
        if (r.exposed) h += '<button class="card expose ' + (r.exposed.tone === 'n' ? 'bad' : 'good') + '" data-a="open" data-p="commpost" data-id="' + r.exposed.id + '"><b>' + (r.exposed.tone === 'n' ? '이 대화가 박제됐어요' : '이 대화가 미담으로 퍼졌어요') + '</b><span class="sub" style="display:block">커뮤니티: ' + esc(r.exposed.title) + ' ›</span></button>';
        return h;
      }
      if (d.ignored) return h + '<div class="tiny center" style="margin-top:14px">답장하지 않고 넘긴 대화예요.</div>';
      h += '<div class="sec-title">어떻게 답할까요?</div><div class="tinrow"><input class="tin" id="dmIn" maxlength="100" placeholder="직접 답장 쓰기" autocomplete="off"><button class="btn sm" data-a="dmsend" data-id="' + d.id + '">보내기</button></div>' +
        '<div class="tiny" style="margin:6px 2px 12px">아래 버튼을 누르면 초안이 채워져요. 그대로 보내도 되고 고쳐 써도 돼요.</div>' +
        '<div class="btns" style="flex-wrap:wrap"><button class="btn ghost sm" style="flex:1" data-a="dmquick" data-id="' + d.id + '" data-t="K">다정하게</button><button class="btn ghost sm" style="flex:1" data-a="dmquick" data-id="' + d.id + '" data-t="W">재치 있게</button><button class="btn ghost sm" style="flex:1" data-a="dmquick" data-id="' + d.id + '" data-t="F">단호하게</button></div>' +
        '<button class="btn line" style="margin-top:8px" data-a="dmquick" data-id="' + d.id + '" data-t="I">읽고 넘기기</button>';
      return h;
    }
  };
  function afterDM(r) {
    if (!r) return;
    if (r.ignored) { UI.toast('답장하지 않았어요'); UI.back(); return; }
    IL.Sfx.play(r.exposed ? (r.exposed.tone === 'n' ? 'bad' : 'up') : 'pop');
    if (r.exposed) UI.toast(r.exposed.tone === 'n' ? '답장이 캡처되어 퍼지고 있어요…' : '답장이 미담으로 퍼지고 있어요!');
    rerender(); UI.syncNotifs(); UI.drain(true);
  }
  /* 말투 버튼은 초안을 입력창에 채워 준다. 그대로 보내도 되고 고쳐 써도 된다. */
  UI.on('dmquick', function (d) {
    if (d.t === 'I') { afterDM(G.replyDM(d.id, 'I')); return; }
    const el = UI.$('#dmIn'); if (el) { el.value = U.pick(D.dmCanned[d.t]); el.focus(); }
  });
  UI.on('dmevent', function (d) {
    const r = G.resolveDMEvent(d.id, Number(d.i)); if (!r) return;
    IL.Sfx.play(r.fx.some(function (e) { return e.bad; }) ? 'bad' : 'pop');
    rerender(); UI.syncNotifs(); UI.drain(true);
  });
  UI.on('dmsend', function (d) {
    const el = UI.$('#dmIn'), text = el ? el.value.trim() : '';
    if (!text) { UI.toast('답장을 입력해 주세요'); return; }
    afterDM(G.replyDM(d.id, null, text));
  });

  /* ═════════ 라이벌에게 메시지 쓰기 ═════════
     말투 버튼은 초안을 채워 줄 뿐이고, 고쳐 쓰거나 처음부터 직접 써도 된다. */
  let rivalCtx = null;
  UI.composeRival = function (id, act) {
    const r = D.rivals.find(function (x) { return x.id === id; }); if (!r) return;
    rivalCtx = { id: id, act: act, r: r };
    const label = { collab: '합방 제안하기', cheer: '응원 메시지 보내기', snipe: '저격 글 쓰기' }[act];
    const ph = { collab: '어떤 콘텐츠를 같이 하고 싶은지 써 보세요', cheer: '응원의 말을 써 보세요', snipe: '하고 싶은 말을 써 보세요 (공개됩니다)' }[act];
    UI.modal('<div class="row">' + UI.av(Object.assign({ npc: 1 }, r)) + '<div class="grow"><h3 style="margin:0">' + label + '</h3><div class="sub">@' + r.nick + ' 에게</div></div></div>' +
      '<div class="field" style="margin-top:14px"><textarea class="tin" id="rvIn" rows="4" maxlength="160" placeholder="' + ph + '" style="width:100%;resize:none;display:block"></textarea></div>' +
      '<div class="tiny" style="margin:-8px 0 8px">초안 채우기</div><div class="btns" style="margin-bottom:14px"><button class="btn ghost sm" style="flex:1" data-a="rvdraft" data-t="polite">정중하게</button><button class="btn ghost sm" style="flex:1" data-a="rvdraft" data-t="friendly">친근하게</button><button class="btn ghost sm" style="flex:1" data-a="rvdraft" data-t="wit">재치 있게</button></div>' +
      '<div class="tiny" style="margin-bottom:12px">' + (act === 'collab' ? '말투와 정성, 지금까지 쌓은 관계, 내 규모에 따라 성사 여부가 달라져요.' : act === 'snipe' ? '저격은 화제가 되지만 관계가 크게 나빠지고 논란이 될 수 있어요.' : '진심이 담긴 응원은 관계를 가깝게 해요.') + '</div>' +
      '<div class="btns"><button class="btn ghost" style="flex:0 0 90px" data-a="m" data-v="no">취소</button><button class="btn" data-a="rvsend">보내기</button></div>');
  };
  UI.on('rvdraft', function (d) {
    const el = UI.$('#rvIn'); if (!el || !rivalCtx) return;
    el.value = G.fill(U.pick(D.rivalDrafts[rivalCtx.act][d.t]), { rival: rivalCtx.r.name }); el.focus();
  });
  UI.on('rvsend', function () {
    const el = UI.$('#rvIn'), text = el ? el.value.trim() : '';
    if (text.length < 2) { UI.toast('메시지를 쓰거나 초안 버튼을 눌러 주세요'); return; }
    const c = rivalCtx, res = G.rivalMessage(c.id, c.act, text);
    UI.closeModal('sent'); if (!res) return;
    IL.Sfx.play(res.ok ? 'up' : 'bad');
    const chat = res.limited ? '' : '<div style="background:var(--soft);border-radius:14px;padding:12px;margin-bottom:12px"><div class="bub me">' + esc(text) + '</div>' + (res.reply ? '<div class="row" style="align-items:flex-end">' + UI.av(Object.assign({ npc: 1 }, c.r), 'xs') + '<div class="bub them" style="margin-bottom:0">' + esc(res.reply) + '</div></div>' : '') + '</div>';
    UI.modal('<h3>' + (res.limited ? '잠깐만요' : res.ok ? (c.act === 'collab' ? '합방 성사!' : '전송 완료') : '아쉬워요') + '</h3>' + chat + '<p class="desc">' + esc(res.text) + '</p>' + (res.tone && !res.limited ? '<div class="tiny" style="margin-bottom:12px">상대는 이 메시지를 <b>' + G.toneLabel(res.tone) + '</b>(으)로 받아들였어요.</div>' : '') + '<button class="btn" data-a="m">확인</button>', { center: true, dismiss: false })
      .then(function () { UI.refresh(); UI.syncNotifs(); UI.drain(); });
    if (res.ok && c.act === 'collab') UI.confetti(null, 16);
  });

  /* ═════════ 라이프 ═════════ */
  UI.pages.life = {
    title: '라이프',
    render: function () {
      const s = G.s, L = s.life, wage = G.dailyWage();
      let h = '<div class="card"><div class="tiny">' + G.wealthTier() + '</div><div class="bold" style="font-size:24px;letter-spacing:-.5px">' + U.won(G.wealth()) + '</div><div class="kv" style="margin-top:8px"><span>현금</span><b>' + U.won(s.money) + '</b></div><div class="kv"><span>매일 나가는 급여</span><b class="' + (wage ? 'neg' : '') + '">' + (wage ? '-' + U.won(wage) : '없음') + '</b></div><div class="kv"><span>누적 기부</span><b>' + U.won(L.donated) + '</b></div></div>';
      const step = function (kind, label) {
        const cur = D.life[kind][L[kind]], next = D.life[kind][L[kind] + 1];
        let r = '<div class="sec-title">' + label + '</div><div class="item"><span class="ie">' + cur.emoji + '</span><div class="grow"><div class="bold">' + cur.name + ' <span class="chip">현재</span></div><div class="tiny">' + cur.desc + '</div></div></div>';
        if (next) r += '<div class="item"><span class="ie">' + next.emoji + '</span><div class="grow"><div class="bold">' + next.name + '</div><div class="tiny">' + next.desc + '</div></div><button class="btn sm" data-a="life" data-k="' + kind + '"' + (s.money < next.price ? ' disabled' : '') + '>' + U.won(next.price) + '</button></div>';
        return r;
      };
      h += step('house', '집') + step('car', '차');
      h += '<div class="sec-title">직원</div>' + D.life.staff.map(function (st) {
        const on = !!L.staff[st.id], lock = st.minF && s.peakF < st.minF;
        return '<div class="item"><span class="ie">' + st.emoji + '</span><div class="grow"><div class="bold">' + st.name + (on ? ' <span class="chip good">근무 중</span>' : '') + '</div><div class="tiny">' + st.desc + ' · 일급 ' + U.won(st.wage) + (lock ? ' · ' + U.fmt(st.minF) + '명부터' : '') + '</div></div><button class="btn sm ' + (on ? 'ghost' : '') + '" data-a="life" data-k="staff" data-id="' + st.id + '"' + (lock && !on ? ' disabled' : '') + '>' + (on ? '해고' : '고용') + '</button></div>';
      }).join('');
      h += '<div class="sec-title">사업</div>' + D.life.biz.map(function (b) {
        const on = !!L.biz[b.id], lock = b.minF && s.peakF < b.minF;
        return '<div class="item' + (on ? ' owned' : '') + '"><span class="ie">' + b.emoji + '</span><div class="grow"><div class="bold">' + b.name + '</div><div class="tiny">' + b.desc + ' · 하루 ' + U.won(b.income[0]) + ' ~ ' + U.won(b.income[1]) + (lock ? ' · ' + U.fmt(b.minF) + '명부터' : '') + '</div></div>' + (on ? '<span class="chip good">운영 중</span>' : '<button class="btn sm" data-a="life" data-k="biz" data-id="' + b.id + '"' + (lock || s.money < b.price ? ' disabled' : '') + '>' + U.won(b.price) + '</button>') + '</div>';
      }).join('');
      h += '<div class="sec-title">기부</div><div class="card"><div class="sub" style="margin-bottom:10px">호감도와 신뢰도가 오르고, 큰 기부는 미담이 되기도 해요.</div><div class="btns" style="flex-wrap:wrap">' + D.life.donate.map(function (a) { return '<button class="btn ghost sm" style="flex:1 0 40%" data-a="life" data-k="donate" data-id="' + a + '"' + (s.money < a ? ' disabled' : '') + '>' + U.won(a) + '</button>'; }).join('') + '</div></div>';
      return h;
    }
  };
  UI.on('life', function (d) {
    const r = G.lifeBuy(d.k, d.id);
    if (r.error) { UI.toast(r.error); return; }
    IL.Sfx.play('coin');
    UI.toast(r.donated ? U.won(r.donated) + '을 기부했어요' : r.fired ? r.item.name + '와(과) 계약을 끝냈어요' : r.item.name + (d.k === 'staff' ? ' 고용!' : ' 완료!'), '', r.item ? r.item.emoji : '🎗️');
    if ((d.k === 'house' || d.k === 'car') && !r.error) UI.confetti(null, 16);
    rerender(); UI.refresh(); UI.syncNotifs(); UI.drain(true);
  });

  /* ═════════ 스토어 ═════════ */
  UI.pages.store = {
    title: '스토어',
    render: function () {
      const s = G.s, C = IL.CONFIG, owned = IL.Store.meta().iap || {}, left = G.adLimit() - s.adsToday;
      let h = '<div class="card row between"><div><div class="tiny">보유 다이아</div><div class="bold" style="font-size:24px">💎 ' + U.comma(s.gems || 0) + '</div></div>' + (G.hasPass() ? '<span class="chip good">패스 이용 중</span>' : '') + '</div>';
      h += '<div class="item"><span class="ie">📅</span><div class="grow"><div class="bold">출석 보상</div><div class="tiny">매일 접속하면 다이아를 드려요. 연속 출석일수록 더 많이!</div></div><button class="btn sm" data-a="daily"' + (G.dailyReady() ? '' : ' disabled') + '>' + (G.dailyReady() ? '받기' : '내일 또') + '</button></div>';
      h += '<div class="item"><span class="ie">🎁</span><div class="grow"><div class="bold">보상 광고</div><div class="tiny">' + (G.noAds() ? '광고 없이 바로 받아요' : '짧은 광고를 보고 보너스 받기') + ' · 오늘 ' + left + '회 남음</div></div><button class="btn sm ghost" data-a="open" data-p="adreward">열기</button></div>';
      h += '<div class="sec-title">다이아로 교환</div>' + D.gemShop.map(function (it) {
        return '<div class="item"><span class="ie">' + it.emoji + '</span><div class="grow"><div class="bold">' + it.name + '</div><div class="tiny">' + it.desc + '</div></div><button class="btn sm" data-a="gembuy" data-id="' + it.id + '"' + ((s.gems || 0) < it.cost ? ' disabled' : '') + '>💎 ' + it.cost + '</button></div>';
      }).join('');
      h += '<div class="sec-title">상품</div>' + D.iap.filter(function (p) { return !p.hidden || (G.offer() && G.offer().id === p.id); }).map(function (p) {
        const has = p.once && owned[p.id];
        return '<div class="item' + (has ? ' owned' : '') + '"><span class="ie">' + p.emoji + '</span><div class="grow"><div class="bold">' + p.name + (p.tag ? ' <span class="chip hot">' + p.tag + '</span>' : '') + '</div>' + (p.desc ? '<div class="tiny">' + p.desc + '</div>' : '') + '</div>' + (has ? '<span class="chip good">구매 완료</span>' : '<button class="btn sm" data-a="iap" data-id="' + p.id + '">' + U.comma(p.price) + '원</button>') + '</div>';
      }).join('');
      h += '<p class="tiny center" style="margin-top:12px">' + (C.simulatedPayment ? '지금은 테스트 결제 모드라 실제로 청구되지 않아요.<br>' : '') + '결제 없이도 모든 콘텐츠와 엔딩을 즐길 수 있어요.</p>';
      return h;
    }
  };
  UI.on('daily', function () {
    const r = G.claimDaily(); if (!r) return;
    IL.Sfx.play('coin'); UI.toast('출석 ' + r.streak + '일째 · 다이아 +' + r.gems, '', '💎'); rerender(); UI.refresh();
  });
  UI.on('gembuy', function (d) {
    const it = D.gemShop.find(function (x) { return x.id === d.id; });
    const fin = function () {
      const r = G.spendGems(d.id);
      if (r.error) { UI.toast(r.error); return false; }
      IL.Sfx.play('coin'); UI.toast(r.text, '', it.emoji); rerender(); UI.refresh(); return true;
    };
    if (!it.nick) { fin(); return; }
    if ((G.s.gems || 0) < it.cost) { UI.toast('다이아가 부족해요'); return; }
    UI.modal('<h3>닉네임 변경</h3><div class="field"><input id="nickIn" maxlength="12" value="' + esc(G.s.profile.nick) + '" autocomplete="off"></div><div class="btns"><button class="btn ghost" data-a="m" data-v="no">취소</button><button class="btn" data-a="nicksave">💎 ' + it.cost + ' 사용</button></div>', { center: true });
  });
  UI.on('nicksave', function () {
    const v = UI.$('#nickIn'), name = v ? v.value.trim() : ''; if (!name) { UI.toast('닉네임을 입력해 주세요'); return; }
    const r = G.spendGems('gs_nick'); if (r.error) { UI.toast(r.error); return; }
    G.s.profile.nick = name; G.noteAction('nick'); G.save(); UI.closeModal(); UI.toast('닉네임을 바꿨어요'); rerender(); UI.refresh();
  });
  UI.on('iap', function (d) {
    const p = D.iap.find(function (x) { return x.id === d.id; }); if (!p) return;
    UI.confirm({ icon: p.emoji, title: p.name, desc: (p.desc || '다이아를 충전해요.') + '\n\n' + U.comma(p.price) + '원' + (IL.CONFIG.simulatedPayment ? '\n(테스트 결제 — 실제 청구 없음)' : ''), yes: '구매' }).then(function (ok) {
      if (!ok) return;
      UI.toast('결제 처리 중…');
      IL.Pay.buy(p.id).then(function (got) {
        if (!got) { UI.toast('결제가 완료되지 않았어요'); return; }
        IL.Sfx.play('ach'); UI.confetti(['💎', '✨'], 18); UI.toast(p.name + ' 구매 완료!', '', p.emoji); rerender(); UI.refresh();
      });
    });
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
