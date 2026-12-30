// Spool Club — STRIP LIVE (v9917, rebuilt v9927, rebuilt v9989): the living dragstrip.
// An arcade attract mode, modernised (owner order Dec 23, 2026) and
// REBUILT to the owner's verdict of Dec 24, 2026: "the live view is junk,
// it is supposed to be the actual drag strip and either no cars or cars
// in motion." The parked diorama (a staged Daily Drop car + a parked
// guest) is GONE. What stands here now is the actual strip — the race
// view's own scene, shared function for function (v9989, owner ruling
// Dec 27: "match the actual strip exactly") — either EMPTY (alive: the
// crowd breathing on its settle floor, ferris wheel turning, tree lit,
// the one sign's neon idling) or with a pair GENUINELY RUNNING: exhibition cars roll in from
// the return road, stage at the tree, launch on the lights and run the
// full quarter on the game's real machinery (physics.js accelAt +
// driveStep at 240 Hz, gears from gearAt, drawn by SpoolWheels.drawCar
// with the race view's state feed, camera reframing at green on
// drawScene's own fov/anchor law), then coast clear and the strip is
// empty again. A pair roughly every 60-90 s; the intervals vary, nothing
// metronomes. REDUCED motion: no car cycles at all — the empty living
// strip only. VISTA owns the scene, GRID the chrome/exit behaviour,
// SCREEN the endurance standard, MARQUEE/ATTRACT the cycle.
//
// ENTRY, two doors: (a) IDLE ATTRACT — the main menu (home screen) left
// untouched for ~45 s slips into Strip Live on its own; (b) the STRIP LIVE
// hub door enters it immediately (the TV route).
// EXIT: ANY input (tap, click, keypress, wheel, controller) leaves at once
// and returns to the menu EXACTLY as it was — this module never calls the
// screen router, never scrolls, never writes save state; the exiting input
// itself is swallowed in the capture phase so it cannot land on the menu
// underneath. No confirm, no intermediate screen.
// SCENE: today's venue (the v9910 day rotation, window.__spoolVenue)
// drawn fullscreen from the race's own scene machinery, shared through
// window.__spoolSceneKit — sky plate, star sphere, moon, terrain,
// metric skyline rows, festoon strings, the cast crowd, fascia, fence,
// floodlight masts, wall, asphalt, and the one billboard at DIST+55.
// K stands at her post by
// the tree and works the tree for every pair (soul.js's beat map: stare
// as they roll in, ready when staged, wave through the ambers, the green
// throw, the flourish). Every motion is driven by its real factor — the
// gust formula is Asset Life's own (v9904), the horizon glow breathes
// as drawScene's does, the crowd's energy and the sign's flicker are
// driven by the cycle's own launch and finish. Nothing is a flat loop
// pasted on.
// CHROME: none. While Strip Live is up there are no buttons, no HUD, no
// text overlays — the scene only.
// SOUND (v9927): ON. The venue's own ambience — actx() starts the Spool
// City bed whose heartbeat runs Asset Life's assetAudioPulse — at room
// level, plus per-car engine voices (engInit's architecture, tach from
// the drivetrain state) while a pair runs. The door click unlocks the
// context like every game button; a cold idle entry stays silent under
// the browser's autoplay law. The game's mute switch rules everything.
// ENDURANCE (SCREEN's standard): one rAF loop capped at 30 fps, canvas
// pixels capped like the race scene's own cap; the scene's bakes are
// the race's own cached bakes (skyline tiles, strings, wall, asphalt,
// the stand tile), listeners added on entry
// and removed on exit, tab-hidden exits cleanly so a returning tab lands
// on the undisturbed menu with venue state resynced by construction
// (the venue is a pure function of the day).
(function(){
"use strict";
var qs=new URLSearchParams(location.search);
var PIN=qs.get("striplive")==="1";              // check pin, house style (cf. ?venue=): shortens the idle arm for rig verification
var IDLE_MS=PIN?1500:45000;                     // the idle attract arm: ~45 s on the menu
/* v9927: the guest-rotation constants are retired with the parked cars
   themselves; the exhibition cycle's timing lives in the CYCLE section */
var FPS_MS=1000/30;                             // render cap: 30 fps is plenty for a living still
var K_REG={idle:{w:369,h:1025,cx:170.5,feetY:1024.4,span:1024.0},
           stare:{w:318,h:1026,cx:149.0,feetY:1025.2,span:1024.0},
           ready:{w:395,h:1332,cx:204.4,feetY:1330.6,span:1024.0},
           wave:{w:507,h:1102,cx:192.6,feetY:1101.4,span:1024.0},
           green:{w:418,h:1028,cx:170.8,feetY:1027.2,span:1024.0},
           flourish:{w:479,h:1242,cx:242.0,feetY:1241.4,span:1024.0}}; // K_POSE_REG (index.html, v9872) — at-rest poses + her starter's beats
var K_H=1.52;                                   // SOUL.K.HEIGHT_M — K is 1.52 m at her post
var POST_X=-0.91;                               // SCALE_BIBLE.world.starterPost — her post, metres from the line

/* ---------- venue + cast of the day (same formulas the game uses) ---- */
function dayIdx(){ try{ var now=new Date(), lp=String(LAUNCH_DATE).split("-");
  var a=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()), l=Date.UTC(+lp[0],+lp[1]-1,+lp[2]);
  return Math.max(0,Math.round((a-l)/86400000)); }catch(e){ return Math.floor(Date.now()/86400000); } }
var DI=dayIdx();
var VENUE=(window.__spoolVenue&&({city:1,desert:1,fair:1})[window.__spoolVenue])?window.__spoolVenue:["city","desert","fair"][((DI%3)+3)%3];
function poolAll(){ var p=[]; try{ if(typeof CARS!=="undefined") p=p.concat(CARS); if(typeof MONSTERS!=="undefined") p=p.concat(MONSTERS); }catch(e){}
  return p.filter(function(c){ return c&&c.sideArt; }); }
var POOL=poolAll();
var DROP=null; try{ DROP=(typeof CARS!=="undefined"&&CARS.length)?CARS[DI%CARS.length]:null; }catch(e){}
if(DROP&&!DROP.sideArt) DROP=null;

/* ---------- assets (lazy; every draw is gated on readiness) ---------- */
var IMG={};
function load(key,src){ var im=IMG[key];
  if(im){ if(im._slsrc!==src){ im._slsrc=src; im.src=src; } return im; }
  im=new Image(); im._slsrc=src; im.src=src; IMG[key]=im; return im; }
function ready(im){ return !!(im&&im.complete&&im.naturalWidth); }
function loadScene(){
  /* v9989: the venue plates are the race's own BG3D set (loaded by
     index.html and read through the scene kit) — this module loads
     only the ferris group and K's poses. */
  if(VENUE==="fair"){ load("fwheel","bg4k/fair-wheel.webp"); load("fgond","bg4k/fair-gondola.webp"); load("flegs","bg4k/fair-legs.webp"); } /* v9922: the ferris wheel's lifted rotating group + level-hung gondola; v9924: its legs + hub */
  load("k-idle","art/crew-crowd/k-pose-idle.webp?v=9962");
  load("k-stare","art/crew-crowd/k-pose-stare.webp?v=9962");
  load("k-ready","art/crew-crowd/k-pose-ready.webp?v=9962");
  load("k-wave","art/crew-crowd/k-pose-wave.webp?v=9962");
  load("k-green","art/crew-crowd/k-pose-green.webp?v=9962");
  load("k-flourish","art/crew-crowd/k-pose-flourish.webp?v=9962");
}

/* sprite content box (alpha bounds at thumbnail scale, cached per src) —
   the staging anchor: noses sit at the line, wheels on the lane base. */
var BOX={};
function contentBox(im){
  if(!ready(im)) return null;
  var key=im._slsrc||im.src; if(BOX[key]) return BOX[key];
  try{ var tw=140, th=Math.max(8,Math.round(tw*im.naturalHeight/im.naturalWidth));
    var c=document.createElement("canvas"); c.width=tw; c.height=th;
    var x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(im,0,0,tw,th);
    var d=x.getImageData(0,0,tw,th).data, minx=tw,maxx=-1,miny=th,maxy=-1;
    for(var j=0;j<th;j++) for(var i=0;i<tw;i++){ if(d[(j*tw+i)*4+3]>12){ if(i<minx)minx=i; if(i>maxx)maxx=i; if(j<miny)miny=j; if(j>maxy)maxy=j; } }
    if(maxx<0) return null;
    BOX[key]={l:minx/tw,r:(maxx+1)/tw,t:miny/th,b:(maxy+1)/th}; return BOX[key];
  }catch(e){ return null; }
}

/* ---------- DOM: the door + the overlay ------------------------------- */
var CSS=[
"#striplive{position:fixed;inset:0;z-index:30000;background:#05070d;display:none}",
"#striplive.on{display:block}",
"#striplive canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
".sl-door{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;background:linear-gradient(160deg,rgba(23,30,52,.96),rgba(9,12,24,.97));border:1.5px solid #37c8ff;border-radius:14px;padding:11px 13px;cursor:pointer;touch-action:manipulation;font:inherit;box-shadow:0 0 12px rgba(55,200,255,.30)}",
".sl-door b{font-size:15.5px;font-style:italic;letter-spacing:.02em;color:#fff;white-space:nowrap}",
".sl-door span{font-size:11px;color:#9fb0c3;font-weight:700}",
".sl-door:active{transform:scale(.98)}",
"@media(orientation:landscape) and (max-height:520px){.sl-door{padding:7px 11px}.sl-door b{font-size:14.5px}.sl-door span{font-size:10px}}"
].join("\n");
var root=null, cv=null, ctx=null, doorBtn=null;
function buildDom(){
  if(!document.body) return;
  if(!root){
    var st=document.createElement("style"); st.id="striplive-css"; st.textContent=CSS; document.head.appendChild(st);
    root=document.createElement("div"); root.id="striplive"; root.setAttribute("aria-hidden","true");
    cv=document.createElement("canvas"); cv.id="striplive-cv";
    root.appendChild(cv); document.body.appendChild(root); ctx=cv.getContext("2d");
  }
  var doors=document.getElementById("hub-doors");
  if(doors&&!doorBtn){ doorBtn=document.createElement("button");
    doorBtn.type="button"; doorBtn.className="sl-door"; doorBtn.id="hub-striplive";
    doorBtn.innerHTML="<b>\u{1F4FA} STRIP LIVE</b><span>The strip, alive — leave it on</span>";
    doorBtn.addEventListener("click",function(){ enter("door"); });
    doors.appendChild(doorBtn); }
}

/* ---------- state ------------------------------------------------------ */
var on=false, raf=0, lastInput=Date.now(), enterAt=0, lastFrame=0, flickT=0, flick=1;
var lastDt=0.033;
var stats={frames:0,ms:0,maxMs:0,entered:0,lastEntry:""};
window.__striplive={isOn:function(){return on;},enter:function(){enter("api");},exit:function(){exitLive();},
  stats:function(){ return {on:on,frames:stats.frames,avgMs:stats.frames?+(stats.ms/Math.max(1,stats.frames)).toFixed(2):0,maxMs:+stats.maxMs.toFixed(2),entered:stats.entered,lastEntry:stats.lastEntry,venue:VENUE,drop:DROP?DROP.id:null,phase:CYC.phase,cycles:CYC.cycles,audio:AU.live,racers:CYC.racers.map(function(r){return r.car.id;})}; },
  cycle:function(){ return {phase:CYC.phase,t:+CYC.t.toFixed(2),nextIn:+CYC.nextIn.toFixed(1),cycles:CYC.cycles,lastET:CYC.lastET,racers:CYC.racers.map(function(r){ return {id:r.car.id,lane:r.lane,x:+r.x.toFixed(1),mph:+(r.v*2.23694).toFixed(1),launched:r.launched,done:r.done,et:r.et>0?+r.et.toFixed(3):null,eng:!!r.eng}; })}; }};

function introGone(){ var i=document.getElementById("intro");
  return !i||i.style.display==="none"||i.classList.contains("gone"); }
function blocked(){
  if(document.hidden) return true;
  if(!document.body) return true;
  if(document.body.getAttribute("data-arcade-screen")!=="home") return true;
  var cl=document.body.classList;
  if(cl.contains("race-live")||cl.contains("race-result")||cl.contains("race-finish-hold")||cl.contains("race-done")) return true;
  if(cl.contains("attract-on")) return true;
  var m=document.getElementById("car-modal"); if(m&&m.style.display&&m.style.display!=="none") return true;
  var ov=document.querySelector(".sp-overlay.open"); if(ov) return true; /* AR-C3: the arcade-pack overlays (credits roll, finale, ending, victory dance) are modal surfaces — the idle arm must never paint over them (z 30000 vs their 15000: a hands-off viewer lost the credits' last ~15 s and the whole finale at the 45 s arm, Cycle 3 conviction) */
  var co=document.getElementById("checkout-loading"); if(co&&!co.hidden) return true;
  if(!introGone()) return true;
  return false;
}

/* ---------- entry / exit ---------------------------------------------- */
var EXIT_EV=["pointerdown","touchstart","mousedown","keydown","wheel","touchmove"];
function swallow(e){ if(e){ try{e.preventDefault();}catch(_){} try{e.stopPropagation();}catch(_){}} exitLive(); }
function enter(how){
  if(on||blocked()) return;
  buildDom(); if(!root) return;
  loadScene();
  on=true; stats.entered++; stats.lastEntry=how; enterAt=performance.now(); lastFrame=0;
  try{ auArm(performance.now()/1000); }catch(e){}   /* v9927: the door click is a gesture — the venue may speak */
  root.classList.add("on"); document.body.classList.add("striplive-on");
  document.body.style.overflow="hidden";
  EXIT_EV.forEach(function(ev){ window.addEventListener(ev,swallow,{capture:true,passive:false}); });
  sizeCanvas(); raf=requestAnimationFrame(frame);
}
function exitLive(){
  if(!on) return;
  on=false; if(raf) cancelAnimationFrame(raf); raf=0;
  try{ auExit(); }catch(e){}
  try{ CYC.racers=[]; CYC.phase="quiet"; CYC.t=0; CYC.greenAt=-1; camSL.init=false; slGreenMs=-1; slLaunchT=-1; slFinishT=-1; slWin=null; }catch(e){}
  EXIT_EV.forEach(function(ev){ window.removeEventListener(ev,swallow,{capture:true,passive:false}); });
  if(root) root.classList.remove("on");
  if(document.body){ document.body.classList.remove("striplive-on"); document.body.style.overflow=""; }
  lastInput=Date.now(); /* the idle clock re-arms from the exit — never traps the player */
}
document.addEventListener("visibilitychange",function(){ if(document.hidden) exitLive(); });
window.addEventListener("resize",function(){ if(on) sizeCanvas(); });

/* idle attract: input + screen awareness, one cheap 500 ms tick */
["pointerdown","touchstart","mousedown","keydown","wheel","scroll","touchmove"].forEach(function(ev){
  window.addEventListener(ev,function(){ if(!on) lastInput=Date.now(); },{passive:true});
});
setInterval(function(){
  if(on) return;
  if(document.body&&document.body.getAttribute("data-arcade-screen")!=="home"){ lastInput=Date.now(); return; }
  if(Date.now()-lastInput>=IDLE_MS&&!blocked()) enter("idle");
},500);

/* ---------- canvas sizing (pixel-capped like the race scene) ---------- */
var W=0,H=0,DPR=1;
function sizeCanvas(){
  if(!cv) return;
  var w=window.innerWidth||1280, h=window.innerHeight||720;
  DPR=Math.max(1,Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1900000/Math.max(1,w*h))));
  cv.width=Math.round(w*DPR); cv.height=Math.round(h*DPR); W=w; H=h;
}

