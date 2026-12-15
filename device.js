// Spool Club v132 device polish: phone / laptop / TV remote / watch / car guard.
// Standalone. Writes ONLY its own keys (spoolclub_device_*). Never touches
// balance, garage, streak, save, or leaderboard data.
(function(){
"use strict";
var Q={}; try{new URLSearchParams(location.search).forEach(function(v,k){Q[k]=v;});}catch(e){}
var UA=(navigator.userAgent||"").toLowerCase();
var coarse=false; try{coarse=matchMedia("(pointer:coarse)").matches;}catch(e){}
var isTV=Q.tv==="1"||Q.device==="tv"||/smart-tv|smarttv|hbbtv|netcast|web0s|tizen|appletv|googletv|android tv|fire tv|aftt|aftm/.test(UA);
var isCar=Q.car==="1"||Q.device==="car"||/carplay|android auto|automotive/.test(UA);
var isPhone=coarse&&Math.min(screen.width||999,screen.height||999)<820;
function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function el(id){return document.getElementById(id);}

// ---------- tuned haptics: scale + cap + coalesce, respect a11y toggle ----------
var rawVibrate=navigator.vibrate?navigator.vibrate.bind(navigator):null;
var lastBuzz=0;
function tunePattern(p){
 var arr=Array.isArray(p)?p.slice():[p];
 return arr.map(function(v,i){v=+v||0;return i%2?Math.min(v,60):Math.max(4,Math.min(90,Math.round(v*0.8)));});
}
function buzz(p){
 if(!rawVibrate)return false;
 try{if(window.__a11y&&window.__a11y().haptics===false)return false;}catch(e){}
 var now=Date.now(); if(now-lastBuzz<45)return false; lastBuzz=now;
 try{return rawVibrate(tunePattern(p));}catch(e){return false;}
}
if(rawVibrate){try{navigator.vibrate=function(p){return buzz(p);};}catch(e){}}

// ---------- styles: thumb zone, TV focus, banners, car guard ----------
var st=document.createElement("style");
st.textContent=[
"body.dev-phone.race-fs #drag-body{padding-bottom:max(12px,env(safe-area-inset-bottom))!important}",
"@media (orientation:portrait) and (pointer:coarse){body.race-fs #drag-body{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)!important}body.race-fs #drag-btn{min-height:104px!important;border-radius:24px!important}body.race-fs #nos-btn{min-height:104px!important}}",
"@media (pointer:coarse){body:not(.dev-kb) #dev-keys,body:not(.dev-kb) #dev-keys-panel{display:none!important}}",
"body.race-fs #dev-banner{display:none!important}",
"@media (pointer:coarse){#drag-btn{touch-action:manipulation;-webkit-tap-highlight-color:transparent}}",
"body.dev-hz120 #drag-scene canvas,body.dev-hz120 .race-card{will-change:transform}",
"body.dev-tv{font-size:19px}body.dev-tv :focus{outline:4px solid #f5c542!important;outline-offset:3px;border-radius:10px}",
"#dev-banner{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:120;background:#11161f;border:1px solid #f5c542;border-radius:16px;padding:14px;color:#eef2f8;display:none;box-shadow:0 18px 50px rgba(0,0,0,.55)}",
"#dev-banner button{min-height:46px;border-radius:11px;font-weight:900;padding:8px 14px;cursor:pointer}",
"#dev-keys{position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:110;background:#0d1015;border:1px solid #2a3038;color:#8a93a3;border-radius:10px;min-height:44px;padding:6px 12px;cursor:pointer;font-weight:800}",
"#dev-keys-panel{position:fixed;right:12px;bottom:66px;z-index:121;background:#11161f;border:1px solid #f5c542;border-radius:16px;padding:16px;color:#eef2f8;display:none;max-width:320px}",
"#dev-keys-panel button{min-height:46px;border-radius:11px;font-weight:900;padding:8px 12px;cursor:pointer;margin:4px 0;width:100%}",
"#dev-car{position:fixed;inset:0;z-index:200;background:#05070d;color:#eef2f8;display:none;align-items:center;justify-content:center;text-align:center;padding:24px}",
"#dev-car button{min-height:56px;border-radius:14px;font-weight:900;padding:12px 20px;cursor:pointer;margin:6px}"
].join("\n");
document.head.appendChild(st);

// ---------- high-refresh smoothness: measure real rAF rate ----------
var hz=60,hzFrames=0,hzStart=0;
function measureHz(t){
 if(!hzStart)hzStart=t; hzFrames++;
 if(t-hzStart<1000){requestAnimationFrame(measureHz);return;}
 hz=Math.round(hzFrames*1000/(t-hzStart));
 if(hz>=100)document.body.classList.add("dev-hz120");
 document.body.dataset.refreshHz=String(hz);
}
try{requestAnimationFrame(measureHz);}catch(e){}

// ---------- key remapping (laptop) ----------
var keys=lsGet("spoolclub_device_keys",{shift:"Space",nos:"KeyN"});
if(!keys.shift)keys.shift="Space"; if(!keys.nos)keys.nos="KeyN";
var capturing=null;
function press(id){var b=el(id);if(b&&b.style.display!=="none"){b.click();return true;}return false;}
document.addEventListener("keydown",function(e){
 document.body.classList.add("dev-kb");
 var tag=(e.target&&e.target.tagName)||"";
 if(/INPUT|SELECT|TEXTAREA/.test(tag))return;
 if(capturing){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code!=="Escape"){keys[capturing]=e.code;lsSet("spoolclub_device_keys",keys);}
  capturing=null;paintKeys();return;
 }
 if(isCar&&!carParked)return;
 // Custom keys only; defaults stay with racefs/index handlers (no double-fire).
 if(e.code===keys.shift&&keys.shift!=="Space"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press("drag-btn");}
 else if(e.code===keys.nos&&keys.nos!=="KeyN"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press("nos-btn");}
},true);
var keysBtn,keysPanel;
function paintKeys(){
 if(!keysPanel)return;
 keysPanel.innerHTML="<b>⌨ Race keys</b><div style='color:#8a93a3;font-size:13px;margin:6px 0'>Tap a row, then press the new key. Esc cancels.</div>"+
 "<button data-k='shift'>SHIFT — "+keys.shift+"</button><button data-k='nos'>NITROUS — "+keys.nos+"</button>"+
 "<button data-k='reset'>Reset Space / N</button><div style='color:#8a93a3;font-size:12px'>Display "+hz+" Hz detected</div>";
 keysPanel.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){
  var k=b.getAttribute("data-k");
  if(k==="reset"){keys={shift:"Space",nos:"KeyN"};lsSet("spoolclub_device_keys",keys);paintKeys();}
  else{capturing=k;b.textContent="Press a key…";}
 });});
}

