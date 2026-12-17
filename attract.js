// Spool Club — ATTRACT MODE (v186): arcade idle showcase, 2 cars racing.
// Rotating exhibition races across classes + high-score slide + QR door.
// Website hero demo and future Pi arcade kiosk (?kiosk=1 / ?attract=1).
// Exhibition only: never touches save, coins, ladder, or leaderboards.
// Any tap / click / key exits instantly. Never interrupts an active player:
// it only starts after a long idle stretch (or instantly in kiosk mode,
// once the intro gate is gone), and any input kills it in the same frame.
(function(){
"use strict";
var qs = new URLSearchParams(location.search);
var ATTRACT_Q = qs.get("attract") === "1";
var KIOSK = qs.get("kiosk") === "1" || ATTRACT_Q;
var IDLE_MS = ATTRACT_Q ? 0 : (KIOSK ? 4000 : 60000); // v168 ?attract=1 autoplays immediately; website 60s, kiosk 4s
var REARM_MS = qs.get("kiosk") === "1" ? 4000 : 60000; // after an exit tap, never instantly re-trap the player
var SLIDE_MS = 7000;                     // leaderboard / QR slide dwell
var DIST = {"8":201.17,"4":402.34,"2":804.67,"1":1609.34};
var DIST_LAB = {"8":"1/8 MILE","4":"1/4 MILE","2":"1/2 MILE","1":"1 MILE"};

// Exhibition card — every class gets its moment. ids must exist in cars.js.
var CARD = [
  {a:"supra",        b:"bentley",     d:"4", title:"🏁 TWIN-TURBO NIGHT",      sub:"Supra Mk4 Turbo vs Bentley Continental GT Speed"},
  {a:"jeskov4e",     b:"nitroqueen",  d:"4", title:"👑 KING vs QUEEN",        sub:"Jesko Absolut V4-E takes on Top Fuel royalty"},
  {a:"ackattack",    b:"lightningbolt",d:"1",title:"🏍️ FASTEST BIKES ON EARTH",sub:"Twin-turbo streamliners, standing mile"},
  {a:"superkart",    b:"jetkart",     d:"4", title:"🏎️ KART CHAOS",           sub:"The fastest karts of all time, twin-turbo'd"},
  {a:"dunereins",    b:"saltreins",   d:"1", title:"🐎 TWIN-JET CHARIOTS",    sub:"500 mph on cables. Launch control is a rumor"},
  {a:"sonicneedle",  b:"machneedle",  d:"1", title:"🚀 ROCKET CARS",          sub:"Supersonic needles, standing mile"},
  {a:"lumentrail",   b:"sonicpursuit",d:"4", title:"🌌 MOVIE MONSTERS",       sub:"Light-trail vs hyperthrust pursuit"},
  {a:"crushking",    b:"stackrig",    d:"4", title:"🛻 MONSTER vs RIG",       sub:"66-inch tires meet unstoppable momentum"},
  {a:"hydrofang",    b:"maglevneedle",d:"1", title:"🤪 FASTEST OF EVERYTHING",sub:"317 mph boat vs 375 mph maglev"}
];

function esc(s){ return String(s==null?"":s).replace(/[&<>\"']/g,function(ch){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]; }); }
function byId(id){
  var pools = [];
  if (typeof CARS !== "undefined") pools.push(CARS);
  if (typeof MONSTERS !== "undefined") pools.push(MONSTERS);
  for (var p=0;p<pools.length;p++)
    for (var i=0;i<pools[p].length;i++)
      if (pools[p][i].id===id) return pools[p][i];
  return null;
}

// --- physics v2 (v131): same calibrated model as the strip (physics.js),
// legacy curve only as a fallback if the module failed to load ---
var PHYS=window.__spoolPhys||null;
var VK=26, KD=0.00018;
function accelAt(A0,v,prof,cap,tL){
  if(PHYS&&prof) return PHYS.accelAt(A0,v,prof,cap,{tL:tL});
  var a=A0/(1+v/VK)-KD*v*v; return a<0.3?0.3:a; }
function solveA0(zero,top,car){
  if(PHYS&&car) return PHYS.machine(zero,top,car);
  var lo=2,hi=34,mid=10;
  for(var i=0;i<16;i++){ mid=(lo+hi)/2; var v=0,t=0,cap=top*0.44704;
    while(t<12){ v+=accelAt(mid,v)*0.01; if(v>cap)v=cap; t+=0.01; if(v>=26.8)break; }
    if(t>zero) lo=mid; else hi=mid; }
  return {A0:mid,prof:null}; }
// Pre-run one exhibition pass: returns sampled trace + ET/mph. Deterministic
// per (matchup, lap) so the show varies lap to lap but never lies about physics:
// skill factor is the same launch/shift/nitrous envelope a good player gets.
function runPass(car, dist, seed){
  var _m=solveA0(car.zero,car.top,car), A0=_m.A0, prof=_m.prof, cap=car.top*0.44704;
  var skill=0.97+((seed*37)%10)/10*0.06;           // 0.97–1.03, exhibition variance
  var v=0,x=0,t=0,dt=0.01,trace=[];
  while(t<60){
    var f=skill;
    if(t<1) f*=1.10;                                // launch
    if(t>=2.6&&t<3.5) f*=PHYS?PHYS.boostFactor(1.30,t,2.6,3.5,prof):1.30; // nitrous ramp
    v+=accelAt(A0,v,prof,cap,t)*f*dt; if(v>cap)v=cap; x+=v*dt; t+=dt;
    if(trace.length===0||t-trace[trace.length-1].t>=0.05) trace.push({t:t,x:x,v:v});
    if(x>=dist) break;
  }
  trace.push({t:t,x:dist,v:v});
  return {et:t, mph:v*2.23694, trace:trace};
}
function posAt(pass,t){
  var tr=pass.trace;
  if(t<=0) return {x:0,v:0};
  if(t>=pass.et) return {x:tr[tr.length-1].x, v:tr[tr.length-1].v};
  var lo=0,hi=tr.length-1;
  while(hi-lo>1){ var mid=(lo+hi)>>1; if(tr[mid].t<=t) lo=mid; else hi=mid; }
  var a=tr[lo],b=tr[hi],k=(t-a.t)/Math.max(0.0001,b.t-a.t);
  return {x:a.x+(b.x-a.x)*k, v:a.v+(b.v-a.v)*k};
}

// v168 single-source stage geometry (draw + test hook share this):
// portrait stage starts right under the header (no empty top third),
// lanes + cars scale up to fill the height above the QR/TAP chrome.
function layoutCalc(W,H){
  var portrait=W<H, shortH=H<620;
  var crowdY=portrait?Math.max(112,H*0.16):Math.max(64,H*(shortH?0.20:0.24));
  var crowdH=Math.max(30,H*(portrait?0.055:0.065));
  var laneTop=crowdY+crowdH+6;
  var bottomReserve=portrait?Math.max(150,H*0.155):(shortH?Math.max(74,H*0.19):Math.max(132,H*0.17));
  // v183 both cars in one glance: cap lane height so lane 2's car never
  // sits a screen below its label (King vs Queen screenshot: only Jesko
  // visible, Nitro Queen below the crop). Runoff fills the remainder.
  var laneH=Math.min(Math.max(64,(H-bottomReserve-laneTop)/2),Math.max(120,H*(portrait?0.235:0.30)));
  // v184 center the stage in leftover height: capped lanes left a dead
  // runoff band above the QR/TAP chrome on tall portrait phones.
  var leftover=(H-bottomReserve-laneTop)-laneH*2;
  if(leftover>24){ var shift=Math.min(leftover/2,H*0.09); crowdY+=shift; laneTop+=shift; }
  var trackL=Math.max(54,W*0.06), trackR=W-Math.max(16,W*0.03);
  var carW=Math.min((trackR-trackL)*(portrait?0.80:0.48),portrait?520:460);
  return {portrait:portrait,shortH:shortH,crowdY:crowdY,crowdH:crowdH,laneTop:laneTop,
    laneH:laneH,lane2Bottom:laneTop+laneH*2,bottomReserve:bottomReserve,
    trackL:trackL,trackR:trackR,carW:carW};
}
// v168 nameplate/speed fit: speed width is reserved FIRST (right edge
// inside the viewport), name shrinks then ellipsizes into what remains —
// the two can never collide or clip off the right edge.
function fitPlate(ctx,W,H,trackL,name,speedTxt){
  var speedX=Math.min(W-16,W-Math.max(20,W*0.035)); /* v170 mph clear of right edge */
  var sSize=Math.max(14,Math.min(34,H*0.032));
  ctx.font="900 "+sSize+"px system-ui";
  var sW=ctx.measureText(speedTxt).width, sMax=Math.max(72,(speedX-trackL)*0.40); /* v169 3-digit speed reserved first */
  if(sW>sMax){ sSize=Math.max(11,sSize*sMax/sW); ctx.font="900 "+sSize+"px system-ui"; sW=ctx.measureText(speedTxt).width; }
  var nSize=Math.max(12,Math.min(26,H*0.026));
  var nAvail=Math.max(40,speedX-sW-14-trackL);
  ctx.font="800 "+nSize+"px system-ui";
  var nW=ctx.measureText(name).width;
  if(nW>nAvail){ nSize=Math.max(9,nSize*nAvail/nW); ctx.font="800 "+nSize+"px system-ui"; nW=ctx.measureText(name).width; }
  var label=name;
  while(label.length>4 && ctx.measureText(label).width>nAvail) label=label.slice(0,-2)+"\u2026";
  return {label:label,nSize:nSize,nW:ctx.measureText(label).width,nAvail:nAvail,
          speedTxt:speedTxt,sSize:sSize,sW:sW,speedX:speedX,specAvail:Math.max(40,speedX-sW-18-trackL)};
}
function fitLine(ctx,txt,avail,weight,size){
  ctx.font=weight+" "+size+"px system-ui";
  var w=ctx.measureText(txt).width;
  if(w>avail){ size=Math.max(9,size*avail/w); ctx.font=weight+" "+size+"px system-ui"; }
  var label=txt;
  while(label.length>4 && ctx.measureText(label).width>avail) label=label.slice(0,-2)+"\u2026";
  return {label:label,size:size,w:ctx.measureText(label).width};
}

// --- overlay DOM (built once, reused) ---
var root=null, cv=null, ctx=null, raf=0, timers=[];
var state="off";            // off | race | slide
var lap=0, cardIdx=0, race=null, results=[];
var lastInput=Date.now(), idleTimer=0;
var REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); /* v6021 cinematic attract, reduced-motion safe */

function build(){
  if(root) return;
  root=document.createElement("div");
  root.id="attract";
  root.setAttribute("role","button");
  root.setAttribute("aria-label","Attract mode — tap to race");
  root.style.cssText="position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% 0%,#16264c 0%,#070d1d 48%,#02040a 100%);color:#e8ecf1; /* v5949 opaque night meet: home never stacks through attract */"+
    "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden;cursor:pointer;"+
    "display:none;user-select:none;-webkit-user-select:none;touch-action:manipulation";
  /* v6117 COMPLETE ATTRACT PRESENTATION REBUILD (owner decision):
     one cinematic composition, not stacked bands. Dominant brand block
     top-left, Orbital sky right, tall photographic scene, large grounded
     machines, INSERT COIN left, proportional four-button deck center,
     Player 2 contained bottom-right. Race/mechanics/save untouched. */
  root.innerHTML=
    '<canvas id="attract-cv"></canvas>'+
    '<div id="attract-head">'+
      '<div id="attract-logo"><img src="art/logo-primary-alpha.webp" alt="Spool Club"></div>'+
      '<span id="attract-night">DRAG STRIP 🏁 <b>NIGHT</b></span>'+
      '<div id="attract-title"></div><div id="attract-sub"></div>'+
      '<div class="attract-pills" aria-label="Modes">'+
        '<span>🌀 Drop</span><span>Battle</span><span class="on">Drag <b>Strip</b></span><span class="heritage">🏮 Heritage Duel</span></div>'+
      '<div id="attract-checker"><span>★ SPOOL CLUB ★ TWIN-TURBO NIGHT ★</span></div>'+
    '</div>'+
    '<div id="attract-phase" aria-hidden="true"></div>'+
    '<div id="attract-slide"></div><div id="attract-sound"></div>'+
    '<div id="attract-foot">'+
      '<div id="attract-tap"><div id="attract-insert">INSERT COIN</div>'+
        '<div id="attract-press">◀ PRESS START <span>/ TAP TO RACE</span> ▶</div>'+
        '<div id="attract-creditrow"><span id="attract-credits">CREDITS <b>00</b></span><span class="free">FREE RACE AVAILABLE</span></div></div>'+
      '<div id="attract-deck">'+
      [['#f4f7fb','#8a94a6','SELECT','START / MENU','#f5c542',''],['#16263f','#050b16','UP/DOWN','TUNE / CHANGE','#37c8ff','⇅'],
       ['#ff2a1e','#7a0d08','SHIFT','HIT ON RED!','#ff6a5e','H'],['#1c7cff','#062a66','NITROUS','HOLD TO SPRAY!','#37c8ff','🧴']].map(function(b){
        return '<div class="attract-deckcell"><div class="attract-btn" style="background:radial-gradient(circle at 35% 26%,#ffffffd9,transparent 42%),radial-gradient(circle at 50% 58%,'+b[0]+','+b[1]+' 80%)">'+b[5]+'</div>'+
        '<div class="attract-decklabel" style="color:'+b[4]+'">'+b[2]+'</div><div class="attract-decksub">'+b[3]+'</div></div>';}).join("")+
      '</div></div>'+
    '<style>'+
    '#attract-cv{position:absolute;inset:0;width:100%;height:100%}'+
    '#attract-head{position:absolute;inset:0 0 auto 0;z-index:5;pointer-events:none;padding:1vh 1.4vw 0;background:linear-gradient(180deg,rgba(2,4,10,.42),transparent 78%)}'+
    '#attract-logo img{display:block;width:min(47vw,680px);height:auto;max-height:31dvh;object-fit:contain;object-position:left top;mix-blend-mode:screen;filter:drop-shadow(0 8px 24px rgba(0,0,0,.65))}'+
    '#attract-night{position:absolute;top:2.2vh;right:1.6vw;border:2px solid #ff2ea6;border-radius:12px;padding:8px 20px;font-weight:900;font-style:italic;font-size:clamp(18px,2vw,30px);background:rgba(10,8,34,.88);box-shadow:0 0 20px rgba(255,46,166,.55)}#attract-night b{color:#ff5fc0}'+
    '#attract-title,#attract-sub,#attract-sound{display:none}'+
    '.attract-pills{display:grid;grid-template-columns:.82fr .82fr 1fr 1.28fr;gap:10px;width:min(63vw,900px);margin-top:-.4vh}'+
    ' .attract-pills span{white-space:nowrap;display:flex;align-items:center;justify-content:center;min-height:46px;border:2px solid #2a4a7c;border-radius:17px;padding:7px 6px;font-weight:900;font-size:clamp(17px,1.65vw,25px);background:rgba(5,16,40,.90);box-shadow:0 8px 24px rgba(0,0,0,.45)}'+
    '.attract-pills .on{border-color:#f5c542}.attract-pills .on b{color:#f5c542;margin-left:.28em}.attract-pills .heritage{border-color:#37c8ff;color:#dff4ff;background:linear-gradient(180deg,#1477e8,#0a3f9e)}'+
    '#attract-checker{width:min(63vw,900px);height:27px;margin-top:9px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#e8ecf1 0% 25%,#0a0d13 0% 50%) 0 0/18px 18px;border:2px solid #000;box-shadow:0 8px 24px rgba(0,0,0,.5)}'+
    '#attract-checker span{background:#0a0d13;color:#f5c542;font-weight:900;letter-spacing:.13em;font-size:clamp(12px,1.25vw,18px);padding:2px 20px;border:1px solid #f5c542;white-space:nowrap}'+
    '#attract-phase{position:absolute;left:43%;top:45%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;font-style:italic;font-weight:900;letter-spacing:.05em;font-size:clamp(34px,5vw,76px);color:#fff;text-shadow:0 0 26px rgba(55,200,255,.95),0 4px 0 rgba(0,0,0,.85);opacity:0;transition:opacity .18s;white-space:nowrap}'+
    '#attract-slide{position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:38vh 17vw 20vh 2vw;background:linear-gradient(rgba(5,8,16,.38),rgba(5,8,16,.72)),url(art/nightmeet-backdrop-land.webp?v=6117) center/cover!important;z-index:2}'+
    '#attract-foot{position:absolute;left:0;right:0;bottom:0;z-index:5;pointer-events:none;display:grid;grid-template-columns:29vw 55vw;align-items:end;column-gap:1vw;padding:0 15vw 1.2vh 1.6vw;box-sizing:border-box;background:linear-gradient(180deg,transparent,rgba(3,5,10,.72) 42%,rgba(3,5,10,.94))}'+
    '#attract-tap{text-align:left;font-weight:900;line-height:.98;padding-bottom:.6vh}'+
    '#attract-insert{font-style:italic;font-size:clamp(42px,4.5vw,68px);white-space:nowrap;background:linear-gradient(180deg,#fff7c0,#ffd23c 38%,#ff8a00 72%,#ff5a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px rgba(255,150,20,.75))}'+
    '#attract-press{display:inline-block;margin-top:7px;border:2px solid #37c8ff;border-radius:999px;padding:5px 22px;font-size:clamp(14px,1.35vw,20px);letter-spacing:.06em;background:rgba(6,14,28,.92);box-shadow:0 0 18px rgba(55,200,255,.45);white-space:nowrap}#attract-press span{color:#37c8ff}'+
    '#attract-creditrow{display:flex;flex-direction:column;gap:3px;margin-top:8px;font-size:clamp(12px,1.15vw,17px);letter-spacing:.13em}#attract-creditrow .free{color:#37d67a;font-weight:900}'+
    '#attract-deck{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;align-items:end}'+
    '.attract-deckcell{text-align:center;padding:7px 3px 6px;background:repeating-linear-gradient(45deg,#1a2130 0 5px,#070a11 5px 10px);border:2px solid #8a94a6;clip-path:polygon(7% 0,93% 0,100% 14%,100% 100%,0 100%,0 14%);box-shadow:inset 4px 0 0 rgba(255,46,166,.75),inset -4px 0 0 rgba(55,200,255,.75)}'+
    '.attract-btn{width:min(6.4vw,9dvh);height:min(6.4vw,9dvh);border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:clamp(28px,3vw,46px);color:#fff;text-shadow:0 2px 8px #000;border:5px solid #d7e0ec;box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(0,0,0,.5)}'+
    '.attract-decklabel{font-weight:900;font-style:italic;letter-spacing:.04em;font-size:clamp(17px,1.55vw,23px);text-shadow:0 2px 6px #000}.attract-decksub{font-weight:800;font-size:11px;text-shadow:0 1px 4px #000}'+
    '@keyframes attractInsertPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}#attract-insert{animation:attractInsertPulse 1.15s ease-in-out infinite;transform-origin:left bottom}'+
    '@keyframes attractDeckChase{0%,100%{box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8)}50%{box-shadow:0 0 0 4px #141a26,0 0 26px rgba(245,197,66,.8),0 8px 20px rgba(0,0,0,.8)}}.attract-btn{animation:attractDeckChase 1.6s ease-in-out infinite}'+
    '#attract-deck>div:nth-child(2) .attract-btn{animation-delay:.4s}#attract-deck>div:nth-child(3) .attract-btn{animation-delay:.8s}#attract-deck>div:nth-child(4) .attract-btn{animation-delay:1.2s}'+
    'body.attract-on{overflow:hidden!important}body.attract-on .wrap,body.attract-on #intro,body.attract-on #spool-tut{visibility:hidden!important}'+
    '@media (orientation:portrait){#attract-head{padding:1vh 3vw 0}#attract-logo img{width:min(63vw,520px);max-height:18dvh}#attract-night{top:1.4vh;right:3vw;font-size:15px;padding:6px 12px}.attract-pills{width:100%;gap:6px;margin-top:.6vh}.attract-pills span{min-height:42px;font-size:13px;border-radius:14px;padding:5px 2px}#attract-checker{width:calc(100% - 112px);height:24px;margin-top:7px}#attract-checker span{font-size:11px;padding:2px 10px}#attract-phase{left:42%;top:42%;font-size:34px}#attract-slide{padding:31vh 8vw 27vh;background:linear-gradient(rgba(5,8,16,.38),rgba(5,8,16,.72)),url(art/nightmeet-backdrop-port.webp?v=6117) center/cover!important}#attract-foot{display:block;padding:0 3vw calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,transparent,rgba(3,5,10,.88) 30%,#03050a)}#attract-tap{text-align:center;padding-bottom:6px}#attract-insert{font-size:clamp(42px,12vw,54px)}#attract-press{font-size:14px;padding:4px 18px}#attract-creditrow{flex-direction:row;justify-content:space-between;font-size:12px;margin-top:6px}#attract-deck{gap:6px}.attract-btn{width:min(15vw,7.2dvh);height:min(15vw,7.2dvh);font-size:30px}.attract-decklabel{font-size:16px}.attract-decksub{font-size:9px}}'+
    'body.attract-reduced #attract-insert,body.attract-reduced .attract-btn{animation:none!important}'+
    '@media (prefers-reduced-motion:reduce){#attract-insert,.attract-btn{animation:none}}</style>';
  document.body.appendChild(root);
  cv=root.querySelector("#attract-cv"); ctx=cv.getContext("2d");
  // Any input exits — capture phase so nothing underneath ever sees it.
  ["pointerdown","touchstart","mousedown","keydown","wheel"].forEach(function(ev){
    root.addEventListener(ev,function(e){ e.preventDefault(); e.stopPropagation(); exit(true); },{capture:true,passive:false});
  });
}
function el(id){ return root ? root.querySelector("#"+id) : null; }
function later(fn,ms){ var id=setTimeout(fn,ms); timers.push(id); return id; }
function clearTimers(){ timers.forEach(clearTimeout); timers=[]; if(raf) cancelAnimationFrame(raf); raf=0; }

function introGone(){
  if(ATTRACT_Q){ // v168 ?attract=1: no PRESS START gate in front of the trailer
    var gi=document.getElementById("intro");
    if(gi){ gi.classList.add("gone"); gi.style.display="none"; }
    return true;
  }
  var intro=document.getElementById("intro");
  return !intro || intro.style.display==="none" || intro.classList.contains("gone");
}
var RESULT_HOLD_MS=60000, resultSince=0, resultSeen=false;
function resultPresent(){
  if(!document.body) return false;
  if(document.body.classList.contains("race-finish-hold")||document.body.classList.contains("race-result")||document.body.classList.contains("race-done")) return true;
  var m=document.getElementById("drag-msg"), b=document.getElementById("drag-btn");
  return !!((m&&/TIMESLIP|RED LIGHT/.test(m.textContent||""))||(b&&/RACE AGAIN/.test(b.textContent||"")&&m&&/TIMESLIP|RED LIGHT|WIN|OUTRUN|LOSS/.test(m.textContent||"")));
}
function raceBusy(){
  if(!document.body) return false;
  if(document.body.classList.contains("race-live")){ resultSince=0; resultSeen=false; return true; }
  if(resultPresent()){
    if(!resultSeen){ resultSeen=true; resultSince=Date.now(); }
    return Date.now()-resultSince<RESULT_HOLD_MS; // v170 slip gets a full 60s, even kiosk/attract
  }
  if(resultSeen && Date.now()-resultSince<RESULT_HOLD_MS) return true; // result class removed early: hold persists
  if(resultSeen && Date.now()-resultSince>=RESULT_HOLD_MS){ resultSeen=false; resultSince=0; }
  return false;
}
function paintCredits(){ /* v5853 existing balance only; purchase stays in shop */
  var c=el("attract-credits"); if(!c) return;
  var bal=0; try{ bal=+(JSON.parse(localStorage.getItem("spoolclub_coins")||"{}").bal)||0; }catch(e){}
  c.innerHTML="CREDITS <b style=\"font-size:1.35em\">"+String(bal).padStart(2,"0")+"</b>";
}
function paintSound(){
  var chip=el("attract-sound"); if(!chip) return;
  var muted=false; try{ muted=!!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){}
  var st=null; try{ st=window.__spoolMusic&&window.__spoolMusic.state(); }catch(e){}
  if(muted) chip.textContent="🔇 SOUND OFF IN SETTINGS";
  else if(st&&st.unlocked&&st.ctxState==="running") chip.textContent="🔊 SOUND ON";
  else chip.textContent="🔇 TAP FOR SOUND";
}
function screenBlocked(){
  if(KIOSK) return false;
  var modal=document.getElementById("car-modal");
  if(modal && modal.style.display && modal.style.display!=="none") return true;
  return document.body && document.body.getAttribute("data-arcade-screen")==="shop";
}
function start(){
  if(state!=="off" || document.hidden || raceBusy() || !introGone() || screenBlocked()) return;
  build(); preloadCard(); paintSound(); paintCredits();
  root.style.display="block";document.body.classList.add("attract-on");document.body.classList.toggle("attract-reduced",REDUCED);
  document.documentElement.style.overflow="hidden";
  nextRace();
}
var exitAt=0;
function exit(byInput){
  if(state==="off" || Date.now()-exitAt<400) return;
  exitAt=Date.now();
  state="off"; clearTimers();
  if(root) root.style.display="none";document.body.classList.remove("attract-on","attract-challenger");
  document.documentElement.style.overflow="";
  lastInput=Date.now(); armIdle();
  // Kiosk: the exit tap is a user gesture — take fullscreen for the cabinet.
  if(byInput && KIOSK && !document.fullscreenElement && document.documentElement.requestFullscreen){
    try{ var p=document.documentElement.requestFullscreen(); if(p&&p.catch)p.catch(function(){}); }catch(e){}
  }
  if(byInput){ // v186 the tap IS the audio unlock gesture — sound on for the race it stages
    try{ if(window.__spoolUnlockAudio) window.__spoolUnlockAudio(); }catch(e){}
  }
  if(byInput){ // v170 TAP TO RACE: one tap stages, never lands on homepage
    var suppressUntil=Date.now()+900;
    var suppress=function(e){ if(e.isTrusted && Date.now()<suppressUntil){ e.preventDefault(); e.stopPropagation(); } };
    ["click","mousedown","touchend"].forEach(function(ev){ window.addEventListener(ev,suppress,true); });
    setTimeout(function(){ ["click","mousedown","touchend"].forEach(function(ev){ window.removeEventListener(ev,suppress,true); }); },950);
    var tries=0;
    var stage=function(){
      if(document.body.classList.contains("race-live")) return;
      var deck=document.getElementById("drag-body"), btn=document.getElementById("drag-btn");
      if(deck) deck.scrollIntoView({block:"center"});
      if(btn && /STAGE IT|RACE AGAIN/.test(btn.textContent||"")) btn.click(); // explicit tap overrides result hold
      if(!document.body.classList.contains("race-live") && ++tries<20) setTimeout(stage,80);
    };
    setTimeout(stage,30);
  }
}
var booted=false;
function armIdle(){
  clearTimeout(idleTimer);
  var wait=(ATTRACT_Q && !booted && !resultPresent()) ? 0 : Math.max(250,REARM_MS-(Date.now()-lastInput));
  idleTimer=setTimeout(function check(){
    if(state!=="off") return;
    if(Date.now()-lastInput<REARM_MS && !(ATTRACT_Q&&!booted)){ armIdle(); return; }
    if(!document.hidden && !raceBusy() && introGone() && !screenBlocked()){ booted=true; start(); }
    else idleTimer=setTimeout(check,500); // raceBusy enforces 60s result hold before this can start
  }, wait);
}
["pointerdown","touchstart","mousedown","keydown","wheel","scroll"].forEach(function(ev){
  window.addEventListener(ev,function(){ lastInput=Date.now(); if(state==="off") armIdle(); },{passive:true});
});
document.addEventListener("visibilitychange",function(){
  lastInput=Date.now();
  if(document.hidden && state!=="off") exit(false);
});

// --- race scene ---
var imgCache={};
function imgFor(car){
  var rearSrc="art/rear/"+car.id+".webp?v=5613"; /* v190 rear-chase attract, side fallback */
  if(!imgCache[rearSrc]){ var rim=new Image(); rim.src=rearSrc; imgCache[rearSrc]=rim; }
  if(imgCache[rearSrc].complete&&imgCache[rearSrc].naturalWidth) return imgCache[rearSrc];
  var src=car.sideArt||car.art; if(!src) return null;
  if(!imgCache[src]){ var im=new Image(); im.src=src; imgCache[src]=im; }
  var im=imgCache[src];
  if(im.complete&&im.naturalWidth) return im;
  var fbSrc="art/cut/"+car.id+".webp?v=170"; // v167 cut fallback while side art loads/fails: car never invisible
  if(!imgCache[fbSrc]){ var fb=new Image(); fb.src=fbSrc; imgCache[fbSrc]=fb; }
  var fb2=imgCache[fbSrc];
  return (fb2.complete&&fb2.naturalWidth)?fb2:im;
}
function imgSide(car){ /* v5925 attract hero side-profile only */
  var src=car.sideArt||car.art; if(!src) return imgFor(car);
  if(!imgCache[src]){ var im=new Image(); im.src=src; imgCache[src]=im; }
  var im=imgCache[src]; return (im.complete&&im.naturalWidth)?im:imgFor(car);
}
function preloadCard(){ var m=CARD[cardIdx%CARD.length]; var a=byId(m.a),b=byId(m.b); if(a)imgSide(a); if(b)imgSide(b); } /* v3421 preload next matchup only, not all 16 cars */
function nextRace(){
  if(state==="off" && !root) return;
  state="race"; clearTimers();document.body.classList.remove("attract-challenger");
  var m=CARD[cardIdx%CARD.length]; cardIdx++;
  var A=byId(m.a), B=byId(m.b);
  if(!A||!B){ later(nextRace,300); return; }
  var dist=DIST[m.d];
  var pA=runPass(A,dist,lap*2+cardIdx), pB=runPass(B,dist,lap*2+cardIdx+1);
  race={m:m,A:A,B:B,pA:pA,pB:pB,dist:dist,t0:performance.now(),
        scale:Math.max(1,Math.max(pA.et,pB.et)/9)};   // mile shows in ~9s, ET stays real
  el("attract-title").textContent=m.title+" · "+DIST_LAB[m.d];
  el("attract-sub").textContent=m.sub+" — exhibition, no coins on the line";
  el("attract-slide").style.display="none";
  cv.style.display="block";
  imgSide(A); imgSide(B); paintSound();
  // exhibition sound only if audio already unlocked by a prior tap (autoplay policy)
  try{ if(window.__spoolMusic) window.__spoolMusic.attractCue({scale:race.scale,etA:pA.et,etB:pB.et}); }catch(e){}
  raf=requestAnimationFrame(drawRace);
}
var lastPaint=0;
function drawRace(now){
  if(state!=="race"||!race) return;
  if(now-lastPaint>1000){lastPaint=now;paintSound();}
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  /* v6045 best-gameplay camera: punch-in on launch + nitro, settle after */
  var _ct=((now-race.t0)/1000)*race.scale,_crt=_ct-2.8;
  var _zoom=REDUCED?1:(1+0.055*Math.exp(-Math.pow(_crt-0.15,2)/0.08)+0.045*Math.exp(-Math.pow(_crt-3.0,2)/0.12));
  if(_zoom>1.001){ctx.translate(W/2,H*0.58);ctx.scale(_zoom,_zoom);ctx.translate(-W/2,-H*0.58);}
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
  /* v5925 SIDE-PROFILE attract hero (owner target): wet night meet,
     skyline/crowd/string lights/neon signs/big tree, two LARGE cars.
     Scene band sits between header and reserved footer rows. */
  var land=W>H;
  /* v6021 FULL-SCREEN trailer scene: no reserved bands, no home ghost.
     Header/footer are overlays on one tall cinematic night-meet plate. */
  var sceneTop=0,sceneBot=H,sceneH=H;
  var horizon=H*(land?0.565:0.505); /* v6117 tall scene */
  /* v5973 tall layered night-meet backdrop assets: photographic skyline,
     crowd silhouettes, string lights, barriers, wet asphalt. No confetti. */
  ctx.fillStyle="#02040a";ctx.fillRect(0,0,W,H);
  if(!drawRace._bgLand){drawRace._bgLand=new Image();drawRace._bgLand.src="art/nightmeet-backdrop-land.webp?v=5973";
    drawRace._bgPort=new Image();drawRace._bgPort.src="art/nightmeet-backdrop-port.webp?v=5973";}
  var bg=land?drawRace._bgLand:drawRace._bgPort;
  var camPan=REDUCED?0:Math.sin(now/5200)*W*0.008;
  if(bg.complete&&bg.naturalWidth){
    /* v6117 full-bleed photographic plate: sky, skyline, crowd and wet
       track are one tall scene; no cropped band, no empty sky shelf. */
    var bs=Math.max(W*1.035/bg.naturalWidth,H*1.035/bg.naturalHeight);
    var bw=bg.naturalWidth*bs,bh=bg.naturalHeight*bs;
    ctx.drawImage(bg,(W-bw)/2+camPan,H-bh,bw,bh);
    /* depth fog + skyline glow */
    var fog=ctx.createLinearGradient(0,horizon-H*0.22,0,horizon);
    fog.addColorStop(0,"rgba(90,80,220,0)");fog.addColorStop(1,"rgba(120,90,255,.20)");
    ctx.fillStyle=fog;ctx.fillRect(0,horizon-H*0.22,W,H*0.22);
  }
  var shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,"rgba(2,4,10,.58)");shade.addColorStop(.24,"rgba(2,4,10,.05)");
  shade.addColorStop(.72,"rgba(2,4,10,0)");shade.addColorStop(1,"rgba(2,4,10,.82)");
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  /* v6117 plate carries crowd/barriers/signs; DOM carries brand checker. */
  // Orbital barrel-roll: upright at the top of the arc, corkscrew trail
  // (owner-approved target). Sky band only — never over cars/tree/lanes.
  {var ocyc=((now-race.t0)/1000)%9;
   var op=qs.get("orbital")==="peak"?0.5:(ocyc<4.2?ocyc/4.2:-1);
   if(op>=0){if(!drawRace._orb){drawRace._orb=new Image();drawRace._orb.src="art/cut/roadster2.webp?v=5973";}
    var oi=drawRace._orb,ow=Math.min(390,W*(land?0.235:0.52)),oh=ow*0.34; /* v6117 mandatory barrel-roll flyby, pilot visible */
    var baseY=horizon-H*(land?0.300:0.140);
    var arc=function(q){return{x:(land?-W*0.05:-W*0.25)+q*W*(land?1.30:1.30),y:baseY-Math.sin(q*Math.PI)*H*0.075};};
    var pt=arc(op),ox=pt.x,oy=pt.y;
    // corkscrew: two helix strands trailing the arc path, fading out
    ctx.save();ctx.lineCap="round";
    for(var strand=0;strand<2;strand++){
      for(var k=2;k<120;k++){
        var q=op-k*0.0042;if(q<0)break;
        var hp=arc(q),fade=1-k/120,amp=H*0.042*(k/120);
        var ph=k*0.62-now/75+strand*Math.PI;
        var hx=hp.x+Math.cos(ph)*amp*0.45,hy=hp.y+Math.sin(ph)*amp;
        var q2=op-(k-2)*0.0042,hp2=arc(Math.max(0,q2)),ph2=(k-2)*0.62-now/75+strand*Math.PI;
        var amp2=H*0.042*((k-2)/120);
        ctx.strokeStyle=strand?"rgba(255,90,60,"+(0.85*fade)+")":"rgba(70,190,255,"+(0.9*fade)+")";
        ctx.lineWidth=Math.max(1,5.5*fade);ctx.shadowColor=strand?"rgba(255,90,60,.8)":"rgba(70,190,255,.85)";ctx.shadowBlur=10*fade;
        ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hp2.x+Math.cos(ph2)*amp2*0.45,hp2.y+Math.sin(ph2)*amp2);ctx.stroke();
      }
    }
    // sparkle core at trail head
    var cg=ctx.createRadialGradient(ox-ow*.42,oy,1,ox-ow*.42,oy,ow*.30);
    cg.addColorStop(0,"rgba(255,255,255,.95)");cg.addColorStop(.35,"rgba(255,170,60,.75)");cg.addColorStop(1,"rgba(255,46,166,0)");
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(ox-ow*.42,oy,ow*.30,0,7);ctx.fill();
    ctx.restore();
    if(oi.complete&&oi.naturalWidth){
      var roll=(op-0.5)*Math.PI*2; /* one full barrel roll, upright at arc top */
      var sy=Math.cos(roll);if(Math.abs(sy)<0.16)sy=sy<0?-0.16:0.16;
      var pitch=-Math.cos(op*Math.PI)*0.30;
      ctx.save();ctx.translate(ox,oy);ctx.rotate(pitch);ctx.scale(1,sy);
      ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=18;
      ctx.drawImage(oi,-ow/2,-oh/2,ow,oh);ctx.restore();
    }
   }}
  /* v6117 wet track is photographic; only lane glow/reflections overlay. */
  var roadTop=horizon+H*0.018,roadBot=H*(land?0.862:0.798),laneH=(roadBot-roadTop)/2;
  [["255,46,166",.10],["55,200,255",.34],["245,197,66",.58],["255,120,40",.80]].forEach(function(ns){
    var wg=ctx.createLinearGradient(0,roadTop,0,roadBot);wg.addColorStop(0,"rgba("+ns[0]+",.20)");wg.addColorStop(1,"rgba("+ns[0]+",0)");
    ctx.fillStyle=wg;ctx.fillRect(W*ns[1],roadTop,W*0.014,roadBot-roadTop);});
  var t=((now-race.t0)/1000)*race.scale,treeT=2.8,rt=t-treeT; /* v6021 burnout+tree choreography */
  // BIG tree right, housing + 60' board
  var tx=W*(land?0.795:0.66),tsp=Math.max(19,Math.min(32,H*0.042)),br=tsp*0.44,ty=roadTop-tsp*4.15; /* v5973 big tree contained in scene */
  ctx.fillStyle="#11151f";ctx.fillRect(tx-7,ty-8,14,roadTop-ty+8);ctx.fillStyle="rgba(245,197,66,.85)";ctx.fillRect(tx-7,ty-8,2,roadTop-ty+8);ctx.fillRect(tx+5,ty-8,2,roadTop-ty+8);
  ctx.fillStyle="rgba(8,11,18,.96)";ctx.strokeStyle="rgba(245,197,66,.85)";ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(tx-br*2.65,ty-tsp*.62,br*5.3,tsp*4.45,12);ctx.fill();ctx.stroke();
  ctx.fillStyle="#0a0d13";ctx.strokeStyle="#f5c542";ctx.beginPath();ctx.roundRect(tx-31,ty-tsp*1.42,62,30,5);ctx.fill();ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 19px system-ui";ctx.textAlign="center";ctx.fillText("60'",tx,ty-tsp*1.42+21);ctx.textAlign="left";
  var bulb=function(bx,by,lit,col){if(lit){var hg=ctx.createRadialGradient(bx,by,1,bx,by,br*3.6);
      hg.addColorStop(0,col+"dd");hg.addColorStop(1,col+"00");ctx.fillStyle=hg;ctx.beginPath();ctx.arc(bx,by,br*3.6,0,7);ctx.fill();
      var lg=ctx.createRadialGradient(bx-br*.3,by-br*.3,1,bx,by,br);lg.addColorStop(0,"#fffbe8");lg.addColorStop(.45,col);lg.addColorStop(1,"rgba(0,0,0,.45)");ctx.fillStyle=lg;}
    else ctx.fillStyle="#2c3548";ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill();
    ctx.strokeStyle="rgba(0,0,0,.75)";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.28)";ctx.beginPath();ctx.arc(bx-br*.32,by-br*.36,br*.22,0,7);ctx.fill();};
  for(var s2=0;s2<3;s2++){bulb(tx-br*1.28,ty+s2*tsp,(rt<0&&t>1.75+s2*0.35),"#f5c542");bulb(tx+br*1.28,ty+s2*tsp,(rt<0&&t>1.75+s2*0.35),"#f5c542");}
  bulb(tx-br*1.28,ty+3*tsp,rt>=0,"#37d67a");bulb(tx+br*1.28,ty+3*tsp,rt>=0,"#37d67a");
  bulb(tx-br*1.28,ty+4*tsp,false,"#e5484d");bulb(tx+br*1.28,ty+4*tsp,false,"#e5484d");
  // two LARGE side-profile machines, far lane then near lane
  var posA=posAt(race.pA,Math.max(0,rt)),posB=posAt(race.pB,Math.max(0,rt));
  [{car:race.B,pos:posB,lane:0,hot:"140,200,255"},{car:race.A,pos:posA,lane:1,hot:"255,150,45"}].forEach(function(L){
    var prog=Math.max(0,Math.min(1,L.pos.x/race.dist));
    var depth=L.lane?1:0.78; /* v6021 cinematic depth: near lane larger */
    var cw=Math.min(W*(land?(L.lane?0.65:0.51):(L.lane?0.96:0.80)),980),im=imgSide(L.car);
    var ar=im&&im.naturalWidth?im.naturalWidth/im.naturalHeight:3.1;
    var ih=Math.min(cw/ar,H*(land?(L.lane?0.245:0.195):(L.lane?0.185:0.150)));cw=ih*ar; /* v6117 large grounded machines */
    var shake=(rt<0&&!REDUCED)?Math.sin(now/38+L.lane*2)*1.6:0;
    var x=(L.lane?W*0.018:W*0.145)+prog*W*(L.lane?0.17:0.14)+shake,base=L.lane?roadBot:H*(land?0.728:0.668);
    // wet reflection + shadow
    ctx.save();ctx.globalAlpha=.40;ctx.translate(x,base+4);ctx.scale(1,-0.46);
    if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,0,-ih,cw,ih);ctx.restore();
    ctx.save();var ug=ctx.createRadialGradient(x+cw/2,base+5,4,x+cw/2,base+5,cw*.52);ug.addColorStop(0,"rgba("+L.hot+",.34)");ug.addColorStop(1,"rgba("+L.hot+",0)");ctx.fillStyle=ug;ctx.beginPath();ctx.ellipse(x+cw/2,base+5,cw*.52,13,0,0,7);ctx.fill();ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.ellipse(x+cw/2,base+3,cw*.46,7,0,0,7);ctx.fill();ctx.restore();
    if(t<1.7&&!REDUCED){ /* burnout smoke rolling off rear tire */
      for(var sm=0;sm<9;sm++){var sp=((now/620)+sm/9+L.lane*.37)%1;
        ctx.fillStyle="rgba(225,235,245,"+(0.30*(1-sp))+")";
        ctx.beginPath();ctx.ellipse(x+cw*0.16-sp*cw*0.20,base-ih*0.16-sp*ih*0.55,cw*(0.05+sp*0.10),ih*(0.16+sp*0.30),-0.4,0,7);ctx.fill();}
    }
    if(rt>0.4&&!REDUCED){ctx.strokeStyle="rgba(190,230,255,.28)";ctx.lineWidth=2;
      for(var sl=0;sl<5;sl++){var sly=base-ih*(0.25+sl*0.16),slx=x-((now/3+sl*173)%Math.max(80,W*0.16));
        ctx.beginPath();ctx.moveTo(slx,sly);ctx.lineTo(slx-W*0.055,sly);ctx.stroke();}}
    // exhaust fire behind rear (left), anchored, lane-contained
    var ek=rt<0?0.85+0.45*Math.abs(Math.sin(now/85+L.lane)):Math.max(.4,1.55-rt*.32);
    var ex=x+cw*0.17,ey=base-ih*0.20,el=cw*0.22*Math.min(ek,1.05),ew=ih*0.085*Math.min(ek,1.05); /* v5973 exhaust anchored, not blob */
    var eg=ctx.createLinearGradient(ex-el,ey,ex,ey);
    eg.addColorStop(0,"rgba(255,90,40,0)");eg.addColorStop(.45,"rgba("+L.hot+",.75)");eg.addColorStop(.8,"rgba(255,205,90,.98)");eg.addColorStop(1,"rgba(255,255,240,.98)");
    ctx.fillStyle=eg;ctx.beginPath();ctx.moveTo(ex,ey-ew);
    ctx.quadraticCurveTo(ex-el*.55,ey-ew*1.7,ex-el,ey);
    ctx.quadraticCurveTo(ex-el*.55,ey+ew*1.7,ex,ey+ew);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(220,235,255,.28)";ctx.beginPath();ctx.ellipse(ex-el*.72,ey-ew*.25,el*.16,ew*.55,0,0,7);ctx.fill();
    if(im&&im.complete&&im.naturalWidth){ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;
      ctx.drawImage(im,x,base-ih,cw,ih);ctx.restore();
      if(window.SpoolWheels){ctx.save();ctx.translate(x+cw/2,base);
       SpoolWheels.draw(ctx,L.car,cw,ih,[0,0,1,1],{mph:rt>0?(L.pos.v||0)*2.23694:0,burnout:t<1.7,slip:rt>0&&rt<1?1-rt:0,nitro:rt>=2.6&&rt<3.6,dt:1/60,lane:'att'+L.lane,reduced:REDUCED});ctx.restore();}} /* v6213 attract drivetrain wheels */
  });
  var ph=el("attract-phase");
  if(ph){var ptxt=t<1.7?["MIA: FULL SEND!","DEX: CALCULATED.","RICKY: CROWN UP."][cardIdx%3]+" · BURNOUT":(rt<0?"STAGE…":(rt<0.7?"GO!":(rt>=2.0&&rt<2.6?"PERFECT SHIFT":(rt>=2.6&&rt<3.6?"NITROUS!":""))));
    if(ph.textContent!==ptxt)ph.textContent=ptxt;ph.style.opacity=ptxt?"1":"0";}
  var done = rt>=Math.max(race.pA.et,race.pB.et)+0.4;
  if(done){
    var winA=race.pA.et<=race.pB.et;
    var w=winA?race.A:race.B, wp=winA?race.pA:race.pB, lp=winA?race.pB:race.pA;
    results.unshift({name:w.name,et:wp.et,mph:wp.mph,lab:DIST_LAB[race.m.d]});
    results=results.slice(0,5);
    el("attract-title").textContent="🏆 "+w.name+" — "+wp.et.toFixed(2)+"s @ "+Math.round(wp.mph)+" mph";
    el("attract-sub").textContent="by "+Math.abs(lp.et-wp.et).toFixed(2)+"s · exhibition pass, real physics";
    if(ph){ph.textContent="PHOTO FINISH";ph.style.opacity="1";}
    state="between";
    later(function(){ if(state!=="off") showSlide(); },2600);
    return;
  }
  raf=requestAnimationFrame(drawRace);
}

// --- leaderboard / high-score slide (real board when available, never faked) ---
function boardRows(){
  try{
    var b=window.__spoolBoard;
    if(b&&b.cache){ var rows=(b.cache()||{}).overall; if(rows&&rows.length) return rows.slice(0,5); }
  }catch(e){}
  return null;
}
function showSlide(){
  state="slide";var _ph=el("attract-phase");if(_ph)_ph.style.opacity="0"; clearTimers();document.body.classList.add("attract-challenger");
  cv.style.display="none";
  var slide=el("attract-slide");
  var rows=boardRows(), h="", localRows=null;
  try{ var _arc=JSON.parse(localStorage.getItem("spoolclub_arcade_v1")||"null");
   if(_arc&&_arc.scores&&_arc.scores.length) localRows=_arc.scores.slice(0,5); }catch(e){} /* v232 initials table */
  h+='<div style="width:min(680px,94vw);max-height:54vh;overflow-y:auto;display:flex;flex-direction:column;justify-content:center;background:rgba(13,17,25,.94);border:1px solid #2a3342;'+
     'border-radius:18px;padding:3vh 4vw;text-align:center">';
  if(localRows){
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">🏆 HIGH SCORES</div>';
    localRows.forEach(function(r,i){
      h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
         'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
         '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(r.ini)+' <span style="color:#9fb0c3;font-size:.72em">'+esc(r.car)+'</span></span>'+
         '<b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
    });
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">Beat the table. Enter your initials. Become the cabinet legend.</div>';
  } else if(rows){
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">🏆 FASTEST QUARTER — REAL RACERS</div>';
    rows.forEach(function(r,i){
      h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
         'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
         '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(r.car_name||"Racer")+'</span>'+
         '<b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
    });
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">Sign in and your best quarter posts automatically.</div>';
  } else {
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">🏆 EXHIBITION WINNERS</div>';
    if(results.length){
      results.forEach(function(r,i){
        h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
           'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
           '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(r.name)+
           ' <span style="color:#9fb0c3;font-size:.72em">'+esc(r.lab)+'</span></span>'+
           '<b>'+r.et.toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
      });
    } else {
      h+='<div style="color:#9fb0c3;padding:2vh 0">First exhibition pass coming up…</div>';
    }
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">'+
       '90+ machines · karts to rocket cars · daily drop · coins earn free daily</div>';
  }
  h+='</div>';
  slide.innerHTML=h;
  slide.style.background="linear-gradient(rgba(5,8,16,.30),rgba(5,8,16,.68)),url(art/nightmeet-backdrop-"+(root.clientWidth>root.clientHeight?"land":"port")+".webp?v=6117) center/cover";
  slide.style.display="flex";
  el("attract-title").textContent="A R C A D E   D R A G   R A C I N G"; /* v231 concept subtitle, logo above carries both turbos */
  el("attract-sub").textContent="Scan the code or tap anywhere to race free"; paintCredits();
  lap++;
  later(function(){ if(state!=="off") nextRace(); },SLIDE_MS);
}

// Manual door + test hooks. A small "▶ Attract" button is injected only in
// kiosk mode (cabinet demo) so the website UI stays untouched; on the web,
// attract is idle-only (60s) or ?attract=1.
if(KIOSK){
  var btn=document.createElement("button");
  btn.id="attract-btn"; /* v4821 kiosk door never sits over deck/lanes */
  btn.textContent="▶ Attract";
  btn.style.cssText="position:fixed;right:12px;bottom:12px;z-index:9998;min-height:44px;padding:0 16px;"+
    "border-radius:12px;border:1px solid rgba(245,197,66,.65);background:rgba(13,16,21,.62);color:#f5c542;font-weight:800;cursor:pointer";
  var _as=document.createElement("style");
  _as.textContent="body.race-live #attract-btn,body.race-running #attract-btn,body.race-result #attract-btn,body.race-fs #attract-btn,body.race-live #attract,body.race-running #attract,body.race-result #attract{display:none!important} /* v4941 attract never covers staging/pass/slip */";
  document.head.appendChild(_as);
  btn.addEventListener("click",function(){ lastInput=0; start(); });
  if(document.body) document.body.appendChild(btn);
  else document.addEventListener("DOMContentLoaded",function(){ document.body.appendChild(btn); });
}
window.__spoolAttract={start:start,exit:function(){exit(false);},
  state:function(){return state;},card:CARD,runPass:runPass,byId:byId,
  results:function(){return results;},layout:layoutCalc,fitPlate:fitPlate,attractQ:ATTRACT_Q,raceBusy:raceBusy,resultHoldMs:RESULT_HOLD_MS,proof:function(){var m=null,s=null,r=null;try{m=window.__spoolMusic&&window.__spoolMusic.state();}catch(e){}try{s=window.__spoolSfx&&window.__spoolSfx.state();}catch(e){}try{r=window.__spoolRaceAudio&&window.__spoolRaceAudio.state();}catch(e){}return{state:state,chip:(el("attract-sound")||{}).textContent||"",music:m,sfx:s,race:r};}}; /* v224 TAP TO RACE sound proof */
if(ATTRACT_Q){ booted=true; start(); } else armIdle(); // v169 cold ?attract=1 starts synchronously, no intro/timer race
})();
