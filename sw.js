// Spool Club service worker — fresh drops daily, media cached for speed and offline.
const CACHE = 'spoolclub-v7173';
const SHELL = ['./', './index.html', './icons.js?v=7149','./logo.js?v=6861', './cars.js?v=6813', './cloudsave.js?v=5517', './leaderboard.js?v=5565', './attract.js?v=7173', './polish.js?v=5373', './racefs.js?v=6261', './xbox.js?v=5445', './music.js?v=5805', './physics.js?v=7125','./wheels.js?v=7101', './sfx.js?v=5805', './device.js?v=5373', './store.js?v=6645', './panel.js?v=7173', './pinkslip.js?v=7173', './cycles.js?v=6261', './arcade.js?v=6549', './showroom.js?v=6813', './qr.js?v=6261', './phonejoin.js?v=6261','./nav.js?v=6861','./screens.js?v=7077', './join.html', './watch.html', './trailer.html', './privacy.html', './terms.html', './art/qr-spoolclub.png','./art/logo-primary-alpha.webp','./art/og-storyboard.jpg','./art/storyboard/beat1-night-meet.webp','./art/storyboard/beat2-burnout-launch.webp','./art/storyboard/beat3-orbital-drift.webp','./art/storyboard/beat4-photo-finish.webp','./art/side/roadster2-red.webp?v=6813','./art/nightmeet-backdrop-land.webp?v=6957','./art/nightmeet-backdrop-port.webp?v=6957','./art/crew/mia.webp?v=6957','./art/crew/dex.webp?v=6957','./art/crew/ricky.webp?v=6957','./art/crew/orbital-pilot.webp?v=6957','./art/crew/rider.webp?v=6957', './art/uploaded/white-roadster-rear.webp?v=6957','./art/uploaded/crew-trio.webp?v=6957','./art/crew/rider.webp?v=6957','./art/crew/orbital-pilot.webp?v=6957','./art/nightmeet-backdrop-land.webp?v=6957','./art/nightmeet-backdrop-port.webp?v=6957','./art/uploaded/portrait-attract-a-scene.webp?v=6957','./art/uploaded/portrait-attract-b-scene.webp?v=6957','./art/uploaded/cabinet-scene.webp?v=6957','./art/uploaded/storyboard-scene.webp?v=6957','./manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/icon-144.png'];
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
  var fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/logo.js') || url.pathname.endsWith('/cars.js') || url.pathname.endsWith('/cloudsave.js') /* v3421 cloudsave network-first */ || url.pathname.endsWith('/attract.js') || url.pathname.endsWith('/polish.js') || url.pathname.endsWith('/racefs.js') || url.pathname.endsWith('/xbox.js') || url.pathname.endsWith('/music.js') || url.pathname.endsWith('/physics.js') || url.pathname.endsWith('/sfx.js') || url.pathname.endsWith('/device.js') || url.pathname.endsWith('/store.js') || url.pathname.endsWith('/panel.js') || url.pathname.endsWith('/pinkslip.js') || url.pathname.endsWith('/cycles.js') || url.pathname.endsWith('/arcade.js') || url.pathname.endsWith('/showroom.js') || url.pathname.endsWith('/qr.js') || url.pathname.endsWith('/phonejoin.js') || url.pathname.endsWith('/join.html') || url.pathname.endsWith('/watch.html') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/intro.mp4') || url.pathname.endsWith('/sting.mp4') || url.pathname.endsWith('/nav.js') || url.pathname.endsWith('/screens.js') || url.pathname.endsWith('/wheels.js') || url.pathname.endsWith('/leaderboard.js') || url.pathname.endsWith('/icons.js');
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
