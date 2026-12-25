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
var SLIDE_MS = 7000;                     // legacy slide dwell (superseded by loop)
var LOOP_MS = 20000, BEAT_MS = 4000;     // v9765: 20s loop, 5 beats x 4s (v6693 16s/4-beat + hero showcase beat)
function beatAt(ms){ return Math.min(5, Math.floor(((ms%LOOP_MS)+LOOP_MS)%LOOP_MS/BEAT_MS)+1); }
var DIST = {"8":201.17,"4":402.34,"2":804.67,"1":1609.34};
var DIST_LAB = {"8":"1/8 MILE","4":"1/4 MILE","2":"1/2 MILE","1":"1 MILE"};

// Exhibition card — every class gets its moment. ids must exist in cars.js.
var CARD = [ /* v9333 Canvas2D attract demo: Hazard vs Stormarc, Roadster flyby beat 3 */
  {a:"hazardcrx", b:"stormarc", d:"4", title:"HAZARD vs STORMARC", sub:"AWD zoomies vs twin-arc plasma, quarter mile"}
];
var BEAT_NAMES=["","title","demo","flyby","rival-split","heroes"]; /* v9765 5-beat state machine (heroes appended, beats 1-4 untouched) */

/* v9765 HERO SHOWCASE (Style Pass step 1): the five Dec 17 hero renders as
   attract cards. Generic archetype captions only — no real model names.
   Accent colors strictly from the locked palette. */
var HEROES=[
 {img:"art/heroes/hero-fwd-hatch-cut.webp?v=9911", name:"FWD HOT HATCH", sub:"FRONT-DRIVE FURY", c:"#00f0ff", cut:true}, /* v9911: transparent cutout like every racer surface (was a full photo card with scene background) */
 {img:"art/heroes/hero-rwd-muscle.webp?v=9877", name:"RWD MUSCLE", sub:"REAR-DRIVE THUNDER", c:"#f5b841"},
 {img:"art/heroes/hero-topfuel.webp?v=9877", name:"TOP FUEL", sub:"NITRO AT FULL SEND", c:"#ff1e8a"},
 {img:"art/heroes/hero-c8-rwd.webp?v=9877", name:"MID-ENGINE RWD", sub:"REAR-BIASED STORM", c:"#ff1e8a"},
 {img:"art/heroes/hero-c8-awd.webp?v=9877", name:"MID-ENGINE AWD", sub:"TWIN-VORTEX LAUNCH", c:"#00f0ff"},
 /* v9844: the branded cast poster joins the rotation as a card — portrait
    art, drawn contain-fit on its own blurred backdrop (see card()), never
    stretched into the landscape card aspect, never cropped. */
 {img:"art/cast-poster.webp?v=9878", name:"THE CAST", sub:"EVERY LEGEND. ONE CLUB.", c:"#f5b841", poster:true}
];
var HERO_MS=667; /* per-card dwell inside the 4s heroes beat — v9844: 6 cards
   (5 heroes + cast poster) x 667ms = 4002ms ≈ the beat, so EVERY card in the
   rotation actually shows each lap at the same dwell (was 800ms x 5). */
function heroCardAt(bt){ if(REDUCED) return 0; var n=Math.floor(bt/HERO_MS)%HEROES.length; return n<0?n+HEROES.length:n; }
/* v9765 ROADSTER ROLL BAKE: 12 anchor poses, 30 deg steps (frame 3 = roof
   pass, 6 = inverted flank, 9 = underside pass).
   v9934 (owner Dec 24 18:04: "The orbital roadster can still be a better
   animation in the attract"): 24 intermediate poses at 10 deg steps,
   derived FROM the anchors by the same squash/shade recipe
   (diag/make-roll-intermediates-v9934.py) — the roll now steps at 10 deg,
   and playback runs a DRIVEN profile instead of the old constant rate:
   spin-up snap into the roll, angular speed bottoming at the inverted
   apex (the hang over the top, where the arc hangs too), snap out, then a
   decaying settle wobble as the car catches itself. Anchors keep their
   ?v=9911 bust (bytes unchanged); intermediates carry ?v=9934. */
var ROLL_N=36, ROLL_SRC=[];
for(var _ri=0;_ri<12;_ri++){
  ROLL_SRC.push("art/attract/roll/roll-"+("0"+_ri).slice(-2)+".webp?v=9911");
  ROLL_SRC.push("art/attract/roll/roll-a"+("00"+(_ri*30+10)).slice(-3)+".webp?v=9934");
  ROLL_SRC.push("art/attract/roll/roll-a"+("00"+(_ri*30+20)).slice(-3)+".webp?v=9934");
}
var ROLL_Q0=0.14, ROLL_Q1=0.84; /* the roll window inside the flyby beat */
var attractHissQ=-1; /* v9939: thruster-hiss frame state (PYRO/BURST cross-check: the hiss fires on the same state transitions that flare the jets — bite at q=0.04 where _rk starts rising, arrest at ROLL_Q1 where the settle flare runs) */
function rollAngleAt(q){ /* roll angle in degrees — the driven profile */
  if(q<=ROLL_Q0) return 0;
  if(q>=ROLL_Q1){ var tq=(q-ROLL_Q1)/0.13; /* settle wobble, decaying */
    return tq>=1 ? 360 : 360+8*Math.sin(tq*Math.PI*3.4)*Math.exp(-3*tq); }
  var u=(q-ROLL_Q0)/(ROLL_Q1-ROLL_Q0);
  return 360*(u+0.45*Math.sin(2*Math.PI*u)/(2*Math.PI)); }
function rollFrameAt(q){ if(REDUCED) return 0;
  var f=Math.floor(rollAngleAt(q)/10)%ROLL_N; return f<0?f+ROLL_N:f; }

var SFN=(typeof window!=="undefined"&&window.spoolFullName)||function(c){return "Spool Club "+((c&&c.name)||"");}; /* v9865 naming law; typeof guard (v9865 resume): the diag harness evals this block without a window — same behaviour in the browser, where the main script's hoisted export is already set */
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
  // sits a screen below its label (King vs Queen screenshot: only Goldchaser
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
  /* v9789: scale with a safety margin, then keep SHRINKING before ever
     chopping letters. The v9765 one-step scale landed within a hair of
     avail and sub-pixel rounding pushed it over, so the flyby caption
     shipped as "…WINNAB…". Ellipsis is the last resort only. */
  ctx.font=weight+" "+size+"px system-ui";
  var w=ctx.measureText(txt).width;
  if(w>avail&&w>0){ size=Math.max(9,size*(avail*0.985)/w); ctx.font=weight+" "+size+"px system-ui"; w=ctx.measureText(txt).width; }
  var guard=0;
  while(w>avail&&size>9&&guard++<12){ size*=0.94; ctx.font=weight+" "+size+"px system-ui"; w=ctx.measureText(txt).width; }
  var label=txt; guard=0;
  while(label.length>4&&guard++<80&&ctx.measureText(label).width>avail) label=label.slice(0,-2);
  if(label!==txt)label=label+"\u2026";
  return {label:label,size:size,w:ctx.measureText(label).width};
}

