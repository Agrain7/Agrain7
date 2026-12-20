/* 게시물 사진 저장소 — 기기 안(IndexedDB)에만 보관한다. 세이브 본문을 가볍게 유지하기 위해 분리.
   IndexedDB를 쓸 수 없는 환경에서는 메모리에만 두고, 앱을 다시 열면 사진 없이 표시된다. */
(function (g) {
  const IL = (g.IL = g.IL || {});
  const Img = (IL.Img = { cache: {}, db: null });
  const STORE = 'img';
  Img.ready = new Promise(function (res) {
    try {
      const rq = g.indexedDB.open('influencer-life', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(STORE); };
      rq.onerror = function () { res(false); };
      rq.onsuccess = function () {
        Img.db = rq.result;
        try {
          const cur = Img.db.transaction(STORE).objectStore(STORE).openCursor();
          cur.onsuccess = function () { const c = cur.result; if (c) { Img.cache[c.key] = c.value; c.continue(); } else res(true); };
          cur.onerror = function () { res(false); };
        } catch (e) { res(false); }
      };
    } catch (e) { res(false); }
  });
  function tx(fn) { try { if (Img.db) fn(Img.db.transaction(STORE, 'readwrite').objectStore(STORE)); } catch (e) { /* 저장 실패 시 메모리만 사용 */ } }
  Img.put = function (id, url) { Img.cache[id] = url; tx(function (s) { s.put(url, id); }); };
  Img.get = function (id) { return Img.cache[id] || null; };
  Img.del = function (id) { delete Img.cache[id]; tx(function (s) { s.delete(id); }); };
  Img.clear = function () { Img.cache = {}; tx(function (s) { s.clear(); }); };
  /* 남아 있는 게시물에 속하지 않는 사진 정리 */
  Img.prune = function (keepIds) { Object.keys(Img.cache).forEach(function (k) { if (keepIds.indexOf(k) < 0) Img.del(k); }); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