/* ---------- factors (Asset Life's own drivers, v9904) ------------------ */
function gustAt(t){ return Math.max(0,Math.min(1,0.5+0.5*Math.sin(t*0.23)+0.3*Math.sin(t*0.071+2))); }
/* v9989: flickAt + the diurnal wash are retired with the SL-only neon —
   the sign's flicker is the race's hashed _bbNeon now, and this surface
   no longer changes with the viewer's time of day (the race doesn't). */

/* ---------- the scene --------------------------------------------------- */
function frame(now){
  if(!on) return;
  raf=requestAnimationFrame(frame);
  /* controller = input (exit law) */
  try{ var gps=navigator.getGamepads?navigator.getGamepads():null;
    if(gps) for(var gi=0;gi<gps.length;gi++){ var gp=gps[gi]; if(!gp) continue;
      for(var b=0;b<gp.buttons.length;b++) if(gp.buttons[b]&&gp.buttons[b].pressed){ exitLive(); return; }
      for(var a=0;a<gp.axes.length;a++) if(Math.abs(gp.axes[a])>0.5){ exitLive(); return; } } }catch(e){}
  if(now-lastFrame<FPS_MS) return;
  var dtS=Math.min(0.1,Math.max(0.001,(now-lastFrame)/1000)); lastFrame=now; lastDt=dtS;
  try{ stepCycle(dtS); }catch(e){}
  try{ auArm(now/1000); }catch(e){}
  var t0=performance.now(); var built=draw(now/1000); var ms=performance.now()-t0;
  if(!built){ stats.frames++; stats.ms+=ms; if(ms>stats.maxMs) stats.maxMs=ms; } /* backdrop-build frames are one-off paints, not the running cost */
}
/* v9927: the flat parked-car draw is retired — cars are drawn only by
   drawRunCar (SpoolWheels.drawCar, the race view's composed renderer) */
function bulb(g,x,y,r,rgb,a){
  g.save();
  var gr=g.createRadialGradient(x,y,0,x,y,r*3.1);
  gr.addColorStop(0,"rgba("+rgb+","+(0.55*a).toFixed(3)+")"); gr.addColorStop(1,"rgba("+rgb+",0)");
  g.fillStyle=gr; g.beginPath(); g.arc(x,y,r*3.1,0,6.2832); g.fill();
  g.globalAlpha=0.35+0.65*a; g.fillStyle="rgb("+rgb+")";
  g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill(); g.restore();
}
/* ---------- v9989: THE SCENE IS THE RACE'S SCENE -----------------------
   Owner ruling Dec 27: "Strip live needs an update, match the actual
   strip exactly, the layout of the actual race is the better 1."
   This module no longer paints its own strip. Every layer comes from
   the race's own machinery through window.__spoolSceneKit (index.html):
   the shared star field and moon, the shared skyline tiles, terrain,
   festoon strings, the cast crowd driven by _crowdLife (fed this
   cycle's own launch/finish signals), fascia, fence, masts, the wall
   and asphalt bakes, and the one billboard — drawn by the race's own
   _drawBillboard at DIST+55 on the shared gap-scale mapping. Geometry
   comes from the shared _venueGeom; the cameras are drawScene's two
   mappings (gap scale for the world, fov/anchor for the car plane);
   the fit is the race's Barely-Fit law on the staged pair. What stays
   Strip Live's own: the cycle, the tree, K, the car draw feed, the
   voices. The old SL-only stack (plate backdrop bakes, its own star
   seed, its own neon, the swaying crowd band, the diurnal wash, the
   TV vignette, the old boards-by-the-line sign) is retired outright. */
var slGreenMs=-1, slLaunchT=-1, slFinishT=-1, slWin=null;
var camSL={anchor:0,sep:1,init:false};
function worldX(wx){ return camSL.anchor+(wx-(L0?L0.px:0))*camSL.sep; } /* the car plane (drawScene's X mapping) */
function gapX(L,wx){ return L.anchorCx+(wx-L.px)*L.gapScale; }        /* the world plane (drawScene's _worldX mapping) */
function slPhaseRace(){
  if(CYC.phase==="run"||CYC.phase==="coast") return "racing";
  if(CYC.phase==="clear") return "done";
  return "staging";
}
function slExcite(){ /* the race's _excite law on this cycle's own state */
  var e=0.25;
  if(CYC.phase==="run"||CYC.phase==="coast"){ e=0.55; if(slLaunchT>0&&(performance.now()/1000-slLaunchT)<1.2) e=1; }
  if(CYC.phase==="clear") e=0.85;
  return e;
}
function slFitBox(r,w){ /* drawScene's _fitBox, fed by the kit's shared sprite data */
  var KIT=window.__spoolSceneKit; if(!KIT) return null;
  var im=IMG["car-cy"+r.lane]; if(!ready(im)) return null;
  var iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height; if(!iw||!ih) return null;
  var sb=KIT.spriteBox[r.car.id]||[0,0,1,1], bw=Math.max(.01,sb[2]-sb[0]), bh=Math.max(.01,sb[3]-sb[1]);
  var P=window.__spoolPhys; if(!P) return null;
  var s=P.scaleOf(r.car), cap=(s.tall||P.clsOf(r.car)==="bike")?0.62:0.46;
  var h=Math.min(w*(ih*bh)/(iw*bw)*(KIT.scaleTrim[r.car.id]||1),w*cap);
  var pd=10;
  try{ var bf=(window.SpoolWheels&&SpoolWheels.bodyFactors)?SpoolWheels.bodyFactors({carId:r.car.id,cls:P.clsOf(r.car),wheelie:(P.machineProfile?P.machineProfile(r.car).wheelie:1),tire:{transfer:0.45,slip:0},accel:0,mph:0,shiftDrop:0}):null; if(bf) pd=Math.min(12,Math.max(0,bf.tgt)*1.15); }catch(e){}
  var th=pd*Math.PI/180, cs=Math.cos(th), sn=Math.sin(th);
  return {w:w*cs+h*sn, h:h*cs+w*sn+0.05*h, dh:h, dhRaw:w*(ih*bh)/(iw*bw)};
}
function slFrontOff(car,w){ /* drawScene's _frontOffPx: the front tire's offset from the draw centre (sideArt cars: nose right, no mirror) */
  var D=window.SpoolWheels&&window.SpoolWheels.DATA?window.SpoolWheels.DATA[car.id]:null;
  if(!D||!D.w||!D.w.length) return 0;
  var KIT=window.__spoolSceneKit, sb=(KIT&&KIT.spriteBox[car.id])||[0,0,1,1], bw=Math.max(.01,sb[2]-sb[0]), best=null;
  for(var i=0;i<D.w.length;i++){ var u=(D.w[i][0]-sb[0])/bw; if(best===null||u>best) best=u; }
  return (best-0.5)*w;
}
function computeLayout(){
  var KIT=window.__spoolSceneKit;
  var tall=H>W*0.72;
  var vg=KIT?KIT.venueGeom(W,H,tall):{bw0:(tall?Math.min(W*0.60,300):Math.min(W*0.40,380,H*1.02)),ppmF0:0,gapScale:10,anchorBase:W*(tall?0.44:0.36),skyEnd:H*(tall?0.24:0.28),crowdTop:H*(tall?0.185:0.23),barY:H*(tall?0.325:0.375),rivBase:H*(tall?0.575:0.610),youBase:H*(tall?0.83:0.888)};
  if(!KIT) vg.ppmF0=(vg.bw0/4.6)*0.93;
  var R=CYC.racers, inRunPh=(CYC.phase==="run"||CYC.phase==="coast"||CYC.phase==="clear");
  var px=(inRunPh&&R.length===2)?Math.max(0,R[1].x):0;   /* px is the near racer's travel, as P.x is the race's */
  /* the race's Barely-Fit law on the staged pair (v9936, shared formula + shared data) */
  var fitF=1, fitAnchor="", fitBind="", fbY=null, fbR=null;
  if(KIT&&R.length===2&&window.__spoolPhys){
    fbY=slFitBox(R[1],vg.bw0*window.__spoolPhys.scaleOf(R[1].car).disp);
    fbR=slFitBox(R[0],vg.bw0*window.__spoolPhys.scaleOf(R[0].car).disp*0.93);
    var yB=vg.youBase, rB=vg.rivBase, mT=H*0.0175, best=null;
    if(fbY){ var c1=0.965*W/fbY.w, c2=(yB-mT)/fbY.h; best=(c1<c2)?[c1,R[1].car.id,"width"]:[c2,R[1].car.id,"height"]; }
    if(fbR){ var c3=0.965*W/fbR.w, c4=(rB-mT)/fbR.h, bv=(c3<c4)?c3:c4, bb2=(c3<c4)?"width":"height";
      if(!best||bv<best[0]) best=[bv,R[0].car.id,bb2]; }
    if(best){ fitF=best[0]; fitAnchor=best[1]; fitBind=best[2]; }
  }
  var fitEase=(px<=0)?1:Math.max(0,1-px/30), fitA=fitF<1?fitF:1+(fitF-1)*fitEase;
  /* v10035 (P1): the lane-separation cap drawScene got in v10026, which this
     surface never received — Strip Live's drawRunCar draws the RAW sprite
     aspect (no scaleTrim, no class cap), so the cap height per car is
     max(dh, dhRaw): the near car's drawn roof may not cross the far lane's
     ground line (sep = yB-rB). GROW factors only, floor 0.95 — the exact
     law, constants and floor as drawScene's, so the two surfaces agree. */
  var laneCap=(fbY&&fbR)?(yB-rB)/Math.max(fbY.dh,fbY.dhRaw,fbR.dh,fbR.dhRaw):Infinity;
  if(fitA>1) fitA=Math.min(fitA,Math.max(laneCap,0.95));
  var ppmF=vg.ppmF0*fitA, bwA=vg.bw0*fitA;
  var dispY=1, dispR=1;
  if(R.length===2&&window.__spoolPhys){ try{ dispY=window.__spoolPhys.scaleOf(R[1].car).disp||1; dispR=window.__spoolPhys.scaleOf(R[0].car).disp||1; }catch(e){} }
  var youW=bwA*dispY, rivW=bwA*dispR*0.93;
  var stageShift=0;
  if(R.length===2){ var yOff=slFrontOff(R[1].car,youW), rOff=slFrontOff(R[0].car,rivW);
    stageShift=Math.max(0,yOff+youW/2+8-vg.anchorBase,rOff+rivW/2+8-vg.anchorBase); }
  var anchorCx=vg.anchorBase+stageShift*((px<=0)?1:Math.max(0,1-px/30));
  var midY=(vg.rivBase+vg.youBase)/2+H*0.012;
  var L={ tall:tall, skyEnd:vg.skyEnd, crowdTop:vg.crowdTop, barY:vg.barY, trackY:vg.barY+1.01*ppmF,
    ppmF:ppmF, ppmN:ppmF/0.93, gapScale:vg.gapScale, anchorBase:vg.anchorBase, anchorCx:anchorCx, stageShift:stageShift,
    rivBase:vg.rivBase, youBase:vg.youBase, farBase:vg.rivBase, nearBase:vg.youBase, midBase:midY,
    px:px, fitF:fitF, fitA:fitA, bwA:bwA, youW:youW, rivW:rivW };
  L.treeTop=midY-1.74*ppmF; L.poleW=Math.max(3,0.09*ppmF); /* v9989: the race's tree law (drawTree: treeH 1.83 m at ppmF, base at midY+0.05*th — the bulb stack spans 1.74 m and its foot lands on midY, exactly as the race's tree stands; the old SL 2.55 lift put the crown in the sky once the shared fit grew ppmF) */
  var SB=KIT?KIT.phys.SCALE_BIBLE.world:null;
  L.farPPM=SB?(ppmF/0.93)/SB.skylineFarDist:0; L.nearPPM=SB?(ppmF/0.93)/SB.skylineNearDist:0;
  /* the car camera: drawScene's fov + anchor law, driven by the near racer */
  var racingNow=(CYC.phase==="run"||CYC.phase==="coast");
  var lead=R.length?Math.max(R[0].x,R[1].x,0):0, leadCar=R.length?(R[0].x>=R[1].x?R[0]:R[1]):null;
  var mph=(racingNow&&R.length===2)?R[1].v*2.23694:0;
  var fov=86+Math.min(40,mph*0.25), ppm=W/fov;
  var stageOff=Math.min(Math.max(youW,rivW)*1.24/2+12,W*0.42);
  var anchorT=Math.max(stageOff,Math.min(0.34*W,stageOff+px*ppm*0.92));
  if(!camSL.init||!racingNow){ camSL.anchor=anchorT; camSL.init=true; }
  else camSL.anchor+=(anchorT-camSL.anchor)*(1-Math.exp(-Math.min(0.1,lastDt||0.033)*4.5));
  camSL.sep=ppm; camSL.lead=lead; camSL.mph=leadCar?leadCar.v*2.23694:0;
  L.lineX=anchorCx+(0-px)*vg.gapScale;
  window.__slFit={F:+fitF.toFixed(3),applied:+fitA.toFixed(3),laneCap:isFinite(laneCap)?+laneCap.toFixed(3):null,anchor:fitAnchor,bind:fitBind,shift:+stageShift.toFixed(1)};
  window.__slLayout={W:W,H:H,ppmF:+ppmF.toFixed(2),crowdTop:+L.crowdTop.toFixed(1),barY:+L.barY.toFixed(1),trackY:+L.trackY.toFixed(1),treeTop:+L.treeTop.toFixed(1),lineX:+L.lineX.toFixed(1),anchorCx:+anchorCx.toFixed(1),midBase:+midY.toFixed(1),youBase:+L.youBase.toFixed(1),rivBase:+L.rivBase.toFixed(1)};
  return L;
}
/* v9989 FERRIS WHEEL: the race's ONE BIG WHEEL law (drawScene v9986) —
   hub anchored at 36% of the frame, drifting only with the far plane
   (px*0.6, no wrap, so it can never repeat), scaled by the fit law so
   the whole disc stays in the sky; legs + hub under the turning group,
   gondolas counter-hung level, rim bulbs chasing on the wheel angle. */