// --- overlay DOM (built once, reused) ---
var root=null, cv=null, ctx=null, raf=0, timers=[];
var state="off";            // off | race | slide
var lap=0, cardIdx=0, race=null, results=[];
var lastInput=Date.now(), idleTimer=0;
var REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); /* v6021 cinematic attract, reduced-motion safe */
var vid=null, vidOn=false; /* v6837 high-quality video attract; boxes are DOM above it */
function vidStart(){ vidOn=false; if(cv)cv.style.display="block"; if(vid){try{vid.pause();vid.removeAttribute("src");vid.load();}catch(e){} vid.style.display="none";} if(root)root.classList.remove("vid-on"); return; /* v9333 Canvas2D attract, video retired */
  if(!vid||REDUCED){vidOn=false;if(cv)cv.style.display="block";return;}
  try{vid.currentTime=0;}catch(e){}
  var unlocked=false; try{var st=window.__spoolMusic&&window.__spoolMusic.state();unlocked=!!(st&&st.unlocked&&st.ctxState==="running");}catch(e){}
  vid.muted=!unlocked; /* sound when audio already unlocked; muted autoplay otherwise */
  var pr=vid.play();
  if(pr&&pr.catch)pr.catch(function(){ vid.muted=true; var p2=vid.play(); if(p2&&p2.catch)p2.catch(function(){vidOn=false;if(cv)cv.style.display="block";}); });
}
function vidStop(){ if(vid){try{vid.pause();}catch(e){}} }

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
    '<video id="attract-video" src="attract.mp4?v=7029" poster="art/storyboard/beat2-burnout-launch.webp" loop playsinline preload="auto" aria-hidden="true"></video>'+
    '<canvas id="attract-cv"></canvas>'+
    '<div id="attract-head">'+
      '<div id="attract-logo"><img src="art/logo-primary-alpha.webp" alt="Spool Club"></div>'+
      '<span id="attract-night">DRAG STRIP <i class="attract-chk" aria-hidden="true"></i> <b>NIGHT</b></span>'+
      '<div id="attract-title"></div><div id="attract-sub"></div>'+
      '<div class="attract-pills" aria-label="Modes">'+
        '<span>Drop</span><span>Battle</span><span class="on">Drag <b>Strip</b></span><span class="heritage">'+(window.SpoolIcons?SpoolIcons.svg("flame"):"")+' Heritage Duel</span></div>'+
      '<div id="attract-checker"><span>★ TWIN-TURBO NIGHT ★</span></div>'+
    '</div>'+
    '<div id="attract-phase" aria-hidden="true"></div>'+
    '<div id="attract-slide"></div><div id="attract-sound"></div>'+
    '<div id="attract-foot">'+
      '<div id="attract-tap"><div id="attract-insert">INSERT COIN</div>'+
        '<div id="attract-press">◀ PRESS START <span>/ TAP TO RACE</span> ▶</div>'+
        '<div id="attract-creditrow"><span id="attract-credits">CREDITS <b>00</b></span><span class="free">FREE RACE AVAILABLE</span></div></div>'+
      '<div id="attract-deck">'+
      [['#ffd23f','#f59e0b','SELECT','START / MENU','#f5c542','<i class="attract-pearl"></i>'],['#00e5ff','#ff2ea6','UP/DOWN','TUNE / CHANGE','#37c8ff','<span class="attract-split"><i>▲</i><i>▼</i></span>'],
       ['#ff5a3c','#ff1e56','SHIFT','HIT ON RED!','#ff6a5e','H'],['#29c8ff','#0066ff','NITROUS','HOLD TO SPRAY!','#5db1ff','<svg class="attract-bottle" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 3h6v4l3 3v16a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V10l3-3zM10 16h12M16 26c-2-2-2-4 0-6 2 2 2 4 0 6z"/></svg>']].map(function(b){
        return '<div class="attract-deckcell"><div class="attract-btn" style="background:radial-gradient(circle at 35% 26%,#ffffffd9,transparent 42%),radial-gradient(circle at 50% 58%,'+b[0]+','+b[1]+' 80%)">'+b[5]+'</div>'+
        '<div class="attract-decklabel" style="color:'+b[4]+'">'+b[2]+'</div><div class="attract-decksub">'+b[3]+'</div></div>';}).join("")+
      '</div></div>'+
    '<style>'+
    '#attract-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;background:#02040a}'+ /* v6837 video attract; DOM boxes overlay it */
    '#attract-cv{position:absolute;inset:0;width:100%;height:100%;z-index:1}'+
    '#attract-head{position:absolute;inset:0 0 auto 0;z-index:5;pointer-events:none;padding:1vh 1.4vw 0;background:linear-gradient(180deg,rgba(2,4,10,.42),transparent 78%)}'+
    '#attract-logo img{display:block;width:min(47vw,680px);height:auto;max-height:31dvh;object-fit:contain;object-position:left top;}'+
    '#attract-night{position:absolute;top:2.2vh;right:1.6vw;border:2px solid #ff2ea6;border-radius:12px;padding:8px 20px;font-weight:900;font-style:italic;font-size:clamp(18px,2vw,30px);background:rgba(10,8,34,.88);box-shadow:0 0 20px rgba(255,46,166,.55);max-width:calc(100vw - 24px);box-sizing:border-box;white-space:nowrap}/* v9911: header chips never exceed the viewport width */#attract-night b{color:#ff5fc0}.attract-chk{display:inline-block;width:1.15em;height:.8em;vertical-align:-.08em;background:repeating-conic-gradient(#fff 0 25%,#0a0d13 0 50%) 0 0/8px 8px;border:1px solid #000}.attract-pills .sp-ic{width:1.25em;height:1.25em;flex:none}.attract-pearl{width:52%;height:52%;border-radius:50%;border:3px solid rgba(122,82,0,.75);box-shadow:inset 0 3px 6px #fff,inset 0 -5px 8px rgba(160,104,0,.55)}.attract-bottle{width:58%;height:58%;fill:none;stroke:#eaf6ff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px rgba(55,200,255,.9))}'+
    '#attract-title,#attract-sub,#attract-sound{display:none}'+
    '.attract-pills{display:grid;grid-template-columns:.82fr .82fr 1fr 1.28fr;gap:10px;width:min(63vw,900px);margin-top:-.4vh}'+
    ' .attract-pills span{white-space:nowrap;display:flex;align-items:center;justify-content:center;min-height:46px;border:2px solid #2a4a7c;border-radius:17px;padding:7px 6px;font-weight:900;font-size:clamp(17px,1.65vw,25px);background:rgba(5,16,40,.90);box-shadow:0 8px 24px rgba(0,0,0,.45)}'+
    '.attract-pills .on{border-color:#f5c542}.attract-pills .on b{color:#f5c542;margin-left:.28em}.attract-pills .heritage{border-color:#37c8ff;color:#dff4ff;background:linear-gradient(180deg,#1477e8,#0a3f9e)}'+
    '#attract-checker{width:min(63vw,900px);height:27px;margin-top:9px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#e8ecf1 0% 25%,#0a0d13 0% 50%) 0 0/18px 18px;border:2px solid #000;box-shadow:0 8px 24px rgba(0,0,0,.5)}'+
    '#attract-checker span{background:#0a0d13;color:#f5c542;font-weight:900;letter-spacing:.13em;font-size:clamp(12px,1.25vw,18px);padding:2px 20px;border:1px solid #f5c542;white-space:nowrap}'+
    '#attract-phase{position:absolute;left:47%;top:40%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;font-style:italic;font-weight:900;letter-spacing:.05em;font-size:clamp(34px,5vw,76px);color:#fff;text-shadow:0 0 26px rgba(55,200,255,.95),0 4px 0 rgba(0,0,0,.85);opacity:0;transition:opacity .18s;white-space:nowrap}'+
    '#attract-slide{position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:29vh 2vw 17vh;box-sizing:border-box;background:linear-gradient(180deg,#0a1230,#05070f 62%,#0a0e18)!important;z-index:2}'+
    '#attract-foot{position:absolute;left:0;right:0;bottom:0;z-index:5;pointer-events:none;display:grid;grid-template-columns:minmax(0,27vw) minmax(0,1fr);align-items:end;column-gap:1.2vw;padding:0 1.6vw 1.2vh;box-sizing:border-box;background:linear-gradient(180deg,transparent,rgba(3,5,10,.72) 42%,rgba(3,5,10,.94))}'+ /* v9848 deck-fit hardening: minmax(0,...) tracks + min-width:0 cells — at small effective widths (Chromebook display scaling / page zoom) the tap block's nowrap min-content used to force the first column wide and push NITROUS off the right edge (owner photo, Dec 18 20:06). No visual change at full sizes. */
    '#attract-tap{min-width:0;overflow:hidden;text-align:left;font-weight:900;line-height:.98;padding:10px 14px 8px;background:linear-gradient(180deg,rgba(10,14,26,.88),rgba(3,5,10,.96));border:2px solid rgba(245,197,66,.55);border-radius:16px;box-shadow:0 10px 28px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.25)}'+
    '#attract-insert{font-style:italic;font-size:clamp(34px,3.35vw,54px);white-space:nowrap;background:linear-gradient(180deg,#fff7c0,#ffd23c 38%,#ff8a00 72%,#ff5a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px rgba(255,150,20,.75))}'+
    '#attract-press{display:inline-block;margin-top:7px;border:2px solid #37c8ff;border-radius:999px;padding:5px 22px;font-size:clamp(14px,1.35vw,20px);letter-spacing:.06em;background:rgba(6,14,28,.92);box-shadow:0 0 18px rgba(55,200,255,.45);white-space:nowrap}#attract-press span{color:#37c8ff}'+
    '#attract-creditrow{display:flex;flex-direction:column;gap:3px;margin-top:8px;font-size:clamp(12px,1.15vw,17px);letter-spacing:.13em}#attract-creditrow .free{color:#37d67a;font-weight:900}'+
    '#attract-deck{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;align-items:end;padding:10px 10px 8px;background:linear-gradient(180deg,#2a3242,#0a0e16 18%,#05070c);border:2px solid #9aa7ba;border-radius:18px;box-shadow:0 14px 34px rgba(0,0,0,.75),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(255,46,166,.55)}'+
    '.attract-deckcell{min-width:0;text-align:center;padding:8px 3px 7px;background:repeating-linear-gradient(45deg,#232c3e 0 5px,#0a0f18 5px 10px),linear-gradient(180deg,#1c2536,#070a11);border:2px solid #c3cedd;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -8px 14px rgba(0,0,0,.65);clip-path:polygon(7% 0,93% 0,100% 14%,100% 100%,0 100%,0 14%);box-shadow:inset 4px 0 0 rgba(255,46,166,.75),inset -4px 0 0 rgba(55,200,255,.75)}'+
    '.attract-btn{width:min(5.6vw,8.2dvh);height:min(5.6vw,8.2dvh);border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:clamp(28px,3vw,46px);color:#fff;text-shadow:0 2px 8px #000;border:5px solid #d7e0ec;box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(0,0,0,.5)}'+
    '.attract-split{display:flex;flex-direction:column;width:100%;height:100%;border-radius:50%;overflow:hidden}.attract-split i{flex:1;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.62em;line-height:1}.attract-split i:first-child{border-bottom:3px solid #fff;background:radial-gradient(circle at 50% 18%,#e6fdff,#00e5ff 62%,#0088cc)}.attract-split i:last-child{background:radial-gradient(circle at 50% 82%,#ffd6f2,#ff2ea6 62%,#b0006e)}#attract-deck>div:nth-child(1) .attract-btn{box-shadow:0 0 0 4px #141a26,0 0 28px 7px rgba(255,210,63,.85),0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(120,72,0,.35)}#attract-deck>div:nth-child(2) .attract-btn{box-shadow:0 0 0 4px #141a26,0 0 28px 7px rgba(0,229,255,.6),0 0 36px 11px rgba(255,46,166,.45),0 8px 20px rgba(0,0,0,.8)}#attract-deck>div:nth-child(3) .attract-btn{box-shadow:0 0 0 4px #141a26,0 0 28px 7px rgba(255,30,86,.85),0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(90,0,30,.4)}#attract-deck>div:nth-child(4) .attract-btn{box-shadow:0 0 0 4px #141a26,0 0 28px 7px rgba(0,160,255,.9),0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(0,20,90,.45)} /* v7197 neon retro deck */'+
    '.attract-decklabel{font-weight:900;font-style:italic;letter-spacing:.04em;font-size:clamp(17px,1.55vw,23px);text-shadow:0 2px 6px #000}.attract-decksub{font-weight:800;font-size:11px;text-shadow:0 1px 4px #000}'+
    '@keyframes attractInsertPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}#attract-insert{animation:attractInsertPulse 1.15s ease-in-out infinite;transform-origin:left bottom}'+
    '@keyframes attractDeckChase{0%,100%{box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8)}50%{box-shadow:0 0 0 4px #141a26,0 0 26px rgba(245,197,66,.8),0 8px 20px rgba(0,0,0,.8)}}.attract-btn{animation:attractDeckChase 1.6s ease-in-out infinite}'+
    '#attract-deck>div:nth-child(2) .attract-btn{animation-delay:.4s}#attract-deck>div:nth-child(3) .attract-btn{animation-delay:.8s}#attract-deck>div:nth-child(4) .attract-btn{animation-delay:1.2s}'+
    'body.attract-on{overflow:hidden!important}body.attract-on .wrap,body.attract-on #intro,body.attract-on #spool-tut{visibility:hidden!important}'+
    '@media (orientation:portrait){#attract-head{padding:1vh 3vw 0}#attract-logo img{width:min(63vw,520px);max-height:18dvh}#attract-night{top:1.4vh;right:calc(3vw + 46px);font-size:15px;padding:6px 12px}.attract-pills{width:100%;gap:6px;margin-top:.6vh}.attract-pills span{min-height:42px;font-size:13px;border-radius:14px;padding:5px 2px}#attract-checker{width:100%;height:24px;margin-top:7px}#attract-checker span{font-size:11px;padding:2px 10px}#attract-phase{left:42%;top:42%;font-size:34px}#attract-slide{padding:27vh 4vw 24vh;background:linear-gradient(180deg,#0a1230,#05070f 62%,#0a0e18)!important}#attract-foot{display:block;padding:0 3vw calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,transparent,rgba(3,5,10,.88) 30%,#03050a)}#attract-tap{text-align:center;padding:2px 0 6px;background:none;border:0;box-shadow:none}#attract-insert{font-size:clamp(44px,13.5vw,64px);letter-spacing:.01em}#attract-press{font-size:14px;padding:4px 18px}#attract-creditrow{flex-direction:row;justify-content:space-between;font-size:12px;margin-top:6px}#attract-deck{gap:6px}.attract-btn{width:min(15vw,7.2dvh);height:min(15vw,7.2dvh);font-size:30px}.attract-decklabel{font-size:16px}.attract-decksub{font-size:9px}}'+
    'body.attract-reduced #attract-insert,body.attract-reduced .attract-btn{animation:none!important}'+
    '@media (prefers-reduced-motion:reduce){#attract-insert,.attract-btn{animation:none}}</style>';
  var _bs=document.createElement("style"); /* v6717 storyboard-exact cinematic beats, dissolves not cuts */
  _bs.textContent=
   '#attract-logo img,.attract-pills,#attract-checker,#attract-night,#attract-foot,#attract-deck,#attract-tap{transition:all .9s cubic-bezier(.22,.8,.24,1)}'+
   '#attract[data-beat="1"] #attract-logo{text-align:center}'+
   '#attract[data-beat="1"] #attract-logo img{width:min(76vw,1020px);max-height:52dvh;margin:4.5vh auto 0;object-position:center top}'+
   '#attract[data-beat="1"] #attract-checker{width:min(56vw,780px);margin:8px auto 0}'+
   '#attract[data-beat="1"] .attract-pills{position:fixed;left:2vw;bottom:11vh;width:min(56vw,780px)}'+
   '@keyframes attractPillPop{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}'+
   '#attract[data-beat="1"] .attract-pills span{animation:attractPillPop .55s ease both}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(2){animation-delay:.18s}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(3){animation-delay:.36s}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(4){animation-delay:.54s}'+
   '#attract[data-beat="1"] #attract-deck{opacity:0;transform:translateY(24px);pointer-events:none}'+
   '#attract[data-beat="1"] #attract-insert,#attract[data-beat="1"] #attract-creditrow{display:none}'+
   '#attract[data-beat="1"] #attract-foot{grid-template-columns:1fr;justify-items:end;background:none}'+
   '#attract[data-beat="1"] #attract-tap{background:none;border:0;box-shadow:none}'+
   '#attract[data-beat="2"] #attract-logo img,#attract[data-beat="4"] #attract-logo img{width:min(27vw,400px);max-height:17dvh}'+
   '#attract[data-beat="2"] .attract-pills,#attract[data-beat="2"] #attract-checker,#attract[data-beat="4"] .attract-pills,#attract[data-beat="4"] #attract-checker{opacity:0;transform:translateY(-14px)}'+
   '#attract[data-beat="2"] #attract-foot{opacity:0;transform:translateY(30px)}'+
   '#attract[data-beat="3"] #attract-head,#attract[data-beat="3"] #attract-foot,#attract[data-beat="3"] #attract-phase{opacity:0!important}'+
   '#attract[data-beat="5"] #attract-head,#attract[data-beat="5"] #attract-phase{opacity:0!important}'+ /* v9789 heroes beat: head yields to the canvas logo, but the FOOT STAYS LIT — owner Dec17: INSERT COIN / PRESS START / credits / deck must stay clearly legible through the card beat; the call to action never goes dark in attract */
   '#attract[data-beat="5"] #attract-foot{opacity:1!important;transform:none!important}'+
   '#attract[data-beat="4"] #attract-slide{display:flex!important;justify-content:flex-end;align-items:center;padding:9vh 2vw 23vh;background:transparent!important;pointer-events:none}'+
   '@media (orientation:portrait){#attract[data-beat="1"] #attract-logo img{width:94vw;max-height:36dvh}'+
   '#attract[data-beat="1"] .attract-pills{left:3vw;bottom:15vh;width:94vw}'+
   '#attract[data-beat="1"] #attract-checker{width:94vw}'+
   '#attract[data-beat="4"] #attract-slide{justify-content:center;align-items:flex-end;padding:8vh 3vw 27vh}}'+
   /* v6885 VIDEO IS THE PICTURE: no duplicate DOM logo/pills/checker/night-pill over baked video; boxes only on beat 4 end card */
   '#attract.vid-on #attract-head,#attract.vid-on #attract-phase{display:none!important}'+
   '#attract.vid-on[data-beat="1"] #attract-foot,#attract.vid-on[data-beat="2"] #attract-foot,#attract.vid-on[data-beat="3"] #attract-foot{opacity:0!important;transform:translateY(30px);pointer-events:none}'+
   '#attract.vid-on[data-beat="4"] #attract-foot{opacity:1!important;transform:none}'+
   '@media (orientation:portrait){#attract-video{object-fit:contain;object-position:center 38%}}'+
   /* v9333 canvas beats: deck visible demo+rival (tap/deck exit), slide retired, title pills clear of cars */
   '#attract-video{display:none!important}'+
   '#attract[data-beat="2"] #attract-foot,#attract[data-beat="4"] #attract-foot{opacity:1!important;transform:none!important}'+
   '#attract[data-beat="4"] #attract-slide{display:none!important}'+
   'body.attract-on #global-back{display:none!important}'+ /* v9333 tap is the exit, no BACK over attract */'body.attract-on #p2join-card.p2-collapsed{top:calc(10px + env(safe-area-inset-top))!important;bottom:auto!important;left:auto!important;right:6px!important}'+ /* v9381 pill docked top-right corner, never over BEAT THE CREW */'#attract[data-beat="2"] #attract-night,#attract[data-beat="4"] #attract-night{display:none!important}'+ /* v9381 night pill yields corner to CHALLENGER */'/* v9453 pill header-docked all beats */'+'#attract[data-beat="1"] .attract-pills{display:none!important}'+
   '@media (orientation:portrait){#attract[data-beat="2"] #attract-logo img,#attract[data-beat="4"] #attract-logo img{width:34vw;max-height:12dvh}}';
  root.appendChild(_bs);
  document.body.appendChild(root);
  cv=root.querySelector("#attract-cv"); ctx=cv.getContext("2d");
  vid=root.querySelector("#attract-video");
  if(vid){ vid.addEventListener("playing",function(){vidOn=true;cv.style.display="none";root.classList.add('vid-on');}); /* v6885 */
    vid.addEventListener("error",function(){vidOn=false;cv.style.display="block";root.classList.remove('vid-on');},true); setTimeout(function(){if(!vidOn&&root&&root.style.display!=="none"){cv.style.display="block";root.classList.remove('vid-on');}},2500); /* v7029 baseline: attract never blank */ }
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
  if(muted) chip.textContent="SOUND OFF IN SETTINGS";
  else if(st&&st.unlocked&&st.ctxState==="running") chip.textContent="SOUND ON";
  else chip.textContent="TAP FOR SOUND";
}
function screenBlocked(){
  if(KIOSK) return false;
  var modal=document.getElementById("car-modal");
  if(modal && modal.style.display && modal.style.display!=="none") return true;
  return document.body && document.body.getAttribute("data-arcade-screen")==="shop";
}
function start(){
  if(state!=="off" || document.hidden || raceBusy() || !introGone() || screenBlocked()) return;
  if(document.body && document.body.classList.contains("striplive-on")) return; /* v9917 STRIP LIVE: the living strip owns the idle screen while it is up — the exhibition attract never starts over it (its exit tap would stage a race through the background) */
  build(); preloadCard(); paintSound(); paintCredits();
  root.style.display="block";root.dataset.beat="1";document.body.classList.add("attract-on");document.body.classList.toggle("attract-reduced",REDUCED);
  document.documentElement.style.overflow="hidden";
  nextRace();
}
var exitAt=0;
function exit(byInput){
  if(state==="off" || Date.now()-exitAt<400) return;
  exitAt=Date.now();
  state="off"; clearTimers(); vidStop(); if(document.body)delete document.body.dataset.attractBeat;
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
  /* v9911 SIDE-PROFILE ONLY (owner ruling Dec 23 13:15): attract never loads
     front/rear art — the side profile is the only car art on any surface.
     Front/rear files stay banked in the repo, unreferenced. */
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
function imgAngle(car,view){ /* v9911 SIDE-PROFILE ONLY (owner ruling Dec 23 13:15): the cinematic
  beats draw the car's SIDE PROFILE (was v6741 front/rear 3/4 art — banked, never displayed now).
  The view argument is ignored; every angle slot resolves to the side profile. */
  return imgSide(car);
}
function imgSrc(src){ if(!imgCache[src]){ var im=new Image(); im.src=src; imgCache[src]=im; } return imgCache[src]; }
function preloadCard(){ var m=CARD[cardIdx%CARD.length]; var a=byId(m.a),b=byId(m.b); if(a)imgSide(a); if(b)imgSide(b);
  var r=byId("roadster2"); if(r)imgSide(r);
  HEROES.forEach(function(h){ imgSrc(h.img); }); ROLL_SRC.forEach(function(s){ imgSrc(s); }); /* v9765 */
  imgSrc("art/logo-primary-alpha.webp");
  ["nealon","mia","dex","ricky","queston"].forEach(function(n){ var src="art/crew/"+n+".webp"; if(!imgCache[src]){var im=new Image();im.src=src;imgCache[src]=im;} }); } /* v9333 */ /* v3421 preload next matchup only, not all 16 cars */
function nextRace(){
  if(state==="off" && !root) return;
  state="race"; clearTimers();document.body.classList.remove("attract-challenger");
  var m=CARD[cardIdx%CARD.length]; cardIdx++;
  var A=byId(m.a), B=byId(m.b);
  if(!A||!B){ later(nextRace,300); return; }
  var dist=DIST[m.d];
  var pA=runPass(A,dist,lap*2+cardIdx), pB=runPass(B,dist,lap*2+cardIdx+1);
  var _loopT0=performance.now();
  var _scale=Math.max(pA.et,pB.et)/4.6; /* v6717 storyboard exact: launch 6.65s, finish ~11.25s, ET real */
  race={m:m,A:A,B:B,pA:pA,pB:pB,dist:dist,t0:_loopT0+6650-2800/_scale,loopT0:_loopT0,beat:0,lastLt:0,
        scale:_scale};
  el("attract-title").textContent=m.title+" · "+DIST_LAB[m.d];
  el("attract-sub").textContent=m.sub+" — exhibition, no coins on the line";
  el("attract-slide").style.display="none";
  cv.style.display=vidOn?"none":"block"; vidStart();
  imgSide(A); imgSide(B); paintSound();
  // exhibition sound only if audio already unlocked by a prior tap (autoplay policy)
  later(function(){ try{ if(window.__spoolMusic&&!(vidOn&&vid&&!vid.muted)) window.__spoolMusic.attractCue({scale:0.6,etA:pA.et,etB:pB.et}); }catch(e){} },5650); /* v6717 tree beeps on ambers */
  raf=requestAnimationFrame(drawRace);
}
var lastPaint=0;
function onBeat(beat){ /* v6693 storyboard beat transitions + audio */
  if(root) root.dataset.beat=String(beat); if(document.body)document.body.dataset.attractBeat=String(beat);
  var slide=el("attract-slide");
  if(slide) slide.style.display="none"; /* v9333 rival split is canvas, no slide card */
  try{ if(window.__spoolSfx){ if(beat===4&&window.__spoolSfx.orbitalStage)window.__spoolSfx.orbitalStage(3); } }catch(e){} /* v9892: beat-3 orbitalReveal sting removed with the mannequin gag */
  /* v9848 busy-arcade come-ons: KONG's announcer calls the room onto the
     machine — champion on the title beat, challenger as the cast parade
     opens. Existing locked clips through the single-voice scheduler
     (mute + priority + stale-drop all still govern); where audio is
     locked (web before a gesture) say() simply no-ops. Bespoke come-on
     copy needs new KONG recordings — noted in the pass log, not faked. */
  try{ if(window.__spoolVoice&&window.__spoolVoice.say){ if(beat===1)window.__spoolVoice.say("champion"); if(beat===5)window.__spoolVoice.say("challenger"); } }catch(e){}
  if(beat===4&&race){ var _wA=race.pA.et<=race.pB.et,_w=_wA?race.A:race.B,_wp=_wA?race.pA:race.pB;
    results.unshift({name:_w.name,et:_wp.et,mph:_wp.mph,lab:DIST_LAB[race.m.d]}); results=results.slice(0,5);
    document.body.classList.add("attract-challenger"); } /* v9333 */
  paintCredits();
}
function showEndCard(){ /* v6693 beat 4: photo finish + INSERT COIN + challenger + QR */
  var slide=el("attract-slide"); if(!slide||!race) return;
  var winA=race.pA.et<=race.pB.et, w=winA?race.A:race.B, wp=winA?race.pA:race.pB;
  results.unshift({name:w.name,et:wp.et,mph:wp.mph,lab:DIST_LAB[race.m.d]}); results=results.slice(0,5);
  var top=null;
  try{ var _arc=JSON.parse(localStorage.getItem("spoolclub_arcade_v1")||"null");
    if(_arc&&_arc.scores&&_arc.scores.length) top=_arc.scores[0]; }catch(e){}
  var _nx=CARD[cardIdx%CARD.length];
  slide.innerHTML='<div style="width:min(430px,92vw);background:rgba(8,10,20,.92);border:2px solid rgba(255,46,166,.75);border-radius:18px;padding:18px 20px;text-align:left;box-shadow:0 18px 44px rgba(0,0,0,.8)">'+
   '<div style="font-style:italic;font-weight:900;font-size:clamp(26px,3vw,40px);color:#ff5fc0;text-shadow:0 0 18px rgba(255,46,166,.8)">INSERT COIN</div>'+
   '<div style="font-weight:900;font-size:clamp(17px,1.8vw,24px);margin-top:6px">BEAT THE CHALLENGER</div>'+
   '<div style="color:#cfe0f2;margin-top:4px">'+esc(SFN(w))+' — '+wp.et.toFixed(2)+'s @ '+Math.round(wp.mph)+' mph</div>'+
   (top?'<div style="color:#f5c542;font-weight:800;margin-top:4px">HIGH SCORE '+esc(top.ini)+' '+Number(top.et).toFixed(2)+'s</div>'
       :'<div style="color:#f5c542;font-weight:800;margin-top:4px">HIGH SCORE — YOUR NAME HERE</div>')+
   '<div style="display:flex;gap:14px;align-items:center;margin-top:12px">'+
   '<img src="art/qr-spoolclub.png" alt="Scan to race" style="width:104px;height:104px;border-radius:10px;background:#fff;padding:5px">'+
   '<div style="color:#cfe0f2;font-size:14px;line-height:1.45">Scan to join the queue<br><b style="color:#fff">NEXT: '+esc(_nx.title)+'</b><br>Tap anywhere to race free</div></div></div>';
  slide.style.background="transparent"; slide.style.display="flex";
  document.body.classList.add("attract-challenger");
}
function drawCinematic(now,lt,beat){ /* v6741 ATTRACT IS 3D HIGH QUALITY: cinematic 3/4 beats.
   The actual 2D side race appears ONLY as the beat-4 finish-line sneak peek. */
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
  var land=W>H, horizon=H*(land?0.60:0.54);
  if(!drawRace._plate){drawRace._plate=new Image();drawRace._plate.src=land?"art/nightmeet-backdrop-land.webp?v=9878":"art/nightmeet-backdrop-port.webp?v=9878";}
  var pl=drawRace._plate, push=REDUCED?1:(1.05+0.07*Math.min(1,lt/8000));
  ctx.fillStyle="#02040a";ctx.fillRect(0,0,W,H);
  if(pl.complete&&pl.naturalWidth){ var dw=W*1.16*push,dh=H*1.10*push;
    ctx.drawImage(pl,(W-dw)/2-(REDUCED?0:lt/8000*W*0.02),horizon-dh*0.72,dw,dh); }
  /* perspective wet strip converging to vanishing point */
  var vx=W*0.52, vy=horizon;
  var rg=ctx.createLinearGradient(0,vy,0,H); rg.addColorStop(0,"#2a3550");rg.addColorStop(.4,"#141b2c");rg.addColorStop(1,"#05070e");
  ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(vx-W*0.10,vy);ctx.lineTo(vx+W*0.10,vy);ctx.lineTo(W*1.05,H);ctx.lineTo(-W*0.05,H);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(245,197,66,.9)";ctx.lineWidth=3;ctx.setLineDash([26,20]);ctx.lineDashOffset=REDUCED?0:-(now/6%46);
  ctx.beginPath();ctx.moveTo(vx,vy);ctx.lineTo(W*0.50,H);ctx.stroke();ctx.setLineDash([]);
  [[-0.10,-0.05,"255,46,166"],[0.10,1.05,"55,200,255"]].forEach(function(e){
    ctx.strokeStyle="rgba("+e[2]+",.75)";ctx.lineWidth=4;ctx.shadowBlur=14;ctx.shadowColor="rgba("+e[2]+",.8)";
    ctx.beginPath();ctx.moveTo(vx+W*e[0],vy);ctx.lineTo(W*e[1],H);ctx.stroke();ctx.shadowBlur=0;});
  /* wet neon reflections */
  for(var i=0;i<26;i++){var ry=vy+(H-vy)*Math.pow(i/26,1.6),rw=W*(0.03+0.20*i/26);
    ctx.globalAlpha=.10+.12*(i%3)/2;ctx.fillStyle=i%2?"#ff2ea6":"#37c8ff";
    ctx.fillRect(vx-rw/2+((i*67)%41-20),ry,rw,2.5);}
  ctx.globalAlpha=1;
  var launch=beat===2?Math.max(0,Math.min(1,(lt-6650)/1150)):0; /* green 6.65, cars shrink to horizon */
  var ease=launch*launch*(3-2*launch);
  var cars=[{car:race.A,view:"side",cx:land?0.27:0.30,base:land?0.90:0.84,w:land?0.52:0.72,hot:"255,190,80"}, /* v9911 side-profile only */
            {car:race.B,view:"side",cx:land?0.76:0.72,base:land?0.86:0.80,w:land?0.44:0.62,hot:"170,120,255"}];
  if(beat===2){ /* gantry over vanishing point */
    ctx.save();ctx.strokeStyle="rgba(170,190,220,.9)";ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(W*0.24,H*0.30);ctx.lineTo(W*0.82,H*0.30);ctx.moveTo(W*0.24,H*0.355);ctx.lineTo(W*0.82,H*0.355);ctx.stroke();
    ctx.lineWidth=2;for(var gt=W*0.24;gt<W*0.82;gt+=34){ctx.beginPath();ctx.moveTo(gt,H*0.30);ctx.lineTo(gt+34,H*0.355);ctx.stroke();}
    ctx.fillStyle="rgba(8,10,20,.94)";ctx.strokeStyle="rgba(245,197,66,.85)";
    ctx.beginPath();ctx.roundRect(W*0.40,H*0.285,W*0.27,H*0.085,8);ctx.fill();ctx.stroke();
    if(window.SpoolLogo)SpoolLogo.draw(ctx,W*0.535,H*0.368,20,{width:W*0.24}); /* v6861 primary logo only */
    ctx.restore(); }
  cars.forEach(function(C,idx){
    var im=imgAngle(C.car,C.view); if(!im) return;
    var shrink=1-ease*0.62, cw=W*C.w*shrink, ch=cw*im.naturalHeight/im.naturalWidth;
    var cx=W*C.cx+(vx-W*C.cx)*ease*0.72, base=H*C.base-(H*C.base-vy)*ease*0.78;
    var shake=(beat===2&&lt<6650&&!REDUCED)?Math.sin(now/34+idx*2)*1.8:0;
    if(beat===2&&lt<6650&&!REDUCED){ for(var sm=0;sm<16;sm++){var sp=((now/850)+sm/16+idx*.4)%1;
      var sx=cx-cw*0.34-sp*cw*0.22, sy=base-ch*0.10-sp*ch*0.9, sr=cw*(0.05+sp*0.15);
      var sg=ctx.createRadialGradient(sx,sy,1,sx,sy,sr);
      sg.addColorStop(0,"rgba(235,242,250,"+(0.36*(1-sp))+")");sg.addColorStop(1,"rgba(235,242,250,0)");
      ctx.fillStyle=sg;ctx.beginPath();ctx.ellipse(sx,sy,sr,sr*0.6,-0.4,0,7);ctx.fill();} }
    ctx.save();ctx.globalAlpha=.38;ctx.translate(cx,base+4);ctx.scale(1,-0.42);
    ctx.drawImage(im,-cw/2,-ch,cw,ch);ctx.restore();
    ctx.save();var ug=ctx.createRadialGradient(cx,base+6,4,cx,base+6,cw*.52);
    ug.addColorStop(0,"rgba("+C.hot+",.36)");ug.addColorStop(1,"rgba("+C.hot+",0)");
    ctx.fillStyle=ug;ctx.beginPath();ctx.ellipse(cx,base+6,cw*.52,14,0,0,7);ctx.fill();
    ctx.fillStyle="rgba(0,0,0,.6)";ctx.beginPath();ctx.ellipse(cx,base+3,cw*.44,8,0,0,7);ctx.fill();ctx.restore();
    ctx.save();ctx.shadowColor="rgba(0,0,0,.85)";ctx.shadowBlur=18;
    ctx.drawImage(im,cx-cw/2+shake,base-ch,cw,ch);ctx.restore();
    if(beat===2&&idx===0&&!REDUCED){ /* v6765 WHITE flies on BLUE cold-gas jets (video) */
      var jk=lt<5650?0.35:(lt<6650?0.55:1), jx=cx-cw*0.30, jy=base-ch*0.30;
      for(var jj=0;jj<4;jj++){ var jl=cw*(0.16+0.30*jk)*(0.85+0.3*Math.sin(now/26+jj*1.7)), jw2=cw*0.020;
        var jg=ctx.createLinearGradient(jx,0,jx-jl,0);
        jg.addColorStop(0,"rgba(255,255,255,.98)");jg.addColorStop(.25,"rgba(140,205,255,.95)");
        jg.addColorStop(.65,"rgba(60,140,255,.75)");jg.addColorStop(1,"rgba(50,120,255,0)");
        ctx.fillStyle=jg;ctx.shadowColor="rgba(80,170,255,.9)";ctx.shadowBlur=16;
        ctx.beginPath();ctx.moveTo(jx,jy+(jj-1.5)*ch*0.085-jw2);
        ctx.quadraticCurveTo(jx-jl*0.6,jy+(jj-1.5)*ch*0.11,jx-jl,jy+(jj-1.5)*ch*0.13);
        ctx.quadraticCurveTo(jx-jl*0.6,jy+(jj-1.5)*ch*0.11+jw2*1.6,jx,jy+(jj-1.5)*ch*0.085+jw2);
        ctx.closePath();ctx.fill(); }
      ctx.shadowBlur=0; }
    if(beat===2&&ease>0&&!REDUCED){ctx.strokeStyle="rgba(200,235,255,.35)";ctx.lineWidth=2;
      for(var sl=0;sl<6;sl++){var sly=base-ch*(0.2+sl*0.15),slx=cx-cw/2-((now/2.5+sl*151)%Math.max(90,W*0.18));
        ctx.beginPath();ctx.moveTo(slx,sly);ctx.lineTo(slx-W*0.07,sly);ctx.stroke();}}
  });
  if(beat===1){ ctx.save();ctx.textAlign="center";
    var _fc1=fitLine(ctx,"ORBITAL ROADSTER — DRIVABLE · WINNABLE · FLIES ON BLUE JETS",land?W*0.48:W*0.94,"900 italic",Math.max(14,Math.min(24,W*0.018))); /* v9789 fitted to its half of the frame in landscape, full width in portrait */
    ctx.font="900 italic "+_fc1.size+"px system-ui";
    ctx.shadowBlur=14;ctx.shadowColor="rgba(255,190,80,.9)";ctx.fillStyle="#fff3d6";
    ctx.fillText(_fc1.label,W*(land?0.27:0.5),H*(land?0.945:0.885));ctx.restore(); }
  if(beat===2){ /* tree right, ambers then green, timer */
    var tx=W*0.92,tsp=Math.max(18,Math.min(30,H*0.04)),br=tsp*0.44,ty=H*0.34;
    ctx.fillStyle="#11151f";ctx.fillRect(tx-6,ty-8,12,H*0.52);
    ctx.fillStyle="rgba(8,11,18,.96)";ctx.strokeStyle="rgba(245,197,66,.85)";ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(tx-br*2.65,ty-tsp*.62,br*5.3,tsp*4.45,12);ctx.fill();ctx.stroke();
    ctx.fillStyle="#0a0d13";ctx.strokeStyle="#f5c542";ctx.beginPath();ctx.roundRect(tx-31,ty-tsp*1.42,62,30,5);ctx.fill();ctx.stroke();
    ctx.fillStyle="#ff5a3c";ctx.font="900 21px monospace";ctx.textAlign="center";
    ctx.fillText(Math.max(0,(lt-6650)/1000).toFixed(2),tx,ty-tsp*1.42+22);ctx.textAlign="left";
    var bulb=function(bx,by,lit,col){ctx.fillStyle=lit?col:"#2c3548";
      if(lit){ctx.shadowBlur=22;ctx.shadowColor=col;} ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill();ctx.shadowBlur=0;};
    for(var s2=0;s2<3;s2++){var amb=lt>=5650+s2*350&&lt<6650;
      bulb(tx-br*1.28,ty+s2*tsp,amb,"#f5c542");bulb(tx+br*1.28,ty+s2*tsp,amb,"#f5c542");}
    bulb(tx-br*1.28,ty+3*tsp,lt>=6650,"#37d67a");bulb(tx+br*1.28,ty+3*tsp,lt>=6650,"#37d67a");
  }
  var ph=el("attract-phase");
  if(ph){var ptxt=beat===1?"":(lt<5650?"BURNOUT":(lt<6650?"STAGE…":"GO!"));
    if(ph.textContent!==ptxt)ph.textContent=ptxt;ph.style.opacity=ptxt?"1":"0";}
  var vg=ctx.createRadialGradient(W/2,H*0.52,H*0.34,W/2,H*0.52,W*0.72);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.52)");ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="rgba(0,0,0,.88)";ctx.fillRect(0,0,W,H*0.028);ctx.fillRect(0,H*0.972,W,H*0.028);
  var dip=0;[4000,8000,12000].forEach(function(b){var d=Math.abs(lt-b);if(d<260)dip=Math.max(dip,1-d/260);});
  if(lt<420)dip=Math.max(dip,1-lt/420);
  if(dip>0){ctx.fillStyle="rgba(0,0,0,"+(0.82*dip)+")";ctx.fillRect(0,0,W,H);}
}

