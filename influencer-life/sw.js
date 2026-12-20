/* 서비스 워커 — 오프라인에서도 실행되도록 앱 셸을 캐시한다. 배포 시 CACHE 버전을 올리면 갱신된다. */
const CACHE = 'influencer-life-v3.1.0';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/config.js', 'js/main.js',
  'js/core/util.js', 'js/core/store.js', 'js/core/img.js', 'js/core/engine.js', 'js/core/services.js',
  'js/data/base.js', 'js/data/contents.js', 'js/data/comments.js', 'js/data/events.js', 'js/data/world.js', 'js/data/live.js', 'js/data/meta.js', 'js/data/extra.js', 'js/core/extra.js', 'js/core/fun.js', 'js/core/world.js', 'js/data/npc.js', 'js/ui/scenes.js', 'js/ui/extra.js',
  'js/ui/icons.js', 'js/ui/core.js', 'js/ui/setup.js', 'js/ui/tabs.js', 'js/ui/pages.js', 'js/ui/live.js', 'js/ui/popups.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  /* 네트워크 우선, 실패하면 캐시 */
  e.respondWith(fetch(e.request).then(function (res) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