function slFerris(L){
  var farPPM=L.farPPM; if(!(farPPM>0)) return null;
  /* v9992 HALF-WHEEL (owner Dec 27 11:39 — the race's amended law, shared): bigger, hub at the stands' roofline, top half only */
  var fRT=Math.min(L.crowdTop-H*0.025,W*0.34), fS=Math.max(0.2,Math.min(4.5,fRT/(15.5*farPPM)));
  var flS=farPPM/10.6667, fR=15.5*fS*farPPM;
  return { x:W*0.36-L.px*0.6, y:L.crowdTop+2+fR*0.04, R:fR,
           asc:flS*fS, ppm:fS*farPPM, ws:32.3438*fS*farPPM };
}
function drawFerrisGroup(g,hx,hy,_slA,now,REDUCED){
  var _slPhi=REDUCED?0:now*0.15708; window.__slFerrisPhi=_slPhi;
  var _slCols=["255,217,160","255,154,106","122,208,255","255,217,160","255,122,138","255,217,160"];
  var _slR=_slA.R, _slWs=_slA.ws;
  g.save(); g.globalAlpha=0.94; g.translate(hx,hy); g.rotate(_slPhi); g.drawImage(IMG.fwheel,-_slWs/2,-_slWs/2,_slWs,_slWs); g.restore();
  g.save(); g.globalAlpha=0.94;
  for(var _slGd=0;_slGd<10;_slGd++){ var _slGa=-(_slGd*0.62832+0.31)+_slPhi, _slGx=hx+Math.cos(_slGa)*_slR, _slGy=hy+Math.sin(_slGa)*_slR+1.15*_slA.ppm;
    g.drawImage(IMG.fgond,_slGx-1.125*_slA.ppm,_slGy-1.21875*_slA.ppm,2.25*_slA.ppm,2.4375*_slA.ppm); }
  g.restore();
  for(var _slBb=0;_slBb<28;_slBb++){ var _slBa=-(_slBb*0.22440)+_slPhi, _slBx=hx+Math.cos(_slBa)*_slR, _slBy=hy+Math.sin(_slBa)*_slR, _slBi=0.30+0.70*Math.pow(Math.max(0,Math.cos(_slBb*0.89760-_slPhi*3)),2), _slGr=g.createRadialGradient(_slBx,_slBy,0,_slBx,_slBy,Math.max(2.5,1.05*_slA.ppm));
    _slGr.addColorStop(0,"rgba("+_slCols[_slBb%6]+","+(_slBi*0.50).toFixed(3)+")"); _slGr.addColorStop(1,"rgba("+_slCols[_slBb%6]+",0)"); g.fillStyle=_slGr; g.beginPath(); g.arc(_slBx,_slBy,Math.max(2.5,1.05*_slA.ppm),0,7); g.fill(); }
}
function draw(now){
  var g=ctx; if(!g||!W) return false;
  var REDUCED=document.body.classList.contains("reduced-motion");
  var KIT=window.__spoolSceneKit;
  var L=computeLayout(); L0=L;
  var tall=L.tall, px=L.px, ppmF=L.ppmF, crowdTop=L.crowdTop, barY=L.barY, trackY=L.trackY;
  var SB=KIT?KIT.phys.SCALE_BIBLE.world:null;
  g.setTransform(DPR,0,0,DPR,0,0);
  /* the sky: the venue's own plate to the wall line (the race's rule —
     the city keeps the code sky; the fallback is the same gradient) */
  /* v9992 SKY PLATE REMOVED (owner ruling Dec 27 11:31 — the same ruling as the race surface): the sphere stack is the sky; every venue takes the code gradient. */
  var sky=g.createLinearGradient(0,0,0,L.skyEnd); sky.addColorStop(0,"#01030a"); sky.addColorStop(.55,"#071426"); sky.addColorStop(1,"#1a2c4c"); g.fillStyle=sky; g.fillRect(0,0,W,barY);
  /* the one sign's neon state — computed every frame, in frame or not,
     exactly as the race computes it (the surge fires on the green
     457 m from the board, as a real sign behaves) */
  var phaseR=slPhaseRace();
  var bbN=KIT?KIT.bbNeon(now,phaseR,slGreenMs,slFinishT):{i:0.86,chase:0};
  if(KIT) KIT.starField(g,W,L.skyEnd);       /* the STAR SPHERE, shared */
  if(KIT) KIT.moonDraw(g,W,H,now,px,DIST_M);
  if(KIT&&KIT.cloudDraw) KIT.cloudDraw(g,W,H,px); /* v9992: the clouds in the world sphere's upper inside, shared with the race */ /* the MOON, shared — anchored over the eighth-mile */
  /* the breathing horizon glow, the venue's own colour */
  var glowC=KIT?KIT.venueInfo[VENUE].glow:"70,110,190";
  var brA=0.05+0.04*Math.sin(now*0.16), brg=g.createRadialGradient(W*0.5,barY,10,W*0.5,barY,W*0.55);
  brg.addColorStop(0,"rgba("+glowC+","+brA.toFixed(3)+")"); brg.addColorStop(1,"rgba("+glowC+",0)");
  g.fillStyle=brg; g.fillRect(0,0,W,barY);
  /* the world sphere's lower half: the terrain shell behind the skyline */
  if(KIT&&KIT.bg3d.terrain&&SB){ var tPPM=(ppmF/0.93)/SB.skylineFarDist, tH=54*tPPM, tW=tH*15, tOff=-((px*0.35)%tW); if(tOff>0)tOff-=tW;
    g.save(); g.globalAlpha=0.97; for(var tx2=tOff;tx2<W;tx2+=tW) g.drawImage(KIT.bg3d.terrain,tx2,crowdTop+2-tH,tW,tH); g.restore(); }
  if(KIT&&KIT.ridgeDraw) KIT.ridgeDraw(g,W,px,crowdTop,ppmF); /* v9993: the desert ridge + Phoenix glow — world-sphere land, drawn with the terrain shell, shared with the race */
  /* the metric skyline rows, the one ferris wheel, the city's beacons */
  if(KIT&&SB){
    var ntF=KIT.skylineTile(true,L.farPPM), ntN=KIT.skylineTile(false,L.nearPPM);
    var par0=-((px*0.6)%ntF.width), par1=-((px*1.3)%ntN.width);
    for(var fx3=par0-ntF.width;fx3<W+ntF.width;fx3+=ntF.width) g.drawImage(ntF,fx3,crowdTop+2-ntF.height);
    if(VENUE==="fair"&&ready(IMG.fwheel)&&ready(IMG.fgond)&&ready(IMG.flegs)){ var _faL=slFerris(L);
      if(_faL){ g.save(); g.globalAlpha=0.94; g.drawImage(IMG.flegs,_faL.x-95.675*_faL.asc,_faL.y-17.29*_faL.asc,191*_faL.asc,514*_faL.asc); g.restore();
        drawFerrisGroup(g,_faL.x,_faL.y,_faL,now,REDUCED); } }
    if(VENUE==="city"){ var fbk=[[57.8,68,2.1,0],[102.8,80,1.6,2.2],[209.1,64,1.9,4.1],[299.5,84,2.4,1.2]];
      for(var fx4=par0-ntF.width;fx4<W+ntF.width;fx4+=ntF.width) for(var fb=0;fb<4;fb++){ var fbx=fx4+fbk[fb][0]*L.farPPM, fby=crowdTop-fbk[fb][1]*L.farPPM+1, fbg=g.createRadialGradient(fbx,fby,0,fbx,fby,6);
        fbg.addColorStop(0,"rgba(255,80,90,"+(0.22+0.55*Math.abs(Math.sin(now*fbk[fb][2]+fbk[fb][3])))+")"); fbg.addColorStop(1,"rgba(255,80,90,0)"); g.fillStyle=fbg; g.beginPath(); g.arc(fbx,fby,6,0,7); g.fill(); } }
    for(var bx=par1-ntN.width;bx<W+ntN.width;bx+=ntN.width) g.drawImage(ntN,bx,crowdTop+2-ntN.height);
    if(KIT.treeLineDraw) KIT.treeLineDraw(g,W,px,crowdTop,L.farPPM); /* v9993: the silhouette tree line behind the stands, shared with the race */
    if(VENUE==="city"){ for(var bx2=par1-ntN.width;bx2<W+ntN.width;bx2+=ntN.width){ var thB=(34+(KIT.bg3d.near?5.4:0))*L.nearPPM;
      var bc=g.createRadialGradient(bx2+22.9*L.nearPPM,crowdTop-thB-3,0,bx2+22.9*L.nearPPM,crowdTop-thB-3,6); bc.addColorStop(0,"rgba(255,80,90,"+(0.35+0.6*Math.abs(Math.sin(now*2.2+bx2)))+")"); bc.addColorStop(1,"rgba(255,80,90,0)"); g.fillStyle=bc; g.beginPath(); g.arc(bx2+22.9*L.nearPPM,crowdTop-thB-3,6,0,7); g.fill();
      var thB2=(30+(KIT.bg3d.near?5.4:0))*L.nearPPM, bc2=g.createRadialGradient(bx2+74.9*L.nearPPM,crowdTop-thB2-3,0,bx2+74.9*L.nearPPM,crowdTop-thB2-3,6); bc2.addColorStop(0,"rgba(255,80,90,"+(0.35+0.6*Math.abs(Math.sin(now*1.7+bx2*1.3)))+")"); bc2.addColorStop(1,"rgba(255,80,90,0)"); g.fillStyle=bc2; g.beginPath(); g.arc(bx2+74.9*L.nearPPM,crowdTop-thB2-3,6,0,7); g.fill();
      for(var wn=0;wn<46;wn++){ var wx2=bx2+(1+((wn*37)%106))*L.nearPPM, wy2=crowdTop-2-((wn*23)%30)*L.nearPPM; g.fillStyle=wn%5?"rgba(255,214,120,.8)":"rgba(140,220,255,.85)"; g.globalAlpha=.3+.65*Math.abs(Math.sin(wn*3.1+bx2+now*.6)); g.fillRect(wx2,wy2,0.75*L.nearPPM,L.nearPPM); } g.globalAlpha=1; } }
  }
  /* festoon strings: the shared bake + the travelling brightness wave */
  var gmS0=KIT?KIT.standGeom(W,H,tall,crowdTop,barY):null, ppmS0=gmS0?gmS0.tiers[0].hRef/1.76:20;
  if(KIT&&SB){ var strB=KIT.bakeStrings(W,H,tall,crowdTop,ppmS0); g.drawImage(strB.c,0,strB.top);
    g.save();
    var spW=SB.stringSpace*ppmS0, bsY=crowdTop-SB.stringAbove*ppmS0;
    for(var sw=0;sw<3;sw++){ for(var sb3=spW*0.5;sb3<W;sb3+=spW*3){ var wv=0.5+0.5*Math.sin(sb3*0.02-now*2.2+sw*1.3); if(wv<0.55) continue;
      var sby2=bsY+sw*SB.stringRowGap*ppmS0+Math.sin(sb3/W*Math.PI*3+sw)*SB.stringSag*ppmS0+2;
      var sg3=g.createRadialGradient(sb3,sby2,0,sb3,sby2,7); sg3.addColorStop(0,"rgba(255,230,160,"+(0.35*wv).toFixed(3)+")"); sg3.addColorStop(1,"rgba(255,230,160,0)"); g.fillStyle=sg3; g.beginPath(); g.arc(sb3,sby2,7,0,7); g.fill(); } }
    g.restore(); }
  /* the crowd: the race's driven life, stepped on this cycle's signals
     and drawn by the race's own two crowd hands */
  var excite=slExcite();
  if(KIT){ KIT.crowdLifeStep(now,phaseR,phaseR==="racing",{launchT:slLaunchT,finishT:slFinishT,boost:false,win:slWin});
    KIT.drawCastCrowd(g,W,H,tall,crowdTop,barY,trackY,px); }
  /* the fascia: a measured 0.30 m board at the stand plane */
  if(SB){ var fh=SB.fasciaH*ppmS0, fasc=g.createLinearGradient(0,crowdTop-fh,0,crowdTop+1); fasc.addColorStop(0,"#1a2438"); fasc.addColorStop(.45,"#0d1322"); fasc.addColorStop(1,"#04060c");
    g.fillStyle=fasc; g.fillRect(0,crowdTop-fh,W,fh+1); g.fillStyle="rgba(205,225,250,.42)"; g.fillRect(0,crowdTop-fh,W,Math.max(1,fh*0.2)); g.fillStyle="rgba(245,184,65,.32)"; g.fillRect(0,crowdTop-fh*0.28,W,1); g.fillStyle="rgba(0,0,0,.5)"; g.fillRect(0,crowdTop,W,1.6);
    if(slFinishT>0&&(now-slFinishT)<0.5){ g.fillStyle="rgba(245,184,65,"+(0.5*(1-(now-slFinishT)*2)).toFixed(3)+")"; g.fillRect(0,crowdTop-fh*0.28-1,W,2.4); } }
  /* the fence: a measured 1.1 m of mesh, scrolling at the wall's rate */
  if(SB){ g.strokeStyle="rgba(195,212,232,.13)"; g.lineWidth=1;
    for(var fn=0;fn<5;fn++){ var fwY=barY-6-fn*((SB.fenceH*ppmF-8)/4); g.beginPath(); g.moveTo(0,fwY); g.lineTo(W,fwY); g.stroke(); }
    var fOff=-((px*11)%(SB.fencePost*ppmF)); g.fillStyle="rgba(195,212,232,.16)";
    for(var fp=fOff;fp<W+SB.fencePost*ppmF;fp+=SB.fencePost*ppmF) g.fillRect(fp,barY-SB.fenceH*ppmF,1.6,SB.fenceH*ppmF); }
  /* phone lights + light sticks ride the crowd's excitement, as staged */
  if(SB&&!REDUCED){ var phr=SB.phoneGlowR*ppmS0;
    for(var ph=0;ph<54;ph++){ var phx=((ph*47.3)%W), phy=crowdTop+6+((ph*31)%Math.max(10,barY-crowdTop-12)), phg=g.createRadialGradient(phx,phy,0,phx,phy,phr);
      phg.addColorStop(0,"rgba(225,242,255,"+((0.22+0.55*Math.abs(Math.sin(now*1.7+ph*2.3)))*(0.55+0.6*excite)).toFixed(3)+")"); phg.addColorStop(1,"rgba(225,242,255,0)"); g.fillStyle=phg; g.beginPath(); g.arc(phx,phy,phr,0,7); g.fill(); }
    var lgr=SB.stickGlowR*ppmS0, lstk=SB.stickLen*ppmS0;
    for(var ls=0;ls<64;ls++){ var lx2=((ls*61.7)%W), ly2=crowdTop+8+((ls*29)%Math.max(10,barY-crowdTop-14))+Math.sin(now*6+ls)*(0.07*ppmS0)*(0.6+0.7*excite);
      var lsc=ls%4===0?"255,46,166":(ls%3?"120,220,255":"255,190,80");
      var lsg=g.createRadialGradient(lx2+1,ly2+3,.5,lx2+1,ly2+3,lgr); lsg.addColorStop(0,"rgba("+lsc+","+((0.55*(0.6+0.55*excite)).toFixed(3))+")"); lsg.addColorStop(1,"rgba("+lsc+",0)"); g.fillStyle=lsg; g.beginPath(); g.arc(lx2+1,ly2+3,lgr,0,7); g.fill();
      g.fillStyle="rgba("+lsc+",.9)"; g.beginPath(); g.ellipse(lx2+1,ly2+3,Math.max(0.7,lstk*0.18),lstk/2,0,0,7); g.fill(); } }
  if(KIT) KIT.drawCrowdReact(g,W,H,tall,crowdTop,barY,px,now,excite);
  /* floodlight masts + beams: beam strength from airborne smoke x speed */
  var smoke=0; if(CYC.racers.length===2){ smoke=Math.max((window.__fxYou&&window.__fxYou.smoke)||0,(window.__fxRiv&&window.__fxRiv.smoke)||0); }
  var beamA=Math.min(1.15,0.62+0.5*smoke+0.18*Math.min(1,camSL.mph/220));
  var par2=-((px*7)%340);
  if(KIT&&SB){ var gmS=KIT.standGeom(W,H,tall,crowdTop,barY), ppmS=gmS.tiers[0].hRef/1.76;
    var mCrossY=barY-24.4*ppmS, mFixTop=mCrossY-0.125*ppmS-0.55*ppmS, fy=mCrossY-0.40*ppmS;
    var beamSlice=function(fx,t0,t1,a){ var y0=fy+(H-fy)*t0, y1=fy+(H-fy)*t1; g.fillStyle="rgba(255,244,205,"+a.toFixed(3)+")"; g.beginPath(); g.moveTo(fx-14-56*t0,y0); g.lineTo(fx+14+136*t0,y0); g.lineTo(fx+14+136*t1,y1); g.lineTo(fx-14-56*t1,y1); g.closePath(); g.fill(); };
    for(var fx=par2-340;fx<W+340;fx+=340){
      if(KIT.bg3d.mast){ var mw=11.94*ppmS, mh=27.87*ppmS; g.drawImage(KIT.bg3d.mast,fx-mw/2,barY-0.9125*mh,mw,mh); }
      else { g.fillStyle="#202b42"; g.beginPath(); g.moveTo(fx-0.275*ppmS,barY); g.lineTo(fx+0.275*ppmS,barY); g.lineTo(fx+0.15*ppmS,mCrossY); g.lineTo(fx-0.15*ppmS,mCrossY); g.closePath(); g.fill();
        g.strokeStyle="#5a6c8c"; g.lineWidth=Math.max(0.8,0.07*ppmS); g.beginPath(); g.moveTo(fx-0.20*ppmS,barY-1); g.lineTo(fx-0.11*ppmS,mCrossY); g.stroke();
        g.fillStyle="#141a28"; g.fillRect(fx-0.90*ppmS,mCrossY-0.125*ppmS,1.80*ppmS,0.25*ppmS);
        g.fillStyle="rgba(205,225,250,.35)"; g.fillRect(fx-0.90*ppmS,mCrossY-0.125*ppmS,1.80*ppmS,Math.max(0.7,0.05*ppmS));
        for(var fc2=0;fc2<4;fc2++){ var lxp=fx+(fc2-1.5)*0.45*ppmS; g.fillStyle="#1a2233"; g.fillRect(lxp-0.225*ppmS,mFixTop,0.45*ppmS,0.55*ppmS); g.fillStyle="rgba(255,242,200,.92)"; g.fillRect(lxp-0.16*ppmS,mFixTop+0.55*ppmS*0.42,0.32*ppmS,0.55*ppmS*0.44); } }
      beamSlice(fx,0,.22,0.10*beamA); beamSlice(fx,.22,.45,0.075*beamA); beamSlice(fx,.45,.68,0.052*beamA); beamSlice(fx,.68,.86,0.034*beamA); beamSlice(fx,.86,1,0.020*beamA);
      var flg=g.createRadialGradient(fx,fy,1,fx,fy,30); flg.addColorStop(0,"rgba(255,248,226,"+(0.85*Math.min(1,0.7+0.3*beamA)).toFixed(3)+")"); flg.addColorStop(.35,"rgba(255,244,205,.28)"); flg.addColorStop(1,"rgba(255,244,205,0)"); g.fillStyle=flg; g.beginPath(); g.arc(fx,fy,30,0,7); g.fill();
      var fls=g.createLinearGradient(fx-38,fy,fx+38,fy); fls.addColorStop(0,"rgba(255,244,205,0)"); fls.addColorStop(.5,"rgba(255,244,205,.30)"); fls.addColorStop(1,"rgba(255,244,205,0)"); g.strokeStyle=fls; g.lineWidth=1.4; g.beginPath(); g.moveTo(fx-38,fy); g.lineTo(fx+38,fy); g.stroke(); }
    if(barY-fy>24){ for(var bm=0;bm<14;bm++){ var bmx=(((bm*197.3-px*7)%(W+40))+(W+40))%(W+40)-20, bmy=fy+((bm*67+now*(4+(bm%4)*2))%(barY-fy));
      g.fillStyle="rgba(255,246,214,"+(0.13*beamA).toFixed(3)+")"; g.beginPath(); g.arc(bmx,bmy,1.2,0,7); g.fill(); } }
  }
  /* the barrier wall: the shared bake, scrolling at the wall's own rate */
  if(KIT){ var bh=trackY-barY, segW=tall?150:190, woff=-((px*11)%(segW*2)), wtile=KIT.bakeWallTile(segW,bh);
    for(var sx=woff-segW*2;sx<W+segW;sx+=segW*2) g.drawImage(wtile,sx,barY); }
  /* the asphalt: the shared bake, then its light fall + wear */
  if(KIT) g.drawImage(KIT.bakeAsphalt(W,H,tall,trackY,L.rivBase,L.youBase),0,trackY);
  for(var fxp=par2-340;fxp<W+340;fxp+=340){ var poolY=trackY+(H-trackY)*0.14;
    g.fillStyle="rgba(255,244,205,"+(0.045*beamA).toFixed(3)+")"; g.beginPath(); g.ellipse(fxp,poolY,196,16,0,0,7); g.fill(); /* v9993: the cone's wide skirt, the race's own pool spread */
    g.fillStyle="rgba(255,244,205,"+(0.075*beamA).toFixed(3)+")"; g.beginPath(); g.ellipse(fxp,poolY,128,11,0,0,7); g.fill();
    g.fillStyle="rgba(255,248,226,"+(0.085*beamA).toFixed(3)+")"; g.beginPath(); g.ellipse(fxp,poolY,66,6,0,0,7); g.fill(); }
  var po=-((px*13)%260);
  for(var pxx=po-260;pxx<W+260;pxx+=260){ var pgy=trackY+(H-trackY)*.42, pg2=g.createRadialGradient(pxx+90,pgy,4,pxx+90,pgy,74);
    pg2.addColorStop(0,"rgba(0,0,0,.20)"); pg2.addColorStop(.7,"rgba(0,0,0,.12)"); pg2.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=pg2; g.beginPath(); g.ellipse(pxx+90,pgy,74,9,0,0,7); g.fill();
    var bi=Math.round((pxx+px*13)/260),h1=(((bi*2654435761)>>>0)%1000)/1000,h2=(((bi*2246822519+1013904223)>>>0)%1000)/1000,h3=(((bi*3266489917+2654435761)>>>0)%1000)/1000,th=H-trackY; g.fillStyle="rgba(170,210,255,"+(0.028+0.038*h3).toFixed(3)+")"; g.fillRect(pxx+18+Math.round(h1*44),trackY+8+h2*th*0.30,3,th*(0.34+0.26*h1)); g.fillRect(pxx+158+Math.round(h2*48),trackY+8+h1*th*0.34,2,th*(0.30+0.26*h3)); } /* v10033 CENSUS FIX (Addendum 10 claim 3): same broken-streak treatment as the main race — the uniform full-height rects read as tile seams */
  /* speed streaks: the pair's real velocity, the race's shutter law */
  var sv=(CYC.racers.length===2&&(CYC.phase==="run"||CYC.phase==="coast"))?Math.max(CYC.racers[0].v,CYC.racers[1].v):0;
  var sLen=sv*13/48, sA=Math.max(0,Math.min(1,(sv-3)/42))*0.16*(REDUCED?0.45:1);
  if(sA>0.004){ for(var si2=0;si2<7;si2++){ var sxx=(((si2*173.3-px*13)%(W+240))+(W+240))%(W+240)-120, syy=trackY+(H-trackY)*(0.30+0.62*((si2*0.618)%1));
    var sgr=g.createLinearGradient(sxx,0,sxx+sLen,0); sgr.addColorStop(0,"rgba(190,215,255,0)"); sgr.addColorStop(0.5,"rgba(190,215,255,"+sA.toFixed(3)+")"); sgr.addColorStop(1,"rgba(190,215,255,0)");
    g.fillStyle=sgr; g.fillRect(sxx,syy,Math.max(1,sLen),2); } }
  /* v10033 CENSUS FIX (Addendum 10 claim 4): the line bars paint in the track pass, BEFORE the pair, the tree and K (the main race's order) — the start bar used to cross K's arm/leg/shoe and the finish stripe painted over both cars */
  /* the start line, on the gap plane like every world object */
  var startX=gapX(L,0);
  if(startX>-60&&startX<W+60){ g.fillStyle="rgba(255,255,255,.92)"; g.fillRect(startX,trackY,4,H-trackY); g.fillStyle="#37d67a"; g.fillRect(startX-2,trackY,8,5); }
  /* the finish stripe at the quarter, on the same plane */
  var finX=gapX(L,DIST_M);
  if(finX>-80&&finX<W+80){ var cw2=Math.max(6,L.gapScale*1.1);
    for(var fy2=trackY,row=0;fy2<H;fy2+=cw2,row++) for(var fxx=0;fxx<2;fxx++){ if((row+fxx)%2===0){ g.fillStyle="rgba(240,244,248,.45)"; g.fillRect(finX+fxx*cw2,fy2,cw2,Math.min(cw2,H-fy2)); } } }
  /* the pair + the tree + K, in the race's lane-depth order */
  if(CYC.racers.length===2) drawRunCar(g,CYC.racers[0],L);
  g.fillStyle="#0b0e14"; g.fillRect(L.lineX-L.poleW/2,L.treeTop,L.poleW,L.midBase-L.treeTop+4);
  g.fillStyle="#11141d"; g.fillRect(L.lineX-0.30*L.ppmF,L.treeTop,0.60*L.ppmF,0.10*L.ppmF);
  drawTreeLayer(g,now,L,REDUCED);
  drawKLayer(g,now,L,REDUCED,false);
  if(CYC.racers.length===2) drawRunCar(g,CYC.racers[1],L);
  /* distance cones along the lane divider, on the car plane */
  g.fillStyle="rgba(255,120,40,.85)";
  for(var cm=30.48;cm<DIST_M;cm+=30.48){ var cxp=worldX(cm); if(cxp<-20||cxp>W+20) continue;
    g.beginPath(); g.moveTo(cxp,L.midBase-7); g.lineTo(cxp+4,L.midBase); g.lineTo(cxp-4,L.midBase); g.closePath(); g.fill(); }
  /* THE BILLBOARD — the venue's ONE sign, drawn by the race's own hand
     at DIST+55 on the gap plane: the pair runs toward it through the
     traps and passes it exactly once per run */
  if(KIT){ var bbX=gapX(L,DIST_M+55);
    if(bbX>-360&&bbX<W+360) KIT.drawBillboard(g,bbX,ppmF,trackY,bbN,DIST_M+55); }
  return false;
}
/* the tree's bulbs + pennant at a given line x, from a bulb state —
   the pole itself is backdrop in the quiet strip and world-locked
   furniture in the running strip; the bulbs are alive in both */