/* ===== v9333 Canvas2D 4-beat attract: title / demo / flyby / rival split.
   Live assets only: side sprites via SpoolWheels.drawCar (real rim blur,
   drivetrain smoke), night-meet plate parallax, comic callouts. ===== */
function cvSetup(){ var W=root.clientWidth,H=root.clientHeight,
  dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  return {W:W,H:H,land:W>H}; }
function drawStrip(W,H,land,scroll,roadTop,roadBot){
  var horizon=roadTop;
  ctx.fillStyle="#02040a";ctx.fillRect(0,0,W,H);
  if(!drawRace._plate){drawRace._plate=new Image();drawRace._plate.src=land?"art/nightmeet-backdrop-land.webp?v=9878":"art/nightmeet-backdrop-port.webp?v=9878";}
  var pl=drawRace._plate;
  if(pl.complete&&pl.naturalWidth){ var dw=W*1.18,dh=horizon*1.08;
    ctx.drawImage(pl,0,0,pl.naturalWidth,pl.naturalHeight*(land?0.52:0.44),
      (W-dw)/2-(REDUCED?0:(scroll*0.06)%(W*0.09)),horizon-dh+6,dw,dh); } /* parallax 0.1x plate */
  else { var sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,"#050a24");sky.addColorStop(1,"#2a1a52");
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon+8); }
  var fog=ctx.createLinearGradient(0,horizon-H*0.14,0,horizon+8);
  fog.addColorStop(0,"rgba(90,120,220,0)");fog.addColorStop(1,"rgba(90,120,220,.20)");
  ctx.fillStyle=fog;ctx.fillRect(0,horizon-H*0.14,W,H*0.14+8);
  ctx.save();ctx.font="900 italic "+Math.max(12,H*0.020)+"px system-ui";ctx.textAlign="center";
  ctx.shadowBlur=16;ctx.shadowColor="#ff2ea6";ctx.fillStyle="#ff9ade";ctx.fillText("TWIN-TURBO",W*0.19,horizon-H*0.115);
  ctx.shadowColor="#37c8ff";ctx.fillStyle="#bdeaff";ctx.fillText("NIGHT MEET",W*0.81,horizon-H*0.115);ctx.restore();
  var ag=ctx.createLinearGradient(0,roadTop,0,roadBot+H*0.04);
  ag.addColorStop(0,"#232b3d");ag.addColorStop(.45,"#141a28");ag.addColorStop(1,"#070a12");
  ctx.fillStyle=ag;ctx.fillRect(0,roadTop,W,roadBot-roadTop+H*0.05);
  /* v9867 ATTRACT PARITY — the femto wall + the cast crowd (design
     record: marketing/proof-v9867/BUILD-REPORT.md). The flat #39445c
     band that stood at this line is retired: attract's strip now
     carries the race view's wall construction at the far plane
     (22.1 px/m — anchored by this function's own 22 px foreground
     cone = 0.71 m at the 1.4x plane, so the wall stands 1.01 m =
     22.3 px) and the same 7 cast mattes the race view uses, baked
     once per size bucket into a two-row tile, seeded, scrolled at
     the backdrop plate's own 0.06x parallax, bottoms tucked behind
     the wall. Keeper + gorilla stay out (v9862 law). The crowd here
     is STATIC by design — the race crowd's reaction layer answers
     race factors, and attract has no race. NAMED RESIDUALS: the
     backdrop stays a photographic plate (the race view's baked
     skyline is a different construction); distance markers,
     scoreboards, the water box and dial boards are NOT ported. */
  drawStripCrowd(W,H,roadTop,scroll);
  drawStripWall(W,H,roadTop);
  ctx.fillStyle="rgba(255,46,166,.55)";ctx.fillRect(0,roadTop,W,3);
  ctx.fillStyle="rgba(55,200,255,.35)";ctx.fillRect(0,roadTop+Math.max(10,H*0.018)-3,W,3);
  /* wet neon reflection columns, mid parallax */
  [["255,46,166",.10],["55,200,255",.34],["245,197,66",.58],["255,120,40",.80]].forEach(function(ns){
    var wg=ctx.createLinearGradient(0,roadTop,0,roadBot);wg.addColorStop(0,"rgba("+ns[0]+",.20)");wg.addColorStop(1,"rgba("+ns[0]+",0)");
    ctx.fillStyle=wg;ctx.fillRect(W*ns[1]-(REDUCED?0:(scroll*0.4)%28),roadTop,W*0.014,roadBot-roadTop);});
  var farBase=roadTop+(roadBot-roadTop)*0.46,nearBase=roadBot;
  var line=function(y,col,wdt,dash,off){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=wdt;
    if(dash)ctx.setLineDash(dash);ctx.lineDashOffset=off||0;
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.restore();};
  line(farBase+5,"rgba(232,236,241,.75)",3);
  line((farBase+nearBase)/2+4,"rgba(245,197,66,.85)",4,[46,30],REDUCED?0:-((scroll*1.0)%76)); /* track 1.0x */
  line(nearBase+6,"rgba(232,236,241,.9)",4);
  [[farBase,"140,200,255"],[nearBase,"255,150,45"]].forEach(function(lb){
    var wg2=ctx.createLinearGradient(0,lb[0]-H*0.045,0,lb[0]+H*0.03);
    wg2.addColorStop(0,"rgba("+lb[1]+",0)");wg2.addColorStop(.75,"rgba("+lb[1]+",.16)");wg2.addColorStop(1,"rgba("+lb[1]+",0)");
    ctx.fillStyle=wg2;ctx.fillRect(0,lb[0]-H*0.045,W,H*0.075);});
  /* foreground guardrail posts + cones 1.4x, below near lane only */
  if(!REDUCED){ var off=(scroll*1.4)%92;
    ctx.fillStyle="rgba(190,205,228,.5)";
    for(var px=-off;px<W+92;px+=92)ctx.fillRect(px,nearBase+12,7,26);
    for(var cx2=-((scroll*1.4+46)%184);cx2<W+184;cx2+=184) drawStripCone(cx2,nearBase+38,22); /* v9858: real cone art (was flat triangles) — same scroll, spacing and footprint height */ }
  return {farBase:farBase,nearBase:nearBase};
}
/* v9867: the femto wall for attract's strip — the race view's
   _bakeWallTile construction (index.html) re-derived at attract's
   far plane, 22.1 px/m: board zone the top 24.75% of the 1.01 m
   (0.25 m of boards over 0.76 m of concrete), weather streaks and
   grime seeded like the original (seed 9861), panel seams at the
   thirds, the formwork seam at 62% of the concrete with the pink
   neon riding it, the coping light line on top, base shadow at the
   foot. Baked once per (width-bucket, wall-height) into a 160 px
   tile and blitted — never painted per frame. */
