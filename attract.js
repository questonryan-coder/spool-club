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
var LOOP_MS = 16000, BEAT_MS = 4000;     // v6693 storyboard blueprint: 16s loop, 4 beats x 4s
function beatAt(ms){ return Math.min(4, Math.floor(((ms%LOOP_MS)+LOOP_MS)%LOOP_MS/BEAT_MS)+1); }
var DIST = {"8":201.17,"4":402.34,"2":804.67,"1":1609.34};
var DIST_LAB = {"8":"1/8 MILE","4":"1/4 MILE","2":"1/2 MILE","1":"1 MILE"};

// Exhibition card — every class gets its moment. ids must exist in cars.js.
var CARD = [
  {a:"supra",        b:"bentley",     d:"4", title:"TWIN-TURBO NIGHT",      sub:"Supra Mk4 Turbo vs Bentley Continental GT Speed"},
  {a:"jeskov4e",     b:"nitroqueen",  d:"4", title:"KING vs QUEEN",        sub:"Jesko Absolut V4-E takes on Top Fuel royalty"},
  {a:"ackattack",    b:"lightningbolt",d:"1",title:"FASTEST BIKES ON EARTH",sub:"Twin-turbo streamliners, standing mile"},
  {a:"superkart",    b:"jetkart",     d:"4", title:"KART CHAOS",           sub:"The fastest karts of all time, twin-turbo'd"},
  {a:"dunereins",    b:"saltreins",   d:"1", title:"TWIN-JET CHARIOTS",    sub:"500 mph on cables. Launch control is a rumor"},
  {a:"sonicneedle",  b:"machneedle",  d:"1", title:"ROCKET CARS",          sub:"Supersonic needles, standing mile"},
  {a:"lumentrail",   b:"sonicpursuit",d:"4", title:"MOVIE MONSTERS",       sub:"Light-trail vs hyperthrust pursuit"},
  {a:"crushking",    b:"stackrig",    d:"4", title:"MONSTER vs RIG",       sub:"66-inch tires meet unstoppable momentum"},
  {a:"hydrofang",    b:"maglevneedle",d:"1", title:"FASTEST OF EVERYTHING",sub:"317 mph boat vs 375 mph maglev"}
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
      '<span id="attract-night">DRAG STRIP <i class="attract-chk" aria-hidden="true"></i> <b>NIGHT</b></span>'+
      '<div id="attract-title"></div><div id="attract-sub"></div>'+
      '<div class="attract-pills" aria-label="Modes">'+
        '<span>'+(window.SpoolIcons?SpoolIcons.svg("turbo"):"")+' Drop</span><span>Battle</span><span class="on">Drag <b>Strip</b></span><span class="heritage">'+(window.SpoolIcons?SpoolIcons.svg("flame"):"")+' Heritage Duel</span></div>'+
      '<div id="attract-checker"><span>★ SPOOL CLUB ★ TWIN-TURBO NIGHT ★</span></div>'+
    '</div>'+
    '<div id="attract-phase" aria-hidden="true"></div>'+
    '<div id="attract-slide"></div><div id="attract-sound"></div>'+
    '<div id="attract-foot">'+
      '<div id="attract-tap"><div id="attract-insert">INSERT COIN</div>'+
        '<div id="attract-press">◀ PRESS START <span>/ TAP TO RACE</span> ▶</div>'+
        '<div id="attract-creditrow"><span id="attract-credits">CREDITS <b>00</b></span><span class="free">FREE RACE AVAILABLE</span></div></div>'+
      '<div id="attract-deck">'+
      [['#f4f7fb','#8a94a6','SELECT','START / MENU','#f5c542','<i class="attract-pearl"></i>'],['#16263f','#050b16','UP/DOWN','TUNE / CHANGE','#37c8ff','⇅'],
       ['#ff2a1e','#7a0d08','SHIFT','HIT ON RED!','#ff6a5e','H'],['#1c7cff','#062a66','NITROUS','HOLD TO SPRAY!','#5db1ff','<svg class="attract-bottle" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 3h6v4l3 3v16a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V10l3-3zM10 16h12M16 26c-2-2-2-4 0-6 2 2 2 4 0 6z"/></svg>']].map(function(b){
        return '<div class="attract-deckcell"><div class="attract-btn" style="background:radial-gradient(circle at 35% 26%,#ffffffd9,transparent 42%),radial-gradient(circle at 50% 58%,'+b[0]+','+b[1]+' 80%)">'+b[5]+'</div>'+
        '<div class="attract-decklabel" style="color:'+b[4]+'">'+b[2]+'</div><div class="attract-decksub">'+b[3]+'</div></div>';}).join("")+
      '</div></div>'+
    '<style>'+
    '#attract-cv{position:absolute;inset:0;width:100%;height:100%}'+
    '#attract-head{position:absolute;inset:0 0 auto 0;z-index:5;pointer-events:none;padding:1vh 1.4vw 0;background:linear-gradient(180deg,rgba(2,4,10,.42),transparent 78%)}'+
    '#attract-logo img{display:block;width:min(47vw,680px);height:auto;max-height:31dvh;object-fit:contain;object-position:left top;mix-blend-mode:screen;filter:drop-shadow(0 8px 24px rgba(0,0,0,.65))}'+
    '#attract-night{position:absolute;top:2.2vh;right:1.6vw;border:2px solid #ff2ea6;border-radius:12px;padding:8px 20px;font-weight:900;font-style:italic;font-size:clamp(18px,2vw,30px);background:rgba(10,8,34,.88);box-shadow:0 0 20px rgba(255,46,166,.55)}#attract-night b{color:#ff5fc0}.attract-chk{display:inline-block;width:1.15em;height:.8em;vertical-align:-.08em;background:repeating-conic-gradient(#fff 0 25%,#0a0d13 0 50%) 0 0/8px 8px;border:1px solid #000}.attract-pills .sp-ic{width:1.25em;height:1.25em;flex:none}.attract-pearl{width:52%;height:52%;border-radius:50%;border:3px solid rgba(90,104,128,.65);box-shadow:inset 0 3px 6px #fff,inset 0 -5px 8px rgba(90,104,128,.55)}.attract-bottle{width:58%;height:58%;fill:none;stroke:#eaf6ff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px rgba(55,200,255,.9))}'+
    '#attract-title,#attract-sub,#attract-sound{display:none}'+
    '.attract-pills{display:grid;grid-template-columns:.82fr .82fr 1fr 1.28fr;gap:10px;width:min(63vw,900px);margin-top:-.4vh}'+
    ' .attract-pills span{white-space:nowrap;display:flex;align-items:center;justify-content:center;min-height:46px;border:2px solid #2a4a7c;border-radius:17px;padding:7px 6px;font-weight:900;font-size:clamp(17px,1.65vw,25px);background:rgba(5,16,40,.90);box-shadow:0 8px 24px rgba(0,0,0,.45)}'+
    '.attract-pills .on{border-color:#f5c542}.attract-pills .on b{color:#f5c542;margin-left:.28em}.attract-pills .heritage{border-color:#37c8ff;color:#dff4ff;background:linear-gradient(180deg,#1477e8,#0a3f9e)}'+
    '#attract-checker{width:min(63vw,900px);height:27px;margin-top:9px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#e8ecf1 0% 25%,#0a0d13 0% 50%) 0 0/18px 18px;border:2px solid #000;box-shadow:0 8px 24px rgba(0,0,0,.5)}'+
    '#attract-checker span{background:#0a0d13;color:#f5c542;font-weight:900;letter-spacing:.13em;font-size:clamp(12px,1.25vw,18px);padding:2px 20px;border:1px solid #f5c542;white-space:nowrap}'+
    '#attract-phase{position:absolute;left:47%;top:40%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;font-style:italic;font-weight:900;letter-spacing:.05em;font-size:clamp(34px,5vw,76px);color:#fff;text-shadow:0 0 26px rgba(55,200,255,.95),0 4px 0 rgba(0,0,0,.85);opacity:0;transition:opacity .18s;white-space:nowrap}'+
    '#attract-slide{position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:29vh 2vw 17vh;box-sizing:border-box;background:linear-gradient(180deg,#0a1230,#05070f 62%,#0a0e18)!important;z-index:2}'+
    '#attract-foot{position:absolute;left:0;right:0;bottom:0;z-index:5;pointer-events:none;display:grid;grid-template-columns:27vw 1fr;align-items:end;column-gap:1.2vw;padding:0 1.6vw 1.2vh;box-sizing:border-box;background:linear-gradient(180deg,transparent,rgba(3,5,10,.72) 42%,rgba(3,5,10,.94))}'+
    '#attract-tap{text-align:left;font-weight:900;line-height:.98;padding:10px 14px 8px;background:linear-gradient(180deg,rgba(10,14,26,.88),rgba(3,5,10,.96));border:2px solid rgba(245,197,66,.55);border-radius:16px;box-shadow:0 10px 28px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.25)}'+
    '#attract-insert{font-style:italic;font-size:clamp(34px,3.35vw,54px);white-space:nowrap;background:linear-gradient(180deg,#fff7c0,#ffd23c 38%,#ff8a00 72%,#ff5a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px rgba(255,150,20,.75))}'+
    '#attract-press{display:inline-block;margin-top:7px;border:2px solid #37c8ff;border-radius:999px;padding:5px 22px;font-size:clamp(14px,1.35vw,20px);letter-spacing:.06em;background:rgba(6,14,28,.92);box-shadow:0 0 18px rgba(55,200,255,.45);white-space:nowrap}#attract-press span{color:#37c8ff}'+
    '#attract-creditrow{display:flex;flex-direction:column;gap:3px;margin-top:8px;font-size:clamp(12px,1.15vw,17px);letter-spacing:.13em}#attract-creditrow .free{color:#37d67a;font-weight:900}'+
    '#attract-deck{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;align-items:end;padding:10px 10px 8px;background:linear-gradient(180deg,#2a3242,#0a0e16 18%,#05070c);border:2px solid #9aa7ba;border-radius:18px;box-shadow:0 14px 34px rgba(0,0,0,.75),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(255,46,166,.55)}'+
    '.attract-deckcell{text-align:center;padding:8px 3px 7px;background:repeating-linear-gradient(45deg,#232c3e 0 5px,#0a0f18 5px 10px),linear-gradient(180deg,#1c2536,#070a11);border:2px solid #c3cedd;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -8px 14px rgba(0,0,0,.65);clip-path:polygon(7% 0,93% 0,100% 14%,100% 100%,0 100%,0 14%);box-shadow:inset 4px 0 0 rgba(255,46,166,.75),inset -4px 0 0 rgba(55,200,255,.75)}'+
    '.attract-btn{width:min(5.6vw,8.2dvh);height:min(5.6vw,8.2dvh);border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:clamp(28px,3vw,46px);color:#fff;text-shadow:0 2px 8px #000;border:5px solid #d7e0ec;box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8),inset 0 -10px 16px rgba(0,0,0,.5)}'+
    '.attract-decklabel{font-weight:900;font-style:italic;letter-spacing:.04em;font-size:clamp(17px,1.55vw,23px);text-shadow:0 2px 6px #000}.attract-decksub{font-weight:800;font-size:11px;text-shadow:0 1px 4px #000}'+
    '@keyframes attractInsertPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}#attract-insert{animation:attractInsertPulse 1.15s ease-in-out infinite;transform-origin:left bottom}'+
    '@keyframes attractDeckChase{0%,100%{box-shadow:0 0 0 4px #141a26,0 8px 20px rgba(0,0,0,.8)}50%{box-shadow:0 0 0 4px #141a26,0 0 26px rgba(245,197,66,.8),0 8px 20px rgba(0,0,0,.8)}}.attract-btn{animation:attractDeckChase 1.6s ease-in-out infinite}'+
    '#attract-deck>div:nth-child(2) .attract-btn{animation-delay:.4s}#attract-deck>div:nth-child(3) .attract-btn{animation-delay:.8s}#attract-deck>div:nth-child(4) .attract-btn{animation-delay:1.2s}'+
    'body.attract-on{overflow:hidden!important}body.attract-on .wrap,body.attract-on #intro,body.attract-on #spool-tut{visibility:hidden!important}'+
    '@media (orientation:portrait){#attract-head{padding:1vh 3vw 0}#attract-logo img{width:min(63vw,520px);max-height:18dvh}#attract-night{top:1.4vh;right:3vw;font-size:15px;padding:6px 12px}.attract-pills{width:100%;gap:6px;margin-top:.6vh}.attract-pills span{min-height:42px;font-size:13px;border-radius:14px;padding:5px 2px}#attract-checker{width:100%;height:24px;margin-top:7px}#attract-checker span{font-size:11px;padding:2px 10px}#attract-phase{left:42%;top:42%;font-size:34px}#attract-slide{padding:27vh 4vw 24vh;background:linear-gradient(180deg,#0a1230,#05070f 62%,#0a0e18)!important}#attract-foot{display:block;padding:0 3vw calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,transparent,rgba(3,5,10,.88) 30%,#03050a)}#attract-tap{text-align:center;padding:2px 0 6px;background:none;border:0;box-shadow:none}#attract-insert{font-size:clamp(44px,13.5vw,64px);letter-spacing:.01em}#attract-press{font-size:14px;padding:4px 18px}#attract-creditrow{flex-direction:row;justify-content:space-between;font-size:12px;margin-top:6px}#attract-deck{gap:6px}.attract-btn{width:min(15vw,7.2dvh);height:min(15vw,7.2dvh);font-size:30px}.attract-decklabel{font-size:16px}.attract-decksub{font-size:9px}}'+
    'body.attract-reduced #attract-insert,body.attract-reduced .attract-btn{animation:none!important}'+
    '@media (prefers-reduced-motion:reduce){#attract-insert,.attract-btn{animation:none}}</style>';
  var _bs=document.createElement("style"); /* v6693 storyboard beats */
  _bs.textContent=
   '#attract[data-beat="1"] #attract-logo{text-align:center}'+
   '#attract[data-beat="1"] #attract-logo img{width:min(74vw,980px);max-height:50dvh;margin:5vh auto 0;object-position:center top}'+
   '#attract[data-beat="1"] #attract-checker{width:min(54vw,760px);margin:10px auto 0}'+
   '#attract[data-beat="1"] .attract-pills{position:fixed;left:2vw;bottom:13vh;width:min(54vw,760px)}'+
   '@keyframes attractPillPop{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}'+
   '#attract[data-beat="1"] .attract-pills span{animation:attractPillPop .55s ease both}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(2){animation-delay:.18s}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(3){animation-delay:.36s}'+
   '#attract[data-beat="1"] .attract-pills span:nth-child(4){animation-delay:.54s}'+
   '#attract[data-beat="1"] #attract-deck,#attract[data-beat="1"] #attract-insert,#attract[data-beat="1"] #attract-creditrow{display:none}'+
   '#attract[data-beat="1"] #attract-foot{grid-template-columns:1fr;justify-items:end;background:none}'+
   '#attract[data-beat="1"] #attract-tap{background:none;border:0;box-shadow:none}'+
   '#attract[data-beat="2"] #attract-logo img{width:min(30vw,430px);max-height:19dvh}'+
   '#attract[data-beat="2"] .attract-pills,#attract[data-beat="2"] #attract-checker{display:none}'+
   '#attract[data-beat="3"] #attract-head,#attract[data-beat="3"] #attract-foot,#attract[data-beat="3"] #attract-phase{display:none!important}'+
   '#attract[data-beat="4"] #attract-logo img{width:min(32vw,460px);max-height:20dvh}'+
   '#attract[data-beat="4"] .attract-pills,#attract[data-beat="4"] #attract-checker{display:none}'+
   '#attract[data-beat="4"] #attract-slide{display:flex!important;justify-content:flex-end;align-items:center;padding:10vh 2vw 21vh;background:transparent!important;pointer-events:none}'+
   '@media (orientation:portrait){#attract[data-beat="1"] #attract-logo img{width:92vw;max-height:34dvh}'+
   '#attract[data-beat="1"] .attract-pills{left:3vw;bottom:16vh;width:94vw}'+
   '#attract[data-beat="1"] #attract-checker{width:94vw}'+
   '#attract[data-beat="4"] #attract-slide{justify-content:center;align-items:flex-end;padding:8vh 3vw 25vh}}';
  root.appendChild(_bs);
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
  build(); preloadCard(); paintSound(); paintCredits();
  root.style.display="block";root.dataset.beat="1";document.body.classList.add("attract-on");document.body.classList.toggle("attract-reduced",REDUCED);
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
  var _loopT0=performance.now();
  race={m:m,A:A,B:B,pA:pA,pB:pB,dist:dist,t0:_loopT0+BEAT_MS,loopT0:_loopT0,beat:0,lastLt:0,
        scale:1.4};   // v6693 beat2 burnout/tree/launch; ET stays real
  el("attract-title").textContent=m.title+" · "+DIST_LAB[m.d];
  el("attract-sub").textContent=m.sub+" — exhibition, no coins on the line";
  el("attract-slide").style.display="none";
  cv.style.display="block";
  imgSide(A); imgSide(B); paintSound();
  // exhibition sound only if audio already unlocked by a prior tap (autoplay policy)
  later(function(){ try{ if(window.__spoolMusic) window.__spoolMusic.attractCue({scale:0.6,etA:pA.et,etB:pB.et}); }catch(e){} },BEAT_MS); /* v6693 tree beeps land in beat 2 */
  raf=requestAnimationFrame(drawRace);
}
var lastPaint=0;
function onBeat(beat){ /* v6693 storyboard beat transitions + audio */
  if(root) root.dataset.beat=String(beat);
  var slide=el("attract-slide");
  if(beat===1||beat===2){ if(slide) slide.style.display="none"; }
  try{ if(window.__spoolSfx){ if(beat===3&&window.__spoolSfx.orbitalReveal)window.__spoolSfx.orbitalReveal();
    if(beat===4&&window.__spoolSfx.orbitalStage)window.__spoolSfx.orbitalStage(3); } }catch(e){}
  if(beat===4) showEndCard();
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
   '<div style="color:#cfe0f2;margin-top:4px">'+esc(w.name)+' — '+wp.et.toFixed(2)+'s @ '+Math.round(wp.mph)+' mph</div>'+
   (top?'<div style="color:#f5c542;font-weight:800;margin-top:4px">HIGH SCORE '+esc(top.ini)+' '+Number(top.et).toFixed(2)+'s</div>'
       :'<div style="color:#f5c542;font-weight:800;margin-top:4px">HIGH SCORE — YOUR NAME HERE</div>')+
   '<div style="display:flex;gap:14px;align-items:center;margin-top:12px">'+
   '<img src="art/qr-spoolclub.png" alt="Scan to race" style="width:104px;height:104px;border-radius:10px;background:#fff;padding:5px">'+
   '<div style="color:#cfe0f2;font-size:14px;line-height:1.45">Scan to join the queue<br><b style="color:#fff">NEXT: '+esc(_nx.title)+'</b><br>Tap anywhere to race free</div></div></div>';
  slide.style.background="transparent"; slide.style.display="flex";
  document.body.classList.add("attract-challenger");
}
function drawSpace(now,bt){ /* v6693 beat 3: red orbital barrel-roll flyby, Earth below */
  var W=root.clientWidth,H=root.clientHeight,dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H))));
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
  var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#01020a"); g.addColorStop(.6,"#06102e"); g.addColorStop(1,"#0a1c44");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(var i=0;i<220;i++){ var sx=(i*173.3)%W, sy=(i*97.7)%(H*0.82);
    ctx.globalAlpha=.25+((i*37)%70)/100; ctx.fillStyle=i%17?"#fff":"#9fe4ff"; ctx.fillRect(sx,sy,i%23?2:3,i%23?2:3); }
  ctx.globalAlpha=1;
  /* Earth limb */
  var er=H*1.12, ex=W*0.5, ey=H*0.80+er;
  var eg=ctx.createRadialGradient(ex,ey-er*0.92,er*0.1,ex,ey,er);
  eg.addColorStop(0,"#2e7fe8"); eg.addColorStop(.55,"#123f8f"); eg.addColorStop(1,"#04122e");
  ctx.fillStyle=eg; ctx.beginPath(); ctx.arc(ex,ey,er,0,7); ctx.fill();
  ctx.save(); ctx.shadowColor="rgba(90,190,255,.95)"; ctx.shadowBlur=26;
  ctx.strokeStyle="rgba(140,220,255,.9)"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(ex,ey,er,Math.PI*1.18,Math.PI*1.82); ctx.stroke(); ctx.restore();
  for(var c=0;c<130;c++){ var ca=Math.PI*(1.22+((c*53)%56)/100), cr=er-(6+((c*29)%54));
    ctx.globalAlpha=.35+((c*31)%60)/100; ctx.fillStyle=c%9?"#ffd98a":"#bfe6ff";
    ctx.fillRect(ex+Math.cos(ca)*cr,ey+Math.sin(ca)*cr,2.4,2.4); }
  ctx.globalAlpha=1;
  var q=REDUCED?0.5:Math.max(0,Math.min(1,bt/BEAT_MS));
  if(!drawSpace._orb){ drawSpace._orb=new Image(); drawSpace._orb.src="art/side/roadster2-red.webp?v=6261"; }
  var oi=drawSpace._orb, land=W>H, ow=Math.min(land?W*0.40:620,W*(land?0.40:0.82)), oh=ow*0.25;
  var arc=function(p){ return {x:-ow*0.6+p*(W+ow*1.2), y:H*0.40-Math.sin(p*Math.PI)*H*0.11}; };
  var pt=arc(q);
  ctx.save(); ctx.lineCap="round";
  for(var strand=0;strand<2;strand++) for(var k=2;k<130;k++){
    var p=q-k*0.0038; if(p<0)break;
    var hp=arc(p), fade=1-k/130, amp=H*0.045*(k/130), ph=k*0.62-now/70+strand*Math.PI;
    var p2=Math.max(0,q-(k-2)*0.0038), hp2=arc(p2), ph2=(k-2)*0.62-now/70+strand*Math.PI, amp2=H*0.045*((k-2)/130);
    ctx.strokeStyle=strand?"rgba(255,90,60,"+(0.85*fade)+")":"rgba(70,190,255,"+(0.9*fade)+")";
    ctx.lineWidth=Math.max(1,6*fade); ctx.shadowColor=strand?"rgba(255,90,60,.8)":"rgba(70,190,255,.85)"; ctx.shadowBlur=12*fade;
    ctx.beginPath(); ctx.moveTo(hp.x+Math.cos(ph)*amp*0.45,hp.y+Math.sin(ph)*amp);
    ctx.lineTo(hp2.x+Math.cos(ph2)*amp2*0.45,hp2.y+Math.sin(ph2)*amp2); ctx.stroke();
  }
  ctx.restore();
  if(oi.complete&&oi.naturalWidth){
    var roll=REDUCED?0:(q-0.5)*Math.PI*2, sy2=Math.cos(roll); if(Math.abs(sy2)<0.16)sy2=sy2<0?-0.16:0.16;
    ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate(-Math.cos(q*Math.PI)*0.28); ctx.scale(1,sy2);
    ctx.shadowColor="rgba(120,200,255,.9)"; ctx.shadowBlur=22;
    ctx.drawImage(oi,-ow/2,-oh/2,ow,oh); ctx.restore();
  }
  ctx.save(); ctx.textAlign="center";
  ctx.font="900 italic "+Math.max(20,Math.min(42,W*0.032))+"px system-ui";
  ctx.shadowBlur=18; ctx.shadowColor="rgba(255,70,60,.9)"; ctx.fillStyle="#ffd9d4";
  ctx.fillText("RED ORBITAL ROADSTER",W/2,H*0.13);
  ctx.font="800 "+Math.max(12,Math.min(19,W*0.014))+"px system-ui"; ctx.fillStyle="#9fe4ff";
  ctx.fillText("BARREL ROLL FLYBY · SHOW ONLY · MANNEQUIN PILOT",W/2,H*0.13+30);
  ctx.restore();
}
function drawRace(now){
  if(state!=="race"||!race) return;
  var lt=(now-race.loopT0)%LOOP_MS, beat=beatAt(now-race.loopT0); /* v6693 16s blueprint clock */
  if(lt<race.lastLt){ nextRace(); return; } race.lastLt=lt;
  if(beat!==race.beat){ race.beat=beat; onBeat(beat); }
  if(beat===3){ drawSpace(now,lt-2*BEAT_MS); raf=requestAnimationFrame(drawRace); return; }
  var rnow=beat===1?race.t0:(beat===4?race.t0+(2.8+Math.max(race.pA.et,race.pB.et)-0.15)/race.scale*1000:now);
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
  {var sky=ctx.createLinearGradient(0,0,0,horizon);
   sky.addColorStop(0,"#050a24");sky.addColorStop(.55,"#101a44");sky.addColorStop(1,"#2a1a52");
   ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon+8);
   /* stars */
   ctx.fillStyle="rgba(255,255,255,.8)";
   for(var _st=0;_st<90;_st++){var _sx=(_st*173.3)%W,_sy=(_st*97.7)%(horizon*0.55);
     ctx.globalAlpha=.25+((_st*37)%70)/100;ctx.fillRect(_sx,_sy,2,2);}
   ctx.globalAlpha=1;
   /* moon */
   var _mg=ctx.createRadialGradient(W*0.90,H*0.10,4,W*0.90,H*0.10,H*0.09);
   _mg.addColorStop(0,"rgba(255,246,214,.95)");_mg.addColorStop(.35,"rgba(255,240,200,.55)");_mg.addColorStop(1,"rgba(255,240,200,0)");
   ctx.fillStyle=_mg;ctx.beginPath();ctx.arc(W*0.90,H*0.10,H*0.09,0,7);ctx.fill();
   /* flat skyline silhouette, lit windows, horizontal baseline */
   var _seed=7,_rnd=function(){_seed=(_seed*16807)%2147483647;return _seed/2147483647;};
   var _bx=-10;
   while(_bx<W+20){var _bw=34+_rnd()*64,_bh=H*(0.10+_rnd()*0.17);
     ctx.fillStyle=_rnd()>.5?"#131c3a":"#0d1530";ctx.fillRect(_bx,horizon-_bh,_bw,_bh);
     if(_rnd()>.72){ctx.fillStyle="rgba(255,70,60,.9)";ctx.beginPath();ctx.arc(_bx+_bw/2,horizon-_bh-4,3,0,7);ctx.fill();}
     for(var _wy=horizon-_bh+10;_wy<horizon-12;_wy+=13)for(var _wx=_bx+6;_wx<_bx+_bw-6;_wx+=11)
       if(_rnd()>.66){ctx.fillStyle=_rnd()>.93?"rgba(255,46,166,.7)":(_rnd()>.72?"rgba(55,200,255,.65)":"rgba(255,214,120,.75)");
         ctx.fillRect(_wx,_wy,5,7);}
     _bx+=_bw+3+_rnd()*14;}
   /* crowd band: heads row + phone lights, flat */
   ctx.fillStyle="#070b16";ctx.fillRect(0,horizon-H*0.045,W,H*0.045);
   for(var _cx2=4;_cx2<W;_cx2+=13){var _ch=H*0.030+((_cx2*29)%17)/17*H*0.012;
     ctx.fillStyle="#0b1120";ctx.beginPath();ctx.arc(_cx2,horizon-_ch,6.5,0,7);ctx.fill();
     ctx.fillRect(_cx2-6,horizon-_ch+4,12,_ch);
     if((_cx2*13)%89<7){ctx.fillStyle="rgba(200,230,255,.95)";ctx.fillRect(_cx2+5,horizon-_ch-9,4,6);}}
   /* string lights: horizontal sagging spans */
   ctx.lineCap="round";
   for(var _span=0;_span<6;_span++){var _x0=_span*W/6,_x1=(_span+1)*W/6,_ly=horizon-H*0.085;
     ctx.strokeStyle="rgba(20,16,10,.9)";ctx.lineWidth=2;ctx.beginPath();
     ctx.moveTo(_x0,_ly);ctx.quadraticCurveTo((_x0+_x1)/2,_ly+H*0.035,_x1,_ly);ctx.stroke();
     for(var _li=1;_li<12;_li++){var _q=_li/12,_lx=_x0+(_x1-_x0)*_q,
       _lyy=_ly+Math.sin(_q*Math.PI)*H*0.018;
       var _lg=ctx.createRadialGradient(_lx,_lyy,1,_lx,_lyy,11);
       _lg.addColorStop(0,"rgba(255,226,160,.95)");_lg.addColorStop(1,"rgba(255,180,80,0)");
       ctx.fillStyle=_lg;ctx.beginPath();ctx.arc(_lx,_lyy,11,0,7);ctx.fill();
       ctx.fillStyle="#ffe2a0";ctx.beginPath();ctx.arc(_lx,_lyy,2.6,0,7);ctx.fill();}}
   /* neon signs flat on skyline band */
   ctx.save();ctx.font="900 "+Math.max(13,H*0.026)+"px system-ui";ctx.textAlign="center";
   ctx.shadowBlur=16;ctx.shadowColor="#ff2ea6";ctx.fillStyle="#ff7ad9";
   ctx.fillText("TWIN-TURBO",W*0.155,horizon-H*0.115);
   ctx.shadowColor="#37c8ff";ctx.fillStyle="#9fe4ff";ctx.fillText("NIGHT MEET",W*0.865,horizon-H*0.115);
   ctx.restore();
   /* target neon turbo sign, left sky: brand snail, sky band only */
   ctx.save();var _ts=Math.min(54,H*0.075),_tx2=W*0.075,_ty2=horizon-H*0.185;
   ctx.strokeStyle="rgba(55,200,255,.95)";ctx.lineWidth=3;ctx.shadowColor="#37c8ff";ctx.shadowBlur=16;
   ctx.beginPath();ctx.arc(_tx2,_ty2,_ts*0.62,0,7);ctx.stroke();
   ctx.beginPath();ctx.arc(_tx2,_ty2,_ts*0.30,0,7);ctx.stroke();
   for(var _tb=0;_tb<6;_tb++){var _ta=_tb*Math.PI/3+now/900;
     ctx.beginPath();ctx.moveTo(_tx2+Math.cos(_ta)*_ts*0.30,_ty2+Math.sin(_ta)*_ts*0.30);
     ctx.lineTo(_tx2+Math.cos(_ta+0.7)*_ts*0.60,_ty2+Math.sin(_ta+0.7)*_ts*0.60);ctx.stroke();}
   ctx.beginPath();ctx.moveTo(_tx2+_ts*0.45,_ty2-_ts*0.45);ctx.lineTo(_tx2+_ts*1.05,_ty2-_ts*0.45);
   ctx.lineTo(_tx2+_ts*1.05,_ty2-_ts*0.05);ctx.stroke();ctx.restore();
  }
  /* v6261 loop ramp silhouette (white Roadster reveal video): background right, never blocks lanes */
  {ctx.save();ctx.strokeStyle="rgba(120,160,220,.35)";ctx.lineWidth=Math.max(3,H*0.012);ctx.shadowColor="rgba(55,200,255,.5)";ctx.shadowBlur=12;
   var lx=W*0.90,ly=horizon-H*0.16,lr=H*0.15;ctx.beginPath();ctx.arc(lx,ly,lr,Math.PI*0.15,Math.PI*1.85);ctx.stroke();
   ctx.strokeStyle="rgba(255,46,90,.45)";ctx.lineWidth=Math.max(2,H*0.006);ctx.beginPath();ctx.arc(lx,ly,lr*0.92,Math.PI*0.15,Math.PI*1.85);ctx.stroke();
   ctx.strokeStyle="rgba(120,160,220,.25)";ctx.beginPath();ctx.moveTo(lx-lr*1.7,horizon);ctx.quadraticCurveTo(lx-lr*0.4,horizon-H*0.02,lx+lr*0.98,ly+lr*0.28);ctx.stroke();ctx.restore();}
  var shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,"rgba(2,4,10,.58)");shade.addColorStop(.24,"rgba(2,4,10,.05)");
  shade.addColorStop(.72,"rgba(2,4,10,0)");shade.addColorStop(1,"rgba(2,4,10,.82)");
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  /* v6117 plate carries crowd/barriers/signs; DOM carries brand checker. */
  // Orbital barrel-roll: upright at the top of the arc, corkscrew trail
  // (owner-approved target). Sky band only — never over cars/tree/lanes.
  {var ocyc=beat===2?((rnow-race.t0)/1000)%9:-1;
   var op=qs.get("orbital")==="peak"?0.5:(ocyc<4.2?ocyc/4.2:-1);
   if(op>=0){if(!drawRace._orb){drawRace._orb=new Image();drawRace._orb.src="art/side/roadster2-red.webp?v=6261";}
    var oi=drawRace._orb,ow=Math.min(190,W*(land?0.115:0.30)),oh=ow*0.25; /* v6261 red Tesla distant space cameo, mannequin/empty, not hero */
    var baseY=horizon-H*(land?0.375:0.180);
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
      /* v6261 red Orbital Pilot = sky secret, labeled, never a lane car */
      if(op>0.28&&op<0.78){ctx.save();ctx.font="900 "+Math.max(10,Math.min(13,W*0.009))+"px system-ui";ctx.textAlign="center";
       var _ol="RED DISTANT SPEC · SHOW ONLY",_ow2=ctx.measureText(_ol).width+28;
       ctx.fillStyle="rgba(40,4,10,.88)";ctx.strokeStyle="rgba(255,70,60,.95)";ctx.lineWidth=2;
       ctx.beginPath();ctx.roundRect(ox-_ow2/2,oy-oh*0.62-28,_ow2,26,9);ctx.fill();ctx.stroke();
       ctx.fillStyle="#ffd9d4";ctx.fillText(_ol,ox,oy-oh*0.62-10);ctx.restore();}
    }
   }}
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
   ctx.fillText("SPOOL CLUB FULL SEND!",W*0.035,roadTop-7);
   ctx.textAlign="right";ctx.fillStyle="#ffe9b0";ctx.shadowColor="rgba(245,197,66,.8)";
   ctx.fillText("SPOOL CLUB TWIN TURBO!",W*0.965,roadTop-7);ctx.restore();
   [0.018,0.982].forEach(function(_cf){var _cx3=W*_cf,_cb=nearBase+8,_ch2=Math.max(20,H*0.045);
     ctx.fillStyle="#e85d1e";ctx.beginPath();ctx.moveTo(_cx3,_cb-_ch2);ctx.lineTo(_cx3+11,_cb);ctx.lineTo(_cx3-11,_cb);ctx.closePath();ctx.fill();
     ctx.fillStyle="#fff";ctx.fillRect(_cx3-6,_cb-_ch2*0.55,12,4);});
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
  // BIG tree right, housing + 60' board
  var tx=W*(land?0.835:0.80),tsp=Math.max(19,Math.min(32,H*0.042)),br=tsp*0.44,ty=roadTop-tsp*3.55; /* v6261 tree grounded at start line, pole through both lanes */
  ctx.fillStyle="rgba(232,236,241,.85)";ctx.fillRect(tx-2,roadTop,4,nearBase-roadTop+6); /* start line across lanes */
  ctx.fillStyle="#11151f";ctx.fillRect(tx-7,ty-8,14,nearBase-ty+8);ctx.fillStyle="rgba(245,197,66,.85)";ctx.fillRect(tx-7,ty-8,2,nearBase-ty+8);ctx.fillRect(tx+5,ty-8,2,nearBase-ty+8);
  ctx.fillStyle="#1a2130";ctx.strokeStyle="#f5c542";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(tx-26,nearBase-4,52,14,5);ctx.fill();ctx.stroke(); /* tree base planted on track */
  /* finish checker at right edge, grounded */
  for(var _fy=0;_fy<8;_fy++)for(var _fx=0;_fx<2;_fx++){ctx.fillStyle=(_fx+_fy)%2?"#e8ecf1":"#14161c";ctx.fillRect(W-26+_fx*11,roadTop+_fy*(nearBase-roadTop)/8,11,(nearBase-roadTop)/8);}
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
    var cw=Math.min(W*(land?(L.lane?0.74:0.62):(L.lane?0.98:0.84)),1080),im=imgSide(L.car);
    var ar=im&&im.naturalWidth?im.naturalWidth/im.naturalHeight:3.1;
    var ih=Math.min(cw/ar,H*(land?(L.lane?0.262:0.220):(L.lane?0.190:0.155)))*(beat===1?0.62:1);cw=ih*ar; /* v6261 large centered machines */
    var shake=(rt<0&&!REDUCED)?Math.sin(now/38+L.lane*2)*1.6:0;
    /* v6261 action stays centered: camera tracks the pair, leader/trailer
       spread around center, never clustered left with empty right track */
    var avgProg=Math.max(0,Math.min(1,((posA.x+posB.x)/2)/race.dist));
    var rel=Math.max(-0.16,Math.min(0.16,(prog-avgProg)*0.85))*W;
    var centerX=W*(land?0.465:0.50)+avgProg*W*0.055;
    var x=centerX-cw/2+rel+(L.lane?W*0.018:-W*0.038)+shake,base=L.lane?nearBase:farBase; /* staggered pair, both visible */
    // wet reflection + shadow
    ctx.save();ctx.globalAlpha=.40;ctx.translate(x,base+4);ctx.scale(1,-0.46);
    if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,0,-ih,cw,ih);ctx.restore();
    ctx.save();var ug=ctx.createRadialGradient(x+cw/2,base+5,4,x+cw/2,base+5,cw*.52);ug.addColorStop(0,"rgba("+L.hot+",.34)");ug.addColorStop(1,"rgba("+L.hot+",0)");ctx.fillStyle=ug;ctx.beginPath();ctx.ellipse(x+cw/2,base+5,cw*.52,13,0,0,7);ctx.fill();ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.ellipse(x+cw/2,base+3,cw*.46,7,0,0,7);ctx.fill();ctx.restore();
    if(beat===2&&t<1.7&&!REDUCED){ /* burnout smoke rolling off rear tire */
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
    if(im&&im.complete&&im.naturalWidth){var _comp=false;
      if(window.SpoolWheels){ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;ctx.translate(x+cw/2,base);
       _comp=SpoolWheels.drawCar(ctx,L.car,cw,ih,[0,0,1,1],{mph:rt>0?(L.pos.v||0)*2.23694:0,burnout:beat===2&&t<1.7,slip:rt>0&&rt<1?1-rt:0,nitro:rt>=2.6&&rt<3.6,dt:1/60,lane:'att'+L.lane,reduced:REDUCED,brake:rt>race.pA.et},im.naturalWidth,im.naturalHeight,im);ctx.restore();}
      if(!_comp){ctx.save();ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=14;
      ctx.drawImage(im,x,base-ih,cw,ih);ctx.restore();}} /* v6405 baked whole tire+rim, no overlay */
    /* v6261 lane nameplate: white Tesla = ground roster only, labeled */
    {var _lab=L.car.id==="roadster2"?"WHITE TESLA · DRIVABLE · WINNABLE":L.car.name.toUpperCase();
     ctx.save();ctx.font="900 "+Math.max(12,Math.min(19,W*0.013))+"px system-ui";
     var _lw=Math.min(cw*0.86,ctx.measureText(_lab).width+96);
     ctx.fillStyle="rgba(5,8,16,.88)";ctx.strokeStyle=L.lane?"rgba(255,150,45,.9)":"rgba(140,200,255,.9)";ctx.lineWidth=2;
     ctx.beginPath();ctx.roundRect(x+cw*0.06,base-ih-30,_lw,24,8);ctx.fill();ctx.stroke();
     ctx.fillStyle="#fff";ctx.textAlign="left";ctx.fillText(_lab,x+cw*0.06+13,base-ih-13,Math.max(40,_lw-86));
     ctx.fillStyle=L.lane?"#ffb35c":"#9fe4ff";ctx.textAlign="right";
     ctx.fillText(Math.round(rt>0?(L.pos.v||0)*2.23694:0)+" MPH",x+cw*0.06+_lw-10,base-ih-13);ctx.restore();}
  });
  var ph=el("attract-phase");
  if(ph){var ptxt=beat===1?"":(beat===4?"PHOTO FINISH":(t<1.7?"BURNOUT":(rt<0?"STAGE…":(rt<0.7?"GO!":(rt>=2.0&&rt<2.6?"PERFECT SHIFT":(rt>=2.6&&rt<3.6?"NITROUS!":""))))));
    if(ph.textContent!==ptxt)ph.textContent=ptxt;ph.style.opacity=ptxt?"1":"0";}
  var done = false; /* v6693 loop clock owns transitions; photo finish is beat 4 */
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
  results:function(){return results;},loopMs:LOOP_MS,beatMs:BEAT_MS,beatAt:beatAt,beat:function(){return race?race.beat:0;},layout:layoutCalc,fitPlate:fitPlate,attractQ:ATTRACT_Q,raceBusy:raceBusy,resultHoldMs:RESULT_HOLD_MS,proof:function(){var m=null,s=null,r=null;try{m=window.__spoolMusic&&window.__spoolMusic.state();}catch(e){}try{s=window.__spoolSfx&&window.__spoolSfx.state();}catch(e){}try{r=window.__spoolRaceAudio&&window.__spoolRaceAudio.state();}catch(e){}return{state:state,chip:(el("attract-sound")||{}).textContent||"",music:m,sfx:s,race:r};}}; /* v224 TAP TO RACE sound proof */
if(ATTRACT_Q){ booted=true; start(); } else armIdle(); // v169 cold ?attract=1 starts synchronously, no intro/timer race
})();