function drawTreeAt(g,now,L,tx,ts,REDUCED){
  var ppmF=L.ppmF, treeTop=L.treeTop, poleW=L.poleW;
  var br=Math.max(2.2,0.075*ppmF);
  var bx1=tx-0.11*ppmF, bx2=tx+0.11*ppmF, by=treeTop+0.24*ppmF, bs=0.30*ppmF;
  bulb(g,bx1,by,br,"255,240,200",ts.stage?1:0.12); bulb(g,bx2,by,br,"255,240,200",ts.stage?1:0.12);
  bulb(g,bx1,by+bs,br,"255,176,32",ts.a1?1:0.12); bulb(g,bx2,by+bs,br,"255,176,32",ts.a1?1:0.12);
  bulb(g,bx1,by+2*bs,br,"255,176,32",ts.a2?1:0.12); bulb(g,bx2,by+2*bs,br,"255,176,32",ts.a2?1:0.12);
  bulb(g,bx1,by+3*bs,br,"255,176,32",ts.a3?1:0.12); bulb(g,bx2,by+3*bs,br,"255,176,32",ts.a3?1:0.12);
  bulb(g,tx,by+4*bs,br*1.15,"64,255,120",ts.grn?1:0.12);
  bulb(g,tx,by+5*bs,br*1.15,"255,64,64",ts.red?1:0.12);
  /* a pennant on the tree, moving with the venue's wind (gust factor) */
  var gust=gustAt(now);
  var fw=0.34*ppmF, fh2=0.13*ppmF, wave=REDUCED?0:Math.sin(now*6.0)*(0.10+0.30*gust)*fh2;
  g.fillStyle="#ff1e8a"; g.beginPath();
  g.moveTo(tx+poleW/2,treeTop+2); g.quadraticCurveTo(tx+poleW/2+fw*0.55,treeTop+2+wave,tx+poleW/2+fw,treeTop+2+wave*1.4);
  g.quadraticCurveTo(tx+poleW/2+fw*0.55,treeTop+2+fh2*0.6,tx+poleW/2,treeTop+fh2); g.closePath(); g.fill();
}
function idleTreeState(now){
  var cyc=now%8;
  return { stage:true, a1:cyc>2.0&&cyc<5.3, a2:cyc>2.7&&cyc<5.3, a3:cyc>3.4&&cyc<5.3,
           grn:cyc>=4.1&&cyc<5.3, red:cyc>=6.5 };
}
function drawTreeLayer(g,now,L,REDUCED){
  var ts=treeState()||idleTreeState(now);
  drawTreeAt(g,now,L,L.lineX,ts,REDUCED);
}
/* K at her post — soul.js's beat map drives her through a pair's whole
   visit; at rest she rides the same unstaged-time stare the race
   staging uses. Her post is a world position (POST_X): the line in the
   quiet strip, worldX(POST_X) in the running strip. */