function drawStripWall(W,H,roadTop){
  var ppm=22.1, wallH=Math.max(8,Math.round(1.01*ppm));
  var bk=Math.round(W/160)+":"+wallH;
  if(!drawStrip._wall||drawStrip._wall.bk!==bk){
    var tile=document.createElement("canvas"); tile.width=160; tile.height=wallH;
    var t=tile.getContext("2d");
    var bz=wallH*0.2475;
    var bg=t.createLinearGradient(0,0,0,bz);
    bg.addColorStop(0,"#141a26"); bg.addColorStop(0.55,"#1b2334"); bg.addColorStop(1,"#232f47");
    t.fillStyle=bg; t.fillRect(0,0,160,bz);
    t.fillStyle="rgba(255,255,255,0.05)"; t.fillRect(0,0,160,1);
    t.fillStyle="rgba(255,46,166,.16)"; t.fillRect(0,Math.max(0,bz-1.5),160,1.5);
    var cg=t.createLinearGradient(0,bz,0,wallH);
    cg.addColorStop(0,"#8b95a5"); cg.addColorStop(0.06,"#79838f"); cg.addColorStop(0.55,"#4a5261"); cg.addColorStop(1,"#2c333f");
    t.fillStyle=cg; t.fillRect(0,bz,160,wallH-bz);
    var seed=9861;
    var rnd=function(){ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    for(var i=0;i<26;i++){ var sx=rnd()*160, sy=bz+rnd()*(wallH-bz), sl=(0.25+rnd()*0.6)*(wallH-bz);
      t.fillStyle="rgba(16,20,28,"+(0.05+rnd()*0.10).toFixed(3)+")";
      t.fillRect(sx,sy,0.8+rnd()*1.6,sl); }
    for(var j=0;j<9;j++){ var gx2=rnd()*160; t.fillStyle="rgba(228,236,246,"+(0.03+rnd()*0.05).toFixed(3)+")"; t.fillRect(gx2,bz+rnd()*(wallH-bz)*0.5,0.7,(wallH-bz)*0.4); }
    t.fillStyle="rgba(10,13,18,0.5)"; t.fillRect(53,bz,1.1,wallH-bz); t.fillRect(107,bz,1.1,wallH-bz);
    t.fillStyle="rgba(230,238,248,0.10)"; t.fillRect(54.1,bz,0.6,wallH-bz); t.fillRect(108.1,bz,0.6,wallH-bz);
    var jy=bz+(wallH-bz)*0.62;
    t.fillStyle="rgba(12,15,20,0.55)"; t.fillRect(0,jy-0.75,160,1.5);
    t.fillStyle="rgba(255,46,166,.9)"; t.fillRect(0,jy-0.5,160,1);
    t.fillStyle="rgba(225,238,255,.75)"; t.fillRect(0,0,160,1);
    t.fillStyle="rgba(0,0,0,.42)"; t.fillRect(0,wallH-2.5,160,2.5);
    t.fillStyle="rgba(0,0,0,.20)"; t.fillRect(0,wallH-4.5,160,2);
    drawStrip._wall={bk:bk,tile:tile};
  }
  var tile=drawStrip._wall.tile;
  for(var x=0;x<W;x+=160) ctx.drawImage(tile,x,roadTop);
}
/* v9867: the cast crowd for attract's strip — the race view's 7
   mattes (art/crew-crowd/*-full.webp, the v9862 set) at their true
   statures on the same 22.1 px/m far plane, two rows deep (back row
   at 0.82 scale on the bleacher step), baked once per size bucket
   into a 768 px tile with a seeded shuffle (seed 9867) and the
   same-name adjacency suppressed, then scrolled at the backdrop
   plate's 0.06x parallax. Until every matte has loaded the strip
   simply has no crowd yet — no placeholder is ever painted. */
function drawStripCrowd(W,H,roadTop,scroll){
  var ppm=22.1, wallH=1.01*ppm;
  var CAST=[["queston",1.88],["nealon",1.83],["ricky",1.80],["zeke",1.78],["dex",1.76],["mia",1.68],["k",1.52]];
  var TW=768, bk2=TW+"x"+Math.round(wallH*10);
  if(!drawStrip._crowd||drawStrip._crowd.bk!==bk2){
    var figs=[], ready=true;
    for(var i=0;i<CAST.length;i++){ var src="art/crew-crowd/"+CAST[i][0]+"-full.webp?v=9862";
      if(!imgCache[src]){ var nim=new Image(); nim.src=src; imgCache[src]=nim; }
      var im=imgCache[src];
      if(!im.complete||!im.naturalWidth) ready=false; else figs.push({im:im,h:CAST[i][1],name:CAST[i][0]}); }
    if(!ready){ drawStrip._crowd={bk:"pending"}; return; }
    var rowH=1.88*ppm, tileH=Math.ceil(rowH+wallH+rowH*0.45);
    var tile=document.createElement("canvas"); tile.width=TW; tile.height=tileH;
    var t=tile.getContext("2d");
    var seed=9867; var rnd=function(){ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    var order=figs.slice();
    for(var s=order.length-1;s>0;s--){ var j2=Math.floor(rnd()*(s+1)); var tmp=order[s]; order[s]=order[j2]; order[j2]=tmp; }
    var placeRow=function(list,baseY,scale){
      var x=-10+rnd()*14, prev="";
      for(var n=0;n<list.length*3 && x<TW+40;n++){
        var f=list[n%list.length];
        if(f.name===prev){ continue; }
        prev=f.name;
        var fh=f.h*ppm*scale, fw=fh*f.im.naturalWidth/f.im.naturalHeight;
        t.drawImage(f.im,x,baseY-fh,fw,fh);
        x+=fw*(0.72+rnd()*0.5);
      }
    };
    placeRow(order,tileH-rowH*0.45,0.82);        /* back row, on the step */
    placeRow(order.slice(3).concat(order.slice(0,3)),tileH-2,1.0); /* front row, feet tucked behind the wall */
    drawStrip._crowd={bk:bk2,tile:tile};
  }
  if(!drawStrip._crowd.tile) return;
  var tile=drawStrip._crowd.tile;
  var off=REDUCED?0:((scroll*0.06)%TW); if(off<0)off+=TW;
  var y0=roadTop+wallH-tile.height;
  for(var x2=-off;x2<W;x2+=TW) ctx.drawImage(tile,x2,y0);
}
/* v9858: the strip cone in attract — ported 1:1 from index.html
   _drawCone (which replaced the flat triangles that stood here):
   true-cone profile (10.5in foot, 2.2in top on a 28in body), the two
   MUTCD 6K.03 night bands (.446-.589 + .661-.875 of height), stepped
   painterly floodlit shading, cyan-left / magenta-right night-meet
   rims, bevelled base plate, hollow top. Same art as the race view. */
function drawStripCone(cx,gy,h){
  var bw=h*0.507,bh=Math.max(1.6,h*0.055),bb=h*0.375,bt=h*0.078,y0=gy-bh*0.4,y1=gy-h,hb=y0-y1;
  function hw(f){var w=bt/2+(bb/2-bt/2)*Math.pow(1-f,1.18);if(f<0.10)w*=1+0.09*(1-f/0.10);return w;}
  function hwF(F){return hw(Math.max(0,Math.min(1,(F*h-bh*0.4)/hb)));}
  function body(){ctx.beginPath();var fs=[0,.07,.16,.28,.42,.56,.70,.82,.91,.97],i,f;
    for(i=0;i<fs.length;i++){f=fs[i];if(i===0)ctx.moveTo(cx+hw(f),y0-f*hb);else ctx.lineTo(cx+hw(f),y0-f*hb);}
    ctx.quadraticCurveTo(cx,y1-h*0.030,cx-hw(1),y1);
    for(i=fs.length-1;i>=0;i--){f=fs[i];ctx.lineTo(cx-hw(f),y0-f*hb);}
    ctx.closePath();}
  ctx.fillStyle="rgba(0,0,0,.42)";ctx.beginPath();ctx.ellipse(cx,gy+1,bw*0.56,Math.max(1.5,h*0.06),0,0,7);ctx.fill();
  ctx.fillStyle="rgba(0,0,0,.30)";ctx.beginPath();ctx.ellipse(cx,gy+1,bw*0.36,Math.max(1,h*0.038),0,0,7);ctx.fill();
  var bg=ctx.createLinearGradient(0,gy-bh,0,gy);bg.addColorStop(0,"#f06a12");bg.addColorStop(.3,"#e85d10");bg.addColorStop(.72,"#b44408");bg.addColorStop(1,"#571d02");ctx.fillStyle=bg;
  ctx.fillRect(cx-bw/2,gy-bh,bw,bh);ctx.fillStyle="rgba(255,214,150,.42)";ctx.fillRect(cx-bw/2,gy-bh,bw,Math.max(1,bh*0.36));
  ctx.fillStyle="rgba(40,12,0,.45)";ctx.fillRect(cx-bw/2,gy-Math.max(1,bh*0.22),bw,Math.max(1,bh*0.22));
  if(h>=18){ctx.fillStyle="rgba(55,230,255,.38)";ctx.fillRect(cx-bw/2,gy-bh,Math.max(1,h*0.018),bh);ctx.fillStyle="rgba(255,46,166,.38)";ctx.fillRect(cx+bw/2-Math.max(1,h*0.018),gy-bh,Math.max(1,h*0.018),bh);}
  ctx.fillStyle="rgba(30,8,0,.35)";ctx.beginPath();ctx.ellipse(cx,gy-bh+1,bb*0.60,Math.max(1,bh*0.55),0,0,7);ctx.fill();
  var cg=ctx.createLinearGradient(cx-bb/2,0,cx+bb/2,0);
  cg.addColorStop(0,"#571d02");cg.addColorStop(.14,"#8a3405");cg.addColorStop(.145,"#a63c06");cg.addColorStop(.29,"#d64f08");cg.addColorStop(.295,"#e85d10");cg.addColorStop(.44,"#ff8a2a");cg.addColorStop(.52,"#ffb066");cg.addColorStop(.60,"#ff8a2a");cg.addColorStop(.74,"#e85d10");cg.addColorStop(.88,"#a63c06");cg.addColorStop(1,"#571d02");
  body();ctx.fillStyle=cg;ctx.fill();
  ctx.save();body();ctx.clip();
  var sg=ctx.createLinearGradient(cx-bb*0.30,0,cx+bb*0.02,0);sg.addColorStop(0,"rgba(255,220,170,0)");sg.addColorStop(.55,"rgba(255,220,170,.20)");sg.addColorStop(1,"rgba(255,220,170,0)");ctx.fillStyle=sg;ctx.fillRect(cx-bb*0.30,y1,bb*0.34,hb);
  var dg=ctx.createLinearGradient(cx+bb*0.08,0,cx+bb/2,0);dg.addColorStop(0,"rgba(60,15,0,0)");dg.addColorStop(1,"rgba(60,15,0,.30)");ctx.fillStyle=dg;ctx.fillRect(cx+bb*0.08,y1,bb*0.44,hb);
  if(h>=18){ctx.fillStyle="rgba(70,25,0,.20)";ctx.fillRect(cx,y1,Math.max(.7,h*0.014),hb);ctx.fillStyle="rgba(255,200,150,.10)";ctx.fillRect(cx-Math.max(.7,h*0.014),y1,Math.max(.7,h*0.014),hb);}
  ctx.restore();
  function collar(F0,F1){var yT=gy-F1*h,yB=gy-F0*h;
    ctx.fillStyle="rgba(70,25,0,.22)";ctx.beginPath();ctx.moveTo(cx-hwF(F0),yB);ctx.lineTo(cx+hwF(F0),yB);ctx.lineTo(cx+hwF(F0),yB+h*0.028);ctx.lineTo(cx-hwF(F0),yB+h*0.028);ctx.closePath();ctx.fill();
    var rg=ctx.createLinearGradient(0,yT,0,yB);rg.addColorStop(0,"#ffffff");rg.addColorStop(.38,"#f2f6fa");rg.addColorStop(.42,"#d7e1ec");rg.addColorStop(.8,"#bfcddd");rg.addColorStop(1,"#93a7bc");
    ctx.beginPath();ctx.moveTo(cx-hwF(F0),yB);ctx.lineTo(cx+hwF(F0),yB);ctx.lineTo(cx+hwF(F1),yT);ctx.lineTo(cx-hwF(F1),yT);ctx.closePath();ctx.fillStyle=rg;ctx.fill();
    if(h>=20){ctx.save();ctx.beginPath();ctx.moveTo(cx-hwF(F0),yB);ctx.lineTo(cx+hwF(F0),yB);ctx.lineTo(cx+hwF(F1),yT);ctx.lineTo(cx-hwF(F1),yT);ctx.closePath();ctx.clip();
     for(var fi=0;fi<6;fi++){ctx.fillStyle=fi===0?"rgba(55,230,255,.13)":(fi===5?"rgba(255,46,166,.11)":(fi%2?"rgba(255,255,255,.10)":"rgba(140,160,185,.10)"));ctx.fillRect(cx-hwF(F0)+hwF(F0)*2*(fi/6),yT,hwF(F0)*2/6,yB-yT);}
     ctx.restore();}
    ctx.fillStyle="rgba(90,40,0,.30)";ctx.fillRect(cx-hwF(F1),yT,hwF(F1)*2,Math.max(.7,h*0.014));ctx.fillRect(cx-hwF(F0),yB-Math.max(.7,h*0.014),hwF(F0)*2,Math.max(.7,h*0.014));}
  collar(0.446,0.589);collar(0.661,0.875);
  function rim(side,colA,colB){for(var pi=0;pi<2;pi++){ctx.strokeStyle=pi?colB:colA;ctx.lineWidth=Math.max(.8,h*(pi?0.016:0.034));ctx.beginPath();var fs2=[0.02,.16,.32,.48,.64,.80,.93],i2,f2;for(i2=0;i2<fs2.length;i2++){f2=fs2[i2];var x2=cx+side*hw(f2),y2=y0-f2*hb;i2===0?ctx.moveTo(x2,y2):ctx.lineTo(x2,y2);}ctx.stroke();}}
  rim(-1,"rgba(55,230,255,.16)","rgba(55,230,255,.5)");rim(1,"rgba(255,46,166,.16)","rgba(255,46,166,.5)");
  ctx.fillStyle="#1d0a02";ctx.beginPath();ctx.ellipse(cx,y1+h*0.004,bt*0.60,Math.max(.9,h*0.015),0,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,196,140,.55)";ctx.lineWidth=Math.max(.7,h*0.014);ctx.beginPath();ctx.ellipse(cx,y1+h*0.004,bt*0.60,Math.max(.9,h*0.015),0,Math.PI*1.02,Math.PI*1.48);ctx.stroke();
  ctx.strokeStyle="rgba(255,46,166,.45)";ctx.beginPath();ctx.ellipse(cx,y1+h*0.004,bt*0.60,Math.max(.9,h*0.015),0,Math.PI*1.55,Math.PI*1.95);ctx.stroke();
}
/* v9890 REFLECTION TRUTH (attract twin of the index.html helper): the
   flipped reflection is erased with destination-out gradients —
   vertical fade to zero at 80% of depth, feathered side edges — so its
   alpha can never terminate in a hard cut at the sprite's far edge. */
var _atScratch=null;
function _atRefl(im,w,h,squash){
  var wd=Math.max(2,Math.ceil(w)), dep=Math.max(2,Math.ceil(h*squash));
  if(!_atScratch)_atScratch=document.createElement("canvas");
  if(_atScratch.width<wd||_atScratch.height<dep){_atScratch.width=wd;_atScratch.height=dep;}
  var c=_atScratch.getContext("2d");
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation="source-over"; c.globalAlpha=1;
  c.clearRect(0,0,wd,dep);
  c.save(); c.translate(wd/2,0); c.scale(1,-squash);
  c.drawImage(im,-w/2,-h,w,h);
  c.restore();
  c.globalCompositeOperation="destination-out";
  var vg=c.createLinearGradient(0,0,0,dep);
  vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(.35,"rgba(0,0,0,.35)"); vg.addColorStop(.62,"rgba(0,0,0,.80)"); vg.addColorStop(.80,"rgba(0,0,0,1)"); vg.addColorStop(1,"rgba(0,0,0,1)");
  c.fillStyle=vg; c.fillRect(0,0,wd,dep);
  var hg=c.createLinearGradient(0,0,wd,0);
  hg.addColorStop(0,"rgba(0,0,0,1)"); hg.addColorStop(.12,"rgba(0,0,0,0)"); hg.addColorStop(.88,"rgba(0,0,0,0)"); hg.addColorStop(1,"rgba(0,0,0,1)");
  c.fillStyle=hg; c.fillRect(0,0,wd,dep);
  c.globalCompositeOperation="source-over";
  _atScratch._wd=wd; _atScratch._dep=dep;
  return _atScratch;
}
function drawCarAt(car,cx,base,w,mph,st,hot,noReflect){
  var im=imgSide(car); if(!im||!im.complete||!im.naturalWidth)return;
  var h=w*im.naturalHeight/im.naturalWidth, x=cx-w/2;
  if(!noReflect){var _arc9890=_atRefl(im,w,h,0.44);ctx.save();ctx.globalAlpha=.38; /* v9890: masked fade — no hard alpha cut at the sprite's far edge */
  ctx.drawImage(_arc9890,0,0,_arc9890._wd,_arc9890._dep,x,base+4,w,_arc9890._dep);ctx.restore();}
  if(!noReflect){ctx.save();var ug=ctx.createRadialGradient(cx,base+5,4,cx,base+5,w*.52);
  ug.addColorStop(0,"rgba("+hot+",.34)");ug.addColorStop(1,"rgba("+hot+",0)");
  ctx.fillStyle=ug;ctx.beginPath();ctx.ellipse(cx,base+5,w*.52,12,0,0,7);ctx.fill();
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.ellipse(cx,base+3,w*.46,7,0,0,7);ctx.fill();ctx.restore();}
  var comp=false;
  if(window.SpoolWheels){ ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;ctx.translate(cx,base);
    comp=SpoolWheels.drawCar(ctx,car,w,h,[0,0,1,1],Object.assign({mph:mph,dt:1/60,reduced:REDUCED},st||{}),im.naturalWidth,im.naturalHeight,im);
    ctx.restore(); }
  if(!comp){ ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;
    ctx.drawImage(im,x,base-h,w,h);ctx.restore(); }
}
/* v9840 comic bubble system: treatments by accent — gold = wide flat
   burst (magenta echo + cream core, navy text), magenta = magenta burst
   (white text), cyan = standard navy callout bubble (cyan border, gold
   hard shadow, tail). Hype lettering: money word huge, setup small.
   FIT LAW: the shape is drawn from the words — font steps down, wraps
   to 2 lines max, spikes stay outside the text zone. CLEAN LETTERING:
   one tight shadow per word, no halftone inside the text zone. */
function burstPathC(c,rx,ry){
  c.beginPath();
  for(var i=0;i<28;i++){var a=i/28*Math.PI*2,r=i%2?0.88:1;
    var px=Math.cos(a)*rx*r,py=Math.sin(a)*ry*r;
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);}
  c.closePath();
}
var __calloutBorn={};
function comicCallout(txt,x,y,color,scale,alpha){
  if(alpha<=0){ delete __calloutBorn[txt]; return; }
  /* v9840 behavior: every callout POPS in (overshoot scale in the first
     ~200ms of its life), holds, then the caller's alpha curve fades it.
     First-seen tracking per phrase gives the pop without touching the
     call sites' timing. */
  var now=performance.now(), born=__calloutBorn[txt];
  if(!born||now-born>4000){ born=__calloutBorn[txt]=now; }
  var pt=Math.min(1,(now-born)/210), c1=1.70158, c3=c1+1,
      ef=1+c3*Math.pow(pt-1,3)+c1*Math.pow(pt-1,2),
      popScale=pt>=1?1:(0.3+0.7*ef);
  var mode=color==="#ff1e8a"?"magenta":(color==="#00f0ff"?"bubble":"gold");
  ctx.save();ctx.translate(x,y);ctx.rotate(-0.06);ctx.scale(scale*popScale,scale*popScale);ctx.globalAlpha=Math.min(1,alpha);
  ctx.textAlign="center";ctx.textBaseline="middle";
  var words=String(txt).split(/\s+/), mi=0;
  words.forEach(function(w2,i){ if(w2.replace(/[^A-Za-z0-9!]/g,"").length>=words[mi].replace(/[^A-Za-z0-9!]/g,"").length) mi=i; });
  var top=words.slice(0,mi).join(" "), money=words[mi]||txt, bot=words.slice(mi+1).join(" ");
  var lines=[];
  if(top)lines.push({t:top,fs:15,money:false});
  lines.push({t:money,fs:34,money:true});
  if(bot)lines.push({t:bot,fs:15,money:false});
  function setF(fs){ ctx.font="900 italic "+fs+"px 'Arial Black',system-ui,sans-serif"; }
  var maxW=0,totalH=0;
  lines.forEach(function(L){ setF(L.fs);
    while(L.fs>11&&ctx.measureText(L.t).width>(L.money?252:232)){ L.fs-=2; setF(L.fs); }
    L.w=ctx.measureText(L.t).width; if(L.w>maxW)maxW=L.w; totalH+=L.fs*1.12; });
  var rx=Math.max(72,maxW/2+30), ry=Math.max(40,totalH/2+17);
  if(mode==="gold"){
    ctx.save();ctx.translate(6,6);burstPathC(ctx,rx,ry);ctx.fillStyle="#ff1e8a";ctx.fill();ctx.restore();
    burstPathC(ctx,rx,ry);ctx.fillStyle="#f5b841";ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle="#0b0e17";ctx.lineJoin="round";ctx.stroke();
    ctx.save();ctx.scale(0.84,0.8);burstPathC(ctx,rx,ry);ctx.globalAlpha*=0.8;ctx.fillStyle="#ffe9a8";ctx.fill();ctx.restore();
  } else if(mode==="magenta"){
    burstPathC(ctx,rx,ry);ctx.fillStyle="#ff1e8a";ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle="#0b0e17";ctx.lineJoin="round";ctx.stroke();
  } else {
    ctx.save();ctx.translate(6,6);ctx.beginPath();ctx.roundRect(-rx,-ry,rx*2,ry*2,18);ctx.fillStyle="#f5b841";ctx.fill();ctx.restore();
    ctx.beginPath();ctx.roundRect(-rx,-ry,rx*2,ry*2,18);ctx.fillStyle="#0b0e17";ctx.fill();
    ctx.lineWidth=4;ctx.strokeStyle="#00f0ff";ctx.stroke();
    ctx.beginPath();ctx.moveTo(-rx*0.42,ry-2);ctx.lineTo(-rx*0.42+13,ry+13);ctx.lineTo(-rx*0.42+24,ry-2);ctx.closePath();
    ctx.fillStyle="#0b0e17";ctx.fill();ctx.lineWidth=4;ctx.strokeStyle="#00f0ff";ctx.stroke();
  }
  var tc=mode==="gold"?"#0b0e17":"#ffffff",
      sh=mode==="gold"?"rgba(255,255,255,.5)":(mode==="magenta"?"rgba(11,14,23,.45)":"rgba(0,240,255,.4)"),
      shx=mode==="gold"?-1.5:2.2, shy=mode==="gold"?-1.5:2.2;
  var yy=-totalH/2;
  lines.forEach(function(L){ var cy2=yy+L.fs*0.56; setF(L.fs);
    ctx.fillStyle=sh; ctx.fillText(L.t,shx,cy2+shy);
    ctx.fillStyle=tc; ctx.fillText(L.t,0,cy2);
    yy+=L.fs*1.12; });
  ctx.restore();
}
function namePlate(txt,mph,x,y,col){
  ctx.save();ctx.font="900 13px system-ui";
  var w=Math.min(300,ctx.measureText(txt).width+92);
  ctx.fillStyle="rgba(5,8,16,.88)";ctx.strokeStyle=col;ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x,y,w,24,8);ctx.fill();ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="left";ctx.fillText(txt,x+12,y+16,Math.max(40,w-84));
  ctx.fillStyle=col;ctx.textAlign="right";ctx.fillText(Math.round(mph)+" MPH",x+w-10,y+16);ctx.restore();
}
function drawTitle(now,bt){
  var s=cvSetup(),W=s.W,H=s.H,land=s.land;
  var roadTop=H*(land?0.52:0.50),roadBot=H*(land?0.84:0.72);
  var L=drawStrip(W,H,land,REDUCED?0:now/28,roadTop,roadBot);
  var q=REDUCED?0.5:Math.min(1,bt/900), ease=1-Math.pow(1-q,3);
  var cw=Math.min(W*0.88,560);
  drawCarAt(race.B,W*0.52,L.farBase,cw*0.92,0,{burnout:true,slip:0.6,lane:"attB"},"140,200,255");
  drawCarAt(race.A,W*(0.30+0.20*ease),L.nearBase,cw,0,{burnout:true,slip:0.8,lane:"attA"},"255,150,45");
  comicCallout("HAZARD vs STORMARC",W/2,H*(land?0.44:0.455),"#f5b841",Math.min(1,W/430),Math.min(1,bt/500));
  var ph=el("attract-phase"); if(ph)ph.style.opacity="0";
}
function drawDemo(now,bt){
  var s=cvSetup(),W=s.W,H=s.H,land=s.land;
  var roadTop=H*(land?0.40:0.36),roadBot=H*(land?0.78:0.66);
  /* timeline: 0-1s burnout/tree, launch 1s, shift 2.2s, boost 3s, finish 4s */
  var rt=bt/1000-1, mphA=rt<=0?0:Math.min(168,rt*62), mphB=rt<=0?0:Math.min(176,rt*66);
  var scroll=REDUCED?0:Math.max(0,rt)*900+now/60;
  var L=drawStrip(W,H,land,scroll,roadTop,roadBot);
  var cw=Math.min(W*0.90,600), rel=rt<=0?0:Math.min(46,rt*20);
  drawCarAt(race.B,W*0.50+rel,L.farBase,cw*0.92,mphB,{burnout:rt<0,slip:rt>=0&&rt<1?1-rt:0,nitro:rt>=2&&rt<3,lane:"attB"},"140,200,255");
  drawCarAt(race.A,W*0.50-rel*0.5,L.nearBase,cw,mphA,{burnout:rt<0,slip:rt>=0&&rt<1?1-rt:0,nitro:rt>=2&&rt<3,lane:"attA"},"255,150,45");
  namePlate("STORMARC CONCEPT",mphB,W*0.05,L.farBase-122,"#9fe4ff");
  namePlate("HAZARD · AWD",mphA,W*0.05,L.nearBase-132,"#ffb35c");
  /* tree — v9911: clamped inside the frame at phone width (0.93W+28 housing
     edge + bulb glow ran off the right edge at 360px) */
  var tx=Math.min(W*0.93,W-46),tsp=26,br=11,ty=roadTop-118;
  ctx.fillStyle="#11151f";ctx.fillRect(tx-6,ty-8,12,L.nearBase-ty+8);
  ctx.fillStyle="rgba(8,11,18,.96)";ctx.strokeStyle="rgba(245,197,66,.85)";ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(tx-28,ty-16,56,tsp*4.3,12);ctx.fill();ctx.stroke();
  var bulb=function(by,lit,col){ctx.fillStyle=lit?col:"#2c3548";
    if(lit){ctx.shadowBlur=20;ctx.shadowColor=col;}
    ctx.beginPath();ctx.arc(tx,by,br,0,7);ctx.fill();ctx.shadowBlur=0;};
  for(var i=0;i<3;i++)bulb(ty+i*tsp,bt>=250+i*250&&rt<0,"#f5c542");
  bulb(ty+3*tsp,rt>=0,"#37d67a");
  if(rt>=0&&rt<0.85)comicCallout("VROOOOM!",W/2,H*0.27,"#f5b841",Math.min(1.05,W/400),1-rt/0.85);
  else if(rt>=1.2&&rt<2.0)comicCallout("SHIFT SNAP!",W/2-15,H*0.27 /* v9381 15px left, clear of tree */,"#00f0ff",Math.min(1.05,W/400),1-(rt-1.2)/0.8);
  else if(rt>=2.0&&rt<2.9)comicCallout("BOOST!!",W/2,H*0.27,"#ff1e8a",Math.min(1.05,W/400),1-(rt-2.0)/0.9);
  var ph=el("attract-phase");
  if(ph){var t=rt<0?"BURNOUT":(rt<0.7?"GO!":"");if(ph.textContent!==t)ph.textContent=t;ph.style.opacity=t?"1":"0";}
}
function drawFlyby(now,bt){
  var s=cvSetup(),W=s.W,H=s.H,land=s.land;
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#01020a");g.addColorStop(.55,"#06102e");g.addColorStop(1,"#0a1c44");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(var i=0;i<200;i++){var sx=(i*173.3-(REDUCED?0:now/24))%W;if(sx<0)sx+=W;
    ctx.globalAlpha=.25+((i*37)%70)/100;ctx.fillStyle=i%17?"#fff":"#9fe4ff";
    ctx.fillRect(sx,(i*97.7)%(H*0.78),i%23?2:3,i%23?2:3);}
  ctx.globalAlpha=1;
  var roadTop=H*0.80,roadBot=H*0.94;
  drawStrip(W,H,land,REDUCED?0:now/14,roadTop,roadBot);
  var car=byId("roadster2"),q=REDUCED?0.5:Math.max(0,Math.min(1,bt/BEAT_MS));
  if(!REDUCED&&attractHissQ>=0&&window.__spoolSfx&&window.__spoolSfx.coldGasHiss){
    if(attractHissQ<0.04&&q>=0.04) window.__spoolSfx.coldGasHiss(); /* jets bite */
    if(attractHissQ<ROLL_Q1&&q>=ROLL_Q1) window.__spoolSfx.coldGasHiss(); /* jets arrest the roll */
  }
  if(!REDUCED) attractHissQ=q;
  /* v9934: the vertical path carries the roll's physics — an anticipation
     dip as the jets bite before the roll, the arc itself, and a decaying
     settle bob after the roll completes. _rk is the roll's angular speed
     normalized 0..1 across the driven profile; it drives the jet flare
     below (jets work hardest starting/stopping the rotation, coast over
     the top — the same state, not a decoration loop). */
  var _rk=0,_dip=0,_bob=0;
  if(!REDUCED){
    if(q>0.04&&q<ROLL_Q0){ var _aq=(q-0.04)/(ROLL_Q0-0.04); _dip=Math.sin(_aq*Math.PI)*H*0.012; _rk=_aq*0.35; }
    else if(q>=ROLL_Q0&&q<ROLL_Q1){ var _u2=(q-ROLL_Q0)/(ROLL_Q1-ROLL_Q0); _rk=(0.45+0.45*Math.cos(2*Math.PI*_u2))/0.9; }
    else if(q>=ROLL_Q1){ var _tq3=Math.min(1,(q-ROLL_Q1)/0.13); _bob=Math.sin(_tq3*Math.PI*3.4)*Math.exp(-3*_tq3)*H*0.010; _rk=0.3*Math.exp(-3*_tq3); }
  }
  var cx=W*(0.16+q*0.68),cy=H*(0.46-Math.sin(q*Math.PI)*0.13)+_dip+_bob,cw=Math.min(W*0.92,640);
  /* v9911 framing: the car never leaves the frame — travel is clamped to the
     slack between the car width and the viewport (owner shot: nose exiting
     right at q→1, where the old centre path put the right edge at 1.30W) */
  cx=W/2+(q-0.5)*Math.min(W*0.68,Math.max(0,W-cw-16));
  /* blue cold-gas jets behind */
  ctx.save();ctx.lineCap="round";
  for(var j=0;j<4;j++){var jy=cy+(j-1.5)*16,jl=cw*(0.20+0.05*Math.sin(now/30+j*1.7))*(1+0.55*_rk); /* v9934: flare keyed to roll speed (_rk) */
    var jg=ctx.createLinearGradient(cx-cw*0.30,0,cx-cw*0.30-jl,0);
    jg.addColorStop(0,"rgba(255,255,255,.98)");jg.addColorStop(.3,"rgba(140,205,255,.95)");jg.addColorStop(1,"rgba(50,120,255,0)");
    ctx.strokeStyle=jg;ctx.lineWidth=7;ctx.shadowColor="rgba(80,170,255,.9)";ctx.shadowBlur=16;
    ctx.beginPath();ctx.moveTo(cx-cw*0.30,jy);ctx.lineTo(cx-cw*0.30-jl,jy+(j-1.5)*7);ctx.stroke();}
  ctx.restore();
  /* v9765 ground shadow: planted on the track plane (far lane line), shrinks
     and fades as the car lifts on its arc — the separation sells the height */
  var lift=Math.sin(q*Math.PI), shW=cw*0.82*(1-0.42*lift), shY=H*0.868;
  ctx.save();ctx.globalAlpha=0.52-0.30*lift;
  ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(cx,shY,shW/2,Math.max(5,shW*0.055),0,0,7);ctx.fill();ctx.restore();
  /* v9765 BAKED BARREL ROLL: baked pose sequence replaces the flat 2D scale
     trick — side / roof pass / inverted flank / underside pass / side,
     squash + shade + smear baked in (diag/make-v9765-art.py). v9934: 36
     poses at 10 deg steps (diag/make-roll-intermediates-v9934.py) played
     on the driven rollAngleAt profile — never a constant-rate loop. Falls
     back to the live sprite until the frames land so the flyby never
     blanks. */
  var _rf=imgSrc(ROLL_SRC[rollFrameAt(q)]), baseY=cy+cw*0.12;
  if(_rf.complete&&_rf.naturalWidth){
    var fh=cw*_rf.naturalHeight/_rf.naturalWidth;
    ctx.save();ctx.shadowColor="rgba(120,200,255,.55)";ctx.shadowBlur=18;
    ctx.drawImage(_rf,cx-cw/2,baseY-fh,cw,fh);ctx.restore();
  } else {
    drawCarAt(car,cx,baseY,cw,184,{nitro:true,lane:"attR"},"140,200,255",true);
  }
  comicCallout("SONIC BOOM!",W/2,H*0.20,"#00f0ff",Math.min(1.05,W/400),Math.min(1,bt/450));
  ctx.save();ctx.textAlign="center";
  var _fc9=fitLine(ctx,"ORBITAL ROADSTER — DRIVABLE · WINNABLE",W*0.94,"900 italic",Math.max(15,Math.min(24,W*0.045))); /* v9789 fitted: v9765 ran off the right edge at 412 wide */
  ctx.font="900 italic "+_fc9.size+"px system-ui";
  ctx.shadowBlur=16;ctx.shadowColor="rgba(80,170,255,.9)";ctx.fillStyle="#dff2ff";
  ctx.fillText(_fc9.label,W/2,H*0.64);ctx.restore();
  var ph=el("attract-phase"); if(ph)ph.style.opacity="0";
}
function drawRivalSplit(now,bt){
  var s=cvSetup(),W=s.W,H=s.H,land=s.land;
  ctx.fillStyle="#05070c";ctx.fillRect(0,0,W,H);
  /* v9911 crew row fit: side margins + per-portrait focal points + fitted
     name/sub — the old full-bleed centre crop sliced the outer faces and
     name text at phone widths (owner shots Dec 23) */
  var crew=[{n:"NEALON",sub:"FIRST PASS RYAN",img:"art/crew/nealon.webp",c:"#9db8c9",fx:0.36},
            {n:"MIA",sub:"BOOST REYES",img:"art/crew/mia.webp",c:"#ff1e8a",fx:0.83}, /* v9912: Mia's face sits at x~0.83 of her portrait (three-quarter pose, face at the right edge) — the v9911 fx 0.52 centred the slice on her hair/back and her face fell outside the card entirely (owner Dec 23) */
            {n:"DEX",sub:"DIAL-IN PARK",img:"art/crew/dex.webp",c:"#00f0ff",fx:0.47},
            {n:"RICKY",sub:"KING VALDEZ",img:"art/crew/ricky.webp",c:"#f5b841",fx:0.45},
            {n:"QUESTON",sub:"THE STANDARD",img:"art/crew/queston.webp",c:"#ffe9a8",fx:0.60}];
  var top=H*(land?0.20:0.17),bot=H*(land?0.76:0.64);
  var _foot=el("attract-foot");
  if(_foot){var _fr=_foot.getBoundingClientRect(); if(_fr.top>0) bot=Math.min(bot,_fr.top-52); bot=Math.max(bot,top+180);}
  var _cm=Math.max(6,W*0.02),pw=(W-2*_cm)/crew.length;
  var q=REDUCED?1:Math.min(1,bt/700),ease=1-Math.pow(1-q,3);
  crew.forEach(function(C,i){
    var x=_cm+i*pw,im=imgCache[C.img];
    ctx.save();ctx.beginPath();ctx.rect(x+3,top+(1-ease)*40,pw-6,bot-top);ctx.clip();
    ctx.fillStyle="#0b0e17";ctx.fillRect(x,top,pw,bot-top);
    if(im&&im.complete&&im.naturalWidth){
      var dh=bot-top,dw=dh*im.naturalWidth/im.naturalHeight;
      var dx=x+(pw-dw)/2+(0.5-(C.fx||0.5))*dw;
      dx=Math.max(x+3+pw-6-dw,Math.min(x+3,dx));
      ctx.drawImage(im,dx,top+(1-ease)*40,dw,dh); }
    var vg=ctx.createLinearGradient(0,bot-120,0,bot);
    vg.addColorStop(0,"rgba(5,7,12,0)");vg.addColorStop(1,"rgba(5,7,12,.94)");
    ctx.fillStyle=vg;ctx.fillRect(x,bot-120,pw,120);ctx.restore();
    ctx.strokeStyle=C.c;ctx.lineWidth=3;ctx.shadowColor=C.c;ctx.shadowBlur=14;
    ctx.strokeRect(x+3,top+(1-ease)*40,pw-6,bot-top);ctx.shadowBlur=0;
    ctx.save();ctx.textAlign="center";
    var _nm=fitLine(ctx,C.n,pw-14,"900 italic",Math.max(15,Math.min(30,pw*0.21)));
    ctx.font="900 italic "+_nm.size+"px system-ui";
    ctx.lineWidth=6;ctx.strokeStyle="#000";ctx.strokeText(_nm.label,x+pw/2,bot-44);
    ctx.fillStyle=C.c;ctx.fillText(_nm.label,x+pw/2,bot-44);
    var _sb=fitLine(ctx,C.sub,pw-10,"800",Math.max(8.5,Math.min(13,pw*0.095)));
    ctx.font="800 "+_sb.size+"px system-ui";ctx.fillStyle="#fff";
    ctx.fillText(_sb.label,x+pw/2,bot-20);ctx.restore();
  });
  comicCallout("BEAT THE CREW!",W/2,H*(land?0.13:0.115),"#ff1e8a",Math.min(1,W/430),Math.min(1,bt/450));
  var top2=null;
  try{var arc=JSON.parse(localStorage.getItem("spoolclub_arcade_v1")||"null");
    if(arc&&arc.scores&&arc.scores.length)top2=arc.scores[0];}catch(e){}
  ctx.save();ctx.textAlign="center";ctx.font="900 "+Math.max(14,Math.min(20,W*0.042))+"px system-ui";
  ctx.fillStyle="#f5b841";ctx.shadowBlur=14;ctx.shadowColor="rgba(245,184,65,.8)";
  ctx.fillText(top2?("HIGH SCORE "+top2.ini+" "+Number(top2.et).toFixed(2)+"s"):"HIGH SCORE — YOUR NAME HERE",W/2,bot+34);
  ctx.restore();
  var ph=el("attract-phase"); if(ph)ph.style.opacity="0";
}

