/* لوحة أسعار المنيو — service worker
   network-first عشان أي تعديل يبان فورًا، والكاش بديل وقت ما النت يقطع. */
var CACHE = 'quds-menu-panel-v1';
var CORE = ['./k7m2p9x.html', './panel-manifest.json', './26-icon-192.png', './27-icon-512.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(new Request(u, {cache:'reload'})).catch(function(){}); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k !== CACHE && k.indexOf('quds-menu-panel-') === 0) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/quds-menu/') < 0) return;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function(){}); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match('./k7m2p9x.html'); });
    })
  );
});