function drawKLayer(g,now,L,REDUCED,inRun){
  var pose=kPose();
  if(!pose){ var unstagedS=(performance.now()-enterAt)/1000; pose=unstagedS>25?"stare":"idle"; }
  var kim=IMG["k-"+pose], reg=K_REG[pose];
  if(!ready(kim)){ load("k-"+pose,"art/crew-crowd/k-pose-"+pose+".webp?v=9962"); kim=IMG["k-"+pose]; }
  if(ready(kim)&&reg){ var kh=K_H*L.ppmF, sc=kh/reg.span, dw=reg.w*sc, dh=reg.h*sc;
    var centreX=L.anchorCx+(POST_X-L.px)*L.gapScale; /* her post is a world position: the race's _worldX(POST_X), in every phase */
    var kx=centreX-reg.cx*sc, feetY=L.midBase+kh*0.05, dy=feetY-reg.feetY*sc;
    g.fillStyle="rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(centreX,feetY+1,Math.max(3,kh*0.16),Math.max(1.2,kh*0.018),0,0,6.2832); g.fill();
    g.drawImage(kim,kx,dy,dw,dh); }
}
/* ================= v9927: THE CYCLE — no parked cars, ever ==============
   The strip runs exhibition pairs on the game's own machinery: each racer
   is stepped with physics.js's accelAt + driveStep (the same calls
   stepRacer makes), gears from gearAt, tire state from tireState, and the
   cars are drawn by SpoolWheels.drawCar with the race view's own state
   feed. A pair rolls in from the return road, stages at the tree, launches
   on the lights, runs the full quarter, coasts out, and the strip returns
   to empty. Between pairs the strip just lives. REDUCED: no cycles at
   all — the empty living strip only. */
var DIST_M=402.336;                              /* the quarter, in metres */
var CYC={ phase:"quiet", t:0, nextIn:5, racers:[], greenAt:-1, anchorX:0, cycles:0, lastET:{} };
var rngS=(Date.now()%2147483646)+1;
function rng(){ rngS=(rngS*16807)%2147483647; return (rngS-1)/2147483646; }
function pickPair(){
  if(POOL.length<2) return null;
  var near=null, far=null, guard=0;
  /* the Daily Drop car runs the near lane about half the time — it is
     still today's drop, it just never sits parked any more */
  if(DROP&&rng()<0.5) near=DROP;
  while(!near&&guard++<40){ var c=POOL[Math.floor(rng()*POOL.length)]; if(c) near=c; }
  guard=0;
  while(!far&&guard++<60){ var d=POOL[Math.floor(rng()*POOL.length)]; if(d&&near&&d.id!==near.id) far=d; }
  if(!near||!far) return null;
  return [far,near];                             /* [far lane, near lane] */
}
function mkRacer(car,lane,seed){
  var P=window.__spoolPhys; if(!P||!car) return null;
  var prof=P.machineProfile?P.machineProfile(car):P.profile(car);
  var cap=(car.top||150)*0.44704;
  var A0=P.solveA0(car.zero,car.top,prof);
  var n=(prof&&prof.gears)||6;
  var ceil=P.gearCeilings(P.quarterTrap(car.zero,car.top,car),car.top,n);
  var drv=null;
  try{ drv=P.driveNew(car,{gears:n,ceilMph:ceil,capMs:cap,tauC:Math.max(0.3,Math.min(1.4,((prof&&prof.launchTau)||0.3)*2))}); }catch(e){}
  load("car-cy"+lane,car.sideArt);
  return { car:car, lane:lane, prof:prof, cap:cap, A0:A0, gears:n, drv:drv,
    skill:0.965+rng()*0.06, react:0.09+rng()*0.24, seed:seed,
    x:-52-lane*7, v:0, launched:false, done:false, et:-1, tL:0, gear:0,
    tire:null, a:0, shiftT:-9, shiftDrop:0, lastGear:0, tach:0.08, alpha:1 };
}
function startCycle(){
  var pair=pickPair(); if(!pair){ CYC.nextIn=20; return; }
  CYC.racers=[mkRacer(pair[0],0,rng()*10),mkRacer(pair[1],1,rng()*10)];
  if(!CYC.racers[0]||!CYC.racers[1]){ CYC.racers=[]; CYC.nextIn=20; return; }
  CYC.phase="rollin"; CYC.t=0; CYC.greenAt=-1;
  slGreenMs=-1; slLaunchT=-1; slFinishT=-1; slWin=null; /* the crowd's + sign's signal line resets with the pair */
  engStartFor(CYC.racers[0]); engStartFor(CYC.racers[1]);
}
function endCycle(){
  CYC.racers.forEach(function(r){ engStopFor(r); });
  CYC.racers=[]; CYC.phase="quiet"; CYC.t=0; CYC.greenAt=-1;
  CYC.nextIn=PIN?(4+rng()*3):(36+rng()*24);      /* a pair every ~60-90 s */
  CYC.cycles++;
}
function stepRacerSL(r,dt){
  var P=window.__spoolPhys; if(!P) return;
  /* substep at the sim's own 240 Hz, exactly like the race integrator */
  var steps=Math.max(1,Math.ceil(dt/(1/240))), h=dt/steps;
  for(var i=0;i<steps;i++){
    if(r.launched&&!r.done){
      /* under power until the stripe, in EVERY phase — the coast phase
         changes the camera, not the race: a trailer still finishes */
      r.tL+=h;
      var gear=P.gearAt(r.v,r.cap,r.prof);
      var tire=P.tireState(r.car,r.prof,r.v,r.A0/(1+r.v/((r.prof&&r.prof.vk)||26)),0.74);
      var a=P.accelAt(r.A0,r.v,r.prof,r.cap,{tL:r.tL,gear:gear,gears:r.gears,car:r.car,heat01:0.74});
      r.a=a; r.gear=gear; r.tire=tire;
      r.v+=a*r.skill*h; if(r.v>r.cap) r.v=r.cap; if(r.v<0) r.v=0;
      r.x+=r.v*h;
      if(r.drv){ try{ P.driveStep(r.drv,{v:r.v,tL:r.tL,t:CYC.tAbs,gear:gear,tire:tire,demand01:Math.max(0,Math.min(1.2,a/Math.max(1,r.A0)))},h); }catch(e){} }
      if(r.x>=DIST_M){ r.done=true; r.et=r.tL; CYC.lastET[r.car.id]=+r.et.toFixed(3); if(slFinishT<0){ slFinishT=performance.now()/1000; slWin=(r.lane===1); } }
    } else if(!r.launched){
      /* staged at the beam: the drivetrain idles, the tire sits loaded */
      r.tire=P.tireState(r.car,r.prof,0,r.A0,0.74);
      if(r.drv){ try{ P.driveStep(r.drv,{v:0,tL:0,t:CYC.tAbs,gear:0,tire:r.tire,demand01:0.12},h); }catch(e){} }
    } else {
      /* done (stripe crossed, ET banked): coasting out on brakes + drag */
      var a2=-(2.6+r.v*0.022); r.a=a2; r.v=Math.max(0,r.v+a2*h); r.x+=r.v*h;
      r.gear=P.gearAt(r.v,r.cap,r.prof);
      r.tire=P.tireState(r.car,r.prof,r.v,0,0.74);
      if(r.drv){ try{ P.driveStep(r.drv,{v:r.v,tL:r.tL,t:CYC.tAbs,gear:r.gear,tire:r.tire,demand01:0},h); }catch(e){} }
    }
  }
  /* tach truth: the drivetrain state's own needle when it runs */
  var nt=(r.drv&&typeof r.drv.tach==="number")?r.drv.tach:null;
  if(nt!==null) r.tach=nt;
  if(r.gear!==r.lastGear){ if(r.launched){ r.shiftT=CYC.tAbs; r.shiftDrop=0.35; } r.lastGear=r.gear; }
}
function stepCycle(dt){
  CYC.tAbs=(CYC.tAbs||0)+dt; CYC.t+=dt;
  var RED=document.body&&document.body.classList.contains("reduced-motion");
  if(RED){ if(CYC.phase!=="quiet") endCycle(); return; }
  if(CYC.phase==="quiet"){
    if(CYC.t>=CYC.nextIn) startCycle();
    return;
  }
  var R=CYC.racers; if(R.length<2){ endCycle(); return; }
  if(CYC.phase==="rollin"){
    var allIn=true;
    R.forEach(function(r){
      if(r.x<0){
        allIn=false;
        var dist=-r.x, tgt=Math.min(10,Math.max(0.9,dist*1.05));
        var dv=tgt-r.v, mx=5.5*dt;
        r.v+=Math.max(-mx,Math.min(mx,dv)); r.x+=r.v*dt;
        if(r.x>-0.9) r.x=Math.min(0,r.x);        /* creep the last metre */
        if(r.x>=0||dist<0.03){ r.x=0; r.v=0; }
        r.tire=window.__spoolPhys?window.__spoolPhys.tireState(r.car,r.prof,r.v,r.A0/(1+r.v/26),0.74):null;
        if(r.drv){ try{ window.__spoolPhys.driveStep(r.drv,{v:r.v,tL:0,t:CYC.tAbs,gear:window.__spoolPhys.gearAt(r.v,r.cap,r.prof),tire:r.tire,demand01:0.25},dt); }catch(e){} }
        r.tach=0.10+Math.min(0.2,r.v*0.03);
      }
    });
    if(allIn||CYC.t>12){ R.forEach(function(r){ r.x=0; r.v=0; }); CYC.phase="settle"; CYC.t=0; }
  }
  else if(CYC.phase==="settle"){ if(CYC.t>1.25){ CYC.phase="tree"; CYC.t=0; } }
  else if(CYC.phase==="tree"){
    if(CYC.t>=1.9){
      CYC.greenAt=CYC.tAbs; slGreenMs=performance.now(); CYC.phase="run"; CYC.t=0;
      try{ auSwell(); }catch(e){}
    }
  }
  else if(CYC.phase==="run"){
    var doneBefore=(R[0].done?1:0)+(R[1].done?1:0);
    R.forEach(function(r){
      if(!r.launched&&CYC.tAbs-CYC.greenAt>=r.react){ r.launched=true; r.tL=0; if(slLaunchT<0) slLaunchT=performance.now()/1000; }
      stepRacerSL(r,dt);
    });
    var doneNow=(R[0].done?1:0)+(R[1].done?1:0);
    if(R[0].done&&R[1].done) slWin=(R[1].et<=R[0].et); /* both banked: the ETs, not the step order, name the winner */
    if(doneNow>doneBefore){ try{ auSwell(); }catch(e){} }   /* the stripe gets its roar */
    var lead=Math.max(R[0].x,R[1].x);
    if((R[0].done&&R[1].done)||lead>DIST_M+80||CYC.t>40){ CYC.phase="coast"; CYC.t=0; }
  }
  else if(CYC.phase==="coast"){
    R.forEach(function(r){ stepRacerSL(r,dt); });
    var lead2=Math.max(R[0].x,R[1].x);
    if(lead2>DIST_M+230||(R[0].done&&R[1].done&&CYC.t>3.2)||CYC.t>11){ CYC.phase="clear"; CYC.t=0; }
  }
  else if(CYC.phase==="clear"){
    /* the pair is off-frame rolling out, but the machinery still steps:
       a trailer crosses the stripe and banks its ET during clear */
    R.forEach(function(r){ stepRacerSL(r,dt); });
    if(CYC.t>1.4) endCycle();
  }
  /* engine voices follow the machinery, every phase — the LIVE list,
     never this frame's stale capture: the clear phase's endCycle()
     empties CYC.racers, and following the stale array past it
     resurrected the pair's just-stopped voices (v9929 leak fix —
     the guard in engFollow is the second lock on the same door) */
  CYC.racers.forEach(function(r){ engFollow(r,dt); });
}
/* tree programme by phase — the idle 8 s breathing lives in draw() for
   the quiet strip; once a pair is in, the tree works for real */