function drawHeroes(now,bt){
  var s=cvSetup(),W=s.W,H=s.H;
  var g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#05070f");g.addColorStop(.55,"#0b0e17");g.addColorStop(1,"#05070f");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(var i=0;i<90;i++){ var sx=(i*197.3)%W, sy=(i*89.7)%(H*0.5);
    ctx.globalAlpha=.14+((i*29)%50)/100; ctx.fillStyle=i%13?"#fff":"#9fe4ff"; ctx.fillRect(sx,sy,2,2); }
  ctx.globalAlpha=1;
  /* original logo, top center */
  var lg=imgSrc("art/logo-primary-alpha.webp");
  if(lg.complete&&lg.naturalWidth){ var lw=Math.min(W*0.52,340), lh=lw*lg.naturalHeight/lg.naturalWidth;
    ctx.save();ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=12;
    ctx.drawImage(lg,(W-lw)/2,H*0.055,lw,lh);ctx.restore(); }
  var idx=heroCardAt(bt), fade=0, nIdx=idx;
  if(!REDUCED){ var slot=bt%HERO_MS; if(slot>HERO_MS-150){ fade=(slot-(HERO_MS-150))/150; nIdx=(idx+1)%HEROES.length; } }
  var mx=W*0.045, cardW=W-2*mx, cardH=cardW*523/1100; /* baked card aspect */
  /* v9789: the foot is LIT on this beat now — the card stack (card + caption
     + dots) must live in the band between the logo and the foot, shrinking
     the card on short/landscape screens instead of sliding under the deck.
     Portrait phones: the band is roomy, geometry unchanged from v9765. */
  var capH9=Math.max(46,H*0.058), bandTop=H*0.185, bandBot=H*0.70;
  if(cardH>bandBot-bandTop-14-capH9-38){ cardH=Math.max(56,bandBot-bandTop-14-capH9-38); cardW=cardH*1100/523; mx=(W-cardW)/2; }
  var cardY=Math.max(bandTop,Math.min(H*0.5-cardH/2-H*0.03,bandBot-(cardH+14+capH9+38)));
  var settle=REDUCED?1:(0.965+0.035*Math.min(1,(bt%HERO_MS)/110));
  /* v9848 batch-4 repairs (owner-approved attract baseline, repairs ONLY):
     (1) the cast poster's FRAME takes the poster's own aspect — the poster
     FILLS its frame exactly, no blurred side-fill, no dead space;
     (2) the caption is drawn ONCE for the dominant card — the old code drew
     both cards' captions into the same pill during the 150ms crossfade and
     the two lines printed on top of each other ("MIDTHECASTAWD"). */
  function frameFor(k){
    var hd=HEROES[k];
    if(hd.cut){ var cim=imgSrc(hd.img); if(cim.complete&&cim.naturalWidth){ var car=cim.naturalWidth/cim.naturalHeight, fw=cardW, fh=fw/car;
      if(fh>cardH){ fh=cardH; fw=fh*car; }
      return {x:(W-fw)/2,y:cardY+(cardH-fh)/2,w:fw,h:fh,inner:true}; } }
    if(hd.poster){ var im=imgSrc(hd.img); if(im.complete&&im.naturalWidth){ var ar=im.naturalWidth/im.naturalHeight, fw=cardH*ar;
      if(fw<cardW) return {x:(W-fw)/2,y:cardY,w:fw,h:cardH};
      var fh=cardW/ar; return {x:mx,y:cardY+(cardH-fh)/2,w:cardW,h:fh}; } }
    return {x:mx,y:cardY,w:cardW,h:cardH};
  }
  function cardArt(k,alpha){
    var hd=HEROES[k], im=imgSrc(hd.img); if(!im.complete||!im.naturalWidth) return;
    var fr=frameFor(k);
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(W/2,cardY+cardH/2);ctx.scale(settle,settle);ctx.translate(-W/2,-(cardY+cardH/2));
    if(fr.inner){
      /* v9911 cutout card: the panel keeps its frame + caption design, but
         the car floats as a transparent cutout over a dark panel with an
         accent floor glow — the house racer-surface standard */
      ctx.save();ctx.beginPath();ctx.roundRect(mx,cardY,cardW,cardH,14);ctx.clip();
      var pg=ctx.createLinearGradient(0,cardY,0,cardY+cardH);
      pg.addColorStop(0,"#0d1526");pg.addColorStop(.72,"#070b16");pg.addColorStop(1,"#04060c");
      ctx.fillStyle=pg;ctx.fillRect(mx,cardY,cardW,cardH);
      var gy=fr.y+fr.h*0.94;
      var gg=ctx.createRadialGradient(W/2,gy,8,W/2,gy,fr.w*0.52);
      gg.addColorStop(0,hd.c+"55");gg.addColorStop(1,hd.c+"00");
      ctx.fillStyle=gg;ctx.fillRect(mx,cardY,cardW,cardH);
      ctx.drawImage(im,fr.x,fr.y,fr.w,fr.h);
      ctx.restore();
      ctx.save();ctx.lineWidth=3;ctx.strokeStyle=hd.c;ctx.shadowColor=hd.c;ctx.shadowBlur=16;
      ctx.beginPath();ctx.roundRect(mx,cardY,cardW,cardH,14);ctx.stroke();ctx.restore();
      ctx.restore();
      return;
    }
    ctx.save();ctx.beginPath();ctx.roundRect(fr.x,fr.y,fr.w,fr.h,14);ctx.clip();
    ctx.drawImage(im,fr.x,fr.y,fr.w,fr.h);
    ctx.restore();
    ctx.save();ctx.lineWidth=3;ctx.strokeStyle=hd.c;ctx.shadowColor=hd.c;ctx.shadowBlur=16;
    ctx.beginPath();ctx.roundRect(fr.x,fr.y,fr.w,fr.h,14);ctx.stroke();ctx.restore();
    ctx.restore();
  }
  function cardCaption(k){
    var hd=HEROES[k], fr=frameFor(k);
    /* caption bar: navy pill, palette accent name, white sub — canvas text
       only (no generated text baked into art), fitted, never clipped */
    var capY=cardY+cardH+14, capH=Math.max(46,H*0.058), capW=Math.min(fr.w,430), capX=(W-capW)/2;
    ctx.save();
    ctx.fillStyle="rgba(11,14,23,.94)";ctx.strokeStyle=hd.c;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(capX,capY,capW,capH,10);ctx.fill();ctx.stroke();
    ctx.textAlign="center";ctx.textBaseline="alphabetic";
    var nm=fitLine(ctx,hd.name,capW-28,"900 italic",Math.max(17,Math.min(24,capH*0.42)));
    ctx.font="900 italic "+nm.size+"px system-ui";ctx.fillStyle=hd.c;
    ctx.fillText(nm.label,W/2,capY+capH*0.44);
    var sb=fitLine(ctx,hd.sub,capW-28,"800",Math.max(11,Math.min(15,capH*0.27)));
    ctx.font="800 "+sb.size+"px system-ui";ctx.fillStyle="#fff";
    ctx.fillText(sb.label,W/2,capY+capH*0.78);
    ctx.restore();
  }
  cardArt(idx,1); if(fade>0) cardArt(nIdx,fade);
  cardCaption(fade>0.5?nIdx:idx);
  /* progress dots, palette only */
  ctx.save();ctx.textAlign="center";
  for(var d=0;d<HEROES.length;d++){ var dx=W/2+(d-(HEROES.length-1)/2)*22, dy=cardY+cardH+14+Math.max(46,H*0.058)+26;
    ctx.beginPath();ctx.arc(dx,dy,d===idx?6:4,0,7);
    ctx.fillStyle=d===idx?HEROES[d].c:"rgba(232,236,241,.35)";ctx.fill(); }
  ctx.restore();
  var ph=el("attract-phase"); if(ph)ph.style.opacity="0";
}

