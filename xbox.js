// Spool Club v127 — Xbox-ready pass. Standalone layer, zero game-logic changes:
// controller-first menu navigation (D-pad/stick/A/B + arrow keys), TV safe
// zones + 1080p/4K scaling + big-text mode, achievements (local, sync-ready),
// console-build flag hiding external payment links, offline badge.
// Reads existing save keys only; writes ONLY its own achievement/display keys.
// Balance, garage, leaderboard, guest play untouched.
(function(){
"use strict";
var Q=location.search||"";
var CONSOLE=/[?&](console|xbox)=1/.test(Q);
var KIOSK=/[?&](kiosk|attract)=1/.test(Q);
var ACH_KEY="spoolclub_achievements", DISP_KEY="spoolclub_display";
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var disp=load(DISP_KEY,{});
var TV=!!disp.tv||CONSOLE||KIOSK||/[?&]tv=1/.test(Q);
/* v9848 AAA pass 8: big text is a TWO-step scale (Off / Big / Bigger) -
   one step was below the accessibility bar; disp.big stores the level
   (legacy true reads as level 1). Console mode floors at level 1. */
var BIGLVL=(disp.big===true?1:(parseInt(disp.big,10)||0));
if(CONSOLE&&BIGLVL<1)BIGLVL=1;
if(/[?&]bigtext=1/.test(Q)&&BIGLVL<1)BIGLVL=1;
var BIG=BIGLVL>0;

// ---------- styles: TV safe zone, scaling, focus ring, toast, badge ----------
var css=[
"body.xb-tv .wrap{padding:3.5vh 3.5vw!important;max-width:1280px!important;margin:0 auto}",
"body.xb-tv{font-size:18px}",
"@media(min-width:1900px){body.xb-tv{font-size:22px}body.xb-tv .wrap{max-width:1600px!important;margin:0 auto}}",
"body.xb-big{font-size:20px}body.xb-big button,body.xb-big a{font-size:1.08em}",
"@media(min-width:1900px){body.xb-big{font-size:26px}}",
"body.xb-big2{font-size:24px}body.xb-big2 button,body.xb-big2 a{font-size:1.14em}",
"@media(min-width:1900px){body.xb-big2{font-size:30px}}",
"body.xb-console #screen-stage{transform:scale(.95)}",
".xb-focus{outline:4px solid #f5c542!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(245,197,66,.35),0 0 24px rgba(245,197,66,.55)!important;position:relative;z-index:5}",
"#xb-toast{position:fixed;left:50%;bottom:calc(var(--cab-h,0px) + 14px);transform:translate(-50%,140%);z-index:300;background:rgba(16,24,39,.62) /* v5205 achievement toast translucent slim */ /* v4821 achievement toast translucent slim, above deck */;border:1px solid rgba(245,197,66,.7);border-radius:16px;padding:10px 18px;color:#fff;font-weight:800;font-size:16px;box-shadow:0 4px 14px rgba(0,0,0,.28) /* v5445 toast shadow slim */;transition:transform .35s ease;max-width:min(92vw,520px);text-align:center}",
"#xb-toast.show{transform:translate(-50%,0)}",
"#xb-toast small{display:block;color:#f5c542;font-weight:700;font-size:13px;letter-spacing:.12em}",
"#xb-offline{position:fixed;top:auto;bottom:calc(var(--cab-h,150px) + 10px);right:10px;z-index:300;pointer-events:none; /* CLOSURE PASS T5: was top:10px — the pill docked inside the sticky top bar's band (arcade-nav z-9500, coin chip) at z-300, so its left half painted UNDER the bar and only a fragment ('…garage & racing still work') showed beside the coin counter. It now docks 64px down, clear of the top chrome, whole on every screen where it appears; race states already hide it outright. */background:rgba(58,42,5,.62) /* v5181 offline pill translucent slim */;border:1px solid #f5c542;color:#ffd97a;border-radius:999px;padding:4px 10px;font-weight:800;font-size:13px;display:none}",
"#xb-bar{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:290;display:flex;gap:8px;flex-wrap:wrap;max-width:96vw}",
"#xb-bar button{background:rgba(16,24,39,.62) /* v4821 dock ghost */;border:1px solid #3a4a6b;color:#dbe7ff;border-radius:999px;padding:8px 14px;min-height:44px;font-weight:800;cursor:pointer}",
"body.race-fs #xb-bar,body.race-live #xb-bar,body.race-running #xb-bar,body.race-result #xb-bar{display:none!important} /* v4821 dock never over deck/slip */",
"body.race-live #xb-toast,body.race-running #xb-toast,body.race-result #xb-toast,body.race-fs #xb-toast{display:none!important} /* v4821 achievement toast never covers pass/slip */",
"body.race-live #xb-offline,body.race-running #xb-offline,body.race-result #xb-offline,body.race-fs #xb-offline{display:none!important}" /* v4845 nothing blocks: offline pill never covers Lane 2 plate/slip, returns after */,
"body.xb-console .xb-extpay{display:none!important}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function applyDisp(){
 document.body.classList.toggle("xb-tv",TV);
 document.body.classList.toggle("xb-big",BIGLVL>=1);
 document.body.classList.toggle("xb-big2",BIGLVL>=2);
 document.body.classList.toggle("xb-console",CONSOLE);
}
applyDisp();

// ---------- console build: no external payment links ----------
var PAY_RE=/gumroad\.com|stripe\.com|fourthwall\.com|paypal\.|checkout/i;
function tagPaymentLinks(){
 if(!CONSOLE)return 0;var n=0;
 document.querySelectorAll("a[href]").forEach(function(a){
  if(PAY_RE.test(a.getAttribute("href")||"")){a.classList.add("xb-extpay");a.setAttribute("aria-hidden","true");n++;}
 });
 return n;
}

// ---------- achievements: evaluated from existing save data ----------
var ACH=[
 {id:"first-win",icon:"🏆",name:"First Win",desc:"Win your first drag race",test:function(s){return s.winsTotal>=1;}},
 {id:"ten-machines",icon:"🏁",name:"Collector",desc:"Own 10 machines",test:function(s){return s.machines>=10;}},
 {id:"fifty-machines",icon:"👑",name:"Garage Royalty",desc:"Own 50 machines",test:function(s){return s.machines>=50;}},
 {id:"top-fuel",icon:"🔥",name:"Nitro Blood",desc:"Unlock a Top Fuel dragster",test:function(s){return s.hasTopFuel;}},
 {id:"jesko",icon:"⚡",name:"King's Keys",desc:"Own the Goldchaser V4-E",test:function(s){return s.hasJesko;}},
 {id:"perfect-streak",icon:"✨",name:"Perfect Streak",desc:"3 perfect shifts in a day",test:function(s){return s.perfectDay>=3;}},
 {id:"streak-7",icon:"📅",name:"Daily Driver",desc:"7-day play streak",test:function(s){return s.streak>=7;}},
 {id:"sub-8",icon:"🚀",name:"Seven-Second Club",desc:"Quarter mile under 8.00s",test:function(s){return s.bestEt>0&&s.bestEt<8;}},
 {id:"wins-25",icon:"🦍",name:"Strip Regular",desc:"Win 25 drag races",test:function(s){return s.winsTotal>=25;}}
];
function snapshot(){
 var garage=load("spoolclub_garage",[]),wins=load("spoolclub_wins",{}),
     streak=load("spoolclub_streak",{}),best=load("spoolclub_bestet",null),
     drag=load("spoolclub_drag",{});
 var ids={},wt=0,k;
 (Array.isArray(garage)?garage:[]).forEach(function(g){if(g&&g.id)ids[g.id]=1;});
 for(k in wins)wt+=Number(wins[k])||0;
 /* v9909 FINISH PATCH (owner ruling 2): both readers below pointed at
    save shapes the game no longer writes, so Sub-8 and Perfect Streak
    could never fire. Perfect-shift days now live in the Season Pass
    state (spoolclub_drag.__pass.daily[date].perfect, written by
    __passTask("perfect")); best ETs are a per-car map in
    spoolclub_bestet ({carId: seconds}), so Sub-8 reads the best
    (lowest) value in the map. Legacy scalar/{et} shapes still parse. */
 var perfect=0;try{var pd=(drag.__pass&&drag.__pass.daily)||{};var _nd=new Date(),_tk=_nd.getFullYear()+"-"+(_nd.getMonth()+1)+"-"+_nd.getDate();var d=pd[_tk];if(d)perfect=d.perfect||0;}catch(e){} /* the day key is the game's own todayKey() shape — local, unpadded (the old reader's zero-padded UTC ISO key missed on single-digit days and after ~5pm local) */
 var et=0;if(typeof best==="number")et=best;else if(best&&typeof best==="object"){et=Number(best.et||best.quarter||0)||0;for(var bk in best){var bv=Number(best[bk]);if(bv>0&&(!et||bv<et))et=bv;}}
 return {machines:Object.keys(ids).length,winsTotal:wt,
  hasTopFuel:!!(ids.nitromonster||ids.nitroqueen),hasJesko:!!ids.jeskov4e,
  perfectDay:perfect,streak:Number(streak.count)||0,bestEt:et};
}
var unlocked=load(ACH_KEY,{});
var toastEl=null,toastQ=[],toastBusy=false;
function toast(a){
 toastQ.push(a);if(toastBusy)return;toastBusy=true;
 (function next(){
  var _b=document.body&&document.body.classList;
  if(_b&&(_b.contains("race-live")||_b.contains("race-running")||_b.contains("race-result")||_b.contains("race-fs"))){ setTimeout(next,1200); return; } /* v4821 achievement defers off pass/slip, timer not burned unseen */
  var cur=toastQ.shift();if(!cur){toastBusy=false;return;}
  if(!toastEl){toastEl=document.createElement("div");toastEl.id="xb-toast";document.body.appendChild(toastEl);}
  toastEl.innerHTML="<small>ACHIEVEMENT UNLOCKED</small>"+cur.icon+" "+cur.name+" — "+cur.desc;
  toastEl.classList.add("show");
  setTimeout(function(){toastEl.classList.remove("show");setTimeout(next,400);},3600);
 })();
}
function checkAchievements(announce){
 var s=snapshot(),fresh=[];
 ACH.forEach(function(a){
  if(!unlocked[a.id]&&a.test(s)){unlocked[a.id]=new Date().toISOString();fresh.push(a);}
 });
 if(fresh.length){store(ACH_KEY,unlocked);if(announce!==false)fresh.forEach(toast);}
 return fresh;
}
// sync-ready: achievements ride the existing cloud save when signed in
// (add spoolclub_achievements to cloudsave KEYS at console integration);
// guest/local always works with no account.

// ---------- controller-first menu navigation ----------
var SEL="button:not([disabled]),a[href],input,select,textarea,[tabindex]:not([tabindex='-1'])";
function focusables(){
 return Array.prototype.filter.call(document.querySelectorAll(SEL),function(el){
  var r=el.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&
   getComputedStyle(el).visibility!=="hidden"&&getComputedStyle(el).display!=="none";
 });
}
var cur=null;
function setFocus(el){
 if(cur)cur.classList.remove("xb-focus");
 cur=el||null;
 if(cur){cur.classList.add("xb-focus");try{cur.focus({preventScroll:true});}catch(e){cur.focus();}
  cur.scrollIntoView({block:"nearest",inline:"nearest"});}
}
function move(dir){
 if(document.body.classList.contains("race-fs"))return; // race owns the pad
 var els=focusables();if(!els.length)return;
 if(!cur||els.indexOf(cur)<0){setFocus(els[0]);return;}
 var r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,best=null,bs=1e18;
 els.forEach(function(el){
  if(el===cur)return;var q=el.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
  var dx=x-cx,dy=y-cy;
  if(dir==="left"&&dx>=-4)return;if(dir==="right"&&dx<=4)return;
  if(dir==="up"&&dy>=-4)return;if(dir==="down"&&dy<=4)return;
  var primary=(dir==="left"||dir==="right")?Math.abs(dx):Math.abs(dy);
  var cross=(dir==="left"||dir==="right")?Math.abs(dy):Math.abs(dx);
  var score=primary+cross*2.2;
  if(score<bs){bs=score;best=el;}
 });
 if(best)setFocus(best);
}
function activate(){if(cur&&!document.body.classList.contains("race-fs"))cur.click();}
function back(){if(window.__spoolBack)window.__spoolBack();else document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true}));} /* v8685 gamepad B = central BACK */
document.addEventListener("keydown",function(e){
 if(document.body.classList.contains("race-fs"))return;
 var map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
 if(map[e.key]&&(cur||TV||CONSOLE)){e.preventDefault();move(map[e.key]);}
 else if(e.key==="Enter"&&cur&&document.activeElement===cur){/* native click */}
});
var padPrev=[],padRaf=0,stickCool=0;
function padLoop(){
 padRaf=requestAnimationFrame(padLoop);
 var pads=navigator.getGamepads?navigator.getGamepads():[],gp=null,i;
 for(i=0;i<pads.length;i++)if(pads[i]&&pads[i].connected){gp=pads[i];break;}
 if(!gp)return;
 if(document.body.classList.contains("race-fs")){padPrev=[];return;}
 function hit(idx){var b=gp.buttons[idx],on=!!(b&&(b.pressed||b.value>0.5)),was=!!padPrev[idx];padPrev[idx]=on;return on&&!was;}
 if(hit(14))move("left");if(hit(15))move("right");if(hit(12))move("up");if(hit(13))move("down");
 if(hit(0))activate();if(hit(1))back();
 var now=Date.now();
 if(now>stickCool){
  var ax=gp.axes[0]||0,ay=gp.axes[1]||0;
  if(Math.abs(ax)>0.6||Math.abs(ay)>0.6){
   move(Math.abs(ax)>Math.abs(ay)?(ax>0?"right":"left"):(ay>0?"down":"up"));
   stickCool=now+240;
  }
 }
}
window.addEventListener("gamepadconnected",function(){if(!padRaf)padLoop();if(!cur)move("down");});