function treeState(){
  if(CYC.phase==="rollin") return {stage:CYC.racers.length&&CYC.racers[0].x>=-0.01&&CYC.racers[1].x>=-0.01};
  if(CYC.phase==="settle") return {stage:true};
  if(CYC.phase==="tree"){ var t=CYC.t;
    return {stage:true, a1:t>=0.4, a2:t>=0.9, a3:t>=1.4, grn:false}; }
  if(CYC.phase==="run"||CYC.phase==="coast") return {stage:true, a1:true, a2:true, a3:true, grn:true};
  return null;
}
function kPose(){
  if(CYC.phase==="rollin") return "stare";
  if(CYC.phase==="settle") return "ready";
  if(CYC.phase==="tree") return "wave";
  if(CYC.phase==="run"){ var ga=CYC.tAbs-CYC.greenAt;
    if(ga<0.55) return "green"; if(ga<2.1) return "flourish"; return "idle"; }
  return null;                                   /* quiet/coast: at-rest law */
}

var L0=null;                                     /* last frame's layout (the car plane's px lives here) */
function frontCxFrac(car){
  var D=window.SpoolWheels&&window.SpoolWheels.DATA&&window.SpoolWheels.DATA[car.id];
  if(!D||!D.w||!D.w.length) return -1;
  var KIT=window.__spoolSceneKit, sb=(KIT&&KIT.spriteBox[car.id])||[0,0,1,1], bw=Math.max(.01,sb[2]-sb[0]), mx=-1;
  for(var i=0;i<D.w.length;i++){ if(typeof D.w[i][0]==="number"){ var u=(D.w[i][0]-sb[0])/bw; if(u>mx) mx=u; } }
  return mx;                                     /* sprite fraction of the front tire centre, mapped through the shared SPRITE_BOX (the race's _frontOffPx law) */
}

function drawRunCar(g,r,L){
  var car=r.car, im=IMG["car-cy"+r.lane];
  if(!ready(im)) { if(car.sideArt) load("car-cy"+r.lane,car.sideArt); return; }
  /* v10014 (Cycle 2 verification): the race's own baked sprite box is the
     PRIMARY source — read it FIRST. The old order called contentBox()
     (a runtime canvas re-measure) before this override and returned early
     when it failed, so wherever getImageData is unavailable (a tainted
     canvas: file:// rig contexts, any cross-origin sprite) the car was
     never drawn at all even though its baked box was on hand. contentBox
     is now only the fallback for a car with no baked box. On the live
     https origin the final box is byte-identical to before (the override
     always won there); only the failure path changes. */
  var KITB=window.__spoolSceneKit, box=null;
  if(KITB&&KITB.spriteBox&&KITB.spriteBox[car.id]){ var sbB=KITB.spriteBox[car.id]; box={l:sbB[0],t:sbB[1],r:sbB[2],b:sbB[3]}; } /* the race's own sprite box, not a re-measure */
  if(!box){ box=contentBox(im); if(!box) return; }
  var iw=im.naturalWidth, ih=im.naturalHeight;
  var ppm=r.lane?L.ppmN:L.ppmF, base=r.lane?L.nearBase:L.farBase;
  var disp=1; try{ disp=window.__spoolPhys.scaleOf(car).disp||1; }catch(e){}
  var cw=4.6*ppm*disp, ch=cw*((box.b-box.t)*ih)/Math.max(1,(box.r-box.l)*iw); /* v9989: the race's widths — near = 4.6 x ppmN, far = 4.6 x ppmF (the old extra 0.93 far shrink is gone) */
  var inRun=(CYC.phase==="run"||CYC.phase==="coast");
  /* the physics point is the FRONT TIRE at the beam (the race's own
     timing): the nose sits (box.r - fc) of the sprite ahead of it */
  var fc=frontCxFrac(car);
  var behind=(fc>=0)?((box.r-fc)/Math.max(0.05,(box.r-box.l)))*cw:(cw*0.5);
  var noseX=worldX(r.x)+behind; /* one car plane in every phase (drawScene's X mapping): the front tire sits at worldX(r.x) */
  var cx=noseX-cw/2;
  var mph=r.v*2.23694;
  var st={ mph:mph, burnout:false, tire:r.tire,
    slip:(r.launched&&(CYC.tAbs-CYC.greenAt-r.react)<1.1)?Math.max(0,1-((CYC.tAbs-CYC.greenAt-r.react)/1.1)):0,
    nitro:false, dt:Math.min(0.05,lastDt||0.033), mirror:false, lane:r.lane?"you":"riv",
    reduced:document.body.classList.contains("reduced-motion"),
    brake:CYC.phase==="coast", launchAge:r.launched?(CYC.tAbs-CYC.greenAt-r.react):9,
    shiftAge:Math.max(0,CYC.tAbs-r.shiftT), shiftPerfect:false, shiftGood:false,
    rpmPct:Math.max(0,Math.min(1,r.tach)), throttle:r.tire?Math.max(0,Math.min(1,r.tire.ratio)):0.3,
    heat01:0.74, nosFlow:0, shiftSeverity:0, accel:r.a,
    wheelie:r.prof?r.prof.wheelie:1, cls:window.__spoolPhys.clsOf(car), shiftDrop:(CYC.tAbs-r.shiftT<0.34)?r.shiftDrop:0,
    dmg:0, noseDir:1 };
  g.save();
  g.fillStyle="rgba(5,6,8,.55)"; g.beginPath();
  g.ellipse(cx,base+3,cw*0.44,Math.max(2,ch*0.05),0,0,6.2832); g.fill();
  /* v9948 (fix list item 2): the broad ellipse alone left staged cars
     reading pasted on — no weight at the contact line. A tight AO core
     now sits directly under the chassis (darkest at the ground line,
     feathering up) plus a darker core ellipse, the same two-layer read
     the race view's _drawSide carries. Ground only — the parked sprite
     itself stays untouched, per the parked law. */
  var _aog=g.createLinearGradient(0,base-1,0,base+6);
  _aog.addColorStop(0,"rgba(0,0,0,0.42)"); _aog.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=_aog; g.fillRect(cx-cw*0.47,base-1,cw*0.94,7);
  g.fillStyle="rgba(0,0,0,.40)"; g.beginPath();
  g.ellipse(cx,base+2,cw*0.36,Math.max(1.5,ch*0.028),0,0,6.2832); g.fill();
  var KITS=window.__spoolSceneKit; if(KITS&&KITS.carSheen) KITS.carSheen(g,cx,base,cw,0.9); /* v9993: the floodlight sheen pooling around the car, the race's own hand */
  g.translate(cx,base);
  var composed=false;
  if(window.SpoolWheels&&window.SpoolWheels.drawCar){
    try{ composed=window.SpoolWheels.drawCar(g,car,cw,ch,[box.l,box.t,box.r,box.b],st,iw,ih,im); }catch(e){ composed=false; }
  }
  if(!composed){ g.drawImage(im,box.l*iw,box.t*ih,(box.r-box.l)*iw,(box.b-box.t)*ih,-cw/2,-ch,cw,ch); }
  g.restore();
}

/* ================= v9927 SOUND — the venue, audible ====================
   Strip Live shipped silent by design; the owner's Dec 24 rebuild verdict
   supersedes that. The ambience is not rebuilt here — it is the game's
   OWN, reached through its public surface: __spoolRaceAudio.unlock()
   runs the internal actx(), which starts the Spool City bed (v9904),
   whose heartbeat runs Asset Life's assetAudioPulse (wind / crowd
   murmur / sign hum / ferris hum + venue one-shots) on the shared race
   context. The STRIP LIVE door click unlocks it like every game button;
   an idle entry after earlier play finds it running; a cold idle entry
   leaves it suspended under the browser's autoplay law, and any touch
   exits Strip Live anyway. Mute is the game's own switch, read through
   __spoolRaceAudio.state() (localStorage spoolclub_muted as fallback).
   What this module adds is the one thing the beds don't have: the pair's
   engines — one voice per racer in engInit's architecture (oscillator
   stack + drive curve + exhaust noise), firing frequency from the car's
   real tach (the drivetrain state's own needle), archetype flags from
   engArchetype's own ladder (mirrored below — the originals are private
   to the race's IIFE), on a context of this module's own (the pattern
   crowdRoar already uses), panned by screen position, gained by lane
   plane. On exit only these voices stop; the beds belong to the game
   and persist exactly as they do across a race. A voice lives and
   dies WITH its racer's cycle membership (v9929): endCycle stops the
   pair's voices, and no code path may follow or restart a voice for
   a racer no longer in CYC.racers — the quiet strip is engine-silent. */
