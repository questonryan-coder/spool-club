// Spool Club service worker — fresh drops daily, media cached for speed and offline.
const CACHE = 'spoolclub-v197';
const SHELL = ['./', './index.html', './cars.js?v=197', './cloudsave.js?v=197', './leaderboard.js?v=197', './attract.js?v=197', './polish.js?v=197', './racefs.js?v=197', './xbox.js?v=197', './music.js?v=197', './physics.js?v=197', './sfx.js?v=197', './device.js?v=197', './store.js?v=197', './panel.js?v=197', './showroom.js?v=197', './watch.html', './privacy.html', './terms.html', './art/qr-spoolclub.png', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/icon-144.png', './art/hero.jpg'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ if(self.registration.navigationPreload) self.registration.navigationPreload.enable().catch(function(){}); return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  var fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/cars.js') || url.pathname.endsWith('/attract.js') || url.pathname.endsWith('/polish.js') || url.pathname.endsWith('/racefs.js') || url.pathname.endsWith('/xbox.js') || url.pathname.endsWith('/music.js') || url.pathname.endsWith('/physics.js') || url.pathname.endsWith('/sfx.js') || url.pathname.endsWith('/device.js') || url.pathname.endsWith('/store.js') || url.pathname.endsWith('/panel.js') || url.pathname.endsWith('/showroom.js') || url.pathname.endsWith('/watch.html') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/intro.mp4') || url.pathname.endsWith('/sting.mp4');
  if (fresh) {
    // network-first: new drops and updates land immediately; cache is the offline fallback
    e.respondWith(fetch(e.request).then(function(r){
      if (r.ok && r.status!==206) { var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); } return r;
    }).catch(function(){ return caches.match(e.request, {ignoreSearch: true}).then(function(m){ return m || (e.request.mode==='navigate' ? caches.match('./index.html') : Response.error()); }); }));
  } else {
    // cache-first for media: card art, intro video, icons, the cards pack
    // stale-while-revalidate: instant from cache, refreshed art lands next visit
    e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(function(hit){
      var net = fetch(e.request).then(function(r){
        if (r.ok && r.status!==206) { var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); } return r;
      }).catch(function(){ return hit; });
      return hit || net;
    }));
  }
});
