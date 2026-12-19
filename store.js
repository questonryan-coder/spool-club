// Spool Club v135 — Microsoft Store build mode.
// Activate: ?store=1 (PWABuilder package start URL) or ?source=store.
// Store policy: digital purchases use Microsoft commerce; external payment,
// merch checkout and off-platform forms are hidden in the Store build.
// Web build is untouched. Writes no save keys.
(function(){
"use strict";
var Q=location.search||"";
var STORE=/[?&](store|console|xbox)=1/.test(Q)||/[?&]source=store/.test(Q);
window.SPOOL_STORE=STORE;
// --- always-on input hardening (Store + web): Esc closes overlays, gamepad notice
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){
    if(window.__spoolBack)return; /* v8685 central BACK owns Escape; no double-handling */
    document.querySelectorAll(".overlay,.modal,[data-overlay]").forEach(function(el){
      if(el.offsetParent!==null){var c=el.querySelector("[data-close],.close,button");if(c)c.click();}
    });
  }
});
window.addEventListener("gamepadconnected",function(e){
  /* v4845 nothing blocks: pad pill never lands over lane plates/slip; defer off staging/pass/result, timer not burned unseen */
  var _busy=function(){var c=document.body&&document.body.classList;return c&&(c.contains("race-live")||c.contains("race-running")||c.contains("race-result")||c.contains("race-fs"));};
  if(_busy()){var _tries=0;var _wait=setInterval(function(){if(!_busy()||++_tries>240){clearInterval(_wait);if(_tries<=240)window.dispatchEvent(new Event("gamepadconnected"));}},500);return;}
  var d=document.createElement("div");d.id="spool-pad-note";d.setAttribute("role","status");
  d.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:12px;z-index:296;background:rgba(16,24,39,.62) /* v5109 pad pill translucent slim */;border:1px solid rgba(245,197,66,.65);color:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:13px";
  d.textContent="🎮 Controller connected — D-pad + A to navigate, SPACE/A to shift";
  document.body.appendChild(d);setTimeout(function(){d.remove();},4200);
});
if(!STORE)return;
document.documentElement.classList.add("spool-store");
var css=[
".spool-store .store-hide{display:none!important}",
"#store-note{position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:295;pointer-events:none;transition:opacity .6s}",
"body.race-live #store-note,body.race-running #store-note,body.race-result #store-note,body:has(#spool-tut) #store-note{display:none!important} /* v4845 store note never over staging/pass/slip/deck */",
"#store-note{background:rgba(16,24,39,.62) /* v4845 store note translucent slim */;border:1px solid rgba(58,74,107,.7);color:#dbe7ff;border-radius:999px;padding:6px 12px;font-weight:700;font-size:12.5px;max-width:94vw;text-align:center}",
"body.race-fs #store-note{display:none!important}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var EXT=/stripe\.com|gumroad\.com|fourthwall\.com|paypal\.|docs\.google\.com\/forms|checkout/i;
function sweep(){
  var n=0;
  document.querySelectorAll("a[href]").forEach(function(a){
    if(EXT.test(a.getAttribute("href")||"")){
      var card=a.closest(".t3card")||a;
      card.classList.add("store-hide");a.setAttribute("aria-hidden","true");a.setAttribute("tabindex","-1");n++;
    }
  });
  // hide whole merch/support sections that would be empty shells
  ["clubhouse-store","crew","insert-coin","giveaway-door","merch-giveaway"].forEach(function(id){var el=document.getElementById(id);if(el)el.classList.add("store-hide");});
  document.querySelectorAll("#jumpbar a").forEach(function(a){var h=a.getAttribute("href")||"";if(h==="#clubhouse-store"||h==="#crew"||h==="#insert-coin")a.classList.add("store-hide");});
  return n;
}
function note(tries){
  if(document.getElementById("store-note"))return;
  var c=document.body&&document.body.classList;
  if(c&&(c.contains("race-live")||c.contains("race-running")||c.contains("race-result")||c.contains("race-fs"))){ if((tries|0)<240) setTimeout(function(){note((tries|0)+1);},1000); return; } /* v4845 store note defers off staging/pass/result, timer not burned unseen */
  var d=document.createElement("div");d.id="store-note";
  d.textContent="Spool Club — free forever · coins earned by playing, packs optional";
  document.body.appendChild(d);
  var seen=0,iv=setInterval(function(){ var cc=document.body&&document.body.classList;
    if(cc&&(cc.contains("race-live")||cc.contains("race-running")||cc.contains("race-result")||cc.contains("race-fs")))return; /* expiry counts visible seconds only */
    if(++seen>=7){clearInterval(iv);d.style.opacity="0";setTimeout(function(){d.remove();},700);} },1000);
}
function run(){sweep();note();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
// late-rendered cards (garage/vault/supporters) get swept too
var sweepT=0,sweepPending=false;
function sweepSoon(muts){
  // v3469: never rescan every link per DOM mutation (HUD churn mid-race
  // fired this constantly in store mode). Only added nodes carrying links
  // can introduce external commerce; debounce + defer past race-live.
  var relevant=false;
  if(muts) for(var i=0;i<muts.length&&!relevant;i++){ var an=muts[i].addedNodes;
    for(var j=0;j<an.length;j++){ var nd=an[j];
      if(nd.nodeType===1&&(nd.tagName==="A"||(nd.querySelector&&nd.querySelector("a[href]")))){relevant=true;break;} } }
  if(!relevant) return;
  sweepPending=true;
  if(sweepT) return;
  sweepT=setTimeout(function(){ sweepT=0;
    if(document.body&&document.body.classList.contains("race-live")){ sweepSoon([{addedNodes:[document.body]}]); return; }
    if(sweepPending){sweepPending=false;sweep();} },400);
}
new MutationObserver(sweepSoon).observe(document.documentElement,{childList:true,subtree:true});
window.__spoolStoreSweep=sweep;
})();
