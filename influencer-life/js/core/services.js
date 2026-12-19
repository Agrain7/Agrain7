/* 외부 연동 모듈: 광고 보상(Ads), 결제(Pay), 사운드(Sfx)
   실제 SDK 연결 시 Ads.provider / Pay.provider만 교체하면 게임 로직은 그대로 동작한다. */
(function (g) {
  const IL = g.IL;

  /* ───── 광고 보상 ───── provider.showRewarded() → Promise<boolean>(끝까지 시청했는지) */
  const Ads = (IL.Ads = {
    provider: null,
    showRewarded: function () {
      if (IL.G.noAds && IL.G.noAds()) return Promise.resolve(true); /* 광고 제거 구매자 */
      if (Ads.provider && !IL.CONFIG.simulatedAds) return Ads.provider.showRewarded();
      return IL.UI.simulateAd(IL.CONFIG.adSeconds);
    }
  });

  /* ───── 결제 ───── provider.purchase(productId) → Promise<boolean> */
  const Pay = (IL.Pay = {
    provider: null,
    PRODUCT: 'influencer_life_full',
    owned: function () { return !IL.CONFIG.paywall || !!IL.Store.meta().license; },
    purchase: function () {
      const done = function (ok) { if (ok) IL.Store.setMeta({ license: { at: Date.now(), product: Pay.PRODUCT } }); return ok; };
      if (Pay.provider && !IL.CONFIG.simulatedPayment) return Pay.provider.purchase(Pay.PRODUCT).then(done);
      return new Promise(function (res) { setTimeout(function () { res(done(true)); }, 900); });
    },
    /* 인앱 상품 구매: 성공하면 G.grantIAP으로 지급 */
    buy: function (productId) {
      const done = function (ok) { return ok ? IL.G.grantIAP(productId) : null; };
      if (Pay.provider && !IL.CONFIG.simulatedPayment) return Pay.provider.purchase(productId).then(done);
      return new Promise(function (res) { setTimeout(function () { res(done(true)); }, 700); });
    },
    restore: function () {
      if (Pay.provider && Pay.provider.restore) return Pay.provider.restore().then(function (ok) { if (ok) IL.Store.setMeta({ license: { at: Date.now(), restored: true } }); return ok; });
      return Promise.resolve(Pay.owned());
    }
  });

  /* ───── 사운드 (WebAudio 합성음, 외부 파일 없음) ───── */
  let ctx = null;
  const Sfx = (IL.Sfx = {
    on: function () { return IL.Store.meta().sound !== false; },
    vibeOn: function () { return IL.Store.meta().vibe !== false; },
    tone: function (freq, dur, type, vol, delay) {
      try {
        if (!Sfx.on()) return;
        const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return;
        ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), gn = ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
        gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(gn); gn.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      } catch (e) { /* 사운드 실패는 무시 */ }
    },
    play: function (name) {
      const T = Sfx.tone;
      if (name === 'tap') T(520, 0.06, 'triangle', 0.04);
      else if (name === 'pop') { T(660, 0.08, 'sine', 0.07); T(880, 0.1, 'sine', 0.06, 0.06); }
      else if (name === 'up') { T(523, 0.1, 'triangle', 0.07); T(659, 0.1, 'triangle', 0.07, 0.09); T(784, 0.16, 'triangle', 0.07, 0.18); }
      else if (name === 'viral') { [523, 659, 784, 1047, 1319].forEach(function (f, i) { T(f, 0.16, 'square', 0.045, i * 0.09); }); }
      else if (name === 'coin') { T(988, 0.07, 'square', 0.04); T(1319, 0.18, 'square', 0.04, 0.07); }
      else if (name === 'bad') { T(220, 0.18, 'sawtooth', 0.05); T(165, 0.28, 'sawtooth', 0.05, 0.14); }
      else if (name === 'notif') { T(880, 0.07, 'sine', 0.05); T(1175, 0.12, 'sine', 0.05, 0.08); }
      else if (name === 'ach') { [659, 784, 988, 1319].forEach(function (f, i) { T(f, 0.14, 'triangle', 0.06, i * 0.08); }); }
      else if (name === 'tick') T(1200, 0.02, 'sine', 0.02);
    },
    vibe: function (ms) { try { if (Sfx.vibeOn() && g.navigator && g.navigator.vibrate) g.navigator.vibrate(ms); } catch (e) { /* 무시 */ } }
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
