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
  root.style.cssText="position:fixed;inset:0;z-index:9999;background:#05070c;color:#e8ecf1;"+
    "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden;cursor:pointer;"+
    "display:none;user-select:none;-webkit-user-select:none;touch-action:manipulation";
  root.innerHTML=
    '<canvas id="attract-cv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>'+
    '<div style="position:absolute;top:0;left:0;right:0;text-align:center;padding:2.2vh 12px 0;pointer-events:none">'+
      '<div style="font-weight:900;letter-spacing:.14em;font-size:clamp(20px,min(5.2vw,7vh),54px);'+
        'background:linear-gradient(90deg,#f5c542,#ff9d5c,#7c4dff);-webkit-background-clip:text;background-clip:text;color:transparent">SPOOL CLUB</div>'+
      '<div id="attract-title" style="font-weight:800;font-size:clamp(14px,min(3vw,4.2vh),30px);margin-top:.4vh"></div>'+
      '<div id="attract-sub" style="color:#9fb0c3;font-size:clamp(11px,min(2vw,2.8vh),19px)"></div>'+
    '</div>'+
    '<div id="attract-slide" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:15vh 16px 18vh;background:linear-gradient(180deg,rgba(10,20,48,.88),rgba(27,42,82,.72) 46%,rgba(20,26,36,.92) 78%,rgba(13,16,21,.96))"></div>'+
    '<div style="position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;'+
      'gap:12px;padding:0 3vw 3vh;pointer-events:none">'+
      '<div style="text-align:center;background:rgba(255,255,255,.96);border-radius:14px;padding:10px 10px 6px;color:#0b0f16">'+
        '<img src="art/qr-spoolclub.png" alt="QR code for spoolclubcars.com" width="104" height="104" style="display:block;image-rendering:pixelated">'+
        '<div style="font-weight:800;font-size:12px;margin-top:4px">SCAN · RACE FREE</div>'+
        '<div style="font-size:11px;color:#445">spoolclubcars.com</div>'+
      '</div>'+
      '<div id="attract-tap" style="flex:1;text-align:center;font-weight:900;letter-spacing:.08em;'+
        'font-size:clamp(30px,7.5vw,84px);color:#f5c542;text-shadow:0 0 24px rgba(245,197,66,.55),0 4px 0 #7a5200">'+
        'TAP TO RACE</div>'+
      '<div id="attract-sound" style="position:absolute;top:14px;right:14px;background:rgba(8,11,17,.78);border:1px solid #f5c542;color:#f5c542;font-weight:800;font-size:clamp(11px,1.8vw,15px);padding:6px 12px;border-radius:999px">🔇 TAP FOR SOUND</div>'+
      '<div style="text-align:center;color:#9fb0c3;font-size:clamp(11px,1.8vw,16px);max-width:150px">'+
        '🏁 90+ machines<br>earn-only coins<br>no pay-to-win</div>'+
    '</div>'+
    '<style>@keyframes attractBlink{0%,100%{opacity:1}50%{opacity:.25}}'+
    '#attract-tap{animation:attractBlink 1.1s steps(1) infinite}'+
    '@media (max-height:620px){#attract img{width:54px;height:54px}#attract-tap{font-size:clamp(22px,6vw,44px)!important}}'+
    '@media (max-width:560px){#attract img{width:72px;height:72px}}'+
    '@media (prefers-reduced-motion:reduce){#attract-tap{animation:none}}</style>';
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
function paintSound(){
  var chip=el("attract-sound"); if(!chip) return;
  var muted=false; try{ muted=!!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){}
  var st=null; try{ st=window.__spoolMusic&&window.__spoolMusic.state(); }catch(e){}
  if(muted) chip.textContent="🔇 SOUND OFF IN SETTINGS";
  else if(st&&st.unlocked&&st.ctxState==="running") chip.textContent="🔊 SOUND ON";
  else chip.textContent="🔇 TAP FOR SOUND";
}
function start(){
  if(state!=="off" || document.hidden || raceBusy() || !introGone()) return;
  build(); preloadCard(); paintSound();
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
    if(!document.hidden && !raceBusy() && introGone()){ booted=true; start(); }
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
  var rearSrc="art/rear/"+car.id+".webp?v=190"; /* v190 rear-chase attract, side fallback */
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
function preloadCard(){ CARD.forEach(function(m){ var a=byId(m.a),b=byId(m.b); if(a)imgFor(a); if(b)imgFor(b); }); }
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
function drawRace(now){
  if(state!=="race"||!race) return;
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality=dpr>1.5?"medium":"high";
  // sky + crowd band
  var sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#0a1020"); sky.addColorStop(.55,"#101827"); sky.addColorStop(1,"#05070c");
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  /* v188 cinematic attract: floodlight towers + cones over the strip */
  for(var _ft=0;_ft<4;_ft++){ var _fx=W*(0.08+_ft*0.28), _fy=H*0.06;
   var _cone=ctx.createLinearGradient(_fx,_fy,_fx+30,H);
   _cone.addColorStop(0,"rgba(255,244,205,.14)"); _cone.addColorStop(1,"rgba(255,244,205,0)");
   ctx.fillStyle=_cone; ctx.beginPath(); ctx.moveTo(_fx-7,_fy); ctx.lineTo(_fx+7,_fy);
   ctx.lineTo(_fx+W*0.10,H); ctx.lineTo(_fx-W*0.05,H); ctx.closePath(); ctx.fill();
   ctx.fillStyle="#fff6da"; for(var _lb=0;_lb<4;_lb++) ctx.fillRect(_fx-10+_lb*6,_fy-4,4.5,4.5); }
  // v167 responsive stage: header/crowd/lanes/bottom chrome get reserved
  // bands on every device (portrait phone, landscape phone, tablet, TV) —
  // 2 cars, both lanes fully clear of QR/TAP overlay, never clipped.
  var LAY=layoutCalc(W,H), shortH=LAY.shortH;
  // v169 fill every band: grandstand glow up top, runoff/barrier below lanes (no black void)
  ctx.fillStyle="rgba(27,42,82,.55)"; ctx.fillRect(0,0,W,LAY.crowdY);
  ctx.fillStyle="#121a28"; ctx.fillRect(0,LAY.lane2Bottom,W,H-LAY.lane2Bottom);
  ctx.fillStyle="rgba(245,197,66,.28)"; ctx.fillRect(0,LAY.lane2Bottom,W,4);
  ctx.fillStyle="rgba(255,255,255,.06)";
  for(var bx=0;bx<W;bx+=64) ctx.fillRect(bx,LAY.lane2Bottom+14,38,5);
  var crowdY=LAY.crowdY, crowdH=LAY.crowdH;
  ctx.fillStyle="#1a2334"; ctx.fillRect(0,crowdY,W,crowdH);
  ctx.fillStyle="rgba(245,197,66,.85)";
  var banner="\u25c6 SPOOL CLUB \u25c6 DRAG RACER \u25c6 "+DIST_LAB[race.m.d]+" \u25c6 EXHIBITION \u25c6";
  var bSize=Math.max(10,Math.min(22,H*0.024));
  ctx.font="800 "+bSize+"px system-ui"; ctx.textAlign="center";
  var bW=ctx.measureText(banner).width;
  if(bW>W-24){ bSize=Math.max(8,bSize*(W-24)/bW); ctx.font="800 "+bSize+"px system-ui"; }
  ctx.fillText(banner,W/2,crowdY+crowdH*0.66);
  var t=((now-race.t0)/1000)*race.scale;
  var treeT=1.2;
  var rt=t-treeT;
  var laneTop=LAY.laneTop, bottomReserve=LAY.bottomReserve, laneH=LAY.laneH;
  var lanes=[{car:race.A,pass:race.pA,y:laneTop},{car:race.B,pass:race.pB,y:laneTop+laneH}];
  var trackL=LAY.trackL, trackR=LAY.trackR, carW=LAY.carW;
  var leadFrac=Math.max(0,Math.min(1,Math.max(posAt(race.pA,Math.max(0,rt)).x,posAt(race.pB,Math.max(0,rt)).x)/race.dist));
  lanes.forEach(function(L,i){
    var pos=posAt(L.pass,Math.max(0,rt));
    var frac=Math.min(1,pos.x/race.dist);
    // v131 true relative scale, same compressed-real rule as the strip
    var disp=PHYS?PHYS.scaleOf(L.car).disp:1;
    var lw=Math.min(trackR-trackL,carW*disp);
    var cx=trackL+frac*(trackR-trackL-lw);
    // asphalt
    ctx.fillStyle=i?"#141a26":"#171f2e"; ctx.fillRect(0,L.y,W,laneH);
    ctx.fillStyle="rgba(245,197,66,.75)";
    for(var x=trackL;x<trackR;x+=46) ctx.fillRect(x,L.y+laneH*0.52,26,3);
    // v168 FINISH banner/stripe only as the leader nears the stripe —
    // never sitting at the right edge during staging
    if(leadFrac>=0.80){
      ctx.fillStyle="#e8ecf1"; ctx.fillRect(trackR-4,L.y,4,laneH);
      if(i===0){ ctx.fillStyle="rgba(13,18,30,.94)"; ctx.fillRect(trackR-64,L.y+6,60,20);
        ctx.fillStyle="#f5c542"; ctx.font="900 12px system-ui"; ctx.textAlign="center";
        ctx.fillText("FINISH",trackR-34,L.y+20); ctx.textAlign="left"; }
    }
    // machine art (transparent cutout, never a photo card)
    var im=imgFor(L.car);
    if(im&&im.complete&&im.naturalWidth){
      var ih=Math.min(lw*im.naturalHeight/im.naturalWidth,laneH*0.78); /* v190 rear art taller */
      // v183 car rides just under its nameplate/spec, not bottom-anchored
      // a lane-height away — both machines read together in every mode.
      var carY=Math.min(L.y+laneH-6-ih,L.y+Math.max(44,H*0.055));
      ctx.fillStyle="rgba(0,0,0,.45)";
      ctx.beginPath(); ctx.ellipse(cx+lw/2,carY+ih+3,lw*0.46,Math.max(4,ih*0.07),0,0,7); ctx.fill();
      ctx.drawImage(im,cx,carY,lw,ih);
      if(L.car.id==="hazardcrx"&&rt>-0.5&&rt<3.2){ /* v190 Hazard rear: hood-stack flames UP over roof + side exhaust */
       var _hk=(rt>0&&rt<2.2)?1.15:0.55, _sx2=cx+lw*0.800, _sy2=carY+ih*0.16;
       for(var _s2=0;_s2<4;_s2++){ var _ox2=_sx2+(_s2-1.5)*lw*0.022, _fh2=ih*(0.75+Math.random()*0.6)*_hk, _bw2=lw*0.02;
        var _hg=ctx.createLinearGradient(0,_sy2,0,_sy2-_fh2);
        _hg.addColorStop(0,"rgba(140,200,255,.95)"); _hg.addColorStop(0.3,"rgba(255,140,50,.95)"); _hg.addColorStop(0.7,"rgba(255,205,80,.85)"); _hg.addColorStop(1,"rgba(255,90,40,0)");
        ctx.fillStyle=_hg; ctx.beginPath(); ctx.moveTo(_ox2-_bw2,_sy2);
        ctx.quadraticCurveTo(_ox2-_bw2*1.5,_sy2-_fh2*0.55,_ox2-lw*0.05*_hk,_sy2-_fh2);
        ctx.quadraticCurveTo(_ox2+_bw2*1.5,_sy2-_fh2*0.55,_ox2+_bw2,_sy2); ctx.closePath(); ctx.fill(); }
       var _el2=lw*0.3*_hk, _eg2=ctx.createLinearGradient(cx+lw*0.10,0,cx+lw*0.10-_el2,0);
       _eg2.addColorStop(0,"rgba(190,225,255,.95)"); _eg2.addColorStop(1,"rgba(255,120,50,0)");
       ctx.fillStyle=_eg2; ctx.beginPath(); ctx.moveTo(cx+lw*0.10,carY+ih-12); ctx.lineTo(cx+lw*0.10-_el2,carY+ih-8); ctx.lineTo(cx+lw*0.10,carY+ih-4); ctx.closePath(); ctx.fill();
      } else if(rt>0&&rt<2.2){ var _fl=lw*(0.30+Math.random()*0.2)*(L.car.monster?1.7:1), _fy2=carY+ih-8;
       var _fg=ctx.createLinearGradient(cx,0,cx-_fl,0);
       _fg.addColorStop(0,"rgba(255,240,200,.95)"); _fg.addColorStop(0.4,i?"rgba(255,140,50,.9)":"rgba(90,170,255,.9)"); _fg.addColorStop(1,"rgba(255,90,40,0)");
       ctx.fillStyle=_fg; ctx.beginPath(); ctx.moveTo(cx+4,_fy2-6); ctx.lineTo(cx-_fl,_fy2); ctx.lineTo(cx+4,_fy2+6); ctx.closePath(); ctx.fill(); } /* v188 attract flame jets */
    } else {
      ctx.fillStyle="#2a3342"; ctx.fillRect(cx,L.y+laneH*0.38,lw,laneH*0.42);
    }
    // nameplate + spec ABOVE the lane (v131 fix: spec below lane 1 collided
    // with lane 2's name, and lane 2's spec hid behind the QR card)
    var plate=fitPlate(ctx,W,H,trackL,L.car.name,Math.round(pos.v*2.23694)+" mph");
    ctx.textAlign="left";
    ctx.font="800 "+plate.nSize+"px system-ui"; ctx.fillStyle="#e8ecf1";
    ctx.fillText(plate.label,trackL,L.y+plate.nSize+4);
    var spec=fitLine(ctx,L.car.hp.toLocaleString()+" hp \u00b7 top "+L.car.top+" mph",
      plate.specAvail,700,Math.max(10,Math.min(18,H*0.019)));
    ctx.font="700 "+spec.size+"px system-ui"; ctx.fillStyle="#9fb0c3";
    ctx.fillText(spec.label,trackL,L.y+plate.nSize+Math.max(14,H*0.024));
    ctx.textAlign="right"; ctx.fillStyle="#37d67a";
    ctx.font="900 "+plate.sSize+"px system-ui";
    ctx.fillText(plate.speedTxt,plate.speedX,L.y+Math.max(16,H*0.032));
  });
  // christmas tree
  var tx=Math.max(26,trackL-28), ty=laneTop+8;
  ctx.fillStyle="rgba(0,0,0,.55)"; ctx.fillRect(tx-16,ty-6,32,Math.min(laneH*1.5,H*0.30));
  for(var s=0;s<3;s++){
    var lit = rt<0 && t>0.3+s*0.3;
    ctx.beginPath(); ctx.arc(tx,ty+s*Math.max(18,H*0.04),Math.max(6,H*0.013),0,7);
    ctx.fillStyle=lit?"#f5c542":"#333c4d"; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(tx,ty+3*Math.max(18,H*0.04),Math.max(6,H*0.013),0,7);
  ctx.fillStyle=rt>=0?"#37d67a":"#333c4d"; ctx.fill();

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
  var rows=boardRows(), h="";
  h+='<div style="width:min(680px,94vw);min-height:min(58vh,560px);display:flex;flex-direction:column;justify-content:center;background:rgba(13,17,25,.94);border:1px solid #2a3342;'+
     'border-radius:18px;padding:3vh 4vw;text-align:center">';
  if(rows){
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
       '90+ machines · karts to rocket cars · daily drop · earn-only coins</div>';
  }
  h+='</div>';
  slide.innerHTML=h;
  slide.style.display="flex";
  el("attract-title").textContent="SPOOL CLUB — A DAILY TWIN-TURBO GARAGE";
  el("attract-sub").textContent="Scan the code or tap anywhere to race free";
  lap++;
  later(function(){ if(state!=="off") nextRace(); },SLIDE_MS);
}

// Manual door + test hooks. A small "▶ Attract" button is injected only in
// kiosk mode (cabinet demo) so the website UI stays untouched; on the web,
// attract is idle-only (60s) or ?attract=1.
if(KIOSK){
  var btn=document.createElement("button");
  btn.textContent="▶ Attract";
  btn.style.cssText="position:fixed;right:12px;bottom:12px;z-index:9998;min-height:44px;padding:0 16px;"+
    "border-radius:12px;border:1px solid #f5c542;background:#0d1015;color:#f5c542;font-weight:800;cursor:pointer";
  btn.addEventListener("click",function(){ lastInput=0; start(); });
  if(document.body) document.body.appendChild(btn);
  else document.addEventListener("DOMContentLoaded",function(){ document.body.appendChild(btn); });
}
window.__spoolAttract={start:start,exit:function(){exit(false);},
  state:function(){return state;},card:CARD,runPass:runPass,byId:byId,
  results:function(){return results;},layout:layoutCalc,fitPlate:fitPlate,attractQ:ATTRACT_Q,raceBusy:raceBusy,resultHoldMs:RESULT_HOLD_MS};
if(ATTRACT_Q){ booted=true; start(); } else armIdle(); // v169 cold ?attract=1 starts synchronously, no intro/timer race
})();