// ---------- install prompt (phone): after engagement, dismissible ----------
var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){deferred=e;maybeInstall();});
window.addEventListener("appinstalled",function(){hideBanner();lsSet("spoolclub_device_installed",true);});
var visits=lsGet("spoolclub_device_visits",0)+1;lsSet("spoolclub_device_visits",visits);
var banner;
function hideBanner(){if(banner)banner.style.display="none";}
function maybeInstall(){
 if(!banner||lsGet("spoolclub_device_install_dismissed",false)||lsGet("spoolclub_device_installed",false))return;
 var standalone=false;try{standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;}catch(e){}
 if(standalone||visits<2)return;
 var ios=/iphone|ipad|ipod/.test(UA);
 if(!deferred&&!ios)return;
 banner.innerHTML="<b>📲 Put Spool Club on your home screen</b><div style='color:#aeb8c6;margin:6px 0'>Full-screen racing, offline garage, one tap to the Daily Drop.</div>"+
 (ios?"<div>Share → <b>Add to Home Screen</b></div>":"<button id='dev-install-go' style='background:#f5c542;border:0'>Install</button>")+
 " <button id='dev-install-no' style='background:none;border:1px solid #2a3038;color:#aeb8c6'>Not now</button>";
 banner.style.display="block";
 var go=el("dev-install-go"),no=el("dev-install-no");
 if(go)go.addEventListener("click",function(){hideBanner();if(deferred){deferred.prompt();deferred=null;}});
 if(no)no.addEventListener("click",function(){lsSet("spoolclub_device_install_dismissed",true);hideBanner();});
}

