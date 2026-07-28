/* Nine & Three-Quarters — service worker (offline app shell, cache-first). */
var CACHE = 'hogwarts-companion-v1';
var ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/fonts.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./assets/fonts/bodoni-moda-400-italic.woff2",
  "./assets/fonts/bodoni-moda-400-normal.woff2",
  "./assets/fonts/bodoni-moda-500-normal.woff2",
  "./assets/fonts/bodoni-moda-700-normal.woff2",
  "./assets/fonts/bodoni-moda-900-normal.woff2",
  "./assets/fonts/caveat-400-normal.woff2",
  "./assets/fonts/caveat-500-normal.woff2",
  "./assets/fonts/caveat-600-normal.woff2",
  "./assets/fonts/cinzel-400-normal.woff2",
  "./assets/fonts/cinzel-500-normal.woff2",
  "./assets/fonts/cinzel-600-normal.woff2",
  "./assets/fonts/cinzel-700-normal.woff2",
  "./assets/fonts/cinzel-900-normal.woff2",
  "./assets/fonts/cormorant-garamond-300-italic.woff2",
  "./assets/fonts/cormorant-garamond-300-normal.woff2",
  "./assets/fonts/cormorant-garamond-400-italic.woff2",
  "./assets/fonts/cormorant-garamond-400-normal.woff2",
  "./assets/fonts/cormorant-garamond-500-italic.woff2",
  "./assets/fonts/cormorant-garamond-500-normal.woff2",
  "./assets/fonts/cormorant-garamond-600-normal.woff2",
  "./assets/fonts/eb-garamond-400-italic.woff2",
  "./assets/fonts/eb-garamond-400-normal.woff2",
  "./assets/fonts/eb-garamond-500-normal.woff2",
  "./assets/img/castle-a.jpg",
  "./assets/img/castle-b.jpg",
  "./assets/img/harbor.jpg",
  "./assets/img/london.jpg",
  "./assets/img/paris.jpg"
];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  if(req.mode === 'navigate'){
    e.respondWith(
      fetch(req).catch(function(){ return caches.match('./index.html').then(function(r){ return r || caches.match('./'); }); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(cached){
      if(cached) return cached;
      return fetch(req).then(function(res){
        if(res && res.status === 200 && res.type === 'basic'){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function(){ return cached; });
    })
  );
});