function drawRace(now){
  if(state!=="race"||!race) return;
  var _ltms=now-race.loopT0, lt=((_ltms%LOOP_MS)+LOOP_MS)%LOOP_MS, beat=beatAt(_ltms); /* v9765 lt normalized like beatAt: a stale-timestamp frame after nextRace/seek can carry now<loopT0 — raw % goes negative in JS and poisoned bt for every beat (beats 1-4 clamped it away; the heroes index exposed it) */
  if(lt<race.lastLt-250){ nextRace(); return; } race.lastLt=lt; /* v6885 jitter-proof wrap */
  if(beat!==race.beat){ race.beat=beat; onBeat(beat); }
  var bt=lt-(beat-1)*BEAT_MS;
  if(beat===1){ drawTitle(now,bt); raf=requestAnimationFrame(drawRace); return; }
  if(beat===2){ drawDemo(now,bt); raf=requestAnimationFrame(drawRace); return; }
  if(beat===3){ drawFlyby(now,bt); raf=requestAnimationFrame(drawRace); return; }
  if(beat===4){ drawRivalSplit(now,bt); raf=requestAnimationFrame(drawRace); return; } /* v9333 */
  if(beat===5){ drawHeroes(now,bt); raf=requestAnimationFrame(drawRace); return; } /* v9765 hero showcase */
  /* v6741 beat 4 ONLY: sneak peek at the actual 2D drag race, finish line, two coolest cars */
  var rnow=beat===4?race.t0+(2.8+Math.max(race.pA.et,race.pB.et)+0.25)/race.scale*1000:now; /* v6717 freeze at finish */
  if(now-lastPaint>1000){lastPaint=now;paintSound();}
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  /* v6045 best-gameplay camera: punch-in on launch + nitro, settle after */
  var _ct=((rnow-race.t0)/1000)*race.scale,_crt=_ct-2.8;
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
  /* v6261 COMPLETE SIDE-PROFILE REBUILD (storyboard): flat sky, skyline,
     crowd and string lights in horizontal bands; lanes horizontal below.
     No perspective plate, no vanishing track — cars travel left-to-right. */
  { /* v6717 STORYBOARD PLATE: photographic night meet (sky/skyline/crowd/
       string lights), cropped above its road so lanes stay flat side-profile.
       Slow push-in + tracking parallax = camera, not a slideshow. */
   if(!drawRace._plate){drawRace._plate=new Image();drawRace._plate.src=land?"art/nightmeet-backdrop-land.webp?v=9878":"art/nightmeet-backdrop-port.webp?v=9878";}
   var _pl=drawRace._plate,_push=REDUCED?1:(1.04+0.05*Math.min(1,lt/8000));
   var _avg0=Math.max(0,Math.min(1,((posAt(race.pA,Math.max(0,((now-race.t0)/1000)*race.scale-2.8)).x)/race.dist)));
   var _pan=REDUCED?0:(-_avg0*W*0.055 - Math.min(1,lt/4000)*W*0.012);
   if(_pl.complete&&_pl.naturalWidth){
     var _sw=_pl.naturalWidth,_sh=_pl.naturalHeight*(land?0.52:0.44);
     var _dw=W*1.14*_push,_dh=horizon*1.06*_push;
     ctx.drawImage(_pl,0,0,_sw,_sh,(W-_dw)/2+_pan,horizon-_dh+6,_dw,_dh);
   } else { var sky=ctx.createLinearGradient(0,0,0,horizon);
     sky.addColorStop(0,"#050a24");sky.addColorStop(1,"#2a1a52");ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon+8); }
   /* fog + neon bloom over plate */
   var _fog=ctx.createLinearGradient(0,horizon-H*0.16,0,horizon+8);
   _fog.addColorStop(0,"rgba(90,120,220,0)");_fog.addColorStop(1,"rgba(90,120,220,.20)");
   ctx.fillStyle=_fog;ctx.fillRect(0,horizon-H*0.16,W,H*0.16+8);
   ctx.save();ctx.font="900 italic "+Math.max(13,H*0.027)+"px system-ui";ctx.textAlign="center";
   ctx.shadowBlur=18;ctx.shadowColor="#ff2ea6";ctx.fillStyle="#ff9ade";
   ctx.fillText("TWIN-TURBO",W*0.14,horizon-H*0.135);
   ctx.shadowColor="#37c8ff";ctx.fillStyle="#bdeaff";ctx.fillText("NIGHT MEET",W*0.87,horizon-H*0.135);
   ctx.restore();
  }
  /* v6117 wet track is photographic; only lane glow/reflections overlay. */
  var roadTop=horizon+H*0.012,roadBot=H*(land?0.828:0.792),laneH=(roadBot-roadTop)/2;
  var farBase=H*(land?0.695:0.660),nearBase=roadBot;
  /* v6261 grounded side-view track: barrier, two flat lanes, lane lines */
  {var ag=ctx.createLinearGradient(0,roadTop,0,roadBot+H*0.05);
   ag.addColorStop(0,"#232b3d");ag.addColorStop(.45,"#141a28");ag.addColorStop(1,"#070a12");
   ctx.fillStyle=ag;ctx.fillRect(0,roadTop,W,roadBot-roadTop+H*0.06);
   ctx.fillStyle="#39445c";ctx.fillRect(0,roadTop,W,Math.max(10,H*0.020)); /* barrier wall */
   ctx.fillStyle="rgba(255,46,166,.55)";ctx.fillRect(0,roadTop,W,3);
   ctx.fillStyle="rgba(55,200,255,.35)";ctx.fillRect(0,roadTop+Math.max(10,H*0.020)-3,W,3);
   /* target barrier banners + edge cones, wall band only */
   ctx.save();ctx.font="900 italic "+Math.max(11,Math.min(19,H*0.024))+"px system-ui";ctx.textAlign="left";
   ctx.shadowBlur=10;ctx.shadowColor="rgba(255,46,166,.8)";ctx.fillStyle="#ffd7ef";
   ctx.fillText("FULL SEND!",W*0.035,roadTop-7);
   ctx.textAlign="right";ctx.fillStyle="#ffe9b0";ctx.shadowColor="rgba(245,197,66,.8)";
   ctx.fillText("TWIN TURBO!",W*0.965,roadTop-7);ctx.restore();
   [0.018,0.982].forEach(function(_cf){drawStripCone(W*_cf,nearBase+8,Math.max(20,H*0.045));}); /* v9858: real cone art (was flat triangles + white rect) */
   var laneLine=function(y,col,wdt,dash,off){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=wdt;
     if(dash)ctx.setLineDash(dash);ctx.lineDashOffset=off||0;
     ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.restore();};
   laneLine(farBase+5,"rgba(232,236,241,.75)",3);
   laneLine((farBase+nearBase)/2+4,"rgba(245,197,66,.85)",4,[46,30],-((now/9)%76));
   laneLine(nearBase+6,"rgba(232,236,241,.9)",4);
   /* wet sheen bands under each lane */
   [[farBase,"140,200,255"],[nearBase,"255,150,45"]].forEach(function(lb){
     var wg2=ctx.createLinearGradient(0,lb[0]-H*0.05,0,lb[0]+H*0.035);
     wg2.addColorStop(0,"rgba("+lb[1]+",0)");wg2.addColorStop(.75,"rgba("+lb[1]+",.16)");wg2.addColorStop(1,"rgba("+lb[1]+",0)");
     ctx.fillStyle=wg2;ctx.fillRect(0,lb[0]-H*0.05,W,H*0.085);});
  }
  [["255,46,166",.10],["55,200,255",.34],["245,197,66",.58],["255,120,40",.80]].forEach(function(ns){
    var wg=ctx.createLinearGradient(0,roadTop,0,roadBot);wg.addColorStop(0,"rgba("+ns[0]+",.20)");wg.addColorStop(1,"rgba("+ns[0]+",0)");
    ctx.fillStyle=wg;ctx.fillRect(W*ns[1],roadTop,W*0.014,roadBot-roadTop);});
  var t=((rnow-race.t0)/1000)*race.scale,treeT=2.8,rt=t-treeT; /* v6021 burnout+tree choreography */
  if(beat===2){ /* v6717 panel02 gantry: truss + SPOOL CLUB sign over track */
   var _ga=Math.min(1,(lt-4000)/500)*Math.min(1,(8000-lt)/400+0.25);
   ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,_ga));
   var _gy=H*0.335,_gx0=W*0.30,_gx1=W*0.94;
   ctx.strokeStyle="rgba(160,180,210,.85)";ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(_gx0,_gy);ctx.lineTo(_gx1,_gy);ctx.moveTo(_gx0,_gy+H*0.055);ctx.lineTo(_gx1,_gy+H*0.055);ctx.stroke();
   ctx.lineWidth=2;for(var _gt=_gx0;_gt<_gx1;_gt+=34){ctx.beginPath();ctx.moveTo(_gt,_gy);ctx.lineTo(_gt+34,_gy+H*0.055);ctx.stroke();}
   ctx.fillStyle="rgba(8,10,20,.92)";ctx.strokeStyle="rgba(245,197,66,.8)";
   ctx.beginPath();ctx.roundRect(W*0.50,_gy-6,W*0.30,H*0.075,8);ctx.fill();ctx.stroke();
   if(window.SpoolLogo)SpoolLogo.draw(ctx,W*0.65,_gy+H*0.066,20,{width:W*0.27}); /* v6861 primary logo only */
   ctx.restore(); }
  // BIG tree right, housing + timer board (panel02: 0.00 counting)
  var tx=W*(land?0.835:0.80),tsp=Math.max(19,Math.min(32,H*0.042)),br=tsp*0.44,ty=roadTop-tsp*3.55; /* v6261 tree grounded at start line, pole through both lanes */
  ctx.fillStyle="rgba(232,236,241,.85)";ctx.fillRect(tx-2,roadTop,4,nearBase-roadTop+6); /* start line across lanes */
  ctx.fillStyle="#11151f";ctx.fillRect(tx-7,ty-8,14,nearBase-ty+8);ctx.fillStyle="rgba(245,197,66,.85)";ctx.fillRect(tx-7,ty-8,2,nearBase-ty+8);ctx.fillRect(tx+5,ty-8,2,nearBase-ty+8);
  ctx.fillStyle="#1a2130";ctx.strokeStyle="#f5c542";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(tx-26,nearBase-4,52,14,5);ctx.fill();ctx.stroke(); /* tree base planted on track */
  /* finish checker at right edge, grounded */
  for(var _fy=0;_fy<8;_fy++)for(var _fx=0;_fx<2;_fx++){ctx.fillStyle=(_fx+_fy)%2?"#e8ecf1":"#14161c";ctx.fillRect(W-26+_fx*11,roadTop+_fy*(nearBase-roadTop)/8,11,(nearBase-roadTop)/8);}
  ctx.fillStyle="rgba(8,11,18,.96)";ctx.strokeStyle="rgba(245,197,66,.85)";ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(tx-br*2.65,ty-tsp*.62,br*5.3,tsp*4.45,12);ctx.fill();ctx.stroke();
  ctx.fillStyle="#0a0d13";ctx.strokeStyle="#f5c542";ctx.beginPath();ctx.roundRect(tx-31,ty-tsp*1.42,62,30,5);ctx.fill();ctx.stroke();
  ctx.fillStyle="#ff5a3c";ctx.font="900 21px monospace";ctx.textAlign="center";ctx.shadowBlur=10;ctx.shadowColor="rgba(255,90,60,.9)";ctx.fillText(Math.max(0,rt).toFixed(2),tx,ty-tsp*1.42+22);ctx.shadowBlur=0;ctx.textAlign="left";
  var bulb=function(bx,by,lit,col){if(lit){var hg=ctx.createRadialGradient(bx,by,1,bx,by,br*3.6);
      hg.addColorStop(0,col+"dd");hg.addColorStop(1,col+"00");ctx.fillStyle=hg;ctx.beginPath();ctx.arc(bx,by,br*3.6,0,7);ctx.fill();
      var lg=ctx.createRadialGradient(bx-br*.3,by-br*.3,1,bx,by,br);lg.addColorStop(0,"#fffbe8");lg.addColorStop(.45,col);lg.addColorStop(1,"rgba(0,0,0,.45)");ctx.fillStyle=lg;}
    else ctx.fillStyle="#2c3548";ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill();
    ctx.strokeStyle="rgba(0,0,0,.75)";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.28)";ctx.beginPath();ctx.arc(bx-br*.32,by-br*.36,br*.22,0,7);ctx.fill();};
  for(var s2=0;s2<3;s2++){var _amb=lt>=5650+s2*350&&lt<6650;bulb(tx-br*1.28,ty+s2*tsp,_amb,"#f5c542");bulb(tx+br*1.28,ty+s2*tsp,_amb,"#f5c542");} /* v6717 ambers 5.65/6.0/6.35 green 6.65 */
  bulb(tx-br*1.28,ty+3*tsp,rt>=0,"#37d67a");bulb(tx+br*1.28,ty+3*tsp,rt>=0,"#37d67a");
  bulb(tx-br*1.28,ty+4*tsp,false,"#e5484d");bulb(tx+br*1.28,ty+4*tsp,false,"#e5484d");
  // two LARGE side-profile machines, far lane then near lane
  var posA=posAt(race.pA,Math.max(0,rt)),posB=posAt(race.pB,Math.max(0,rt));
  [{car:race.B,pos:posB,lane:0,hot:"140,200,255"},{car:race.A,pos:posA,lane:1,hot:"255,150,45"}].forEach(function(L){
    var prog=Math.max(0,Math.min(1,L.pos.x/race.dist));
    var depth=L.lane?1:0.78; /* v6021 cinematic depth: near lane larger */
    var cw=Math.min(W*(land?(L.lane?0.74:0.62):(L.lane?0.98:0.84)),1080),im=imgSide(L.car);
    var ar=im&&im.naturalWidth?im.naturalWidth/im.naturalHeight:3.1;
    var ih=Math.min(cw/ar,H*(land?(L.lane?0.315:0.265):(L.lane?0.210:0.175)))*(beat===1?0.58:1);cw=ih*ar; /* v6717 panel02 low camera, big machines */
    var shake=(rt<0&&!REDUCED)?Math.sin(now/38+L.lane*2)*1.6:0;
    /* v6261 action stays centered: camera tracks the pair, leader/trailer
       spread around center, never clustered left with empty right track */
    var avgProg=Math.max(0,Math.min(1,((posA.x+posB.x)/2)/race.dist));
    var rel=Math.max(-0.16,Math.min(0.16,(prog-avgProg)*0.85))*W;
    var centerX=W*(land?0.465:0.50)+avgProg*W*0.055;
    var x=centerX-cw/2+rel+(L.lane?W*0.018:-W*0.038)+shake,base=L.lane?nearBase:farBase;
    if(beat===1)x=L.lane?W*0.025:W*0.975-cw; /* v6717 panel01 cars staged left/right under logo */
    // wet reflection + shadow
    ctx.save();ctx.globalAlpha=.40;ctx.translate(x,base+4);ctx.scale(1,-0.46);
    if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,0,-ih,cw,ih);ctx.restore();
    ctx.save();var ug=ctx.createRadialGradient(x+cw/2,base+5,4,x+cw/2,base+5,cw*.52);ug.addColorStop(0,"rgba("+L.hot+",.34)");ug.addColorStop(1,"rgba("+L.hot+",0)");ctx.fillStyle=ug;ctx.beginPath();ctx.ellipse(x+cw/2,base+5,cw*.52,13,0,0,7);ctx.fill();ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.ellipse(x+cw/2,base+3,cw*.46,7,0,0,7);ctx.fill();ctx.restore();
    if(beat===2&&lt<6650&&!REDUCED){ /* v6717 burnout 4.0-6.65s volumetric smoke */
      /* v9857: density/size read the burnout itself — elapsed burn
         (4.0s -> 6.65s) and the machine's power-to-weight load; was a
         fixed 14 puffs at a fixed alpha for the whole choreography */
      var _bs=Math.max(0,Math.min(1,(lt-4000)/2650)), _bload=Math.max(0,Math.min(1,(((L.car.hp||300)/Math.max(400,L.car.wt||2200))-0.08)/0.5));
      for(var sm=0;sm<14;sm++){var sp=((now/900)+sm/14+L.lane*.37)%1;
        var _smx=x+cw*0.16-sp*cw*0.30,_smy=base-ih*0.14-sp*ih*0.85,_smr=cw*(0.05+sp*0.13)*(0.75+0.5*_bs);
        var _sg=ctx.createRadialGradient(_smx,_smy,1,_smx,_smy,_smr);
        _sg.addColorStop(0,"rgba(232,240,248,"+((0.34*(1-sp))*(0.35+0.75*_bs)*(0.7+0.6*_bload)).toFixed(3)+")");_sg.addColorStop(1,"rgba(232,240,248,0)");
        ctx.fillStyle=_sg;ctx.beginPath();ctx.ellipse(_smx,_smy,_smr,_smr*0.62,-0.4,0,7);ctx.fill();}
    }
    if(rt>0.4&&!REDUCED){ctx.strokeStyle="rgba(190,230,255,.28)";ctx.lineWidth=2;
      for(var sl=0;sl<5;sl++){var sly=base-ih*(0.25+sl*0.16),slx=x-((now/3+sl*173)%Math.max(80,W*0.16));
        ctx.beginPath();ctx.moveTo(slx,sly);ctx.lineTo(slx-W*0.055,sly);ctx.stroke();}}
    // exhaust fire behind rear (left), anchored, lane-contained
    /* v9857: staging burn reads burnout elapsed + machine load (was a
       bare sine rev); after the launch the flame is launch pulse ->
       speed stream from the sim's own velocity, not a time decay */
    var ek=rt<0?(0.55+0.45*Math.max(0,Math.min(1,(lt-4000)/2650))+0.25*Math.max(0,Math.min(1,(((L.car.hp||300)/Math.max(400,L.car.wt||2200))-0.08)/0.5)))*(0.85+0.30*Math.abs(Math.sin(now/85+L.lane))):Math.max(.38,Math.min(1.5,(rt<0.5?1.55-rt*0.7:0.45)+((L.pos.v||0)*2.23694)/300+(rt>=2.6&&rt<3.6?0.35:0)));
    var ex=x+cw*0.17,ey=base-ih*0.20,el=cw*0.22*Math.min(ek,1.05),ew=ih*0.085*Math.min(ek,1.05); /* v5973 exhaust anchored, not blob */
    var eg=ctx.createLinearGradient(ex-el,ey,ex,ey);
    eg.addColorStop(0,"rgba(255,90,40,0)");eg.addColorStop(.45,"rgba("+L.hot+",.75)");eg.addColorStop(.8,"rgba(255,205,90,.98)");eg.addColorStop(1,"rgba(255,255,240,.98)");
    ctx.fillStyle=eg;ctx.beginPath();ctx.moveTo(ex,ey-ew);
    ctx.quadraticCurveTo(ex-el*.55,ey-ew*1.7,ex-el,ey);
    ctx.quadraticCurveTo(ex-el*.55,ey+ew*1.7,ex,ey+ew);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(220,235,255,.28)";ctx.beginPath();ctx.ellipse(ex-el*.72,ey-ew*.25,el*.16,ew*.55,0,0,7);ctx.fill();
    if(im&&im.complete&&im.naturalWidth){var _comp=false;
      if(window.SpoolWheels){ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;ctx.translate(x+cw/2,base);
       _comp=SpoolWheels.drawCar(ctx,L.car,cw,ih,[0,0,1,1],{mph:rt>0?(L.pos.v||0)*2.23694:0,burnout:beat===2&&lt<6650,slip:rt>0&&rt<1?1-rt:0,nitro:rt>=2.6&&rt<3.6,dt:1/60,lane:'att'+L.lane,reduced:REDUCED,brake:rt>race.pA.et},im.naturalWidth,im.naturalHeight,im);ctx.restore();}
      if(!_comp){ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;
      ctx.drawImage(im,x,base-ih,cw,ih);ctx.restore();}} /* v6405 baked whole tire+rim, no overlay */
    /* v6261 lane nameplate: white Orbital Roadster = ground roster only, labeled */
    {var _lab=L.car.id==="roadster2"?"ORBITAL ROADSTER · DRIVABLE · WINNABLE":SFN(L.car).toUpperCase();
     ctx.save();ctx.font="900 "+Math.max(12,Math.min(19,W*0.013))+"px system-ui";
     var _lw=Math.min(cw*0.86,ctx.measureText(_lab).width+96);
     ctx.fillStyle="rgba(5,8,16,.88)";ctx.strokeStyle=L.lane?"rgba(255,150,45,.9)":"rgba(140,200,255,.9)";ctx.lineWidth=2;
     ctx.beginPath();ctx.roundRect(x+cw*0.06,base-ih-30,_lw,24,8);ctx.fill();ctx.stroke();
     ctx.fillStyle="#fff";ctx.textAlign="left";ctx.fillText(_lab,x+cw*0.06+13,base-ih-13,Math.max(40,_lw-86));
     ctx.fillStyle=L.lane?"#ffb35c":"#9fe4ff";ctx.textAlign="right";
     ctx.fillText(Math.round(rt>0?(L.pos.v||0)*2.23694:0)+" MPH",x+cw*0.06+_lw-10,base-ih-13);ctx.restore();}
  });
  var ph=el("attract-phase");
  if(ph){var ptxt=beat===1?"":(beat===4?"PHOTO FINISH":(lt<5650?"BURNOUT":(rt<0?"STAGE…":(rt<0.7?"GO!":(rt>=2.0&&rt<2.6?"PERFECT SHIFT":(rt>=2.6&&rt<3.6?"NITROUS!":""))))));
    if(ph.textContent!==ptxt)ph.textContent=ptxt;ph.style.opacity=ptxt?"1":"0";}
  { /* v6717 film finish: vignette, grain, letterbox, dissolve dips */
   var _vg=ctx.createRadialGradient(W/2,H*0.52,H*0.34,W/2,H*0.52,W*0.72);
   _vg.addColorStop(0,"rgba(0,0,0,0)");_vg.addColorStop(1,"rgba(0,0,0,.52)");
   ctx.fillStyle=_vg;ctx.fillRect(0,0,W,H);
   if(!REDUCED){ctx.globalAlpha=.05;ctx.fillStyle="#fff";
     for(var _gr=0;_gr<260;_gr++)ctx.fillRect((_gr*173.3+now*0.37)%W,(_gr*97.7+now*0.53)%H,1.6,1.6);
     ctx.globalAlpha=1;}
   ctx.fillStyle="rgba(0,0,0,.88)";ctx.fillRect(0,0,W,H*0.028);ctx.fillRect(0,H*0.972,W,H*0.028);
   var _dip=0; [4000,8000,12000].forEach(function(b){var d=Math.abs(lt-b);if(d<260)_dip=Math.max(_dip,1-d/260);});
   if(lt<420)_dip=Math.max(_dip,1-lt/420); if(lt>15400)_dip=Math.max(_dip,(lt-15400)/600);
   if(_dip>0){ctx.fillStyle="rgba(0,0,0,"+(0.82*_dip)+")";ctx.fillRect(0,0,W,H);}
   if(beat===4&&lt<12450){ctx.fillStyle="rgba(255,255,255,"+(0.55*(1-(lt-12000)/450))+")";ctx.fillRect(0,0,W,H);} /* photo flash */
  }
  var done = false; /* loop clock owns transitions; photo finish is beat 4 */
  if(done){
    var winA=race.pA.et<=race.pB.et;
    var w=winA?race.A:race.B, wp=winA?race.pA:race.pB, lp=winA?race.pB:race.pA;
    results.unshift({name:w.name,et:wp.et,mph:wp.mph,lab:DIST_LAB[race.m.d]});
    results=results.slice(0,5);
    el("attract-title").textContent=w.name+" — "+wp.et.toFixed(2)+"s @ "+Math.round(wp.mph)+" mph";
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
  h+='<div style="width:min(720px,94vw);display:flex;flex-direction:column;justify-content:center;background:rgba(13,17,25,.94);border:1px solid #2a3342;'+
     'border-radius:18px;padding:3vh 4vw;text-align:center">';
  if(localRows){
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">HIGH SCORES</div>';
    localRows.forEach(function(r,i){
      h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
         'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
         '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(r.ini)+' <span style="color:#9fb0c3;font-size:.72em">'+esc(r.car)+'</span></span>'+
         '<b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
    });
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">Beat the table. Enter your initials. Become the cabinet legend.</div>';
  } else if(rows){
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">FASTEST QUARTER — REAL RACERS</div>';
    rows.forEach(function(r,i){
      h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
         'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
         '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(r.car_name||"Racer")+'</span>'+
         '<b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
    });
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">Sign in and your best quarter posts automatically.</div>';
  } else {
    h+='<div style="font-weight:900;font-size:clamp(20px,4vw,38px);color:#f5c542">EXHIBITION WINNERS</div>';
    if(results.length){
      results.forEach(function(r,i){
        h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;'+
           'border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px)">'+
           '<span style="text-align:left"><b>'+(i+1)+'.</b> '+esc(SFN(r))+
           ' <span style="color:#9fb0c3;font-size:.72em">'+esc(r.lab)+'</span></span>'+
           '<b>'+r.et.toFixed(2)+'s @ '+Math.round(r.mph)+' mph</b></div>';
      });
    } else {
      h+='<div style="color:#9fb0c3;padding:2vh 0">First exhibition pass coming up…</div>';
    }
    h+='<div style="color:#9fb0c3;margin-top:1.4vh;font-size:clamp(12px,2vw,17px)">'+
       '90+ machines · karts to rocket cars · daily drop · coins earn free daily</div>';
  }
  /* v6261 fill the board: honest open slots, never an empty card */
  var _shown=(localRows?localRows.length:(rows?rows.length:results.length));
  for(var _pi=_shown;_pi<5;_pi++){
    h+='<div style="display:flex;justify-content:space-between;gap:10px;padding:1.1vh 0;border-top:1px solid #1c2431;font-size:clamp(14px,2.6vw,24px);color:#5f7189">'+
       '<span style="text-align:left"><b>'+(_pi+1)+'.</b> YOUR NAME HERE</span><b>— . — —s</b></div>';}
  var _nx=CARD[cardIdx%CARD.length];
  h+='<div style="margin-top:1.6vh;padding-top:1.4vh;border-top:2px solid rgba(245,197,66,.5);font-weight:900;color:#fff;font-size:clamp(13px,2vw,19px)">NEXT: '+esc(_nx.title)+' — '+esc(_nx.sub)+'</div>';
  h+='</div>';
  slide.innerHTML=h;
  slide.style.background="linear-gradient(180deg,#0a1230,#05070f 62%,#0a0e18)"; /* v6261 no perspective plate */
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
  heroes:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt,rollSrc:ROLL_SRC, /* v9765 */
  loopLt:function(){ return race?(performance.now()-race.loopT0)%LOOP_MS:-1; }, /* v9765 capture/diag probe */
  results:function(){return results;},loopMs:LOOP_MS,beatMs:BEAT_MS,beatAt:beatAt,beat:function(){return race?race.beat:0;},beatName:function(){return BEAT_NAMES[race?race.beat:0]||"";},
  seek:function(ms){ if(!race)return false; race.loopT0=performance.now()-ms; race.lastLt=0; race.beat=0; return true; },layout:layoutCalc,fitPlate:fitPlate,attractQ:ATTRACT_Q,raceBusy:raceBusy,resultHoldMs:RESULT_HOLD_MS,proof:function(){var m=null,s=null,r=null;try{m=window.__spoolMusic&&window.__spoolMusic.state();}catch(e){}try{s=window.__spoolSfx&&window.__spoolSfx.state();}catch(e){}try{r=window.__spoolRaceAudio&&window.__spoolRaceAudio.state();}catch(e){}return{state:state,chip:(el("attract-sound")||{}).textContent||"",music:m,sfx:s,race:r};}}; /* v224 TAP TO RACE sound proof */
if(ATTRACT_Q){ booted=true; start(); } else armIdle(); // v169 cold ?attract=1 starts synchronously, no intro/timer race
})();