var AU={ ctx:null, live:false, armT:0 };
function raceState(){ try{ return window.__spoolRaceAudio?window.__spoolRaceAudio.state():null; }catch(e){ return null; } }
function auMuted(){ var st=raceState(); if(st) return !!st.muted;
  try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
function auArm(now){
  if(now-AU.armT>1.5){ AU.armT=now;
    if(!auMuted()){ try{ if(window.__spoolRaceAudio) window.__spoolRaceAudio.unlock(); }catch(e){}
      try{ if(window.__spoolUnlockAudio) window.__spoolUnlockAudio(); }catch(e){} }
    if(!AU.ctx){ try{ AU.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ AU.ctx=null; } }
    if(AU.ctx&&AU.ctx.state==="suspended"){ try{ var p=AU.ctx.resume(); if(p&&p.catch)p.catch(function(){}); }catch(e){} }
  }
  var was=AU.live;
  AU.live=!!(AU.ctx&&AU.ctx.state==="running"&&!auMuted());
  if(!AU.live&&was) CYC.racers.forEach(function(r){ engStopFor(r,true); });
  return AU.live;
}
function auExit(){ CYC.racers.forEach(function(r){ engStopFor(r,true); }); AU.live=false; }
function auSwell(){ /* crowdSwell's own recipe, on this module's context */
  if(!AU.live||!AU.ctx||auMuted()) return; var c=AU.ctx;
  try{ var dur=2.4, buf=c.createBuffer(1,Math.floor(c.sampleRate*dur),c.sampleRate), d=buf.getChannelData(0);
    for(var i=0;i<d.length;i++){ var t=i/d.length; d[i]=(Math.random()*2-1)*Math.sin(Math.PI*t); }
    var src=c.createBufferSource(); src.buffer=buf;
    var f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=700; f.Q.value=0.5;
    var g=c.createGain(); g.gain.value=0.05; src.connect(f); f.connect(g); g.connect(c.destination); src.start();
  }catch(e){}
}
/* engArchetype's ladder + the staging flag rules, mirrored (the
   originals are private to the race's IIFE; the data is the cars' own) */
function engCyl(e){ if(/rotary|wankel|rotor/.test(e)) return 6; /* v9936 mirror: rotor joins the test (cosmo) */ if(/w12/.test(e)) return 12;
  if(/v12|flat-12|f12/.test(e)) return 12; if(/v10/.test(e)) return 10; if(/v8/.test(e)) return 8;
  if(/flat-6|flat 6|boxer|v6|straight-6|inline-6|i6/.test(e)) return 6;
  if(/v5|inline-5|i5/.test(e)) return 5; if(/v4|flat-4|inline-4|i4|turbo-4/.test(e)) return 4; return 8; }
function engArchFor(car){
  var e=String(car.engine||"").toLowerCase(), cyl=engCyl(e), cls="car";
  try{ cls=window.__spoolPhys.clsOf(car); }catch(_){}
  var deep=!!car.monster;
  if(cls==="topfuel"){ deep=true; cyl=8; }
  else if(cls==="kart"||cls==="absurd") cyl=2;
  else if(cls==="bike") cyl=4;
  else if(cls==="rocket"||cls==="chariot"||cls==="hover") cyl=12;
  else if(cls==="boat"||cls==="rig"||cls==="truck"||cls==="train") deep=true;
  var air=(cls==="hover"||cls==="boat"||cls==="rocket"||cls==="chariot"||cls==="train");
  var ev=(/electric|motor|thruster/.test(e)||!!car.thruster)&&!air;
  return {cyl:cyl, ev:ev, air:air, deep:deep, fmt:(cyl===12&&!deep&&!ev&&!air)}; /* v9936 mirror: the formant class gate, same as index */
}
function engCurve(k){ var n=256, curve=new Float32Array(n);
  for(var i=0;i<n;i++){ var x=i/(n-1)*2-1; curve[i]=(1+k)*x/(1+k*Math.abs(x)); } return curve; }
/* ---------- engine voices: one per racer, engInit's architecture ------ */

/* v9939 mirror: turbo spool + pops + crank gate (same constants as
   index.html's ENG_TRB; gear whine is index-only — this module has no
   trustworthy wheel-speed signal, r.v is a cycle-animation velocity) */
var TRB_PAT_S=[0.85,1.15,0.70,1.30];
var TRB_EXOTIC8_S=["f40","f488","f8","m720","overboost","sf90","p1","jesko","venomf5","saleens7tt","vector","callaway","gto288"];
function trbHashS(n){ var h=Math.sin(n*127.1)*43758.5453; return h-Math.floor(h); }
function engTrbParamsS(car,arch){
  if(!car||arch.ev||arch.air) return null;
  var e=String(car.engine||"").toLowerCase(), id=car.id||"";
  var cls="car"; try{ cls=window.__spoolPhys.clsOf(car); }catch(_){}
  var cyl=arch.cyl, deep=!!arch.deep, rotary=/rotary|wankel|rotor/.test(e);
  var archN="Default";
  if(rotary) archN="Rotary";
  else if(/boxer|flat-4|flat four/.test(e)||id==="legacyb4") archN="Boxer";
  else if(cyl===10||cyl===12) archN="V10/V12";
  else if(cyl===8){ if(deep||cls==="topfuel"||cls==="rig"||cls==="truck"||cls==="train"||cls==="boat") archN="Drag-Pro";
    else if(TRB_EXOTIC8_S.indexOf(id)>=0) archN="Modern Exotic V8";
    else if(cls==="formula") archN="Track/GT"; else archN="Classic Muscle"; }
  else if(cls==="formula"||/sequential/.test(e)) archN="Track/GT";
  else if(/turbo/.test(e)) archN="JDM/Euro Turbo";
  var crank="even", cam="stock", exh="sport";
  if(rotary){ crank="none"; cam="race_chop"; exh="open"; }
  else if(archN==="Boxer"){ crank="boxer"; cam="stock"; }
  else if(archN==="Classic Muscle"){ crank="cross_plane"; cam="street"; exh="open"; }
  else if(archN==="Drag-Pro"){ crank="cross_plane"; cam="race_chop"; exh="open"; }
  else if(archN==="Modern Exotic V8"){ crank="flat_plane"; cam="street"; }
  else if(archN==="Track/GT"){ crank=(cyl===8)?"flat_plane":"even"; cam="race_chop"; exh="open"; }
  else if(archN==="V10/V12"){ cam="street"; }
  if(/flat-plane|flat plane/.test(e)) crank="flat_plane";
  if(/cross-plane|cross plane/.test(e)) crank="cross_plane";
  if(/straight pipe|open header|side pipe|sidepipe|long-tube|long tube/.test(e)) exh="open";
  if(/muffled|silencer/.test(e)) exh="muffled";
  if(id==="bentley") exh="muffled";
  if((crank==="cross_plane"||crank==="flat_plane")&&cyl!==8) crank="even";
  if(/plasma/.test(e)){ crank="even"; cam="stock"; }
  var LOPE={"none":0,"stock":0.15,"street":0.35,"race_chop":0.8,"ported":0.7};
  var out={turbo:false,cls:"NONE",tau:0.4,thr:3400,wbase:600,wtop:3600,bov:"NONE",bovDur:0,pop:"NONE",
    crank:crank,lope:LOPE[cam]||0.15,fade:(deep||cls==="topfuel"||cls==="drag")?2800:((archN==="Classic Muscle"||archN==="Drag-Pro")?2600:(archN==="Modern Exotic V8"?2200:2400)),
    exh:exh,boost:0,tL:-1,pLd:0.75,burbT:0,bovArmT:0,duckT:0,cy:0};
  if(!/turbo/.test(e)) return out;
  var dm=e.match(/(\d+(?:\.\d+)?)\s*l\b/), dc=e.match(/(\d{3,4})\s*cc/);
  var disp=dm?parseFloat(dm[1]):(dc?parseInt(dc[1])/1000:0);
  var seq=/sequential/.test(e), comp=/compound/.test(e), k;
  if(comp) k="BIG"; else if(disp>0) k=disp<=3.05?"QUICK":(disp<=4.45?"MID":"BIG");
  else if(cls==="kart"||cls==="absurd"||cls==="bike") k="QUICK";
  else if(deep||cls==="drag"||cls==="topfuel") k="BIG"; else k="MID";
  if(k==="QUICK"){ out.tau=disp>0?Math.min(0.25,0.18+0.07*(disp/3.05)):0.21; out.thr=2200; out.wbase=650; out.wtop=3000; }
  else if(k==="MID"){ out.tau=disp>0?Math.min(0.45,0.35+0.10*((disp-3.05)/1.4)):0.40; out.thr=3400; out.wbase=600; out.wtop=3600; }
  else { out.tau=disp>0?Math.min(0.85,0.60+0.25*((disp-4.45)/2.6)):0.72; out.thr=4500; out.wbase=550; out.wtop=4300; }
  if(seq) out.tau*=0.9;
  var bov;
  if(id==="bentley") bov="RECIRC";
  else if(seq||comp) bov="FLUTTER";
  else if(k==="BIG") bov=(deep||cls==="drag"||cls==="topfuel")?"FLUTTER":"ATMOS";
  else if(k==="MID") bov="ATMOS"; else bov="RECIRC";
  out.turbo=true; out.cls=k; out.bov=bov;
  out.bovDur={"RECIRC":215,"ATMOS":170,"FLUTTER":325}[bov];
  out.pop=deep?"DEEP":(rotary?"ROTARY":"STD");
  if(id==="overboost"){ /* v9995 r8 mirror: Overboost's own recipe — same
     overrides, same derivations as index.html's engTrbParams (sill
     side-pipes -> exh open; 319 hp/L -> race_chop lope; twin per-bank
     turbos -> tau 0.34 + the lagged twin whine pair; boost demand ->
     wtop 4300; paired wastegate dumps -> the driven wg layer) */
    out.exh="open"; out.lope=0.8; out.tau=0.34; out.wtop=4300;
    out.twin=true; out.wg=true; out.boost2=0; out.wgS=0; }
  return out;
}
function trbBurstS(e2,peak,dur,f0,f1,att,delay,vol){
  if(!AU.ctx||auMuted()) return; var c=AU.ctx;
  try{ var t=c.currentTime+(delay||0);
   var src=c.createBufferSource(); src.buffer=e2.noise.buffer;
   var f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=0.9;
   f.frequency.setValueAtTime(f0,t); if(f1&&f1!==f0) f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);
   var g=c.createGain(); g.gain.setValueAtTime(0.0001,t);
   g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak*vol),t+(att||0.004));
   g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
   src.connect(f); f.connect(g); if(e2.pan){ g.connect(e2.pan); } else g.connect(c.destination);
   src.start(t); src.stop(t+dur+0.05);
  }catch(_){}
}
function trbPopS(e2,peak,vol){
  trbBurstS(e2,peak,0.07,900,300,0.003,0,vol);
  if(!AU.ctx) return; var c=AU.ctx;
  try{ var t=c.currentTime, o=c.createOscillator(), g=c.createGain();
   o.type="sine"; o.frequency.setValueAtTime(115,t); o.frequency.exponentialRampToValueAtTime(52,t+0.06);
   g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak*0.7*vol),t+0.005);
   g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);
   o.connect(g); if(e2.pan){ g.connect(e2.pan); } else g.connect(c.destination); o.start(t); o.stop(t+0.1);
  }catch(_){}
}
function engTrbTickS(r,p,ldIn){
  var e2=r.eng; if(!e2||!e2.trb) return; var T=e2.trb, c=AU.ctx; if(!c) return;
  var t=c.currentTime, A=e2.arch;
  if(T.tL<0){ T.tL=t; T.pLd=ldIn; return; }
  var dt=Math.min(0.1,Math.max(0.001,t-T.tL)); T.tL=t;
  var rpm=A.deep?700+p*5500:900+p*7500;
  var fire=rpm/60*(A.cyl||8)/2;
  var dLd=(ldIn-T.pLd)/Math.max(dt,0.008); T.pLd=ldIn;
  var laneG=r.lane?1:0.55, stateG=(CYC.phase==="rollin")?0.4:((CYC.phase==="settle"||CYC.phase==="tree")?0.85:1);
  var vol=laneG*stateG;
  if(T.turbo){
   var gate=Math.max(0,Math.min(1,(rpm-T.thr)/Math.max(1,5200-T.thr)));
   var tgt=ldIn*gate;
   T.boost+=(tgt-T.boost)*(dt/Math.max(0.05,T.tau)); T.boost=Math.max(0,Math.min(1,T.boost));
   if(T.twin){ T.boost2+=(tgt-T.boost2)*(dt/Math.max(0.05,T.tau*1.18)); T.boost2=Math.max(0,Math.min(1,T.boost2)); }
   if(T.wg){ var wgTgtS=(T.boost>0.85&&ldIn>0.9)?(T.boost-0.85)/0.15:0; T.wgS+=(wgTgtS-T.wgS)*(dt/0.09); T.wgS=Math.max(0,Math.min(1,T.wgS)); }
   if(T.boost>0.30&&dLd<-2.4&&ldIn<0.30&&t>T.bovArmT){
    var b=T.boost, dur=T.bovDur/1000;
    if(T.bov==="RECIRC") trbBurstS(e2,0.11*b,dur,1250,680,0.015,0,vol);
    else if(T.bov==="ATMOS"){ trbBurstS(e2,0.13*b,dur,2500,900,0.004,0,vol);
     try{ var o=c.createOscillator(), g=c.createGain();
      o.type="sine"; o.frequency.setValueAtTime(2350,t); o.frequency.exponentialRampToValueAtTime(1050,t+0.16);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.05*b*vol,t+0.006);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.17);
      o.connect(g); if(e2.pan){ g.connect(e2.pan); } else g.connect(c.destination); o.start(t); o.stop(t+0.2); }catch(_){} }
    else if(T.bov==="FLUTTER"){ var n=Math.max(5,Math.round(dur*45)), pk=0.15*b;
     for(var k2=0;k2<n;k2++) trbBurstS(e2,pk*(1-k2/n)*(0.8+0.4*trbHashS(k2*3+1)),0.035,1500,800,0.002,k2/45,vol); }
    T.duckT=t+0.12; T.boost*=0.25; T.bovArmT=t+0.35;
   }
   var exhMul=T.exh==="open"?1.3:(T.exh==="muffled"?0.65:1);
   if(ldIn<0.18&&p>0.30&&T.boost>0.08&&t>=T.burbT){
    trbPopS(e2,(0.09+0.10*T.boost)*exhMul*(T.pop==="DEEP"?1.3:1)*(0.75+0.5*trbHashS(T.cy*7+1)),vol);
    T.duckT=t+0.12; T.burbT=t+(2+3*trbHashS(T.cy*13+5))/Math.max(20,fire); T.cy++;
   }
   var wf=T.wbase+(T.wtop-T.wbase)*Math.pow(T.boost,1.25);
   var duck=(t<T.duckT)?0.6:((ldIn>0.9)?0.75:1);
   if(A.fmt){ /* osc3 driven from boost in the FMT branch below */ }
   else if(e2.tw1){ e2.tw1.frequency.setTargetAtTime(wf,t,0.03);
    if(e2.tw2) e2.tw2.frequency.setTargetAtTime(wf*1.5,t,0.03);
    if(e2.twg) e2.twg.gain.setTargetAtTime((T.twin?0.040:0.055)*Math.pow(T.boost,1.6)*duck*vol,t,0.04); }
   if(e2.tng) e2.tng.gain.setTargetAtTime(0.05*T.boost*Math.max(0.15,ldIn)*duck*vol,t,0.05);
   if(e2.tnf) e2.tnf.frequency.setTargetAtTime(700+1800*T.boost,t,0.06);
   if(T.twin&&e2.tw3){ var wf2S=T.wbase+(T.wtop-T.wbase)*Math.pow(T.boost2,1.25);
    e2.tw3.frequency.setTargetAtTime(wf2S*1.007,t,0.03);
    if(e2.tw4) e2.tw4.frequency.setTargetAtTime(wf2S*1.5*1.007,t,0.03);
    if(e2.twg2) e2.twg2.gain.setTargetAtTime(0.020*Math.pow(T.boost2,1.6)*duck*vol,t,0.04); }
   if(T.wg&&e2.wgg) { e2.wgg.gain.setTargetAtTime(0.038*T.wgS*duck*vol,t,0.03);
    if(e2.wgf) e2.wgf.frequency.setTargetAtTime(1800+2400*T.wgS,t,0.03); }
  }
  if(e2.crkSrc&&e2.crkG){
   var idleR=A.deep?700:900;
   var lopeW=Math.max(0,Math.min(1,1-(rpm-idleR)/Math.max(1,T.fade-idleR)));
   var rate=e2.crkSrc._dur*Math.max(8,fire)/8; /* v9995 r8: the Dec 26 v9981 AUDIO FIX (crank rate inverted) reached index.html only — this mirror still ran the inverted form, so cross-plane voices in the venue slowed as revs rose. Now identical to index: one pattern loop spans exactly 8 firings at every speed. */
   rate*=1+0.05*T.lope*lopeW*(trbHashS(Math.floor(t*2.7)*3+1)-0.5)*2;
   e2.crkSrc.playbackRate.setTargetAtTime(rate,t,0.03);
   T.ph=(T.ph||0)+fire*dt;
   e2.crkG.gain.setTargetAtTime(((T.crank==="cross_plane"?0.85:0)+T.lope*lopeW*0.45)*(0.85+0.3*trbHashS(Math.floor(T.ph)*5+2)),t,0.05);
  }
}
function engStartFor(r){
  if(!r||r.eng||!AU.live||!AU.ctx) return;
  var c=AU.ctx;
  if(!AU.bus){ try{ AU.bus=c.createDynamicsCompressor(); AU.bus.threshold.value=-9; AU.bus.knee.value=18; AU.bus.ratio.value=12; AU.bus.attack.value=0.002; AU.bus.release.value=0.18; AU.bus.connect(c.destination); }catch(_){ AU.bus=null; } } /* v9995 r8: the Dec 26 v9981 engine-bus compressor reached index.html only — venue voices summed straight to the destination with no peak protection. Same constants as index's engBus; every voice route below lands on it. */
  try{
    var arch=engArchFor(r.car);
    var o1=c.createOscillator(); o1.type=(arch.ev||arch.air)?"sine":"sawtooth";
    var o2=c.createOscillator(); o2.type=(arch.ev||arch.air)?"sine":"square";
    var o3=c.createOscillator(); o3.type=(arch.ev||arch.air||arch.fmt)?"sine":"sawtooth";
    var flt=c.createBiquadFilter(); flt.type="lowpass"; flt.frequency.value=arch.deep?420:900; flt.Q.value=2;
    var sh=c.createWaveShaper(); sh.curve=engCurve(2);
    var g=c.createGain(); g.gain.value=0;
    var g3=c.createGain(); g3.gain.value=0.35;
    o1.connect(flt); o2.connect(flt); o3.connect(g3); g3.connect(flt);
    var form=null, hp=null;
    if(arch.fmt){ form=c.createBiquadFilter(); form.type="peaking"; form.frequency.value=320; form.Q.value=1.1; form.gain.value=4;
      hp=c.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=32; hp.Q.value=0.707;
      flt.connect(form); form.connect(sh); sh.connect(hp); var exhS=c.createBiquadFilter(); exhS.type="lowpass"; exhS.frequency.value=4500; exhS.Q.value=0.4; hp.connect(exhS); exhS.connect(g); hp=exhS; }
    else { flt.connect(sh); sh.connect(g); }
    var pan=(typeof c.createStereoPanner==="function")?c.createStereoPanner():null;
    if(pan){ g.connect(pan); pan.connect(AU.bus||c.destination); } else g.connect(AU.bus||c.destination);
    var nb=c.createBuffer(1,c.sampleRate,c.sampleRate), nd=nb.getChannelData(0);
    for(var i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    var ns=c.createBufferSource(); ns.buffer=nb; ns.loop=true;
    var nf=c.createBiquadFilter(); nf.type="bandpass"; nf.frequency.value=600; nf.Q.value=0.8;
    var ng=c.createGain(); ng.gain.value=0;
    ns.connect(nf); nf.connect(ng); if(pan){ ng.connect(pan); } else ng.connect(AU.bus||c.destination);
    o1.start(); o2.start(); o3.start(); ns.start();

    /* v9939 layers for this racer (params from the car's own spec) */
    var trbP=null; try{ trbP=engTrbParamsS(r.car,arch); }catch(_){}
    var tw1=null,tw2=null,twg=null,twlp=null,tns=null,tnf=null,tng=null,crkS=null,crkGS=null,tw3=null,tw4=null,twg2=null,twlp2=null,wgs=null,wgf=null,wgg=null;
    if(trbP){
      if(arch.fmt){ /* the exhaust LP rides the hp slot (chain edit above) */
        try{ if(hp) hp.frequency.value=(trbP.exh==="muffled")?2500:((trbP.exh==="open")?7000:4500); }catch(_){}
      }
      if(trbP.turbo){
        tns=c.createBufferSource(); tns.buffer=nb; tns.loop=true;
        tnf=c.createBiquadFilter(); tnf.type="bandpass"; tnf.frequency.value=900; tnf.Q.value=0.7;
        tng=c.createGain(); tng.gain.value=0;
        tns.connect(tnf); tnf.connect(tng); if(pan){ tng.connect(pan); } else tng.connect(AU.bus||c.destination); tns.start();
        if(!arch.fmt){ tw1=c.createOscillator(); tw1.type="sine"; tw1.frequency.value=trbP.wbase;
          tw2=c.createOscillator(); tw2.type="sine"; tw2.frequency.value=trbP.wbase*1.5;
          twg=c.createGain(); twg.gain.value=0;
          twlp=c.createBiquadFilter(); twlp.type="lowpass"; twlp.frequency.value=6500; twlp.Q.value=0.5;
          tw1.connect(twg); tw2.connect(twg); twg.connect(twlp); if(pan){ twlp.connect(pan); } else twlp.connect(AU.bus||c.destination);
          tw1.start(); tw2.start(); }
        if(trbP.twin){ tw3=c.createOscillator(); tw3.type="sine"; tw3.frequency.value=trbP.wbase*1.007;
          tw4=c.createOscillator(); tw4.type="sine"; tw4.frequency.value=trbP.wbase*1.5*1.007;
          twg2=c.createGain(); twg2.gain.value=0;
          twlp2=c.createBiquadFilter(); twlp2.type="lowpass"; twlp2.frequency.value=6500; twlp2.Q.value=0.5;
          tw3.connect(twg2); tw4.connect(twg2); twg2.connect(twlp2); if(pan){ twlp2.connect(pan); } else twlp2.connect(AU.bus||c.destination);
          tw3.start(); tw4.start(); }
        if(trbP.wg){ wgs=c.createBufferSource(); wgs.buffer=nb; wgs.loop=true;
          wgf=c.createBiquadFilter(); wgf.type="bandpass"; wgf.frequency.value=1800; wgf.Q.value=1.1;
          wgg=c.createGain(); wgg.gain.value=0;
          wgs.connect(wgf); wgf.connect(wgg); if(pan){ wgg.connect(pan); } else wgg.connect(AU.bus||c.destination); wgs.start(); }
      }
      if(trbP.crank==="cross_plane"||trbP.lope>=0.45){
        var patS=(trbP.crank==="cross_plane")?TRB_PAT_S:null;
        var blenS=2048, bufS=c.createBuffer(1,blenS,c.sampleRate), bdS=bufS.getChannelData(0), segS=blenS/8;
        for(var biS=0;biS<blenS;biS++){ var stS=patS?patS[Math.floor(biS/segS)%4]:(1+(trbHashS(Math.floor(biS/segS)*3+2)-0.5)*1.1*trbP.lope);
          var phS=(biS%segS)/segS; bdS[biS]=0.7*(stS-1)*(0.82+0.18*Math.min(1,phS*6)); }
        crkS=c.createBufferSource(); crkS.buffer=bufS; crkS.loop=true; crkS._dur=blenS/c.sampleRate;
        crkGS=c.createGain(); crkGS.gain.value=0;
        crkS.connect(crkGS); crkGS.connect(g.gain); crkS.start();
      }
    }
    r.eng={o1:o1,o2:o2,o3:o3,flt:flt,gain:g,pan:pan,noise:ns,nflt:nf,ngain:ng,arch:arch,form:form,hp:hp,g3:g3,ph:0,jcy:-1,jdet:0,jamp:1,tlast:-1,loadS:0.75,trb:trbP,tw1:tw1,tw2:tw2,twg:twg,twlp:twlp,tns:tns,tnf:tnf,tng:tng,crkSrc:crkS,crkG:crkGS,tw3:tw3,tw4:tw4,twg2:twg2,twlp2:twlp2,wgs:wgs,wgf:wgf,wgg:wgg}; /* v9936: FMT nodes + jitter/load state ride the voice; v9939: trb layers ride too */
  }catch(e){ r.eng=null; }
}
function engStopFor(r,hard){
  if(!r||!r.eng) return; var e=r.eng; r.eng=null;
  try{ var t=AU.ctx?AU.ctx.currentTime:0;
    e.gain.gain.setTargetAtTime(0.0001,t,hard?0.03:0.10); if(e.ngain) e.ngain.gain.setTargetAtTime(0.0001,t,0.08);
    if(e.twg) try{ e.twg.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.tng) try{ e.tng.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.crkG) try{ e.crkG.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.twg2) try{ e.twg2.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.wgg) try{ e.wgg.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    setTimeout(function(){ try{e.o1.stop();}catch(_){} try{e.o2.stop();}catch(_){} try{e.o3.stop();}catch(_){} try{e.noise.stop();}catch(_){} try{if(e.tw1)e.tw1.stop();}catch(_){} try{if(e.tw2)e.tw2.stop();}catch(_){} try{if(e.tns)e.tns.stop();}catch(_){} try{if(e.crkSrc)e.crkSrc.stop();}catch(_){} try{if(e.tw3)e.tw3.stop();}catch(_){} try{if(e.tw4)e.tw4.stop();}catch(_){} try{if(e.wgs)e.wgs.stop();}catch(_){} },hard?120:450);
  }catch(_){}
}
function engFollow(r){
  if(!AU.live) return;
  if(!r.eng){ /* a voice is only ever born for a racer IN the cycle —
     a retired racer's stopped voice stays stopped (v9929: following a
     racer past endCycle resurrected its voice at full gain, and with
     the pair gone nothing ever stopped it again — the orphans droned
     through every quiet phase, stacking +2 voices per cycle) */
    if(CYC.racers.indexOf(r)<0) return;
    engStartFor(r); if(!r.eng) return; }
  if(auMuted()){ engStopFor(r,true); return; }
  var e=r.eng, c=AU.ctx, t=c.currentTime, A=e.arch;
  /* the needle the voice sings: staged revs while the tree runs, the
     drivetrain's own tach under power, a low roll-in idle before that */
  var p;
  if(CYC.phase==="settle"||CYC.phase==="tree"){ p=0.30+0.38*Math.pow(Math.max(0,Math.sin(CYC.tAbs*2.3+r.seed*5.0)),3)+0.10*Math.sin(CYC.tAbs*17+r.seed); }
  else if(r.launched||CYC.phase==="coast") p=Math.max(0,Math.min(1,r.tach));
  else p=0.08+Math.min(0.18,r.v*0.025);
  p=Math.max(0.02,Math.min(1,p));
  var laneG=r.lane?1:0.55, stateG=(CYC.phase==="rollin")?0.4:((CYC.phase==="settle"||CYC.phase==="tree")?0.85:1);
  try{
    if(A.ev){ var f=110*Math.pow(3000/110,p);
      e.o1.frequency.setTargetAtTime(f,t,0.03); e.o2.frequency.setTargetAtTime(f*1.006,t,0.03);
      e.o3.frequency.setTargetAtTime(55*(1+p),t,0.03);
      e.flt.frequency.setTargetAtTime(4000+p*3000,t,0.05);
      e.ngain.gain.setTargetAtTime((0.007+p*0.036)*laneG*stateG,t,0.06);
      e.gain.gain.setTargetAtTime((0.10+p*0.16)*laneG*stateG,t,0.03);
    } else if(A.air){ var af=392*Math.pow(2.6,p);
      e.o1.frequency.setTargetAtTime(af,t,0.04); e.o2.frequency.setTargetAtTime(af*2.01,t,0.04);
      e.o3.frequency.setTargetAtTime(55*(1+p/1.6),t,0.04);
      e.flt.frequency.setTargetAtTime(5000+p*3400,t,0.05);
      e.ngain.gain.setTargetAtTime((0.028+p*0.11)*laneG*stateG,t,0.06);
      e.gain.gain.setTargetAtTime((0.08+p*0.14)*laneG*stateG,t,0.03);
    } else {
      var rpm=A.deep?700+p*5500:900+p*7500;
      var fire=rpm/60*(A.cyl||8)/2, base=A.deep?fire*0.22:fire*0.5;
      if(A.fmt){ /* v9936 mirror of engSet's FMT branch — identical constants, load from the cycle phase */
       var ldT=(CYC.phase==="settle"||CYC.phase==="tree")?0.25:(r.launched?0.9:((CYC.phase==="coast")?0.1:0.3));
       e.loadS+=(ldT-e.loadS)*0.25;
       if(e.tlast>=0){ var _dtS=Math.min(0.1,Math.max(0,t-e.tlast)); e.ph+=fire*_dtS; var _cyS=Math.floor(e.ph);
        if(_cyS!==e.jcy){ e.jcy=_cyS; var _h1S=Math.sin(_cyS*127.1)*43758.5453; _h1S-=Math.floor(_h1S); var _h2S=Math.sin(_cyS*311.7)*12543.123; _h2S-=Math.floor(_h2S); e.jdet=(_h1S-0.5)*0.007; e.jamp=0.975+0.05*_h2S; } }
       e.tlast=t;
       var _bjS=base*(1+e.jdet), _ldS=e.loadS, pp=p*100;
       e.o1.frequency.setTargetAtTime(_bjS,t,0.03);
       e.o2.frequency.setTargetAtTime(_bjS/2,t,0.03);
       e.o3.frequency.setTargetAtTime((e.trb&&e.trb.turbo)?(e.trb.wbase+(e.trb.wtop-e.trb.wbase)*Math.pow(e.trb.boost||0,1.25)):_bjS*6,t,0.03);
       if(e.g3) e.g3.gain.setTargetAtTime((e.trb&&e.trb.turbo)?(0.01+0.11*Math.pow(e.trb.boost||0,1.6)*((e.trb.duckT&&t<e.trb.duckT)?0.6:1)):(0.03+0.09*_ldS),t,0.05);
       e.flt.frequency.setTargetAtTime((420+pp*8+pp*pp*0.11)*(0.82+0.18*_ldS),t,0.05);
       if(e.form) e.form.gain.setTargetAtTime(4+5*_ldS,t,0.05);
       e.nflt.frequency.setTargetAtTime(500+pp*18,t,0.06);
       e.ngain.gain.setTargetAtTime((0.014+p*0.08)*(0.7+0.5*_ldS)*laneG*stateG,t,0.06);
       var lvlS=(0.13+p*0.16)*e.jamp*laneG*stateG;
       if(pp>=96){ var _lbSl=0.5+0.5*Math.sin(t*2*Math.PI*(12.5+2.5*trbHashS(Math.floor(t*4)*7+1))); lvlS*=(1-0.45*_lbSl*_lbSl); } /* v9995 r8: Dec 26 v9981 limiter fix (14 Hz square gate -> hash-wobbled raised-cosine bounce) reached index.html only; this mirror still chopped. Now identical law. */
       e.gain.gain.setTargetAtTime(lvlS,t,0.02);
      } else {
      e.o1.frequency.setTargetAtTime(base,t,0.03);
      e.o2.frequency.setTargetAtTime(base/2,t,0.03);
      e.o3.frequency.setTargetAtTime(base*1.5,t,0.03);
      e.flt.frequency.setTargetAtTime((A.deep?300:500)+p*1400+p*p*35,t,0.05);
      e.nflt.frequency.setTargetAtTime(500+p*2600,t,0.06);
      e.ngain.gain.setTargetAtTime((0.014+p*0.08)*laneG*stateG,t,0.06);
      var lvl=(0.13+p*0.16)*laneG*stateG;
      if(p>=0.96){ var _lbS2=0.5+0.5*Math.sin(t*2*Math.PI*(12.5+2.5*trbHashS(Math.floor(t*4)*7+1))); lvl*=(1-0.45*_lbS2*_lbS2); } /* v9995 r8: limiter bounce — same v9981 raised-cosine law as index (was the 14 Hz square gate) */
      e.gain.gain.setTargetAtTime(lvl,t,0.02);
      }
    }
    if(!(A.ev||A.air)){ var ldT2=(CYC.phase==="settle"||CYC.phase==="tree")?0.25:(r.launched?0.9:((CYC.phase==="coast")?0.1:0.3));
      try{ engTrbTickS(r,p,ldT2); }catch(_){}
      /* shift pop: the tach's own drop is the shift event */
      if(e.trb&&e.trb.turbo&&e._pP!==undefined&&p<e._pP-0.16&&ldT2>0.5&&e.trb.boost>0.2){ trbPopS(e,0.15*(e.trb.pop==="DEEP"?1.25:1),laneG*stateG); e.trb.duckT=t+0.12; }
      e._pP=p; }
    if(e.pan&&camSL.sep){ var sx=worldX(r.x); e.pan.pan.setTargetAtTime(Math.max(-0.6,Math.min(0.6,(sx/Math.max(1,W))*2-1)),t,0.1); }
  }catch(_){}
}

buildDom();
})();