// ---------- offline badge + display toggles ----------
var off=document.createElement("div");off.id="xb-offline";off.textContent="📴 Offline — garage & racing still work";
document.body.appendChild(off);
function net(){off.style.display=navigator.onLine?"none":"block";}
window.addEventListener("online",net);window.addEventListener("offline",net);net();

var bar=document.createElement("div");bar.id="xb-bar";
bar.innerHTML="<button type='button' id='xb-tv-btn'>📺 TV</button><button type='button' id='xb-big-btn'>🔠 Big text</button><button type='button' id='xb-ach-btn'>🏆 <span id='xb-ach-n'></span></button>";
document.body.appendChild(bar);
function achCount(){document.getElementById("xb-ach-n").textContent=Object.keys(unlocked).length+"/"+ACH.length;}
achCount();
document.getElementById("xb-tv-btn").addEventListener("click",function(){TV=!TV;disp.tv=TV;store(DISP_KEY,disp);applyDisp();});
document.getElementById("xb-big-btn").addEventListener("click",function(){BIGLVL=(BIGLVL+1)%3;BIG=BIGLVL>0;disp.big=BIGLVL;store(DISP_KEY,disp);applyDisp();this.textContent=BIGLVL?"\u{1F520} Big text \u00B7 "+BIGLVL:"\u{1F520} Big text";});
if(BIGLVL)document.getElementById("xb-big-btn").textContent="\u{1F520} Big text \u00B7 "+BIGLVL;
document.getElementById("xb-ach-btn").addEventListener("click",function(){
 /* v10041 verified fix: this was a blocking alert() — the achievements now
    render in a non-blocking in-page panel the player dismisses. */
 var panel=document.getElementById("xb-ach-panel");
 if(panel){ panel.remove(); return; }
 panel=document.createElement("div"); panel.id="xb-ach-panel";
 panel.setAttribute("role","dialog"); panel.setAttribute("aria-label","Spool Club achievements");
 panel.style.cssText="position:fixed;inset:auto 12px 84px 12px;max-height:62vh;overflow:auto;z-index:9990;background:rgba(6,10,20,.97);border:2px solid #f5b841;border-radius:14px;padding:14px 16px;color:#eef2f7;font:600 13px/1.5 system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.6)";
 var head=document.createElement("div");
 head.style.cssText="display:flex;justify-content:space-between;align-items:center;font-weight:900;letter-spacing:.06em;color:#ffd23f;margin-bottom:8px";
 head.innerHTML="<span>SPOOL CLUB ACHIEVEMENTS</span>";
 var x=document.createElement("button"); x.type="button"; x.textContent="✕ CLOSE";
 x.style.cssText="background:#131a29;color:#fff;border:1px solid #3a4a63;border-radius:8px;padding:4px 10px;cursor:pointer;font:700 11px system-ui";
 x.addEventListener("click",function(){ panel.remove(); });
 head.appendChild(x); panel.appendChild(head);
 ACH.forEach(function(a){ var row=document.createElement("div");
  row.textContent=(unlocked[a.id]?"✅ ":"🔒 ")+a.icon+" "+a.name+" — "+a.desc; panel.appendChild(row); });
 document.body.appendChild(panel);
});

// ---------- boot + periodic achievement sweep ----------
tagPaymentLinks();
checkAchievements(true);
setInterval(function(){if(document.body.classList.contains("race-live"))return; /* v3421 achievement sweep pauses mid-race */ checkAchievements(true);achCount();tagPaymentLinks();},5000);
window.addEventListener("storage",function(){checkAchievements(true);achCount();});

window.__spoolXbox={version:127,console:CONSOLE,tv:function(){return TV;},big:function(){return BIG;},
 achievements:ACH.map(function(a){return a.id;}),unlocked:function(){return unlocked;},
 check:checkAchievements,snapshot:snapshot,move:move,focus:function(){return cur;},
 tagPaymentLinks:tagPaymentLinks};
})();
