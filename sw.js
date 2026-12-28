// Spool Club service worker — fresh drops daily, media cached for speed and offline.
const CACHE = 'spoolclub-v10002';
const SHELL = ['./', './index.html', './icons.js?v=9903','./logo.js?v=9874', './cars.js?v=9999', './cloudsave.js?v=9848', './ledger.js?v=9848', './prizecounter.js?v=9915', './leaderboard.js?v=7461', './attract.js?v=9939', './polish.js?v=10001', './racefs.js?v=9978', './xbox.js?v=9909', './music.js?v=9867', './physics.js?v=9994','./wheels.js?v=9994','./consequences.js?v=9864','./story/drivers-data.js?v=9899','./soul.js?v=9872','./hazardfx.js?v=9857','./juice.js?v=9995', './tracksfx.js?v=9866', './sfx.js?v=9939', './device.js?v=9894', './store.js?v=9848', './panel.js?v=9848', './pinkslip.js?v=9925', './arcade.js?v=9925', './showroom-boxes.js?v=9994', './showroom.js?v=10000', './qr.js?v=6261', './phonejoin.js?v=9911','./nav.js?v=9925','./fit.js?v=10001','./voice.js?v=9925','./arcade-pack.js?v=9994','./screens.js?v=9978','./striplive.js?v=10002','./share.js?v=9981', './join.html', './watch.html', './privacy.html', './terms.html', './art/qr-spoolclub.png','./art/logo-primary-alpha.webp','./manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/icon-144.png',
  './audio/announcer-kong/staged.mp3','./audio/announcer-kong/ready.mp3','./audio/announcer-kong/green.mp3','./audio/announcer-kong/perfect.mp3','./audio/announcer-kong/youwin.mp3','./audio/announcer-kong/outrun.mp3','./audio/announcer-kong/record.mp3','./audio/announcer-kong/challenger.mp3','./audio/announcer-kong/continueq.mp3','./audio/announcer-kong/champion.mp3','./audio/announcer-kong/standard.mp3','./audio/beds/pits-loop.mp3','./audio/beds/crowd-loop.mp3','./art/kong-victory-dance.webm','./art/kong-victory-dance.mp4']; /* v9840: KONG announcer clips + beds precached with the shell. v7461 lean precache: code+logo+icons only. cycles.js (1.1MB idle engine) and all scene/crew/storyboard art runtime-cache on first use via SWR below — precaching them defeated the v7437 idle-load and cost ~4MB install bandwidth. Duplicates removed. */
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(){}); })); }).then(function(){ return self.skipWaiting(); })); /* v7461 one missing file no longer kills the whole install (addAll is all-or-nothing) */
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
  var fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/logo.js') || url.pathname.endsWith('/cars.js') || url.pathname.endsWith('/cloudsave.js') /* v3421 cloudsave network-first */ || url.pathname.endsWith('/attract.js') || url.pathname.endsWith('/polish.js') || url.pathname.endsWith('/racefs.js') || url.pathname.endsWith('/xbox.js') || url.pathname.endsWith('/music.js') || url.pathname.endsWith('/physics.js') || url.pathname.endsWith('/sfx.js') || url.pathname.endsWith('/tracksfx.js') || url.pathname.endsWith('/device.js') || url.pathname.endsWith('/store.js') || url.pathname.endsWith('/panel.js') || url.pathname.endsWith('/pinkslip.js') || url.pathname.endsWith('/cycles.js') || url.pathname.endsWith('/arcade.js') || url.pathname.endsWith('/showroom.js') || url.pathname.endsWith('/showroom-boxes.js') || url.pathname.endsWith('/qr.js') || url.pathname.endsWith('/phonejoin.js') || url.pathname.endsWith('/join.html') || url.pathname.endsWith('/watch.html') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/intro.mp4') || url.pathname.endsWith('/sting.mp4') || url.pathname.endsWith('/nav.js') || url.pathname.endsWith('/screens.js') || url.pathname.endsWith('/wheels.js') || url.pathname.endsWith('/consequences.js') || url.pathname.endsWith('/soul.js') || url.pathname.endsWith('/drivers-data.js') || url.pathname.endsWith('/leaderboard.js') || url.pathname.endsWith('/icons.js') || url.pathname.endsWith('/fit.js') || url.pathname.endsWith('/voice.js') || url.pathname.endsWith('/arcade-pack.js') || url.pathname.endsWith('/striplive.js') || url.pathname.endsWith('/share.js');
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
