// Offline support: sounds and icons are kept after first use; pages and scripts prefer the network so updates arrive.
var CACHE = "five-string-v1";
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  var keep = /\/snd\/|\.png$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(function (cache) {
    if (keep) {
      return cache.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res.ok) cache.put(req, res.clone()); return res; });
      });
    }
    return fetch(req).then(function (res) { if (res.ok) cache.put(req, res.clone()); return res; })
      .catch(function () { return cache.match(req, { ignoreSearch: true }).then(function (hit) { return hit || cache.match("index.html"); }); });
  }));
});
