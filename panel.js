// Spool Club digital cabinet panel — v194 CONCEPT LAYOUT (owner image):
// single centered row of 4 big round convex buttons — blue SELECT,
// black UP/DOWN (two half-buttons in one round unit), amber SHIFT,
// blue NITROUS — labels below, INSERT COIN corner plate. Four logical
// controls: SELECT confirms, top half = UP, bottom half = DOWN.
// Panel is the visible control during race-live; it presses the real
// #drag-btn / #nos-btn so all race logic stays single-sourced.
(function(){
"use strict";
var css=[
".cab-focus{outline:3px solid #ffd23f!important;outline-offset:3px!important;box-shadow:0 0 14px rgba(255,210,63,.45)!important} /* v9847 cabinet: the selection ring — follows real focus so a button-only player ALWAYS sees what is selected, on the real arcade cabinet (1920x1080) and everywhere else */",
// v159: panel owns a reserved cabinet-face zone (height --cab-h from
// index.html, matched by the race grid padding) — brushed panel face
// with gold trim + center plate, never a black void with floating
// buttons. Portrait: vertical pairs (physical box). Landscape/TV:
// same 4 buttons, same left/right groups, single row so the screen
// keeps the stage. Same panel post-race (race-result + drag in view):
// SELECT pair stays, SHIFT = RACE AGAIN, NITROUS dimmed.
"#cab-panel{display:none;transform:none;transition:none}" /* v167 SHIFT target pinned: same fixed geometry live->result, never relocates */,
"body.race-live #cab-panel,body.race-fs #cab-panel,body.race-result.cab-inview #cab-panel{display:flex;position:fixed;left:0;right:0;bottom:0;height:var(--cab-h,248px);box-sizing:border-box;z-index:96;justify-content:center;gap:clamp(12px,4vw,56px) /* i88 panel gap */;align-items:center;padding:8px max(20px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));background:repeating-linear-gradient(45deg,rgba(255,255,255,.025) 0 6px,transparent 6px 12px),repeating-linear-gradient(-45deg,rgba(255,255,255,.02) 0 6px,transparent 6px 12px),linear-gradient(180deg,rgba(46,54,70,.88) 0%,rgba(23,28,38,.86) 8%,rgba(16,20,29,.84) 55%,rgba(7,10,16,.88) 100%) /* v5205 deck translucent slim, near lane shows through */;border-top:2px solid #f5c542 /* i89 panel trim */;box-shadow:0 -6px 18px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18),inset 0 -10px 18px rgba(0,0,0,.35) /* v5373 deck inset slim */;pointer-events:none}",
"#cab-panel::before{content:'INSERT COIN \u00b7 1 CREDIT';white-space:pre;position:absolute;left:16px;bottom:10px;font-weight:900;letter-spacing:.14em;font-size:clamp(9px,1.5vw,14px);line-height:1.5;color:#e8ecf1;text-shadow:0 1px 0 rgba(0,0,0,.8);pointer-events:none}",
"@media(max-width:760px){#cab-panel::before,.cab-logo{display:none}}",
"@media(max-height:560px){#cab-panel::before,.cab-logo{display:none}}", /* v7533 coin plate clipped by SELECT unit short landscape */
".cab-logo{position:absolute;left:16px;bottom:30px;width:clamp(84px,11vw,132px);pointer-events:none}.cab-logo img{display:block;width:100%;height:auto}body.race-result .cab-logo{display:none}", /* v6861 primary logo asset only */
"body.race-result #cab-panel::before{content:'SHIFT = RACE AGAIN'}",
".cab-black{background:radial-gradient(circle at 38% 30%,#aef4ff,#00cfff 55%,#0077b6);color:#fff}" /* v7197 neon retro */,
".cab-lab.black{color:#dfe8f5}",
"#cab-panel::after{content:'';position:absolute;inset:7px;border:1px solid rgba(245,198,66,.22);border-radius:14px;pointer-events:none}",
".cab-col{display:contents}",
".cab-unit{display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:auto;position:relative;z-index:1}",
".cab-btn{width:var(--cab-btn,clamp(60px,16vw,92px));height:var(--cab-btn,clamp(60px,16vw,92px));border-radius:50%;border:0;cursor:pointer;position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;box-shadow:0 0 0 4px #0a0a0c,0 0 0 7px #aeb9ca /* i90 bezel bright */,0 0 0 9px #232833,0 12px 24px rgba(0,0,0,.7),inset 0 -10px 14px rgba(0,0,0,.4),inset 0 8px 12px rgba(255,255,255,.5);transition:transform .04s,box-shadow .04s /* i91 button travel snappy */;font-size:clamp(20px,5vw,30px);font-weight:900}",
".cab-btn:active,.cab-btn.pressed{transform:translateY(4px) scale(.97);box-shadow:0 0 0 5px #111,0 0 0 7px #2c2c2c,0 3px 8px rgba(0,0,0,.65),inset 0 -4px 8px rgba(0,0,0,.45),inset 0 5px 8px rgba(255,255,255,.35)}",
".cab-btn .sp-ic{width:1.5em;height:1.5em;margin:0;vertical-align:middle}",
".cab-split{width:var(--cab-btn,clamp(60px,16vw,92px));height:var(--cab-btn,clamp(60px,16vw,92px));border-radius:50%;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 0 0 4px #0a0a0c,0 0 0 7px #e8fbff,0 0 0 9px #26324a,0 0 26px 6px rgba(0,229,255,.65),0 0 34px 10px rgba(255,46,166,.45),0 12px 24px rgba(0,0,0,.7)}" /* v7197 UP/DOWN neon cyan+magenta halves */,
".cab-half{width:100%!important;height:50%!important;border-radius:0;box-shadow:inset 0 8px 12px rgba(255,255,255,.35),inset 0 -6px 10px rgba(0,0,0,.45);font-size:clamp(19px,5.2vw,28px);text-shadow:0 0 10px rgba(55,200,255,.95),0 2px 3px #000;line-height:1;display:flex;align-items:center;justify-content:center;padding:0}",
".cab-half.up{background:radial-gradient(circle at 38% 18%,#e6fdff,#00e5ff 58%,#0088cc)!important;border-bottom:2px solid #fff;text-shadow:0 0 14px #fff,0 2px 4px #004466}",
".cab-half.down{background:radial-gradient(circle at 38% 82%,#ffd6f2,#ff2ea6 58%,#b0006e)!important;border-top:2px solid rgba(60,0,40,.9);text-shadow:0 0 14px #fff,0 2px 4px #5c003a}",
".cab-half:active,.cab-half.pressed{transform:none;filter:brightness(1.45)}",
".cab-btn:focus-visible{outline:3px solid #37c8ff;outline-offset:10px /* i92 panel focus */}",
".cab-blue{background:radial-gradient(circle at 36% 28%,#ffffff,#fff3b0 42%,#ffd23f 78%,#f59e0b);color:#3a2400;box-shadow:0 0 0 4px #0a0a0c,0 0 0 7px #fff7cc,0 0 0 9px #b8860b,0 0 26px 6px rgba(255,210,63,.85),0 12px 24px rgba(0,0,0,.7),inset 0 -10px 14px rgba(120,72,0,.35),inset 0 8px 12px rgba(255,255,255,.85)}" /* v7197 SELECT neon pearl-gold */,
".cab-amber{background:radial-gradient(circle at 36% 28%,#ffe3d3,#ff5a3c 45%,#ff1e56 82%,#a10035);color:#fff;text-shadow:0 0 12px rgba(255,255,255,.9),0 2px 4px #600018;box-shadow:0 0 0 4px #0a0a0c,0 0 0 7px #ffd9d2,0 0 0 9px #8f0030,0 0 26px 6px rgba(255,30,86,.85),0 12px 24px rgba(0,0,0,.7),inset 0 -10px 14px rgba(90,0,30,.4),inset 0 8px 12px rgba(255,255,255,.7)}" /* v7197 SHIFT neon red-pink */,
".cab-red{background:radial-gradient(circle at 36% 28%,#d8fbff,#29c8ff 45%,#0066ff 82%,#001f8f);color:#fff;box-shadow:0 0 0 4px #0a0a0c,0 0 0 7px #c9f4ff,0 0 0 9px #003a9e,0 0 26px 6px rgba(0,160,255,.9),0 12px 24px rgba(0,0,0,.7),inset 0 -10px 14px rgba(0,20,90,.45),inset 0 8px 12px rgba(255,255,255,.75)}" /* v7197 NITROUS neon electric blue, flame kept */,
"body.race-result .cab-unit:has(.cab-red){opacity:.42;filter:grayscale(.5)}",
".cab-lab{font-weight:900;letter-spacing:.08em;font-size:clamp(11px,2.6vw,14px);line-height:1.15;white-space:nowrap;position:relative;z-index:2;padding:2px 7px;border-radius:999px;background:rgba(8,11,17,.72);text-shadow:0 1px 3px #000}",
".cab-lab.blue{color:#ffd23f;text-shadow:0 0 12px rgba(255,210,63,.95),0 1px 3px #000}.cab-lab.black{color:#7df3ff;text-shadow:0 0 12px rgba(0,229,255,.95),0 1px 3px #000}.cab-lab.amber{color:#ff7ab8;text-shadow:0 0 12px rgba(255,30,86,.95),0 1px 3px #000}.cab-lab.red{color:#6fe3ff;text-shadow:0 0 12px rgba(0,170,255,.95),0 1px 3px #000}" /* v7197 neon labels */,
"body.race-live #drag-btn,body.race-live #nos-btn,body.race-result.cab-inview #drag-btn,body.race-result.cab-inview #nos-btn{opacity:0!important;pointer-events:none!important;position:absolute!important;left:-9999px!important}",
"@media(orientation:portrait){#cab-panel{gap:8px;padding-left:6px;padding-right:6px}.cab-unit{padding:6px 4px 5px;box-sizing:border-box;min-width:0}.cab-lab,.cab-sub{max-width:100%}}", /* v7533 unit padding 10px/side made 4 units 433px on 412 phone: SELECT+NITROUS clipped both edges */
"@media(max-width:520px){.cab-lab{font-size:10.5px;padding:2px 5px}}",
"@media(orientation:landscape) and (min-width:640px){.cab-lab{font-size:clamp(10px,1.8dvh,15px)}}",
"@keyframes cabMarquee{0%,100%{box-shadow:0 -6px 18px rgba(0,0,0,.35),0 -2px 12px rgba(245,197,66,.18),inset 0 1px 0 rgba(255,255,255,.18)}50%{box-shadow:0 -6px 18px rgba(0,0,0,.35),0 -2px 20px rgba(255,140,0,.4),inset 0 1px 0 rgba(255,255,255,.3)}} /* v4989 marquee glow light, never creeps over near lane */",
"body.race-live #cab-panel,body.race-fs #cab-panel{animation:cabMarquee 1.6s ease-in-out infinite;border-top-color:#ffd23f}",
"@media(prefers-reduced-motion:reduce){#cab-panel{animation:none!important}}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function unit(cls,lab,labCls,glyph,aria){
 return '<div class="cab-unit"><button type="button" class="cab-btn '+cls+'" aria-label="'+aria+'">'+glyph+'</button><div class="cab-lab '+labCls+'">'+lab+'</div></div>';
}
var panel=document.createElement("div");panel.id="cab-panel";
panel.setAttribute("aria-label","Arcade control panel: select, up half, down half, shift, nitrous");
function unitSplit(){
 return '<div class="cab-unit"><div class="cab-split" role="group" aria-label="UP DOWN half buttons">'+
  '<button type="button" class="cab-btn cab-black cab-half up" aria-label="UP — previous car, rival or menu item">▲</button>'+
  '<button type="button" class="cab-btn cab-black cab-half down" aria-label="DOWN — next car, rival or menu item">▼</button>'+
  '</div><div class="cab-lab black">UP / DOWN</div></div>';
}
panel.innerHTML=
 '<div class="cab-logo"><img src="art/logo-primary-alpha-768.webp" alt="Spool Club"></div>'+
 unit("cab-blue","SELECT","blue","●","SELECT — confirm highlighted item, start or menu")+
 unitSplit()+
 unit("cab-amber","SHIFT","amber","H","SHIFT — amber button: burnout, launch, shift gears")+
 unit("cab-red","NITROUS","red","🔥","NITROUS — red button: one shot");
document.body.appendChild(panel);
var btns=panel.querySelectorAll(".cab-btn");
var actx=null;
function click(){
 try{ if(window.__spoolUnlockAudio)window.__spoolUnlockAudio(); }catch(e){}
 try{
  var muted=false; try{ muted=!!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){}
  if(muted) throw 0;
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  if(actx.state==="suspended"||actx.state==="interrupted"){ var p=actx.resume(); if(p&&p.catch)p.catch(function(){}); }
  var o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;
  o.type="square";o.frequency.setValueAtTime(2100,t);o.frequency.exponentialRampToValueAtTime(700,t+.045);
  g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);
  o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+.055);
 }catch(e){}
 try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
}
function press(id){var b=document.getElementById(id);if(b)b.click();}
function select(dir){
 // SELECT cycles focus through visible controls (car/rival/menu), cabinet style.
 // During a race/result the deck owns SELECT: never focus header/mode links
 // and scroll the page mid-pass.
 var racing=document.body.classList.contains("race-live")||document.body.classList.contains("race-result");
 var scope=racing?(document.getElementById("drag-body")||document):document;
 var list=Array.prototype.slice.call(scope.querySelectorAll("button,a[href],select,input,[tabindex]"))
  .filter(function(n){return n.offsetParent!==null&&!n.disabled&&!panel.contains(n)&&n.id!=="drag-btn"&&n.id!=="nos-btn";});
 /* v8685 BACK always reachable on the four buttons: pill leads the
    UP/DOWN cycle in every state (fixed element: offsetParent lies) */
 var gb=document.getElementById("global-back");
 if(gb&&list.indexOf(gb)<0)list.unshift(gb);
 if(!list.length)return;
 var i=list.indexOf(document.activeElement);
 var n=list[(i+dir+list.length)%list.length]||list[0];
 try{n.focus({preventScroll:true});}catch(_){n.focus();}
 if(n.id!=="global-back")n.scrollIntoView({block:"nearest",behavior:"smooth"});
}
var lastFocus=null;
document.addEventListener("focusin",function(e){ if(e.target&&!panel.contains(e.target)) lastFocus=e.target; });
/* v9847 CABINET FOCUS (owner Dec 18 17:47 — "work on all devices,
   including the real arcade"): the four-button model already cycles
   (UP/DOWN) and confirms (SELECT); what it lacked was a selection
   that is VISIBLE AT ALL TIMES. The gold ring now follows real
   focus, focus lands on the current screen's primary control at
   boot and after every screen change, so a standing player with
   four buttons always sees the selection and can drive every
   screen. Race states and overlays keep their own focus rules. */
