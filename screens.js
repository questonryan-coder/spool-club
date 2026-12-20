/* v7293 pager = one compact UP/DOWN half-button unit (owner Dec 17 showroom shots: two big separate buttons covered the footer). v7221 PHONE SCREENS (owner Dec 17: pager over startup — intro is fixed so offsetParent is null, check computed display+rect; brand pill covered logo on phone, hidden (nav already says DRAG STRIP NIGHT); pager clears challenger pill; blank-page guard clamps index to real content bottom; phone header compact). v7077 SECTIONS FILL SCREEN, NO SCROLL (owner Dec 16: "sections should
   fill a screen and be separated by screen not scroll"; UP/DOWN flips).
   Arcade model: each of the six doors is a full-viewport screen; content
   taller than one screen flips by whole screens (UP/DOWN pager, arrow
   keys, wheel, swipe) — never a scrollbar, never clipped/unreachable
   (the v6525 pagination failure). Locked parts untouched: race, exhaust,
   wheels, logo, six doors, four buttons, attract. Race-live/fs/result
   clears the track transform so position:fixed race-card stays viewport. */
(function(){"use strict";
var wrap=document.querySelector(".wrap");if(!wrap)return;
var css=document.createElement("style");css.textContent=
"html,body{height:100dvh!important;overflow:hidden!important}"+
"body{padding-bottom:0!important}"+
".wrap{height:100dvh;display:flex;flex-direction:column;overflow:hidden}"+
".wrap>header,.wrap>#arcade-nav,.wrap>#jumpbar{flex:none}"+
"header .logo img{max-height:13dvh;width:auto!important;max-width:min(560px,86vw)}"+
"body.subpage header .logo img{max-height:11dvh}"+
"#jumpbar{gap:6px!important;padding:6px 0 2px!important}#jumpbar a{min-height:44px!important;font-size:13px!important}#jumpbar a.mode-race{min-height:48px!important;font-size:17px!important}"+
"#arcade-nav{padding:5px 10px 5px 112px!important} /* v8685 reserve BACK pill zone: MENU never hides behind it */#arcade-nav button{min-height:44px!important;padding:6px 12px!important}"+
"body:not(.race-live):not(.race-fs) #screen-race #drag-scene{min-height:0!important;height:min(34dvh,330px)!important}"+
"#screen-stage{flex:1;min-height:0;position:relative;overflow:hidden}"+
".screen-page{height:100%;overflow:hidden}"+
".screen-page[hidden]{display:none!important}"+
".page-track{transition:transform .35s ease;will-change:transform}"+
"body.race-fs .page-track,body.race-live .page-track{transform:none!important;will-change:auto!important}"+ /* v7533 will-change:transform made track the containing block for fixed race-card: card sat at wrap padding x=10, EXIT/Lane2/dash clipped right edge on phone */
"@media(prefers-reduced-motion:reduce){.page-track{transition:none}}"+
".screen-page .sec{min-height:100%;margin-top:0;padding-top:14px;box-sizing:border-box}"+
".screen-page .screen-bar{position:static!important}"+
"#page-pager{position:fixed;right:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:9600;display:flex;flex-direction:column;align-items:stretch;width:68px;border-radius:16px;overflow:hidden;border:2px solid rgba(245,184,65,.55);box-shadow:0 6px 18px rgba(0,0,0,.6)}"+
"#page-pager[hidden]{display:none!important}"+
"#page-pager button{min-height:44px;padding:6px 4px;border:0;color:#fff;font-weight:900;font-size:12.5px;cursor:pointer;touch-action:manipulation}"+
"#page-up{background:linear-gradient(180deg,#232f4d,#0b0e17);color:#ffd23f;text-shadow:0 1px 0 #000} /* v9851 palette law (owner Dec 19, 00:14): pager joins the navy/gold family, same treatment both directions — the blue-up/pink-down pair fought every screen it floated over */"+
"#page-down{background:linear-gradient(0deg,#232f4d,#0b0e17);color:#ffd23f;text-shadow:0 1px 0 #000}"+
"#page-pager button:disabled{opacity:.38;cursor:default}"+
"#page-count{background:rgba(5,8,16,.96);color:#ffd23f;font-weight:900;font-size:11px;letter-spacing:.08em;padding:2px 0;text-align:center;border-top:2px solid rgba(245,184,65,.6);border-bottom:2px solid rgba(245,184,65,.6)}"+
"body.race-live #page-pager,body.race-fs #page-pager,body.attract-on #page-pager,body.initials-open #page-pager{display:none!important}"+
"@media(max-width:640px){.screen-page{padding-right:70px;box-sizing:border-box}.screen-page .sec{box-sizing:border-box}#drag-scene{margin-right:-62px!important} /* v8997 pager zone: lobby text/Prize CTA/Garage title/Clubhouse card never under floating UP/DOWN; race scene full width */#brand-night{display:none!important}header .tag{display:none!important}header .logo img{max-height:10dvh}#page-pager{bottom:calc(74px + env(safe-area-inset-bottom));right:8px;width:62px}#page-pager button{min-height:42px}#fs-exit,#result-exit{max-width:calc(100vw - 28px)!important;margin-right:12px!important;box-sizing:border-box!important}}";
document.head.appendChild(css);

/* Build stage: group every [data-screen] element by door, in DOM order. */
var stage=document.createElement("div");stage.id="screen-stage";
var first=wrap.querySelector("[data-screen]");
if(first)wrap.insertBefore(stage,first);else wrap.appendChild(stage);
var pages={},order=[];
wrap.querySelectorAll("[data-screen]").forEach(function(el){
 var name=el.getAttribute("data-screen");
 if(!pages[name]){
  var page=document.createElement("div");page.className="screen-page";page.setAttribute("data-page-screen",name);
  var track=document.createElement("div");track.className="page-track";
  page.appendChild(track);stage.appendChild(page);
  pages[name]={page:page,track:track,index:0,count:1,shift:0,content:0};
  order.push(name);
 }
 pages[name].track.appendChild(el);
});
/* Late arrivals (cycles card etc.) join their door's track. */
function adopt(){
 wrap.querySelectorAll(":scope > [data-screen]").forEach(function(el){
  var name=el.getAttribute("data-screen");
  if(pages[name])pages[name].track.appendChild(el);
 });
}

var pager=document.createElement("div");pager.id="page-pager";pager.setAttribute("aria-label","Screen pages");
pager.innerHTML='<button type="button" id="page-up" aria-label="Previous screen">▲ UP</button><div id="page-count" role="status">1 / 1</div><button type="button" id="page-down" aria-label="Next screen">▼ DOWN</button>';
document.body.appendChild(pager);
var upBtn=pager.querySelector("#page-up"),downBtn=pager.querySelector("#page-down"),countEl=pager.querySelector("#page-count");

function cur(){return document.body.getAttribute("data-arcade-screen")||"home";}
function racing(){var c=document.body.classList;return c.contains("race-live")||c.contains("race-fs")||c.contains("attract-on");}
function measure(p){
 var h=stage.clientHeight||1;
 var bottom=0;for(var i=0;i<p.track.children.length;i++){var c=p.track.children[i];bottom=Math.max(bottom,c.offsetTop+c.offsetHeight);}
 var content=Math.min(p.track.scrollHeight,bottom>0?bottom:p.track.scrollHeight);
 p.content=content; p.count=Math.max(1,Math.ceil(content/h-0.02)); /* v7221 never flip past real content into a blank screen */
 if(p.index>p.count-1)p.index=p.count-1;
 if(p.index<0)p.index=0;
}
function apply(){
 adopt();
 var name=cur();
 order.forEach(function(n){
  var p=pages[n],on=n===name;
  p.page.hidden=!on;
  if(on){
   measure(p);
   var off=p.index*stage.clientHeight+(p.shift||0); p.track.style.transform=(racing()||off===0)?"none":"translateY("+(-off)+"px)";
  }
 });
 var p=pages[name];
 if(p){
  countEl.textContent=(p.index+1)+" / "+p.count;
  upBtn.disabled=p.index<=0;downBtn.disabled=p.index>=p.count-1;
  var intro=document.getElementById("intro");var introOn=!!(intro&&!intro.hidden&&getComputedStyle(intro).display!=="none"&&intro.getBoundingClientRect().height>40); /* v7221 fixed intro: offsetParent always null */
  pager.hidden=p.count<2||racing()||introOn;
 }
 stage.scrollTop=0;window.scrollTo(0,0);wrap.scrollTop=0;if(document.documentElement)document.documentElement.scrollTop=0;if(document.body)document.body.scrollTop=0; /* v8685 shell scroll reset: BACK pill/nav never leave viewport */
}
function flip(d){
 if(racing())return;
 var p=pages[cur()];if(!p)return;
 measure(p);
 var next=Math.min(p.count-1,Math.max(0,p.index+d));
 if(next!==p.index){p.index=next;p.shift=0;apply();}
}
upBtn.onclick=function(){flip(-1);};
downBtn.onclick=function(){flip(1);};

document.addEventListener("keydown",function(e){
 if(racing()||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||""))return;
 if(e.key==="ArrowDown"||e.key==="PageDown"){e.preventDefault();flip(1);}
 else if(e.key==="ArrowUp"||e.key==="PageUp"){e.preventDefault();flip(-1);}
});
var wheelAcc=0,wheelLock=0;
stage.addEventListener("wheel",function(e){
 if(racing())return;
 e.preventDefault();
 var now=Date.now();if(now<wheelLock)return;
 wheelAcc+=e.deltaY;
 if(Math.abs(wheelAcc)>60){flip(wheelAcc>0?1:-1);wheelAcc=0;wheelLock=now+400;}
},{passive:false});
var touchY=null,swiped=false;
stage.addEventListener("touchstart",function(e){touchY=e.touches[0].clientY;swiped=false;},{passive:true});
stage.addEventListener("touchend",function(e){
 if(touchY===null||racing())return;
 var dy=touchY-e.changedTouches[0].clientY;touchY=null;
 if(Math.abs(dy)>70){swiped=true;flip(dy>0?1:-1);}
},{passive:true});
stage.addEventListener("click",function(e){
 if(swiped){e.preventDefault();e.stopPropagation();swiped=false;}
},true);

/* scrollIntoView = flip to the screen-page holding the target.
   v7245 Jesko switch break: target in another door measured while its
   page was hidden (rect 0) -> landed page 1 / stale blank instead of
   the race card. Unhide+measure first, offsetTop chain (transform-free). */
var origSIV=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(opts){
 var scr=this.closest?this.closest("[data-screen]"):null;
 if(scr&&scr.getAttribute("data-screen")!==cur()&&window.__spoolScreen){
  window.__spoolScreen(scr.getAttribute("data-screen"),true);
 }
 var p=pages[cur()];
 if(p&&p.track.contains(this)){
  apply();measure(p);
  var h=stage.clientHeight||1,top=0,n=this;
  while(n&&n!==p.track&&n!==stage){top+=n.offsetTop||0;n=n.offsetParent;}
  p.index=Math.min(p.count-1,Math.max(0,Math.floor(top/h)));
  /* v7293 center the target in its page so a card taller than the
     remaining page space (360 showroom) lands whole, not split */
  var th=this.offsetHeight||0, want=top-Math.max(0,(h-th)/2);
  var maxOff=Math.max(0,(p.content||0)-h);
  p.shift=Math.max(0,Math.min(h*0.92,Math.min(want,maxOff)-p.index*h));
  apply();return;
 }
 if(this.id==="global-back"||this.id==="page-pager"||this.id==="cab-panel"||this.id==="arcade-nav")return; /* v8685 fixed chrome: already in viewport, native scroll would shove the shell */
 if(!scr)return origSIV.call(this,opts);
};

/* Recompute on screen/race change, resize, and content growth. */
var pending=false;
function soon(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;apply();});}
/* v9867 rider (b) FREEZE FIX: content-growth mutations inside the
   stage used to schedule a full apply() (adopt() querySelectorAll +
   measure() forced-layout reads + style writes) on the next frame —
   and the game mutates stage DOM every frame of a race (HUD text),
   so apply() ran PER FRAME and starved the main thread on weak
   CPUs (the owner's Xbox Edge freezes; throttled-profile evidence
   in marketing/proof-v9867/BUILD-REPORT.md). During racing the
   pager is inert by design (flip() refuses, the pager hides, the
   transform is forced "none"), so mid-race content growth needs no
   pagination work at all — race start/end still reach apply()
   through the body class/attribute observer below. Off-race,
   growth coalesces to one trailing pass per 250 ms instead of one
   per frame. Nothing about what apply() computes changes. */
var contentPending=false;
function soonContent(){
 if(racing())return;
 if(contentPending)return; contentPending=true;
 setTimeout(function(){contentPending=false;apply();},250);
}
new MutationObserver(function(muts){
 for(var i=0;i<muts.length;i++){
  if(muts[i].type==="attributes"){soon();return;}
 }
 soon();
}).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen","class"]});
new MutationObserver(soonContent).observe(stage,{childList:true,subtree:true});
addEventListener("resize",soon);
addEventListener("orientationchange",function(){setTimeout(apply,120);});
apply();setTimeout(apply,300);setTimeout(apply,1200);
window.__spoolPages={flip:flip,apply:apply,state:function(){var p=pages[cur()];return p?{screen:cur(),page:p.index+1,pages:p.count}:null;}};
})();
