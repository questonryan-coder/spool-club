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

function build(){
  if(root) return;
  root=document.createElement("div");
  root.id="attract";
  root.setAttribute("role","button");
  root.setAttribute("aria-label","Attract mode — tap to race");
  root.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(5,7,12,.82);color:#e8ecf1; /* v5157 attract root translucent slim */"+
    "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden;cursor:pointer;"+
    "display:none;user-select:none;-webkit-user-select:none;touch-action:manipulation";
  root.innerHTML=
    '<canvas id="attract-cv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>'+
    '<div style="position:absolute;top:0;left:0;right:0;text-align:center;padding:2.2vh 12px 0;pointer-events:none">'+
      '<div id="attract-logo" style="font-weight:900;letter-spacing:.14em;font-size:clamp(20px,min(5.2vw,7vh),54px);'+
        'font-style:italic;color:#eef3fb;text-shadow:0 3px 14px rgba(0,0,0,.8)">'+'<img src="art/logo-primary.webp" alt="Spool Club" style="width:min(340px,68vw);max-height:24dvh;object-fit:contain;height:auto;display:block;margin:0 auto;mix-blend-mode:screen">'+'</div>'+
      '<div id="attract-title" style="font-weight:800;font-size:clamp(14px,min(3vw,4.2vh),30px);margin-top:.4vh"></div>'+
      '<div id="attract-sub" style="color:#9fb0c3;font-size:clamp(11px,min(2vw,2.8vh),19px)"></div>'+
      /* v5877 attract target locked Dec 16: Drag Strip/Night pill, four mode pills, Twin-Turbo Night checker strip */
      '<div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:.6vh">'+
        '<span style="border:1.5px solid #ff2ea6;border-radius:999px;padding:2px 12px;font-weight:900;font-size:clamp(10px,2vw,15px);color:#fff;background:rgba(10,14,24,.72)">DRAG STRIP 🏁 NIGHT</span></div>'+
      '<div class="attract-pills" style="display:flex;justify-content:center;gap:6px;flex-wrap:nowrap;margin-top:6px">'+
        '<span style="border:1.5px solid #2a3a5c;border-radius:999px;padding:4px 14px;font-weight:800;font-size:clamp(11px,2.2vw,17px);background:rgba(10,18,36,.78)">🌀 Drop</span>'+
        '<span style="border:1.5px solid #2a3a5c;border-radius:999px;padding:4px 14px;font-weight:800;font-size:clamp(11px,2.2vw,17px);background:rgba(10,18,36,.78)">Battle</span>'+
        '<span style="border:1.5px solid #f5c542;border-radius:999px;padding:4px 14px;font-weight:900;font-size:clamp(11px,2.2vw,17px);color:#f5c542;background:rgba(10,18,36,.85)">Drag Strip</span>'+
        '<span style="border:1.5px solid #37c8ff;border-radius:999px;padding:4px 14px;font-weight:800;font-size:clamp(11px,2.2vw,17px);color:#bfeaff;background:rgba(8,32,72,.85)">🏮 Heritage Duel</span></div>'+
      '<div style="margin:7px auto 0;max-width:860px;height:16px;border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;'+
        'background:repeating-conic-gradient(#e8ecf1 0% 25%,#0a0d13 0% 50%) 0 0/16px 16px">'+
        '<span style="background:#0a0d13;color:#f5c542;font-weight:900;letter-spacing:.14em;font-size:clamp(9px,1.8vw,13px);padding:1px 14px">★ SPOOL CLUB ★ TWIN-TURBO NIGHT ★</span></div>'+
    '</div>'+
    '<div id="attract-slide" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:15vh 16px 18vh;background:linear-gradient(180deg,rgba(10,20,48,.62),rgba(27,42,82,.52) 46%,rgba(20,26,36,.68) 78%,rgba(13,16,21,.78)) /* v5109 attract slide translucent slim, strip shows through */"></div>'+
    '<div id="attract-foot" style="position:absolute;left:0;right:0;bottom:clamp(96px,17vh,150px);display:flex;align-items:flex-end;justify-content:space-between;'+
      'gap:12px;padding:0 3vw 1vh;pointer-events:none">'+
      '<div id="attract-qr" style="text-align:center;background:rgba(255,255,255,.92);border-radius:14px /* v5157 QR card translucent slim, scan contrast kept */;padding:10px 10px 6px;color:#0b0f16">'+
        '<img src="art/qr-spoolclub.png" alt="QR code for spoolclubcars.com" width="104" height="104" style="display:block;image-rendering:pixelated">'+
        '<div style="font-weight:800;font-size:12px;margin-top:4px">SCAN · RACE FREE</div>'+
        '<div style="font-size:11px;color:#445">spoolclubcars.com</div>'+
      '</div>'+
      '<div id="attract-tap" style="flex:1;text-align:center;font-weight:900;letter-spacing:.08em;'+
        'font-size:clamp(30px,7.5vw,84px);color:#f5c542;text-shadow:0 0 24px rgba(245,197,66,.55),0 4px 0 #7a5200">'+
        '<div style="font-style:italic;background:linear-gradient(180deg,#fff3b0,#f5c542 45%,#ff8a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(245,166,35,.65))">INSERT COIN</div>'+
        '<div style="display:inline-block;border:2px solid #37c8ff;border-radius:999px;padding:2px 22px;font-size:clamp(15px,3.4vw,34px);letter-spacing:.12em;color:#fff;background:rgba(6,14,28,.78);text-shadow:0 0 12px rgba(55,200,255,.8)">PRESS START <span style="color:#37c8ff">· TAP TO RACE</span></div>'+
        '<div style="display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin-top:4px">'+
        '<span id="attract-credits" style="font-size:clamp(12px,2.2vw,22px);letter-spacing:.18em;color:#e8ecf1;text-shadow:none">CREDITS 00</span>'+
        '<span style="font-size:clamp(12px,2.2vw,22px);letter-spacing:.18em;color:#37d67a;text-shadow:none">FREE RACE AVAILABLE</span></div></div>'+ /* v5877 gold INSERT COIN + press-start pill + credits/free-race row, never a paywall */
      '<div id="attract-sound" style="position:fixed;top:14px;right:14px;z-index:2;background:rgba(8,11,17,.62) /* v5109 attract sound pill translucent slim */;border:1px solid rgba(245,197,66,.65);color:#f5c542;font-weight:800;font-size:clamp(11px,1.8vw,15px);padding:4px 10px;border-radius:999px">🔇 TAP FOR SOUND</div>'+
      '<div id="attract-meta" style="text-align:center;color:#9fb0c3;font-size:clamp(11px,1.8vw,16px);max-width:150px">'+
        '🏁 96 machines<br>coins earn free daily<br>no pay-to-win</div>'+
    '</div>'+
    /* v5877 exactly four chrome/carbon arcade buttons, visual deck only */
    '<div id="attract-deck" style="position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-evenly;align-items:flex-end;'+
      'padding:6px 2vw calc(6px + env(safe-area-inset-bottom));pointer-events:none;'+
      'background:linear-gradient(180deg,rgba(10,12,18,0),rgba(10,12,18,.88) 38%)">'+
      [['#e8ecf1','#8a94a6','SELECT','START / MENU','#f5c542'],['#1b2a44','#0a1220','UP/DOWN','TUNE / CHANGE','#37c8ff'],
       ['#e8261c','#7a0d08','SHIFT','HIT ON GREEN','#ff5a4e'],['#1c6fe8','#0a2a66','NITROUS','HOLD TO SPRAY','#37c8ff']].map(function(b){
        return '<div style="text-align:center"><div style="width:clamp(52px,11vw,92px);height:clamp(52px,11vw,92px);border-radius:50%;margin:0 auto;'+
        'background:radial-gradient(circle at 35% 28%,#ffffffcc,transparent 42%),radial-gradient(circle at 50% 55%,'+b[0]+','+b[1]+' 78%);'+
        'border:4px solid #c8d2e0;box-shadow:0 0 0 3px #141a26,0 6px 18px rgba(0,0,0,.75),inset 0 -8px 14px rgba(0,0,0,.45)"></div>'+
        '<div style="font-weight:900;letter-spacing:.08em;font-size:clamp(11px,2.4vw,20px);color:'+b[4]+';text-shadow:0 2px 6px #000">'+b[2]+'</div>'+
        '<div style="font-weight:700;font-size:clamp(8px,1.6vw,12px);color:#c8d2e0;text-shadow:0 1px 4px #000">'+b[3]+'</div></div>';}).join("")+
    '</div>'+
    '<style>@keyframes attractBlink{0%,100%{opacity:1}50%{opacity:.25}}'+
    '#attract-tap{animation:attractBlink 1.1s steps(1) infinite}'+
    '@media (max-height:620px){#attract img{width:54px;height:54px}#attract-tap{font-size:clamp(22px,6vw,44px)!important}}'+
    '@media (max-width:700px){#attract-qr{display:none}.attract-pills span{padding:3px 8px!important;font-size:11px!important}#attract-slide{padding-top:36vh!important}#attract img{width:64px;height:64px}#attract-sub{display:none}#attract-meta{display:none}#attract-logo{font-size:clamp(22px,8vw,40px)!important}#attract-title{font-size:clamp(13px,4.2vw,20px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:94vw;margin-left:auto;margin-right:auto}}'+
    '@media (min-width:701px){#attract-tap{font-size:clamp(30px,4.2vw,54px)!important}#attract-foot{bottom:104px!important}}@media (prefers-reduced-motion:reduce){#attract-tap{animation:none}}</style>';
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
  c.textContent="CREDITS "+String(bal).padStart(2,"0");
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
  root.style.display="block";
  document.documentElement.style.overflow="hidden";
  nextRace();
}
var exitAt=0;
function exit(byInput){
  if(state==="off" || Date.now()-exitAt<400) return;
  exitAt=Date.now();
  state="off"; clearTimers();
  if(root) root.style.display="none";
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
function preloadCard(){ var m=CARD[cardIdx%CARD.length]; var a=byId(m.a),b=byId(m.b); if(a)imgFor(a); if(b)imgFor(b); } /* v3421 preload next matchup only, not all 16 cars */
function nextRace(){
  if(state==="off" && !root) return;
  state="race"; clearTimers();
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
  imgFor(A); imgFor(B); paintSound();
  // exhibition sound only if audio already unlocked by a prior tap (autoplay policy)
  try{ if(window.__spoolMusic) window.__spoolMusic.attractCue({scale:race.scale,etA:pA.et,etB:pB.et}); }catch(e){}
  raf=requestAnimationFrame(drawRace);
}
var lastPaint=0;
function drawRace(now){
  if(state!=="race"||!race) return;
  if(now-lastPaint>1000){lastPaint=now;paintSound();} /* v224 sound chip truth live */
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality=dpr>1.5?"medium":"high";
  /* v208 attract = target style: rear-chase, VP center, crowd sides,
     barriers, gantry, divider tree, angular lane plates. Old stacked
     side lanes/banner/nameplates deleted. */
  var sky=ctx.createLinearGradient(0,0,0,H*0.52);
  sky.addColorStop(0,"#02040c"); sky.addColorStop(.6,"#081226"); sky.addColorStop(1,"#14203c");
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  var tall=H>W*0.72, vx=W/2, hz=H*(tall?0.34:0.46), baseY=H*(tall?0.62:0.58) /* v5877 cars clear INSERT COIN deck */; /* v210 attract portrait recompose parity */
  function roadHalf(y){ var t=Math.max(0,Math.min(1,(y-hz)/Math.max(1,H-hz))); return W*(0.035+0.62*Math.pow(t,tall?0.78:1.12)); }
  function quad(x1,y1,x2,y2,x3,y3,x4,y4,f){ ctx.fillStyle=f; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.lineTo(x4,y4); ctx.closePath(); ctx.fill(); }
  // crowd grandstands both sides behind fence
  [-1,1].forEach(function(sd){
    ctx.save(); ctx.beginPath();
    ctx.moveTo(sd<0?0:W,H*0.20); ctx.lineTo(vx+sd*W*0.085,hz-8); ctx.lineTo(vx+sd*W*0.085,hz); ctx.lineTo(sd<0?0:W,H*0.52); ctx.closePath(); ctx.clip();
    ctx.fillStyle="#11151f"; ctx.fillRect(sd<0?0:vx,H*0.20,W/2,H*0.34);
    var cols=["#8a6f57","#5d6b82","#7a5a52","#96876b","#52657c","#7d6a45"];
    for(var i=0;i<420;i++){ var cx2=(sd<0?0:vx)+((i*37)%Math.max(10,W/2)), cy2=H*0.21+((i*53)%Math.max(10,H*0.30));
      ctx.globalAlpha=.88; /* i95 attract crowd */ ctx.fillStyle=cols[i%cols.length]; ctx.beginPath(); ctx.arc(cx2,cy2,2,0,7); ctx.fill(); }
    for(var _pl=0;_pl<26;_pl++){var _px3=(sd<0?0:vx)+((_pl*61)%Math.max(10,W/2)),_py3=H*0.23+((_pl*47)%Math.max(10,H*0.26)),_pg=ctx.createRadialGradient(_px3,_py3,0,_px3,_py3,5);_pg.addColorStop(0,"rgba(220,240,255,.85)");_pg.addColorStop(1,"rgba(220,240,255,0)");ctx.fillStyle=_pg;ctx.beginPath();ctx.arc(_px3,_py3,5,0,7);ctx.fill();} /* v4413 attract crowd phone lights radial */
    ctx.globalAlpha=1; ctx.restore();
    ctx.strokeStyle="rgba(190,205,225,.4)"; ctx.lineWidth=1;
    for(var fn=0;fn<3;fn++){ ctx.beginPath(); ctx.moveTo(sd<0?0:W,H*0.52-fn*7); ctx.lineTo(vx+sd*W*0.085,hz-3-fn*3); ctx.stroke(); }
  });
  /* v5757 epic Orbital cameo: roadster crosses the attract sky upside
     down every ~9s with jet trail — trailer/attract soul, never blocks cars */
  {var _oc=(now/1000)%9; if(_oc<2.4){ if(!drawRace._orb){drawRace._orb=new Image();drawRace._orb.src="art/cut/roadster2.webp?v=289";}
    var _oi=drawRace._orb,_op=_oc/2.4,_ox=-W*0.22+_op*W*1.44,_oy=H*0.10+Math.sin(_op*Math.PI)*-H*0.035,_ow=Math.min(190,W*0.30),_oh=_ow*0.34;
    ctx.save();var _tr=ctx.createLinearGradient(_ox-_ow*0.9,_oy,_ox,_oy);_tr.addColorStop(0,"rgba(120,200,255,0)");_tr.addColorStop(1,"rgba(160,220,255,.55)");ctx.fillStyle=_tr;
    ctx.beginPath();ctx.moveTo(_ox-_ow*0.9,_oy);ctx.lineTo(_ox-_ow*0.08,_oy-_oh*0.16);ctx.lineTo(_ox-_ow*0.08,_oy+_oh*0.16);ctx.closePath();ctx.fill();
    if(_oi.complete&&_oi.naturalWidth){ctx.translate(_ox,_oy);ctx.scale(1,-1);ctx.shadowColor="rgba(245,166,35,.85)";ctx.shadowBlur=16;ctx.drawImage(_oi,-_ow/2,-_oh/2,_ow,_oh);}
    ctx.restore();}}
  /* v4053 ultimate target: city skyline + neon turbo sign behind crowd */
  for(var _b=0;_b<26;_b++){var _bx=W*_b/26,_bh=H*(0.16+0.17*Math.abs(Math.sin(_b*2.7))) /* v4077 skyline rises above crowd */,_bw=W/26-3;
   ctx.fillStyle="rgba(13,22,48,.88)" /* v4077 skyline silhouette, crowd shows through base */;ctx.fillRect(_bx,hz-_bh,_bw,_bh);
   for(var _w2=0;_w2<6;_w2++){if((_b*7+_w2*3)%4){ctx.fillStyle=_w2%4?"rgba(255,205,120,.85)":"rgba(140,220,255,.85)";ctx.globalAlpha=.4+.5*Math.abs(Math.sin(_b*2.3+_w2*1.7+now/2400));ctx.fillRect(_bx+3+((_b+_w2)%3)*5,hz-_bh+5+_w2*7,2,2.6);}}ctx.globalAlpha=1;} /* v4389 attract skyline windows twinkle */
  ctx.save();ctx.strokeStyle="rgba(80,190,255,.95)";ctx.lineWidth=2.4;ctx.shadowColor="rgba(80,190,255,.9)";ctx.shadowBlur=14;
  var _nx=W*0.09,_ny=hz-H*0.17,_nr=Math.min(34,W*0.045);
  ctx.beginPath();ctx.arc(_nx,_ny,_nr,0,7);ctx.stroke();ctx.beginPath();ctx.arc(_nx,_ny,_nr*.55,0,7);ctx.stroke();
  for(var _bl=0;_bl<7;_bl++){var _ba=_bl*Math.PI*2/7+now/900;ctx.beginPath();ctx.moveTo(_nx,_ny);ctx.lineTo(_nx+Math.cos(_ba)*_nr*.55,_ny+Math.sin(_ba)*_nr*.55);ctx.stroke();}
  ctx.restore();
  /* v4053 attract target: pink neon SPOOL CLUB sign + string lights */
  ctx.save();ctx.font="italic 900 "+Math.max(13,Math.min(26,W*0.032))+"px system-ui";ctx.textAlign="center";
  ctx.shadowColor="rgba(255,46,166,.95)";ctx.shadowBlur=16;ctx.fillStyle="#ff5fc0";
  ctx.fillText("SPOOL CLUB",W*0.86,hz-H*0.13);ctx.restore();ctx.textAlign="left";
  ctx.save();for(var _sl=0;_sl<42;_sl++){var _sx3=W*_sl/42,_sy3=hz-H*0.055+Math.sin(_sl*0.9)*4;
   var _abc=_sl%3?"255,214,140":"140,220,255",_abg=ctx.createRadialGradient(_sx3,_sy3,0,_sx3,_sy3,5.5);_abg.addColorStop(0,"rgba("+_abc+",.95)");_abg.addColorStop(.35,"rgba("+_abc+",.4)");_abg.addColorStop(1,"rgba("+_abc+",0)");ctx.fillStyle=_abg;ctx.beginPath();ctx.arc(_sx3,_sy3,5.5,0,7);ctx.fill();}ctx.restore(); /* v4389 attract string bulb radial glow */
  // floodlight pairs receding
  for(var fp=0;fp<4;fp++){ var ft=fp/3, fy=hz-H*0.30+ft*H*0.19, fxo=W*(0.075+ft*0.30);
    [-1,1].forEach(function(sd){ var fx=vx+sd*fxo;
      var cone=ctx.createLinearGradient(fx,fy,vx+sd*W*0.1,H);
      cone.addColorStop(0,"rgba(255,244,205,.16)"); cone.addColorStop(1,"rgba(255,244,205,0)");
      ctx.fillStyle=cone; ctx.beginPath(); ctx.moveTo(fx-5,fy); ctx.lineTo(fx+5,fy);
      ctx.lineTo(vx+sd*W*0.34,H); ctx.lineTo(vx-sd*W*0.02,H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle="#39445c"; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(fx,hz+20); ctx.lineTo(fx,fy); ctx.stroke();
      var _flg2=ctx.createRadialGradient(fx,fy,1,fx,fy,24);_flg2.addColorStop(0,"rgba(255,248,226,.8)");_flg2.addColorStop(1,"rgba(255,244,205,0)");ctx.fillStyle=_flg2;ctx.beginPath();ctx.arc(fx,fy,24,0,7);ctx.fill();for(var r2=0;r2<2;r2++)for(var c2=0;c2<3;c2++){var _ax=fx-6+c2*6,_ay=fy-3+r2*6,_alg=ctx.createRadialGradient(_ax-1,_ay-1,.5,_ax,_ay,3);_alg.addColorStop(0,"#fffdf4");_alg.addColorStop(1,"rgba(255,220,140,.15)");ctx.fillStyle=_alg;ctx.beginPath();ctx.arc(_ax,_ay,3,0,7);ctx.fill();} /* v4365 attract floodlight lens radial */
    }); }
  // wet road + rubber + divider
  var road=ctx.createLinearGradient(0,hz,0,H);
  road.addColorStop(0,"#232d40"); road.addColorStop(.4,"#161d2b"); road.addColorStop(1,"#0a0e16");
  quad(vx-roadHalf(hz),hz,vx+roadHalf(hz),hz,vx+roadHalf(H),H,vx-roadHalf(H),H,road);
  /* v5877 wet neon reflection streaks on attract asphalt */
  [["255,46,166",-0.62],["55,200,255",-0.30],["245,197,66",0.34],["255,46,166",0.66]].forEach(function(ns){
    var wg=ctx.createLinearGradient(0,hz,0,H); wg.addColorStop(0,"rgba("+ns[0]+",0)"); wg.addColorStop(1,"rgba("+ns[0]+",.20)");
    quad(vx+(ns[1]-0.035)*roadHalf(hz),hz,vx+(ns[1]+0.035)*roadHalf(hz),hz,vx+(ns[1]+0.07)*roadHalf(H),H,vx+(ns[1]-0.07)*roadHalf(H),H,wg); });
  [-1,1].forEach(function(sd){ [-0.17,0.17].forEach(function(lo){ var f=sd*0.5+lo;
    quad(vx+(f-0.035)*roadHalf(hz),hz,vx+(f+0.035)*roadHalf(hz),hz,vx+(f+0.055)*roadHalf(H),H,vx+(f-0.055)*roadHalf(H),H,"rgba(5,6,9,.55)"); }); });
  [-0.07,0.07].forEach(function(f){ ctx.strokeStyle="rgba(235,240,248,.5)"; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(vx+f*roadHalf(hz),hz); ctx.lineTo(vx+f*roadHalf(H),H); ctx.stroke(); }); /* v209 attract inner lane paint */
  quad(vx-3,hz,vx+3,hz,vx+W*0.03,H,vx-W*0.03,H,"#454e5e");
  [-1,1].forEach(function(sd){ ctx.strokeStyle="rgba(245,197,66,.9)"; ctx.lineWidth=2.4; ctx.beginPath();
    ctx.moveTo(vx+sd*3,hz); ctx.lineTo(vx+sd*W*0.03,H); ctx.stroke();
    ctx.strokeStyle="rgba(235,240,248,.65)"; ctx.beginPath();
    ctx.moveTo(vx+sd*roadHalf(hz),hz); ctx.lineTo(vx+sd*roadHalf(H),H); ctx.stroke(); });
  // barrier boards receding
  [-1,1].forEach(function(sd){ for(var sg=0;sg<5;sg++){ var t0=sg/5,t1=(sg+1)/5;
    var y0=hz+Math.pow(t0,1.55)*(H-hz), y1=hz+Math.pow(t1,1.55)*(H-hz);
    var x0=vx+sd*roadHalf(y0), x1=vx+sd*roadHalf(y1), h0=5+t0*30, h1=5+t1*30, out=sd*(6+t0*16);
    quad(x0,y0-h0,x1,y1-h1,x1+out,y1,x0+out*0.6,y0,sg%2?"rgba(16,20,30,.98)":"rgba(10,12,18,.98)");
    if(sg%2&&t1>0.5){ ctx.save(); ctx.fillStyle="#eef3fb"; ctx.font="italic 900 "+Math.max(7,13*t1)+"px system-ui";
      ctx.textAlign="center"; ctx.translate((x0+x1)/2+out*0.4,(y0+y1)/2-(h0+h1)*0.28);
      ctx.rotate(Math.atan2((y1-h1)-(y0-h0),x1-x0)); if(window.SpoolLogo)SpoolLogo.draw(ctx,0,0,Math.max(7,13*t1)); /* v211 both O turbos attract barrier */ ctx.restore(); ctx.textAlign="left"; }
  } });
  // gantry (landscape only; portrait header carries logo/pills)
  if(H>900){
  var gw=Math.min(W*0.36,460), gx=vx-gw/2, gy=hz-H*0.14;
  ctx.fillStyle="#2b3852"; /* i97 attract gantry */ ctx.fillRect(gx,gy,6,hz-gy+8); ctx.fillRect(gx+gw-6,gy,6,hz-gy+8);
  ctx.fillStyle="rgba(8,11,18,.97)"; ctx.fillRect(gx-5,gy-19,gw+10,21);
  ctx.strokeStyle="rgba(255,46,166,.95)"; ctx.lineWidth=1.6; ctx.strokeRect(gx-5,gy-19,gw+10,21); /* v4269 gantry pink brand */
  ctx.textAlign="center"; ctx.font="italic 900 "+Math.max(10,Math.min(17,W*0.024))+"px system-ui";
  if(window.SpoolLogo)SpoolLogo.draw(ctx,vx,gy-4,Math.max(10,Math.min(17,W*0.024))); /* v211 both O turbos attract gantry */
  }
  var t=((now-race.t0)/1000)*race.scale, treeT=1.2, rt=t-treeT;
  // tree on divider
  var tx=vx, ty=hz-H*0.085;
  var _tpg=ctx.createLinearGradient(tx-3,0,tx+3,0);_tpg.addColorStop(0,"#11151f");_tpg.addColorStop(.5,"#3a465e");_tpg.addColorStop(1,"#11151f");ctx.fillStyle=_tpg;ctx.fillRect(tx-1.5,ty-6,3,H*0.085+10); /* v4437 attract tree pole vertical gradient (was horizontal bar) */
  var _bulb=function(by,lit,col){ var br=Math.max(9,H*0.018); if(lit){ var hg=ctx.createRadialGradient(tx,by,1,tx,by,br*3.2); hg.addColorStop(0,col+"cc"); hg.addColorStop(1,col+"00"); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(tx,by,br*3.2,0,7); ctx.fill(); var lg=ctx.createRadialGradient(tx-br*.3,by-br*.3,1,tx,by,br); lg.addColorStop(0,"#fffbe8"); lg.addColorStop(.45,col); lg.addColorStop(1,"rgba(0,0,0,.5)"); ctx.fillStyle=lg; } else ctx.fillStyle="#333c4d"; ctx.beginPath(); ctx.arc(tx,by,br,0,7); ctx.fill(); }; /* v4341 attract tree lens halo radial alpha 0 edge */
  var _tsp=Math.max(24,H*0.042); /* v5877 proper big lit tree housing */
  ctx.fillStyle="rgba(8,11,18,.92)"; ctx.strokeStyle="rgba(245,197,66,.75)"; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.roundRect(tx-Math.max(16,H*0.03),ty-_tsp*0.62,Math.max(32,H*0.06),_tsp*4.3,8); ctx.fill(); ctx.stroke();
  for(var s=0;s<3;s++) _bulb(ty+s*_tsp,(rt<0&&t>0.3+s*0.3),"#f5c542");
  _bulb(ty+3*_tsp,rt>=0,"#37d67a");
  ctx.beginPath(); ctx.arc(tx,ty+4*_tsp,Math.max(9,H*0.018),0,7);
  ctx.fillStyle="#3a1620"; ctx.fill(); /* v4053 tree red bulb, correct order */
  // cars rear-chase: depth from real gap, equal at beam
  var posA=posAt(race.pA,Math.max(0,rt)), posB=posAt(race.pB,Math.max(0,rt));
  var lead=Math.max(posA.x,posB.x);
  [{car:race.A,pos:posA,sd:-1},{car:race.B,pos:posB,sd:1}].forEach(function(L){
    var rel=L.pos.x-lead, depth=Math.max(0.45,Math.min(1,1+rel*0.012));
    var cw=Math.min(roadHalf(baseY)*(tall?0.82:0.51),W*(tall?0.40:0.24),360)*depth;
    var cx=vx+L.sd*roadHalf(baseY)*0.5*depth, by=baseY-Math.max(0,-rel)*1.1;
    var im=imgFor(L.car);
    var _shg=ctx.createRadialGradient(0,0,1,0,0,cw*0.46);_shg.addColorStop(0,"rgba(0,0,0,.5)");_shg.addColorStop(1,"rgba(0,0,0,0)");ctx.save();ctx.translate(cx,by+3);ctx.scale(1,5/(cw*0.46));ctx.fillStyle=_shg;ctx.beginPath();ctx.arc(0,0,cw*0.46,0,7);ctx.fill();ctx.restore(); /* v4269 attract shadow radial, no hard ellipse */
    if(im&&im.complete&&im.naturalWidth){
      var ih=cw*im.naturalHeight/im.naturalWidth*0.82;
      ctx.save(); ctx.translate(cx,by); if(L.sd>0) ctx.scale(-1,1); ctx.transform(1,0,-0.07,1,0,0);
      ctx.globalAlpha=.20; ctx.scale(1,-0.36); /* i98 attract reflection */ ctx.drawImage(im,-cw/2,-ih,cw,ih); ctx.restore();
      /* v4149 attract exhaust BEHIND sprite, base hidden: tapered jet at tailpipe, blue you / orange rival */
      if(rt>-1.2){var _ek=rt<0?0.7+0.5*Math.abs(Math.sin(now/90+L.sd)):Math.max(.35,1.5-rt*.35);
       var _ex=cx-L.sd*cw*0.20,_ey=by-ih*0.18 /* v4173 attract tip at 82% sprite height, matches race EXH_TIP */,_el=Math.min(cw*0.34,cw*0.30*_ek),_ew=Math.min(ih*0.20,cw*0.045*_ek); /* v4053 attract exhaust capped, anchored, in-lane */
       var _eg=ctx.createLinearGradient(_ex,_ey,_ex-L.sd*_el,_ey);
       if(L.sd<0){_eg.addColorStop(0,"rgba(255,255,255,0)");_eg.addColorStop(.18,"rgba(210,238,255,.98)");_eg.addColorStop(.45,"rgba(140,200,255,.9)");_eg.addColorStop(1,"rgba(70,150,255,0)");}
       else{_eg.addColorStop(0,"rgba(255,248,225,0)");_eg.addColorStop(.18,"rgba(255,248,225,.98)");_eg.addColorStop(.5,"rgba(255,150,45,.9)");_eg.addColorStop(1,"rgba(255,90,40,0)");}
       ctx.fillStyle=_eg;ctx.beginPath();ctx.moveTo(_ex,_ey-_ew);
       ctx.quadraticCurveTo(_ex-L.sd*_el*.55,_ey-_ew*1.5,_ex-L.sd*_el,_ey);
       ctx.quadraticCurveTo(_ex-L.sd*_el*.55,_ey+_ew*1.5,_ex,_ey+_ew);ctx.quadraticCurveTo(_ex+L.sd*_ew*.9,_ey,_ex,_ey-_ew);ctx.closePath();ctx.fill();} /* v4269 attract jet rounded base overlaps body */
      ctx.save(); ctx.translate(cx,by); if(L.sd>0) ctx.scale(-1,1); ctx.transform(1,0,-0.07,1,0,0);
      ctx.drawImage(im,-cw/2,-ih,cw,ih); ctx.restore();
      if(L.car.id==="hazardcrx"&&rt>-0.5&&rt<3.2){
        var hk=(rt>0&&rt<2.2)?1.15:0.55, sx2=cx+L.sd*cw*0.30, sy2=by-ih*0.86;
        for(var s2=0;s2<4;s2++){ var ox2=sx2+(s2-1.5)*cw*0.022, fh2=ih*(0.85+0.5*(0.5+0.5*Math.sin(now/37+s2*1.7)))*hk, bw2=cw*0.027 /* v209 attract Hazard plume smooth */;
          var hg=ctx.createLinearGradient(0,sy2,0,sy2-fh2);
          hg.addColorStop(0,"rgba(140,200,255,.95)"); hg.addColorStop(0.3,"rgba(255,140,50,.95)");
          hg.addColorStop(0.7,"rgba(255,205,80,.85)"); hg.addColorStop(1,"rgba(255,90,40,0)");
          ctx.fillStyle=hg; ctx.beginPath(); ctx.moveTo(ox2-bw2,sy2);
          ctx.quadraticCurveTo(ox2-bw2*1.5,sy2-fh2*0.55,ox2-L.sd*cw*0.05*hk,sy2-fh2);
          ctx.quadraticCurveTo(ox2+bw2*1.5,sy2-fh2*0.55,ox2+bw2,sy2); ctx.closePath(); ctx.fill(); }
      } /* v4077 attract single tapered jet only, double-flame triangles deleted */
    }
    // angular lane plate
    var pw=tall?Math.min(170,W*0.36):Math.min(300,Math.max(140,Math.min(W*0.42,(W-20)/2))), ph=Math.max(52,Math.min(76,H*0.11));
    var py=tall?Math.max(330,H*0.40):Math.min(226,H*0.34); /* v5877 plates below pills/checker header */ /* v4053 plates below primary logo header */ /* v4053 minimal attract: plates below logo/event header, never over it */
    var px2=L.sd<0?6:W-pw-6, right=L.sd>0;
    ctx.save(); ctx.beginPath();
    ctx.moveTo(px2+(right?pw:0),py); ctx.lineTo(px2+(right?0:pw-16),py);
    ctx.lineTo(px2+(right?0:pw),py+ph*0.55); ctx.lineTo(px2+(right?16:pw),py+ph);
    ctx.lineTo(px2+(right?pw:0),py+ph); ctx.closePath();
    ctx.fillStyle="rgba(5,8,14,.9)"; ctx.fill();
    ctx.strokeStyle=right?"#ff7a3c":"#f5c542"; ctx.lineWidth=1.8; ctx.stroke(); ctx.clip();
    ctx.fillStyle="rgba(255,255,255,.10)"; /* i99 attract plate track */ ctx.fillRect(px2,py+ph-14,pw,14);
    ctx.fillStyle=right?"#c33d12":"#c9971f";
    ctx.fillRect(px2,py+ph-14,pw*Math.max(0,Math.min(1,L.pos.x/race.dist)),14);
    ctx.textAlign=right?"right":"left"; var tx2=right?px2+pw-14:px2+16;
    ctx.fillStyle="#dfe8f5"; ctx.font="900 9px system-ui"; ctx.fillText(right?"LANE 2":"LANE 1",tx2,py+ph*0.24);
    ctx.fillStyle="#fff"; ctx.font="900 15px system-ui";
    ctx.fillText("ET "+Math.max(0,rt).toFixed(3),tx2,py+ph*0.55);
    ctx.fillStyle="#37c8ff"; ctx.font="900 12px system-ui";
    ctx.fillText("MPH "+(L.pos.v*2.23694).toFixed(1),tx2,py+ph*0.82);
    ctx.fillStyle="#0a0d13"; ctx.font="900 9px system-ui";
    var nm=String(L.car.name||"").toUpperCase();
    while(nm.length>4&&ctx.measureText(nm).width>pw-30) nm=nm.slice(0,-2)+"\u2026";
    ctx.fillText(nm,right?px2+pw-16:px2+16,py+ph-3.5);
    ctx.restore(); ctx.textAlign="left";
  });
  var done = rt>=Math.max(race.pA.et,race.pB.et)+0.4;
  if(done){
    var winA=race.pA.et<=race.pB.et;
    var w=winA?race.A:race.B, wp=winA?race.pA:race.pB, lp=winA?race.pB:race.pA;
    results.unshift({name:w.name,et:wp.et,mph:wp.mph,lab:DIST_LAB[race.m.d]});
    results=results.slice(0,5);
    el("attract-title").textContent="🏆 "+w.name+" — "+wp.et.toFixed(2)+"s @ "+Math.round(wp.mph)+" mph";
    el("attract-sub").textContent="by "+Math.abs(lp.et-wp.et).toFixed(2)+"s · exhibition pass, real physics";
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
  state="slide"; clearTimers();
  cv.style.display="none";
  var slide=el("attract-slide");
  var rows=boardRows(), h="", localRows=null;
  try{ var _arc=JSON.parse(localStorage.getItem("spoolclub_arcade_v1")||"null");
   if(_arc&&_arc.scores&&_arc.scores.length) localRows=_arc.scores.slice(0,5); }catch(e){} /* v232 initials table */
  h+='<div style="width:min(680px,94vw);min-height:min(58vh,560px);display:flex;flex-direction:column;justify-content:center;background:rgba(13,17,25,.94);border:1px solid #2a3342;'+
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
