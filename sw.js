// 小账本 · Service Worker（离线可用）
var CACHE = "jizhang-v1";
var ASSETS = [
  "/", "/index.html", "/styles.css", "/app.js", "/payment.js",
  "/data/i18n.js", "/data/categories.js", "/data/store.js",
  "/manifest.webmanifest", "/icons/icon.svg", "/icons/maskable.svg"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      try { var u = new URL(e.request.url); if (u.origin === location.origin) { var c = res.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); } } catch (err) {}
      return res;
    }).catch(function () { return caches.match("/index.html"); });
  }));
});
