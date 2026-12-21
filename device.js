// Spool Club v144 device polish (v132; phone race = classic pre-v126 layout): phone / laptop / TV remote / watch / car guard.
// Standalone. Writes ONLY its own keys (spoolclub_device_*). Never touches
// balance, garage, streak, save, or leaderboard data.
(function(){
"use strict";
var Q={}; try{new URLSearchParams(location.search).forEach(function(v,k){Q[k]=v;});}catch(e){}
var UA=(navigator.userAgent||"").toLowerCase();
var coarse=false; try{coarse=matchMedia("(pointer:coarse)").matches;}catch(e){}
var isTV=Q.tv==="1"||Q.device==="tv"||Q.xbox==="1"||Q.console==="1"||/smart-tv|smarttv|hbbtv|netcast|web0s|tizen|appletv|googletv|android tv|fire tv|aftt|aftm|xbox/.test(UA);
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
"@media (pointer:coarse){#fs-hint{display:none!important}}",
"@media (pointer:coarse){body:not(.dev-kb) #dev-keys,body:not(.dev-kb) #dev-keys-panel{display:none!important}}",
"body.race-fs #dev-banner,body.race-live #dev-banner,body.race-running #dev-banner,body.race-result #dev-banner{display:none!important} /* v4821 install banner never returns over result slip/deck */",
"body.race-live #dev-keys-panel,body.race-running #dev-keys-panel,body.race-result #dev-keys-panel,body.race-fs #dev-keys-panel{display:none!important} /* v4893 nothing blocks: keys panel never covers staging/pass/result slip, returns after */",
"body.race-running #dev-keys,body.race-fs:not(.race-result) #dev-keys{display:none!important} /* v4965 keys button never over deck during pass/fs, corner returns at result */",
"@media (pointer:coarse){#drag-btn{touch-action:manipulation;-webkit-tap-highlight-color:transparent}}",
"body.dev-hz120 #drag-scene canvas,body.dev-hz120 .race-card{will-change:transform}",
"body.dev-tv{font-size:19px}body.dev-tv :focus{outline:4px solid #f5c542!important;outline-offset:3px;border-radius:10px}",
"#dev-banner{position:fixed;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 24px));box-sizing:border-box;bottom:max(12px,env(safe-area-inset-bottom));z-index:120;background:rgba(17,22,31,.78) /* v4821 install banner translucent slim */;border:1px solid rgba(245,197,66,.65);border-radius:16px;padding:10px 14px;color:#eef2f8;display:none;box-shadow:0 4px 12px rgba(0,0,0,.28) /* v5373 banner shadow slim */}",
"#dev-banner button{min-height:46px;border-radius:11px;font-weight:900;padding:8px 14px;cursor:pointer}",
"#dev-keys{position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:110;background:rgba(13,16,21,.62) /* v4821 keys ghost */;border:1px solid #2a3038;color:#8a93a3;border-radius:10px;min-height:44px;padding:6px 12px;cursor:pointer;font-weight:800}",
"#dev-keys-panel{position:fixed;right:12px;bottom:66px;z-index:121;background:rgba(17,22,31,.72) /* v4893 keys panel translucent slim */;border:1px solid #f5c542;border-radius:16px;padding:16px;color:#eef2f8;display:none;max-width:min(92vw,360px);max-height:82dvh;overflow:auto}",
"#dev-keys-panel button{min-height:46px;border-radius:11px;font-weight:900;padding:8px 12px;cursor:pointer;margin:4px 0;width:100%}",
"#dev-car{position:fixed;inset:0;z-index:200;background:rgba(5,7,13,.82) /* v5109 car lock translucent slim, strip shows through, safety read kept */;color:#eef2f8;display:none;align-items:center;justify-content:center;text-align:center;padding:24px}",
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

// ---------- key remapping (PC/laptop + arcade box) v158 ----------
// 4-button law: SELECT UP / SELECT DOWN / SHIFT / NITROUS + START/BACK.
// Every action rebindable; defaults + always-on arcade-box alternates below.
var KEY_DEFAULTS={up:"ArrowUp",down:"ArrowDown",shift:"Space",nos:"KeyN",start:"Enter",back:"Escape"};
var KEY_ALTS={up:["KeyW"],down:["KeyS"],shift:["ShiftLeft","ShiftRight","KeyQ"],nos:["ArrowRight","KeyA"],start:["NumpadEnter"],back:["Backspace"]};
// $45 Etsy 4-button keypad fixed keys A/S/Q/W work out of the box:
// W=SELECT UP, S=SELECT DOWN, Q=SHIFT (top), A=NITROUS (below Q) — mirrors panel.
var KEY_LABELS={up:"▲ SELECT UP",down:"▼ SELECT DOWN",shift:"⬆ SHIFT",nos:"🔥 NITROUS",start:"▶ START",back:"◀ BACK"};
var keys=lsGet("spoolclub_device_keys",{});
Object.keys(KEY_DEFAULTS).forEach(function(a){ if(!keys[a]||typeof keys[a]!=="string") keys[a]=KEY_DEFAULTS[a]; });
var capturing=null,keyMsg="";
function keyName(c){ return {Space:"Space",ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→",ShiftLeft:"Shift (L)",ShiftRight:"Shift (R)",Enter:"Enter",NumpadEnter:"Enter (pad)",Escape:"Esc",Backspace:"Backspace"}[c]||c.replace(/^Key/,"").replace(/^Digit/,"").replace(/^Numpad/,"Pad "); }
function actionFor(code){
 // primary bindings win over alternates; ArrowUp during race = SHIFT (prompt law)
 var live=document.body.classList.contains("race-live");
 if(live&&code==="ArrowUp"&&keys.up==="ArrowUp") return "shift";
 var acts=Object.keys(KEY_DEFAULTS);
 for(var i=0;i<acts.length;i++) if(keys[acts[i]]===code) return acts[i];
 for(var j=0;j<acts.length;j++) if(KEY_ALTS[acts[j]].indexOf(code)>=0) return acts[j];
 return null;
}
function setKey(action,code){
 if(!KEY_DEFAULTS[action]||!code) return {ok:false,msg:"Unknown action"};
 if(code==="Tab"||/^F\d+$/.test(code)||code.indexOf("Meta")===0) return {ok:false,msg:keyName(code)+" is reserved by the browser — pick another key."};
 var acts=Object.keys(KEY_DEFAULTS);
 for(var i=0;i<acts.length;i++){ var a=acts[i];
  if(a!==action&&keys[a]===code) return {ok:false,msg:keyName(code)+" already runs "+KEY_LABELS[a]+" — rebind that first, or pick another key."};
 }
 keys[action]=code; lsSet("spoolclub_device_keys",keys);
 return {ok:true,msg:KEY_LABELS[action]+" → "+keyName(code)};
}
function resetKeys(){ keys=JSON.parse(JSON.stringify(KEY_DEFAULTS)); lsSet("spoolclub_device_keys",keys); keyMsg="Defaults restored."; paintKeys(); }
function press(id){var b=el(id);if(b&&b.style.display!=="none"){b.click();return true;}return false;}
function deckInView(){ var db=el("drag-body"); if(!db) return false; var r=db.getBoundingClientRect(); return r.bottom>0&&r.top<window.innerHeight; }
function selectMove(dir){
 var list=focusables().filter(function(n){return n.id!=="dev-keys";});
 if(!list.length)return;
 var i=list.indexOf(document.activeElement);
 var n=list[(i+dir+list.length)%list.length]||list[0];
 try{n.focus({preventScroll:true});}catch(_){n.focus();}
 if(n.id!=="global-back")n.scrollIntoView({block:"nearest",behavior:"smooth"}); /* v8685 */
}
function doAction(act,e){
 var live=document.body.classList.contains("race-live");
 if(act==="up"||act==="down"){ if(!live) selectMove(act==="up"?-1:1); else if(window.__spoolDecision) window.__spoolDecision(act); return true; } /* v9894 item-1 rider + wiring: while race-live, SELECT (up/down) can ONLY reach the streak decision — never menu navigation, never an exit. __spoolDecision self-gates (racing + a live decision), so staging keeps the old dead-key behavior. */
 if(act==="shift"){ if(live||deckInView()) press("drag-btn"); return true; }
 if(act==="nos"){ if(live||deckInView()) press("nos-btn"); return true; }
 if(act==="start"){ var rm=el("rematch-btn"),b=el("drag-btn");
   if(rm&&rm.offsetParent!==null) rm.click();
   else if(b&&/STAGE IT|RACE AGAIN/.test(b.textContent||"")&&deckInView()) b.click();
   else if(document.activeElement&&document.activeElement!==document.body) document.activeElement.click();
   return true; }
 if(act==="back"){ if(window.__spoolBack)window.__spoolBack(); /* v8685 one central BACK: overlay > attract > popout > race > previous screen */
   else { var fx=el("fs-exit"); if(fx&&fx.offsetParent!==null) fx.click(); }
   return true; }
 return false;
}
document.addEventListener("keydown",function(e){
 document.body.classList.add("dev-kb");
 if(e.__spoolSynthetic) return;
 var tag=(e.target&&e.target.tagName)||"";
 if(/INPUT|SELECT|TEXTAREA/.test(tag))return;
 if(capturing){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code!=="Escape"){ var r=setKey(capturing,e.code); keyMsg=r.msg; }
  capturing=null;paintKeys();return;
 }
 if(isCar&&!carParked)return;
 var act=actionFor(e.code);
 if(!act) return;
 // SELECT arrows in menus: only claim when a keyboard user is navigating
 // (focus in page) or race deck visible — never hijack plain page scroll cold.
 if((act==="up"||act==="down")&&!document.body.classList.contains("race-live")
    &&(document.activeElement===document.body||!document.activeElement)
    &&!deckInView()) return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!e.repeat) doAction(act,e);
},true);
var keysBtn,keysPanel;
function paintKeys(){
 if(!keysPanel)return;
 var rows=Object.keys(KEY_DEFAULTS).map(function(a){
  var alts=KEY_ALTS[a].map(keyName).join(" / ");
  return "<button data-k='"+a+"' style='text-align:left'>"+KEY_LABELS[a]+" — <b>"+keyName(keys[a])+"</b> <span style='color:#8a93a3;font-weight:600;font-size:12px'>also "+alts+"</span></button>";
 }).join("");
 keysPanel.innerHTML="<b>⌨ Controls — PC keys & arcade box</b>"+
 "<div style='color:#8a93a3;font-size:13px;margin:6px 0'>Tap a row, then press the new key. Esc cancels. Saved on this device + in your save code / cloud save.</div>"+
 rows+
 "<button data-k='reset'>Reset to defaults (↑ ↓ · Space · N · Enter · Esc)</button>"+
 "<div style='color:#f5c542;font-size:13px;min-height:18px'>"+keyMsg+"</div>"+
 "<div style='color:#8a93a3;font-size:12px'>Arcade box A/S/Q/W works as-is: W/S select, Q shift, A nitrous. Display "+hz+" Hz detected</div>";
 keysPanel.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){
  var k=b.getAttribute("data-k");
  if(k==="reset") resetKeys();
  else{capturing=k;keyMsg="";b.textContent="Press a key for "+KEY_LABELS[k]+"… (Esc cancels)";}
 });});
}
window.__spoolKeys={defaults:KEY_DEFAULTS,alts:KEY_ALTS,bindings:function(){return JSON.parse(JSON.stringify(keys));},
 set:setKey,reset:resetKeys,actionFor:actionFor,keyName:keyName};

