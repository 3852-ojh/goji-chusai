/* 塞上红杞 · PWA Service Worker
   只缓存图标与 manifest（体积小）；页面本体约 60MB，全部走网络，
   避免手机上预缓存失败或占满存储。
   有 fetch 处理器，Chrome 才认「可安装到主屏幕」。 */
var CACHE = 'goji-shell-v1';
var ASSETS = [
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/icon-180.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (ASSETS.some(function (a) { return url.pathname.endsWith(a.replace('./', '/')); })) {
    e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
  }
  /* 其余请求（含页面本体）交给浏览器默认行为 */
});
