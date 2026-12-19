/* 저장 모듈 — 로컬 저장 우선. 서버 저장으로 교체하려면 adapter만 바꾸면 된다. */
(function (g) {
  const IL = (g.IL = g.IL || {});
  const KEY = 'influencer-life/save/v1';
  const BAK = 'influencer-life/save/v1.bak';
  const META = 'influencer-life/meta/v1';
  const mem = {};
  const ls = (function () { try { const t = g.localStorage; t.setItem('__il', '1'); t.removeItem('__il'); return t; } catch (e) { return null; } })();

  /* adapter: get/set/del 세 가지만 구현하면 다른 저장소로 교체 가능 */
  const localAdapter = {
    get: function (k) { return ls ? ls.getItem(k) : (mem[k] || null); },
    set: function (k, v) { if (ls) ls.setItem(k, v); else mem[k] = v; },
    del: function (k) { if (ls) ls.removeItem(k); else delete mem[k]; }
  };
  const Store = (IL.Store = { adapter: localAdapter, VERSION: 1 });

  Store.save = function (state) {
    try {
      state.savedAt = Date.now();
      const json = JSON.stringify(state);
      const prev = Store.adapter.get(KEY);
      if (prev) { try { Store.adapter.set(BAK, prev); } catch (e) { /* 용량 부족 시 백업 생략 */ } }
      Store.adapter.set(KEY, json);
      return true;
    } catch (e) {
      try { Store.adapter.del(BAK); Store.adapter.set(KEY, JSON.stringify(state)); return true; } catch (e2) { return false; }
    }
  };
  function parse(raw) { if (!raw) return null; try { const s = JSON.parse(raw); return s && s.v === Store.VERSION && s.profile ? s : null; } catch (e) { return null; } }
  Store.load = function () { return parse(Store.adapter.get(KEY)) || parse(Store.adapter.get(BAK)); };
  Store.clear = function () { Store.adapter.del(KEY); Store.adapter.del(BAK); };
  Store.exportText = function () { return Store.adapter.get(KEY) || ''; };
  Store.importText = function (txt) { const s = parse(txt); if (!s) return false; Store.adapter.set(KEY, txt); return true; };
  /* 세이브와 무관하게 유지되는 메타 정보(구매 여부, 설정, 본 엔딩) */
  Store.meta = function () { try { return JSON.parse(Store.adapter.get(META)) || {}; } catch (e) { return {}; } };
  Store.setMeta = function (patch) { const m = Object.assign(Store.meta(), patch); try { Store.adapter.set(META, JSON.stringify(m)); } catch (e) { /* 무시 */ } return m; };
})(typeof globalThis !== 'undefined' ? globalThis : window);
