// Spool Club v126 fullscreen race + control layout + wheel/controller/keyboard.
// Standalone: no balance/save/leaderboard writes. Drives existing buttons only.
(function(){
"use strict";
var KIOSK=/[?&](kiosk|attract)=1/.test(location.search);
var exitTimer=null, padPrev=[], padRaf=null;
var st=document.createElement("style");
st.textContent=[
"body.race-fs{overflow:hidden}",
"body.race-fs #jumpbar{display:none!important}",
"#fs-toggle{background:#0d1015;border:1px solid #f5c542;color:#f5c542;font-weight:800;border-radius:10px;min-height:44px;padding:6px 14px;cursor:pointer;margin:0 0 10px}",
"#fs-exit{display:none;position:fixed;top:10px;right:10px;z-index:95;background:rgba(13,16,21,.85);border:1px solid #f5c542;color:#f5c542;font-weight:800;border-radius:10px;min-height:44px;padding:6px 14px;cursor:pointer}",
"body.race-fs #fs-exit{display:block}",
"body.race-fs .race-card{position:fixed!important;inset:0!important;z-index:90!important;background:#05070d!important;border:0!important;border-radius:0!important;overflow:hidden!important}",
"body.race-fs #drag-body{position:absolute!important;inset:0!important;padding:0!important}",
"body.race-fs #drag-body>*{display:none!important}",
"body.race-fs #drag-body>.fs-keep{display:block!important}",
"body.race-fs #drag-scene{position:absolute!important;top:0;left:0;right:0;height:60vh!important;border:0!important;border-radius:0!important;margin:0!important}",
"body.race-fs #drag-progress{position:absolute!important;top:60vh;left:12px;right:12px;margin:6px 0!important}",
"body.race-fs #drag-dash{position:absolute!important;left:50%;transform:translateX(-50%);bottom:128px;width:min(540px,48vw);margin:0!important;z-index:92}",
"body.race-fs .fs-rpm{position:absolute!important;left:50%;transform:translateX(-50%);bottom:112px;width:min(540px,48vw);height:18px!important;margin:0!important;z-index:92}",
"body.race-fs #drag-msg{position:absolute!important;left:50%;transform:translateX(-50%);bottom:196px;width:min(760px,92vw);z-index:93;text-shadow:0 2px 10px #000;max-height:38vh;overflow:auto}",
"body.race-fs #drag-btn{position:fixed!important;right:16px;bottom:16px;width:min(340px,36vw);height:118px;font-size:30px;font-weight:900;border-radius:20px;z-index:94;touch-action:manipulation}",
"body.race-fs #nos-btn{position:fixed!important;left:16px;bottom:16px;width:min(300px,32vw);height:104px;font-size:21px;font-weight:900;border-radius:20px;z-index:94;margin:0!important;touch-action:manipulation}",
"body.race-fs .fs-ctrl{position:absolute!important;left:50%;transform:translateX(-50%);bottom:88px;width:min(540px,48vw);margin:0!important;z-index:92}",
"@media (orientation:portrait){body.race-fs #drag-scene{height:46vh!important}body.race-fs #drag-progress{top:46vh}body.race-fs #drag-dash{width:92vw;bottom:150px}body.race-fs .fs-rpm{width:92vw;bottom:134px}body.race-fs .fs-ctrl{width:92vw;bottom:112px}body.race-fs #drag-msg{bottom:232px}body.race-fs #drag-btn{width:52vw;height:104px;font-size:24px}body.race-fs #nos-btn{width:40vw;height:92px;font-size:17px}}",
"@media (orientation:landscape) and (max-height:500px){body.race-fs #drag-scene{height:58vh!important}body.race-fs #drag-progress{top:58vh}body.race-fs #drag-dash{bottom:104px}body.race-fs .fs-rpm{bottom:90px}body.race-fs .fs-ctrl{bottom:70px}body.race-fs #drag-msg{bottom:168px}body.race-fs #drag-btn{height:92px}body.race-fs #nos-btn{height:82px}}"
].join("\n");
document.head.appendChild(st);
function el(id){return document.getElementById(id);}
function tag(){
 var db=el("drag-body"); if(!db) return;
 var card=db.parentElement; if(card) card.classList.add("race-card");
 ["drag-scene","drag-progress","drag-dash","drag-msg","drag-btn","nos-btn"].forEach(function(id){
  var n=el(id); if(n&&n.parentElement===db) n.classList.add("fs-keep");
 });
 var rpm=el("drag-rpm"); if(rpm&&rpm.parentElement){rpm.parentElement.classList.add("fs-keep","fs-rpm");}
 var cf=el("ctrl-fill"); if(cf&&cf.parentElement){cf.parentElement.classList.add("fs-keep","fs-ctrl");}
 if(!el("fs-toggle")&&card&&card.parentElement){
  var b=document.createElement("button"); b.id="fs-toggle"; b.type="button";
  b.textContent="⛶ FULLSCREEN RACE — wheel / controller / keyboard ready";
  b.addEventListener("click",function(){enter(true);});
  card.parentElement.insertBefore(b,card);
 }
 if(!el("fs-exit")){
  var x=document.createElement("button"); x.id="fs-exit"; x.type="button"; x.textContent="✕ EXIT RACE";
  x.addEventListener("click",function(){exit();});
  document.body.appendChild(x);
 }
}
function enter(requestFs){
 tag(); document.body.classList.add("race-fs");
 if(exitTimer){clearTimeout(exitTimer);exitTimer=null;}
 if(requestFs||KIOSK){
  try{var p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen(); if(p&&p.catch)p.catch(function(){});}catch(e){}
  try{if(screen.orientation&&screen.orientation.lock){var q=screen.orientation.lock("landscape"); if(q&&q.catch)q.catch(function(){});}}catch(e){}
 }
}
function exit(){
 document.body.classList.remove("race-fs");
 if(exitTimer){clearTimeout(exitTimer);exitTimer=null;}
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}
}
function isFs(){return document.body.classList.contains("race-fs");}
function pressMain(){var b=el("drag-btn"); if(b)b.click();}
function pressNos(){var b=el("nos-btn"); if(b&&b.style.display!=="none")b.click();}
// Enter on staging, exit after timeslip/foul (slip stays readable, then auto-exit; EXIT anytime, RACE AGAIN re-enters)
document.addEventListener("click",function(e){
 var t=e.target;
 if(t&&t.id==="drag-btn"&&/STAGE|RACE AGAIN/.test(t.textContent||"")) enter(KIOSK||window.innerWidth>=900);
 if(t&&t.id==="rematch-btn") enter(KIOSK);
},true);
var obs=new MutationObserver(function(){
 tag();
 if(!isFs())return;
 var m=el("drag-msg"), b=el("drag-btn");
 var done=(m&&/TIMESLIP/.test(m.textContent||""))||(b&&/RACE AGAIN/.test(b.textContent||"")&&m&&/RED LIGHT/.test(m.textContent||""));
 if(done&&!exitTimer){exitTimer=setTimeout(exit,15000);}
});
function boot(){
 tag();
 var db=el("drag-body"); if(db)obs.observe(db,{childList:true,subtree:true,characterData:true});
 document.addEventListener("keydown",function(e){
  if(e.repeat)return;
  var tagName=(e.target&&e.target.tagName)||"";
  if(/INPUT|SELECT|TEXTAREA/.test(tagName))return;
  if(e.code==="Space"||e.code==="ArrowUp"||e.code==="Enter"){e.preventDefault();pressMain();}
  else if(e.code==="KeyN"||e.code==="ShiftLeft"||e.code==="ShiftRight"){e.preventDefault();pressNos();}
  else if(e.code==="Escape"&&isFs())exit();
  else if(e.code==="KeyF")enter(true);
 });
 window.addEventListener("gamepadconnected",function(){if(!padRaf)padLoop();});
 if(navigator.getGamepads&&navigator.getGamepads().some(Boolean))padLoop();
}
function padLoop(){
 padRaf=requestAnimationFrame(padLoop);
 var pads=navigator.getGamepads?navigator.getGamepads():[];
 for(var i=0;i<pads.length;i++){
  var gp=pads[i]; if(!gp)continue;
  // Standard mapping: 0=A/cross,1=B/circle,5=RB/R1,7=RT/R2 throttle,9=start.
  // Wheels: paddle shifters commonly map to 4/5, pedals to axes 1/2 or buttons 6/7.
  var btn=function(n){return !!(gp.buttons[n]&&gp.buttons[n].pressed);};
  var throttle=btn(7)||(gp.axes&&gp.axes.length>2&&gp.axes[2]<-0.5);
  var shift=btn(0)||btn(5)||btn(4);
  var nos=btn(1)||btn(2);
  var start=btn(9);
  var prev=padPrev[i]||{};
  if((shift||throttle)&&!prev.main)pressMain();
  if(nos&&!prev.nos)pressNos();
  if(start&&!prev.start)enter(true);
  padPrev[i]={main:shift||throttle,nos:nos,start:start};
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.__spoolRaceFs={version:126,enter:enter,exit:exit,isFs:isFs,kiosk:KIOSK};
})();