function ringTo(n){ var old=document.querySelectorAll(".cab-focus"); for(var i=0;i<old.length;i++){ if(old[i]!==n) old[i].classList.remove("cab-focus"); } if(n) n.classList.add("cab-focus"); }
document.addEventListener("focusin",function(e){ var t=e.target; if(t&&/^(BUTTON|A|SELECT|INPUT)$/.test(t.tagName||"")) ringTo(t); });
function focusFirst(){
 if(document.body.classList.contains("race-live")||document.body.classList.contains("race-result")||document.body.classList.contains("race-fs")||document.body.classList.contains("attract-on")) return;
 if(document.querySelector(".sp-overlay.open")) return;
 var cur=document.body.getAttribute("data-arcade-screen")||"home";
 var sec=document.querySelector('[data-screen="'+cur+'"]')||document;
 var list=Array.prototype.slice.call(sec.querySelectorAll("button,a[href],select,input,[tabindex]"))
  .filter(function(n){return n.offsetParent!==null&&!n.disabled&&!panel.contains(n);});
 var race=document.querySelector('.hub-door[data-door="race"]');
 var n=(cur==="home"&&race&&race.offsetParent!==null)?race:list[0];
 if(n){ try{n.focus({preventScroll:true});}catch(_){ try{n.focus();}catch(__){} } }
}
setTimeout(focusFirst,2600);
new MutationObserver(function(m){ for(var i=0;i<m.length;i++){ if(m[i].attributeName==="data-arcade-screen"){ setTimeout(focusFirst,400); } } }).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});
/* v9847 CABINET KEY BRIDGE: a real cabinet's buttons are a keyboard
   encoder (device.js bindings: UP=ArrowUp, DOWN=ArrowDown,
   SELECT/START=Enter, SHIFT=Space, NITROUS=N, BACK=Escape). The deck
   graphic itself is race-only, so on menu screens the keystrokes
   drive the same four functions directly: on single-page screens
   UP/DOWN cycle the visible selection (screens.js keeps them on
   multi-page screens, where they flip whole pages — focus is then
   re-landed if the flip stranded it); Enter confirms the ringed
   control. Race states are untouched — device.js owns those keys. */