// ---------- TV remote D-pad ----------
function focusables(){
 return Array.prototype.slice.call(document.querySelectorAll("button,a[href],select,input,[tabindex]"))
  .filter(function(n){return n.offsetParent!==null&&!n.disabled&&n.style.display!=="none";});
}
function moveFocus(dir){
 var list=focusables();if(!list.length)return;
 var cur=document.activeElement,i=list.indexOf(cur);
 if(i<0){list[0].focus();return;}
 var r=cur.getBoundingClientRect(),best=null,bestScore=1e18;
 list.forEach(function(n){if(n===cur)return;var q=n.getBoundingClientRect();
  var dx=(q.left+q.width/2)-(r.left+r.width/2),dy=(q.top+q.height/2)-(r.top+r.height/2);
  var primary=dir==="right"?dx:dir==="left"?-dx:dir==="down"?dy:-dy;
  var cross=Math.abs(dir==="left"||dir==="right"?dy:dx);
  if(primary>8){var score=primary+cross*2.2;if(score<bestScore){bestScore=score;best=n;}}});
 if(best){best.focus();best.scrollIntoView({block:"nearest",behavior:"smooth"});}
}
document.addEventListener("keydown",function(e){
 if(!isTV)return;
 var map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
 if(map[e.key]&&!document.body.classList.contains("race-fs")){e.preventDefault();moveFocus(map[e.key]);}
 else if(e.key==="Enter"&&document.activeElement&&document.activeElement!==document.body){/* native click */}
 else if(e.key==="Backspace"||e.key==="BrowserBack"||e.keyCode===461){e.preventDefault();document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true}));}
});

// ---------- car parked attract-only guard ----------
var carParked=false,carOverlay;
function setCarLocked(locked){
 if(carOverlay)carOverlay.style.display=locked?"flex":"none";
 document.body.classList.toggle("dev-car-locked",locked);
}
document.addEventListener("click",function(e){
 if(isCar&&!carParked&&e.target&&e.target.closest&&e.target.closest("#drag-btn,#nos-btn,#fs-toggle")){
  e.preventDefault();e.stopImmediatePropagation();setCarLocked(true);
 }
},true);
function watchSpeed(){
 if(!navigator.geolocation||!navigator.geolocation.watchPosition)return;
 navigator.geolocation.watchPosition(function(pos){
  var s=pos&&pos.coords&&pos.coords.speed; // m/s, may be null
  if(typeof s==="number"&&s>2.2){carParked=false;setCarLocked(true);} // >~5 mph: locked
 },function(){},{enableHighAccuracy:false,maximumAge:5000});
}

function boot(){
 if(isPhone)document.body.classList.add("dev-phone");
 if(isTV){document.body.classList.add("dev-tv","tv-mode");}
 banner=document.createElement("div");banner.id="dev-banner";document.body.appendChild(banner);
 if(!isTV&&!isCar){
  keysBtn=document.createElement("button");keysBtn.id="dev-keys";keysBtn.type="button";keysBtn.textContent="⌨ Keys";
  keysPanel=document.createElement("div");keysPanel.id="dev-keys-panel";
  keysBtn.addEventListener("click",function(){paintKeys();keysPanel.style.display=keysPanel.style.display==="block"?"none":"block";});
  document.body.appendChild(keysBtn);document.body.appendChild(keysPanel);
 }
 if(isCar){
  carOverlay=document.createElement("div");carOverlay.id="dev-car";
  carOverlay.innerHTML="<div><div style='font-size:44px'>🅿️</div><h1 style='margin:8px 0'>Parked only</h1>"+
  "<p style='color:#aeb8c6;max-width:520px'>Spool Club in a car is attract mode only — never playable while driving.</p>"+
  "<button id='dev-car-attract' style='background:#f5c542;border:0'>▶ Watch attract mode</button>"+
  "<button id='dev-car-parked' style='background:none;border:1px solid #f5c542;color:#f5c542'>I'm parked — unlock</button></div>";
  document.body.appendChild(carOverlay);setCarLocked(true);watchSpeed();
  el("dev-car-attract").addEventListener("click",function(){location.search="?kiosk=1&car=1";});
  el("dev-car-parked").addEventListener("click",function(){carParked=true;setCarLocked(false);});
 }
 setTimeout(maybeInstall,2500);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.__spoolDevice={version:143,buzz:buzz,tunePattern:tunePattern,
 state:function(){return{phone:isPhone,tv:isTV,car:isCar,carParked:carParked,hz:hz,keys:{shift:keys.shift,nos:keys.nos},visits:visits};},
 moveFocus:moveFocus,setCarLocked:setCarLocked};
})();
