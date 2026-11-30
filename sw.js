/* Nine & Three-Quarters — service worker.
   Bump VERSION on every release: a new name makes phones install the new files and drop the old cache.
   Pages: network first, cache fallback. Code (js/css/json): served from cache, refreshed in the background.
   Fonts and images: cache first. Everything in SHELL is stored on first visit, so the app works with no signal. */
var VERSION = 'n34-v2.2.0';
var SHELL = [
  './', './index.html', './assets/app.js?v=2.2.0', './assets/data.js?v=2.2.0', './assets/app.css?v=2.2.0', './manifest.webmanifest', './assets/img/credits.json?v=2.2.0',
  './assets/barrier3d.js?v=2.2.0', './assets/vendor/three-0.160.0.module.min.js', './assets/barrier/brick-color.webp?v=2.2.0', './assets/barrier/brick-normal.webp?v=2.2.0', './assets/barrier/brick-rough.webp?v=2.2.0',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png',
  './assets/fonts/almendra-400-normal.woff2', './assets/fonts/almendra-400-italic.woff2', './assets/fonts/almendra-700-normal.woff2',
  './assets/fonts/crimson-pro-400-normal.woff2', './assets/fonts/crimson-pro-400-italic.woff2', './assets/fonts/crimson-pro-500-normal.woff2',
  './assets/fonts/crimson-pro-600-normal.woff2', './assets/fonts/homemade-apple-400-normal.woff2'
];
/* Pictures to keep for offline use, read from credits.json: every thumbnail (the Gallery grid and the stop
   photos), plus the mid-size copy each page shows. Full-size pictures (the viewer) are kept once they've been opened. */
function pictures() {
  return fetch('./assets/img/credits.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var out = [];
    Object.keys(j.slots).forEach(function (id) {
      var s = j.slots[id], k = s.pick && s[s.pick] ? s.pick : s.photo ? 'photo' : s.art ? 'art' : null;
      ['photo', 'art'].forEach(function (x) { if (s[x]) { out.push('./' + s[x].thumb); if (s[x].grid) out.push('./' + s[x].grid); } });
      if (k) out.push('./' + s[k].mid);
    });
    return out;
  }).catch(function () { return []; });
}
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(function (c) {
    // cache:'reload' = ask the server, not the browser's 10-minute HTTP cache, so an update is never built from stale files
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(pictures).then(function (list) {
      // one failed picture must not block the install
      return Promise.all(list.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== VERSION) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) { if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); } return res; }
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) { return put(new Request('./index.html'), r); }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  if (/\.(js|css|webmanifest|json)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { return put(req, r); }).catch(function () { return hit; });
      return hit || net;
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req).then(function (r) { return put(req, r); }); }));
});