document.addEventListener("keydown",function(e){
 if(document.body.classList.contains("race-live")||document.body.classList.contains("race-result")||document.body.classList.contains("race-fs")||document.body.classList.contains("attract-on"))return;
 if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||""))return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  var st=window.__spoolPages&&window.__spoolPages.state();
  if(st&&st.pages>1){ setTimeout(function(){ var ae=document.activeElement; if(!ae||ae===document.body||ae.offsetParent===null) focusFirst(); },380); return; }
  e.preventDefault(); select(e.key==="ArrowDown"?1:-1);
 }
 else if(e.key==="Enter"){
  var ae2=document.activeElement;
  if(!ae2||ae2===document.body) confirmSelect();
 }
});
function confirmSelect(){
 var racing=document.body.classList.contains("race-live")&&!document.body.classList.contains("race-result");
 if(lastFocus&&lastFocus.id==="global-back"&&document.contains(lastFocus)){ lastFocus.click(); return; } /* v8685 SELECT on BACK always goes back, even mid-pass */
 if(lastFocus&&document.contains(lastFocus)&&lastFocus.offsetParent!==null&&!lastFocus.disabled&&lastFocus.id!=="drag-btn"&&lastFocus.id!=="nos-btn"){ lastFocus.click(); return; }
 if(racing) return; /* SELECT never interrupts a live pass */
 var rm=document.getElementById("rematch-btn");
 if(rm&&rm.offsetParent!==null){ rm.click(); return; }
 var db=document.getElementById("drag-btn");
 if(db&&/STAGE IT|RACE AGAIN/.test(db.textContent||"")) db.click();
}
var actions=[confirmSelect,function(){select(-1);},function(){select(1);},function(){press("drag-btn");},function(){press("nos-btn");}];
btns.forEach(function(b,i){
 b.addEventListener("pointerdown",function(e){e.preventDefault();try{b.focus({preventScroll:true});}catch(_){}if(b.__held)return;b.__held=true;b.__pointerFired=true;click();actions[i]();}); /* v205 hold = one press */
 ["pointerup","pointercancel","pointerleave"].forEach(function(t){b.addEventListener(t,function(){b.__held=false;});});
 b.addEventListener("click",function(e){e.preventDefault();if(b.__pointerFired){b.__pointerFired=false;return;}click();actions[i]();});
});
// post-race: same cabinet, only while the drag deck is on screen
function cabInview(){
 var db=document.getElementById("drag-body");
 if(!db){document.body.classList.remove("cab-inview");document.body.classList.remove("drag-inview");document.body.classList.remove("drag-near");return;}
 var r=db.getBoundingClientRect();
 var inview=r.bottom>80&&r.top<window.innerHeight-80;
 var near=r.bottom>-260&&r.top<window.innerHeight+260; /* v163 deck near viewport incl pre-stage approach */
 document.body.classList.toggle("drag-near",near);
 document.body.classList.toggle("drag-inview",inview); /* v162 dock hidden whenever drag deck on screen: STAGE IT + bottom nav clear pre-race */
 document.body.classList.toggle("cab-inview",inview&&document.body.classList.contains("race-result"));
}
var cabRaf=0,cabLast=0;function cabSoon(){if(cabRaf)return;
 // v3469: getBoundingClientRect at most 4x/s during a live race (class
 // mutations fired it per HUD change); result/menu stay instant.
 var wait=(document.body.classList.contains("race-live")&&!document.body.classList.contains("race-result"))?Math.max(0,250-(Date.now()-cabLast)):0;
 cabRaf=setTimeout(function(){cabRaf=requestAnimationFrame(function(){cabRaf=0;cabLast=Date.now();cabInview();});},wait);} /* v224 no forever interval */
window.addEventListener("scroll",cabSoon,{passive:true});
window.addEventListener("resize",cabSoon);
if(window.MutationObserver)new MutationObserver(cabSoon).observe(document.body,{attributes:true,attributeFilter:["class"]});
cabInview();
window.__spoolPanel={version:8685};
})();