// ---------- install prompt (phone): after engagement, dismissible ----------
var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){deferred=e;maybeInstall();});
window.addEventListener("appinstalled",function(){hideBanner();lsSet("spoolclub_device_installed",true);});
var visits=lsGet("spoolclub_device_visits",0)+1;lsSet("spoolclub_device_visits",visits);
var banner;
function hideBanner(){if(banner)banner.style.display="none";}
function maybeInstall(tries){
 var _b=document.body&&document.body.classList;
 if(_b&&(_b.contains("race-live")||_b.contains("race-running")||_b.contains("race-result")||_b.contains("race-fs"))){ if((tries|0)<180) setTimeout(function(){maybeInstall((tries|0)+1);},1000); return; } /* v4821 install prompt defers off staging/pass/result */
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
  .filter(function(n){if(n.disabled||n.style.display==="none")return false;
   if(n.id==="global-back"){var r=n.getBoundingClientRect();return r.width>0&&r.height>0;} /* v8685 fixed BACK: geometry, offsetParent lies */
   return n.offsetParent!==null;});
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
 if(best){try{best.focus({preventScroll:true});}catch(_){best.focus();}if(best.id!=="global-back")best.scrollIntoView({block:"nearest",behavior:"smooth"});} /* v8685 */
}
document.addEventListener("keydown",function(e){
 if(!isTV)return;
 var map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
 if(map[e.key]&&!document.body.classList.contains("race-fs")){ if((e.key==="ArrowUp"||e.key==="ArrowDown")&&document.body.classList.contains("race-running")){e.preventDefault();return;} /* v9894 rider, defense in depth: TV D-pad focus moves are SELECT-class input — deaf between the green and the stripe (covers remaps where actionFor returns no action for the arrows) */ e.preventDefault();moveFocus(map[e.key]);}
 else if(e.key==="Enter"&&document.activeElement&&document.activeElement!==document.body){/* native click */}
 else if(e.key==="Backspace"||e.key==="BrowserBack"||e.keyCode===461){e.preventDefault();if(window.__spoolBack)window.__spoolBack();} /* v8685 TV back = central BACK */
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
/* ---- v9848 AAA pass 1: controller disconnect + hot-plug ----
   There was NO gamepaddisconnected handler anywhere in the game: a pad
   that slept mid-race silently killed input while the race ran on (an
   Xbox cert XR category, and a silent-failure feel bug on web). Now:
   disconnect during a race freezes the sim clock (window.__spoolPadHold,
   read by the race loop in index.html) and raises a branded prompt;
   disconnect in menus raises the same prompt without blocking keys or
   touch. Reconnect (or any key/tap) clears it. Hot-plug: a pad already
   connected before page load fires no event in some browsers, so at
   boot an existing pad re-dispatches gamepadconnected once — both pad
   loops (racefs, xbox) arm on that event and guard against doubles. */
var padLostEl=null;
function padPrompt(show, inRace){
 if(show){
  if(!padLostEl){
   padLostEl=document.createElement("div"); padLostEl.id="pad-lost";
   padLostEl.setAttribute("role","alert");
   padLostEl.style.cssText="position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9600;max-width:min(92vw,560px);background:rgba(7,10,16,.94);border:2px solid #f5b841;border-radius:14px;box-shadow:inset 0 0 0 2px #0b0e17,inset 0 0 0 3px rgba(0,240,255,.5),0 10px 30px rgba(0,0,0,.55);color:#e8ecf1;padding:12px 18px;font:700 15px/1.45 system-ui,sans-serif;text-align:center;pointer-events:none";
   document.body.appendChild(padLostEl);
  }
  padLostEl.innerHTML="🎮 <b style='color:#f5b841'>CONTROLLER DISCONNECTED</b><br><span style='font-weight:600;color:#9fb0c3'>"+(inRace?"Race held — nothing is moving. Reconnect the controller to race on; keyboard and touch still work.":"Reconnect the controller to keep navigating; keyboard and touch still work.")+"</span>";
  padLostEl.style.display="block";
 } else if(padLostEl){ padLostEl.style.display="none"; }
}
window.addEventListener("gamepaddisconnected",function(){
 var inRace=document.body&&(document.body.classList.contains("race-live")||document.body.classList.contains("race-fs"));
 if(inRace)window.__spoolPadHold=true;
 padPrompt(true,inRace);
});
window.addEventListener("gamepadconnected",function(){
 if(window.__spoolPadHold){window.__spoolPadHold=false;}
 padPrompt(false,false);
});
["keydown","pointerdown"].forEach(function(ev){ window.addEventListener(ev,function(){ if(padLostEl&&padLostEl.style.display==="block"&&!(window.__spoolPadHold)) padPrompt(false,false); },true); });
setTimeout(function(){ try{ var gps=navigator.getGamepads?navigator.getGamepads():[]; for(var i=0;i<gps.length;i++){ if(gps[i]){ window.dispatchEvent(new Event("gamepadconnected")); break; } } }catch(e){} },1200);
window.__spoolDevice={version:9848,buzz:buzz,tunePattern:tunePattern,padHold:function(){return !!window.__spoolPadHold;},
 state:function(){return{phone:isPhone,tv:isTV,car:isCar,carParked:carParked,hz:hz,keys:JSON.parse(JSON.stringify(keys)),visits:visits};},
 moveFocus:moveFocus,setCarLocked:setCarLocked};
})();
