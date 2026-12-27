// Spool Club — STRIP LIVE (v9917, rebuilt v9927): the living dragstrip.
// An arcade attract mode, modernised (owner order Dec 23, 2026) and
// REBUILT to the owner's verdict of Dec 24, 2026: "the live view is junk,
// it is supposed to be the actual drag strip and either no cars or cars
// in motion." The parked diorama (a staged Daily Drop car + a parked
// guest) is GONE. What stands here now is the actual strip — the race
// view's own venue plates and composition — either EMPTY (alive: the
// fascia name board lit, ferris wheel turning, tree breathing, diurnal
// wash, track neon) or with a pair GENUINELY RUNNING: exhibition cars roll in from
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
// drawn fullscreen from the game's own plates — sky, far + near skyline
// rows, the cast stand, the wall, the asphalt. K stands at her post by
// the tree and works the tree for every pair (soul.js's beat map: stare
// as they roll in, ready when staged, wave through the ambers, the green
// throw, the flourish). Every motion is driven by its real factor — the
// gust formula and flicker law are Asset Life's own (v9904), the horizon
// glow breathes as drawScene's does, the light follows the real local
// time of day. Nothing is a flat loop pasted on.
// CHROME: none. While Strip Live is up there are no buttons, no HUD, no
// text overlays — the scene only.
// SOUND (v9927): ON. The venue's own ambience — actx() starts the Spool
// City bed whose heartbeat runs Asset Life's assetAudioPulse — at room
// level, plus per-car engine voices (engInit's architecture, tach from
// the drivetrain state) while a pair runs. The door click unlocks the
// context like every game button; a cold idle entry stays silent under
// the browser's autoplay law. The game's mute switch rules everything.
// ENDURANCE (SCREEN's standard): one rAF loop capped at 30 fps, canvas
// pixels capped like the race scene's own cap, backdrops painted once
// per size/plate-state in BOTH camera modes, listeners added on entry
// and removed on exit, tab-hidden exits cleanly so a returning tab lands
// on the undisturbed menu with venue/diurnal state resynced by
// construction (both are pure functions of the day and the hour).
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
  load("sky","bg4k/"+(VENUE==="city"?"sky":VENUE+"-sky")+".webp");
  load("far","bg4k/"+(VENUE==="city"?"far":VENUE+"-far")+".webp");
  load("near","bg4k/"+(VENUE==="city"?"near":VENUE+"-near")+".webp");
  load("stand","bg4k/stand.webp"); load("wall","bg4k/wall.webp");
  load("cband","bg4k/crowd-band.webp"); /* v9930: the photographic crowd band (the stand sprite's own crowd, as a layer) — drawn per frame with the cycle-driven sway; see drawCrowdBand */
  load("asph","bg4k/asphalt.webp"); load("moon","bg4k/moon.webp"); load("moonmap","bg4k/moonmap.webp"); load("terrain","bg4k/terrain.webp"); /* v9986: the moon sphere's texture + the world-sphere terrain plate */ /* v9931: the neon medallion's sprite is no longer loaded — the fascia name board is drawn, not sprited (see drawSignLayer) */
  if(VENUE==="fair"){ load("fwheel","bg4k/fair-wheel.webp"); load("fgond","bg4k/fair-gondola.webp"); load("flegs","bg4k/fair-legs.webp"); } /* v9922: the ferris wheel's lifted rotating group + level-hung gondola; v9924: its legs + hub ride their own sprite in the backdrop */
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
  try{ CYC.racers=[]; CYC.phase="quiet"; CYC.t=0; CYC.greenAt=-1; runCam.init=false; }catch(e){}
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
function flickAt(t){ if(t-flickT>0.12){ flickT=t; var r=Math.random(); flick=r<0.06?0.25+Math.random()*0.3:(r<0.12?0.6+Math.random()*0.25:0.92+Math.random()*0.08); } return flick; }
function diurnal(){ var n=new Date(), hr=n.getHours()+n.getMinutes()/60;
  var bump=function(c,w){ var d=Math.abs(hr-c); d=Math.min(d,24-d); return Math.max(0,1-d/w); };
  return { dawn:bump(6.8,1.6), day:bump(13,5.2), dusk:bump(18.6,1.5) };
}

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
function drawCover(g,im,x,y,w,h){ /* cover-fit a plate into a band, centre-cropped */
  var s=Math.max(w/im.naturalWidth,h/im.naturalHeight), dw=im.naturalWidth*s, dh=im.naturalHeight*s;
  g.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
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
/* The static scene (sky, skylines, stand, wall, asphalt, the line, the
   tree pole) is painted ONCE per size/plate-state into a backdrop canvas
   and blitted each frame — a background that runs for hours must not
   re-scale 4K plates 30 times a second (SCREEN's frame-cost standard).
   Only what genuinely moves is drawn per frame: stars, the breathing
   glow, the flickering sign, the cars, the tree's bulbs, the pennant, K. */
var backCv=null, backKey="";
function plateEpoch(){ var n=0; ["sky","far","near","stand","wall","asph","moon","flegs"].forEach(function(k){ if(ready(IMG[k])) n++; }); return n; }
/* v9924 FERRIS ANCHOR: the wheel's composed place on this surface. The far
   plate is wheel-free now and the wheel was raised in its master (hub at
   plate y 528.05, 50.5 m up the 100 m band), so at portrait sizes the plate
   anchor already sets the whole disc against the sky. Where the stand's
   roofline would still cut the disc — landscape's short sky — the anchor
   LIFTS the wheel (and trims its radius in the shortest skies) until the
   full disc and the bottom gondola's hang clear the roof: hubY is the
   higher of the plate seat and the roof-clearing seat, and if even the
   disc top would leave the frame the radius shrinks to fit. ONE wheel is
   drawn, whole — the tiling never strands a cut copy at a frame edge. */
function slFerris(L){
  var fh=L.horizonY*0.80, s=fh/1067, R=165.33*s, ppm=R/15.5;
  var roofY=L.horizonY-0.55*L.sh;
  var hubX=682.67*s, hubY=L.horizonY-fh+528.05*s;
  var lift=roofY-R-2.36875*ppm-5;
  if(lift<hubY) hubY=lift;
  if(hubY-R<4){ R=(roofY-9)/(2+2.36875/15.5); ppm=R/15.5; hubY=roofY-R-2.36875*ppm-5; }
  hubX=Math.max(R+4,Math.min(W-R-4,hubX));
  return {x:hubX, y:hubY, R:R, ppm:ppm, asc:ppm/10.6667};
}
function paintBackdrop(L){
  backCv=document.createElement("canvas"); backCv.width=cv.width; backCv.height=cv.height;
  var g=backCv.getContext("2d"); g.setTransform(DPR,0,0,DPR,0,0);
  var horizonY=L.horizonY, wallH=L.wallH;
  var sky=IMG.sky;
  if(ready(sky)) drawCover(g,sky,0,0,W,horizonY+2);
  else { var sg=g.createLinearGradient(0,0,0,horizonY); sg.addColorStop(0,"#01030a"); sg.addColorStop(.55,"#071426"); sg.addColorStop(1,"#1a2c4c"); g.fillStyle=sg; g.fillRect(0,0,W,horizonY+2); }
  _slStars(g,horizonY); var _pm=_slMoonXY(0,horizonY); _slMoonDrawAt(g,_pm.cx,_pm.cy,_pm.D,performance.now()/1000); /* v9986: the STAR SPHERE + the MOON baked into the quiet sky (the moon at its eighth-mile anchor bearing from the line; the backdrop rebakes on a 16 s bucket so the sphere's turn advances across a session) — every venue, not just the city */
  /* skyline rows (far smaller, near larger — depth), bottoms at the stand.
     The plates are the race strip's own tiles: they wrap by design. */
  var far=IMG.far, near=IMG.near;
  if(ready(IMG.terrain)){ var th2=horizonY*0.36, tw2=th2*15; for(var tx2=0;tx2<W;tx2+=tw2) g.drawImage(IMG.terrain,tx2,horizonY+2-th2,tw2,th2); } /* v9986 WORLD SPHERE, lower half: the terrain shell behind the skyline — fields, tree line, water */
  if(ready(far)){ var fh=horizonY*0.80, fw=fh*far.naturalWidth/far.naturalHeight;
    for(var fx=0;fx<W;fx+=fw) g.drawImage(far,fx,horizonY-fh,fw,fh); }
  /* v9924: the ferris wheel's legs + hub stand here in the backdrop, at the
     composed anchor — drawn after the far row, before the near row and the
     stand, so the grandstand swallows the legs' feet exactly like a wheel
     standing behind the stands; the turning group rides per frame in draw(). */
  if(VENUE==="fair"&&ready(IMG.flegs)){ var _faL=slFerris(L);
    g.drawImage(IMG.flegs,_faL.x-95.675*_faL.asc,_faL.y-17.29*_faL.asc,191*_faL.asc,514*_faL.asc); }
  if(ready(near)){ var nh=horizonY*0.94, nw=nh*near.naturalWidth/near.naturalHeight;
    for(var nx=0;nx<W;nx+=nw) g.drawImage(near,nx,horizonY-nh+2,nw,nh); }
  /* the cast stand — the strip's furniture travels to every ground */
  var stand=IMG.stand;
  if(ready(stand)) g.drawImage(stand,0,horizonY-0.905*L.sh,W,L.sh);
  else { g.fillStyle="#0a0e1a"; g.fillRect(0,horizonY-H*0.16,W,H*0.16); }
  /* wall + asphalt */
  var wall=IMG.wall;
  if(ready(wall)) drawCover(g,wall,0,horizonY,W,wallH);
  else { g.fillStyle="#232833"; g.fillRect(0,horizonY,W,wallH); }
  /* v9919: the ground grade is the VENUE's dusk, not one black for every
     strip — desert keeps the sunset in the asphalt, fair keeps midway
     warmth, city stays cool night. Then the 4K plate, a warm afterglow on
     the far edge (desert/fair), and light pools at the line, so the staged
     cars sit ON a lit track instead of floating on a void (owner's Dec 23
     staging shots: "the track is a black void"). */
  var VG={desert:{a:["#232b3d","#141a28","#070a12"],t:.52,w:0,p:.16,n:[.19,.15]},
          fair:{a:["#2c2129","#1b141f","#0e0a11"],t:.30,w:.10,p:.10,n:[.13,.08]},
          city:{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}}[VENUE]||{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}; /* v9921: n = the logo-neon strength [pink, cyan] per venue. v9935: the desert is rebuilt as a NIGHT MEET (owner Dec 24 18:15) — its grade is now the attract strip's own asphalt family (#232b3d -> #141a28 -> #070a12, attract.js drawStrip), the wet plate carries at t=.52, the warm dawn afterglow is gone (w:0), and its neon runs at full city strength */
  var ag=g.createLinearGradient(0,horizonY+wallH,0,H);
  ag.addColorStop(0,VG.a[0]); ag.addColorStop(.45,VG.a[1]); ag.addColorStop(1,VG.a[2]); g.fillStyle=ag; g.fillRect(0,horizonY+wallH,W,H-horizonY-wallH);
  var asph=IMG.asph;
  if(ready(asph)){ g.save(); g.globalAlpha=VG.t; drawCover(g,asph,0,horizonY+wallH,W,H-horizonY-wallH); g.restore(); }
  if(VG.w>0){ var wg=g.createLinearGradient(0,horizonY+wallH,0,horizonY+wallH+(H-horizonY-wallH)*0.45);
    wg.addColorStop(0,"rgba(255,150,60,"+VG.w+")"); wg.addColorStop(1,"rgba(255,150,60,0)");
    g.fillStyle=wg; g.fillRect(0,horizonY+wallH,W,(H-horizonY-wallH)*0.45); }
  g.save(); g.globalCompositeOperation="lighter";
  function pool(px,py,prx,pry,pa){ var pg=g.createRadialGradient(px,py,0,px,py,prx);
    pg.addColorStop(0,"rgba(255,196,120,"+pa+")"); pg.addColorStop(1,"rgba(255,196,120,0)");
    g.fillStyle=pg; g.save(); g.translate(px,py); g.scale(1,pry/prx); g.translate(-px,-py);
    g.beginPath(); g.arc(px,py,prx,0,6.2832); g.fill(); g.restore(); }
  pool(W*0.5,(L.farBase+L.nearBase)/2,W*0.62,(L.nearBase-L.farBase)*0.9,VG.p*0.55);
  pool(L.lineX,L.farBase,W*0.30,(L.nearBase-L.farBase)*0.62,VG.p);
  pool(L.lineX,L.nearBase,W*0.36,(L.nearBase-L.farBase)*0.8,VG.p);
  /* v9921 TRACK COLOUR (owner Dec 24 00:04 — "give the track more of the
     color like the logo has"): the sign's own light lands on the track.
     The palette is the logo's sampled neon (hot pink #ff0095, azure cyan
     #52aaff, glow magenta #ff18fc — art/logo-primary-alpha.webp): a pink
     throw pooled on the ground under the sign (its centre recomputed from
     the same roof geometry the frame draw uses), a magenta core at the far
     lane, a cyan counter-pool across the strip, and wet sheen streaks
     smeared along the ground. Light on asphalt — the v9919 grades and the
     plate are untouched underneath. */
  function poolC(px,py,prx,pry,rgb,pa){ var pg=g.createRadialGradient(px,py,0,px,py,prx);
    pg.addColorStop(0,"rgba("+rgb+","+pa.toFixed(3)+")"); pg.addColorStop(1,"rgba("+rgb+",0)");
    g.fillStyle=pg; g.save(); g.translate(px,py); g.scale(1,pry/prx); g.translate(-px,-py);
    g.beginPath(); g.arc(px,py,prx,0,6.2832); g.fill(); g.restore(); }
  var roofY2=horizonY-0.55*L.sh, Hd2=Math.min(W*0.185,roofY2-2,H*0.34), Wd2=Hd2*0.636;
  var signX=Math.min(W*0.86-Wd2/2,W-Wd2-8)+Wd2/2;
  poolC(signX,(L.farBase+L.nearBase)/2,W*0.34,(L.nearBase-L.farBase)*1.05,"255,0,149",VG.n[0]);
  poolC(signX,L.farBase+6,W*0.17,(L.nearBase-L.farBase)*0.5,"255,24,252",VG.n[0]*0.8);
  poolC(W*0.15,(L.farBase+L.nearBase)/2,W*0.30,(L.nearBase-L.farBase)*0.9,"82,170,255",VG.n[1]);
  /* v9923 SIGN ANCHOR: the sign's pink also spills on the ROOF plane it
     stands on — light tying the ring to the building (owner Dec 24:
     "What is the neon wheel in sky?"). roofY2 is the frame draw's own
     roof plane (horizonY-0.55*sh); signX/Hd2/Wd2 are the frame geometry
     recomputed above. */
  poolC(signX,roofY2+3,Wd2*1.02,Hd2*0.15,"255,0,149",0.20);
  poolC(signX,roofY2+2,Wd2*0.52,Hd2*0.085,"255,24,252",0.16);
  var sd=9921; function srnd(){ sd=(sd*16807)%2147483647; return sd/2147483647; }
  for(var si2=0;si2<12;si2++){ var sty=horizonY+wallH+srnd()*(H-horizonY-wallH)*0.8, stx=srnd()*W*0.45, stl=W*(0.22+srnd()*0.4), pk2=srnd()<0.58;
    var sgr=g.createLinearGradient(stx,0,stx+stl,0), rgb2=pk2?"255,0,149":"82,170,255", sal=(pk2?VG.n[0]:VG.n[1])*(0.30+srnd()*0.45);
    sgr.addColorStop(0,"rgba("+rgb2+",0)"); sgr.addColorStop(.5,"rgba("+rgb2+","+sal.toFixed(3)+")"); sgr.addColorStop(1,"rgba("+rgb2+",0)");
    g.fillStyle=sgr; g.fillRect(stx,sty,stl,1.4+srnd()*2.6); }
  g.restore();
  /* v9921: the neon rim — signage light catching the asphalt's far edge */
  var rg2=g.createLinearGradient(0,0,W,0);
  rg2.addColorStop(0,"rgba(255,0,149,"+(VG.n[0]*1.9).toFixed(3)+")");
  rg2.addColorStop(.5,"rgba(255,24,252,"+(VG.n[0]*0.9).toFixed(3)+")");
  rg2.addColorStop(1,"rgba(82,170,255,"+(VG.n[1]*1.9).toFixed(3)+")");
  g.fillStyle=rg2; g.fillRect(0,horizonY+wallH,W,2);
  /* v9948 (environment-pass fix list item 3): FLOODLIGHT SPILL — the
     stand's lights wash down the barrier wall and pool faintly on the
     asphalt below it, so the wall stops cutting the frame in two and the
     crowd tier blends into the racing surface. One soft cool wash,
     strongest at the wall base, gone before the far lane. */
  var _spill=g.createLinearGradient(0,horizonY+wallH,0,L.farBase+(L.nearBase-L.farBase)*0.30);
  _spill.addColorStop(0,"rgba(196,218,255,0.11)"); _spill.addColorStop(0.55,"rgba(170,196,240,0.045)"); _spill.addColorStop(1,"rgba(170,196,240,0)");
  g.fillStyle=_spill; g.fillRect(0,horizonY+wallH,W,(L.farBase+(L.nearBase-L.farBase)*0.30)-horizonY-wallH);
  /* lane grooves + the line */
  g.fillStyle="rgba(0,0,0,.30)"; g.fillRect(0,L.farBase-H*0.012,W,H*0.012); g.fillRect(0,L.nearBase-H*0.016,W,H*0.016);
  /* v9948 (fix list item 4): BURNOUT RUBBER — the upper asphalt band
     between the wall and the far lane was clean, dead tarmac; a working
     strip is rubbered in at the line. A soft-edged dark streak trails
     up-track from each lane's line (where the burnouts happen) and runs
     a short way down-track (the launch polish), darkest at the far lane
     where the band was emptiest. Lengths are metres x the lane's own
     ppm — texture placed by the track's geometry, not decoration. */
  function rubber(base,ppm,al){ var x0=L.lineX-5.4*ppm, x1=L.lineX+1.8*ppm, hh=Math.max(2,H*0.011);
    var gl=g.createLinearGradient(x0,0,x1,0);
    gl.addColorStop(0,"rgba(0,0,0,0)"); gl.addColorStop(0.30,"rgba(0,0,0,"+al+")"); gl.addColorStop(0.78,"rgba(0,0,0,"+(al*0.9).toFixed(3)+")"); gl.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gl; g.fillRect(x0,base-hh,x1-x0,hh);
    g.fillStyle="rgba(0,0,0,"+(al*0.55).toFixed(3)+")"; g.fillRect(x0+1.1*ppm,base-hh-1.5,(x1-x0)*0.52,1.5); }
  rubber(L.farBase,L.ppmF,0.36); rubber(L.nearBase,L.ppmN,0.27);
  g.fillStyle="rgba(255,255,255,.10)"; g.fillRect(L.lineX-1,horizonY+wallH,2,H-horizonY-wallH);
  g.fillStyle="rgba(255,255,255,.20)";
  for(var ly=L.farBase-26;ly<L.farBase-4;ly+=11) g.fillRect(L.lineX-3,ly,6,5);
  for(var ly2=L.nearBase-34;ly2<L.nearBase-5;ly2+=13) g.fillRect(L.lineX-4,ly2,8,6);
  /* the tree pole (its bulbs are alive, so they stay in the frame draw) */
  g.fillStyle="#0b0e14"; g.fillRect(L.lineX-L.poleW/2,L.treeTop,L.poleW,L.midBase-L.treeTop+4);
  g.fillStyle="#11141d"; g.fillRect(L.lineX-0.30*L.ppmF,L.treeTop,0.60*L.ppmF,0.10*L.ppmF);
}
function draw(now){
  var g=ctx; if(!g||!W) return;
  var REDUCED=document.body.classList.contains("reduced-motion");
  var land=W>=H;
  /* v9935 FRAMING (owner Dec 24 18:15 + 18:27: cars as close and big as
     possible, whole track in frame, K a main attraction): the ANGLE moves —
     portrait horizon 0.46 -> 0.42 and the lane bases converge 0.42 -> 0.36,
     a lower, steeper view down the strip. The staging SCALE did not move at v9935:
     it was measured fleet-wide this pass (every car's content box + front-
     tire fraction + true length through drawRunCar's own staged geometry)
     and already sits at the fit ceiling — at 412 wide the binding pair
     (apexformula's nose overhang, raptor's tail) sums to the frame width
     at the shipped ppm, so any increase clips ordinary cars that fit
     today (proof: spool-strip-aesthetic-proof/fleet-fit). K grows only
     where the camera honestly grows her: she stands at midBase, which the
     steeper convergence raises in frame. Scale stays metres x ppm. */
  var horizonY=H*(land?0.60:0.42), wallH=Math.max(9,H*0.045);
  var nearBase=H-Math.max(14,H*0.055), farBase=horizonY+wallH+(nearBase-horizonY-wallH)*0.36;
  var lineX=W*(land?0.58:0.78);
  var ppmN=(Math.min(W*(land?0.36:0.70),land?560:380))/4.6, ppmF=ppmN*0.93;
  var midBase=(farBase+nearBase)/2, treeTop=midBase-2.55*ppmF, poleW=Math.max(3,0.09*ppmF);
  var stand=IMG.stand, sh=ready(stand)?W*stand.naturalHeight/stand.naturalWidth:0;
  var L={horizonY:horizonY,wallH:wallH,nearBase:nearBase,farBase:farBase,lineX:lineX,ppmF:ppmF,ppmN:ppmN,midBase:midBase,treeTop:treeTop,poleW:poleW,sh:sh};
  L0=L;
  /* v9936 BARELY-FIT FRAMING (owner law Dec 24 19:34 — where it
     differs from the 18:27 note above, this law supersedes it: the
     scale now moves, as a camera, per matchup): the cycle's frame
     anchors to the larger content box of the two staged cars — that
     box spans 96.5% of the binding dimension (width against the
     frame; height against the room above its lane base) — both cars
     ride the one factor so relative scale stays true, and the whole
     composition (tree, K, wall, light pools) pans with the fitted
     lineX so the staged span sits inside the frame with its breath
     of margin. The fitted box is the PITCH-SWEPT box (the car's
     own launch-pitch ceiling from SpoolWheels.bodyFactors, spring
     overshoot included, plus the squat/shake allowance) — the same
     return the race view took when a landscape launch frame clipped
     a tail past the unrotated fit. K's size is ppmF-derived: she
     grows only where the camera honestly grows her, never on her
     own. No pair staged or art not ready: factor 1, no pan. */
  var _slFit={F:1,shift:0,anchor:"",bind:"",cars:[]};
  (function(){
    if(!CYC.racers||CYC.racers.length<2) return;
    var m=W*0.0175, best=null, cars=[];
    for(var li=0;li<2;li++){ var r=CYC.racers[li]; if(!r||!r.car) return;
      var im=IMG["car-cy"+r.lane]; if(!ready(im)) return;
      var box=contentBox(im); if(!box) return;
      var iw=im.naturalWidth, ih=im.naturalHeight; if(!iw||!ih) return;
      var ppm=r.lane?ppmN:ppmF, base=r.lane?nearBase:farBase, disp=1;
      try{ disp=window.__spoolPhys.scaleOf(r.car).disp||1; }catch(e){}
      var cw=4.6*ppm*disp*(r.lane?1:0.93), ch=cw*((box.b-box.t)*ih)/Math.max(1,(box.r-box.l)*iw);
      var fc=frontCxFrac(r.car), behind=(fc>=0)?((box.r-fc)/Math.max(0.05,(box.r-box.l)))*cw:(cw*0.5);
      var th=10*Math.PI/180;
      try{ var bf=(window.SpoolWheels&&SpoolWheels.bodyFactors)?SpoolWheels.bodyFactors({carId:r.car.id,cls:window.__spoolPhys.clsOf(r.car),wheelie:(window.__spoolPhys.machineProfile?window.__spoolPhys.machineProfile(r.car).wheelie:1),tire:{transfer:0.45,slip:0},accel:0,mph:0,shiftDrop:0}):null; if(bf) th=Math.min(12,Math.max(0,bf.tgt)*1.15)*Math.PI/180; }catch(e){}
      var cs=Math.cos(th), sn=Math.sin(th), cwS=cw*cs+ch*sn, chS=ch*cs+cw*sn+0.05*ch;
      cars.push({id:r.car.id,cw:cwS,ch:chS,centre:behind-cw/2});
      var cd=[[0.965*W/cwS,"width"],[(base-H*0.0175)/chS,"height"]];
      for(var ci=0;ci<2;ci++){ if(!best||cd[ci][0]<best[0]) best=[cd[ci][0],r.car.id,cd[ci][1]]; }
    }
    if(!best) return;
    var F=best[0];
    function ext(f){ var lo=1e18,hi=-1e18; for(var i=0;i<cars.length;i++){ var n=f*(cars[i].centre+cars[i].cw/2), t=f*(cars[i].centre-cars[i].cw/2); if(t<lo)lo=t; if(n>hi)hi=n; } return [lo,hi]; }
    var ex=ext(F);
    if(ex[1]-ex[0]>W-2*m){ F*=(W-2*m)/(ex[1]-ex[0]); ex=ext(F); }
    var shift=0, lo2=m-(lineX+ex[0]), hi2=(W-m)-(lineX+ex[1]);
    if(lo2>0) shift=lo2; else if(hi2<0) shift=hi2;
    var lx2=Math.max(W*0.12,Math.min(W*0.90,lineX+shift)); shift=lx2-lineX;
    L.ppmN=ppmN*F; L.ppmF=ppmF*F; L.lineX=lx2;
    L.treeTop=midBase-2.55*L.ppmF; L.poleW=Math.max(3,0.09*L.ppmF);
    _slFit={F:+F.toFixed(3),shift:+shift.toFixed(1),anchor:best[1],bind:best[2],cars:cars.map(function(c){ var n=lx2+F*(c.centre+c.cw/2); return {id:c.id,cw:+(F*c.cw).toFixed(1),ch:+(F*c.ch).toFixed(1),nose:+n.toFixed(1),tail:+(n-F*c.cw).toFixed(1)}; })};
  })();
  window.__slFit=_slFit;
  var built=false;
  var inRun=(CYC.phase==="run"||CYC.phase==="coast");
  if(inRun){ built=drawRunWorld(g,now,L,REDUCED); }
  else{
    var key=W+"x"+H+"|"+DPR+"|"+plateEpoch()+"|"+VENUE+"|"+Math.round(L.lineX)+"|"+Math.round(L.ppmN*10); /* v9936: the bake carries the fitted line + plane, so a reframed cycle repaints its backdrop once *+"|"+Math.floor(performance.now()/16000);
    if(!backCv||backKey!==key){ paintBackdrop(L); backKey=key; built=true; }
    g.setTransform(1,0,0,1,0,0); g.drawImage(backCv,0,0);
    g.setTransform(DPR,0,0,DPR,0,0);
    drawCrowdBand(g,now,L,REDUCED);
    drawFerrisLayer(g,now,L,REDUCED);
    drawSkyLife(g,now,L);
    /* a pair in its ground phases — rolling in, settling, on the tree:
       drawn composed, at the staging scale, on the same lane bases.
       v9942 LANE-DEPTH ORDER (owner phone audit Dec 25): far car, then
       the tree, then K, then the near car — the order the race view has
       carried since v9895. The old sequence painted both cars first and
       the tree + K over them, so her feet floated over the near car's
       door and the bulbs sat on its roof; at her post between the lanes
       she is BEHIND the near car's plane and the car occludes her,
       never the reverse. */
    if(CYC.racers.length===2) drawRunCar(g,CYC.racers[0],L);
    drawTreeLayer(g,now,L,REDUCED);
    drawKLayer(g,now,L,REDUCED,false);
    if(CYC.racers.length===2) drawRunCar(g,CYC.racers[1],L);
  }
  var gust=gustAt(now), di=diurnal();


  /* diurnal wash — the light of the viewer's real hour, laid over the venue */
  if(di.dawn>0.03){ g.fillStyle="rgba(255,150,60,"+(0.10*di.dawn).toFixed(3)+")"; g.fillRect(0,0,W,H); }
  if(di.dusk>0.03){ g.fillStyle="rgba(255,110,60,"+(0.08*di.dusk).toFixed(3)+")"; g.fillRect(0,0,W,H); }
  if(di.day>0.03){ g.fillStyle="rgba(150,180,255,"+(0.05*di.day).toFixed(3)+")"; g.fillRect(0,0,W,H); }
  if(di.dawn<0.2&&di.day<0.2&&di.dusk<0.2){ g.fillStyle="rgba(8,12,32,0.10)"; g.fillRect(0,0,W,H); }
  /* a TV vignette — static, gentle, keeps the room calm */
  var vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,0.20)");
  g.fillStyle=vg; g.fillRect(0,0,W,H);
  return built;
}


/* ---------- shared scene layers (both camera modes) ------------------- */
/* v9922 FERRIS WHEEL, v9924 RE-LAYERED: the turning group — drawn at a
   composed anchor (slFerris) in the quiet strip, and once per far-tile
   copy in the running strip, exactly as the race view draws it. It turns
   at the race scene's 40 s motor pace, gondolas counter-hung level, rim
   bulbs chasing on the wheel's own angle. REDUCED holds it still. */
function drawFerrisGroup(g,hx,hy,_slA,now,REDUCED){
  var _slS=_slA.asc;
  var _slPhi=REDUCED?0:now*0.15708; window.__slFerrisPhi=_slPhi;
  var _slCols=["255,217,160","255,154,106","122,208,255","255,217,160","255,122,138","255,217,160"];
  var _slR=_slA.R, _slWs=345*_slS;
  g.save(); g.translate(hx,hy); g.rotate(_slPhi); g.drawImage(IMG.fwheel,-_slWs/2,-_slWs/2,_slWs,_slWs); g.restore();
  for(var _slGd=0;_slGd<10;_slGd++){ var _slGa=-(_slGd*0.62832+0.31)+_slPhi, _slGx=hx+Math.cos(_slGa)*_slR, _slGy=hy+Math.sin(_slGa)*_slR+1.15*_slA.ppm;
    g.drawImage(IMG.fgond,_slGx-12*_slS,_slGy-13*_slS,24*_slS,26*_slS); }
  for(var _slBb=0;_slBb<28;_slBb++){ var _slBa=-(_slBb*0.22440)+_slPhi, _slBi=0.30+0.70*Math.pow(Math.max(0,Math.cos(_slBb*0.89760-_slPhi*3)),2);
    bulb(g,hx+Math.cos(_slBa)*_slR,hy+Math.sin(_slBa)*_slR,Math.max(0.8,3.2*_slS),_slCols[_slBb%6],_slBi*0.85); }
}
/* v9930 REAL AUDIENCE (owner Dec 24 15:25: "real audience. See
   dragstrip."): the stand's crowd is a photographic plate now (baked
   into stand.webp; the same plate fills the race's grandstand tile —
   one crowd, both surfaces). In the composed view the band also rides
   as a layer over its baked twin, swaying on the cycle's own state —
   a murmur in the quiet, rising as the tree runs down, a swell as the
   pair clears (the finish reaction lands as this view returns) — the
   ROAR/SWAY law on this surface's state machine, with the crowd SOUND
   already paired to the same beats (auSwell's green + stripe swells).
   Amplitude stays at a few px: the crowd shifts, it never slides.
   REDUCED: no overlay — the baked crowd only, still. */
var _slExcite=0.3;
function drawCrowdBand(g,now,L,REDUCED){
  if(REDUCED||!L.sh||!ready(IMG.cband)) return;
  var tgt=CYC.phase==="tree"?(0.55+0.45*Math.min(1,CYC.t/1.9)):CYC.phase==="settle"?0.55:CYC.phase==="rollin"?0.45:CYC.phase==="clear"?1:0.3;
  _slExcite+=(tgt-_slExcite)*0.06;
  var s=Math.max(0.6,W/412), amp=(0.35+0.65*_slExcite)*s;
  var bx=Math.sin(now*0.9)*1.6*amp, by=Math.sin(now*0.57+1.3)*0.9*amp;
  g.drawImage(IMG.cband,bx,L.horizonY-0.524*L.sh+by,W,0.502*L.sh);
}
function drawFerrisLayer(g,now,L,REDUCED){
  if(VENUE==="fair"&&ready(IMG.far)&&ready(IMG.fwheel)&&ready(IMG.fgond)){
    var A=slFerris(L); drawFerrisGroup(g,A.x,A.y,A,now,REDUCED); }
}
function drawSkyLife(g,now,L){
  var horizonY=L.horizonY;
  /* v9986: the city code stars are retired — all stars live on the STAR SPHERE, baked into the backdrops (see _slStars) */
  /* horizon glow — breathes, as drawScene's does */
  var brA=0.05+0.04*Math.sin(now*0.16), glowC=VENUE==="desert"?"120,90,255":(VENUE==="fair"?"200,120,80":"70,110,190"); /* v9935: desert horizon glow is the night skyline's violet now, not dawn amber */
  var bg2=g.createRadialGradient(W*0.5,horizonY,10,W*0.5,horizonY,W*0.55);
  bg2.addColorStop(0,"rgba("+glowC+","+brA.toFixed(3)+")"); bg2.addColorStop(1,"rgba("+glowC+",0)");
  g.fillStyle=bg2; g.fillRect(0,0,W,horizonY);
}
/* ---- v9986 VENUE STACK for the strip (owner rulings Dec 27
   00:49-01:22): the STAR SPHERE is the farthest layer of all — every
   star lives on it and nowhere else (the city-only code stars that
   drawSkyLife carried are retired; one baked field serves every
   venue, baked into both backdrops). In front of it rides the MOON —
   its own sphere, opaque (it occults the stars it crosses), turning
   slowly under a fixed terminator, its bearing ANCHORED over the
   eighth-mile (DIST_M/2) from the car's own travel — the same law as
   the race view: ahead from the line, overhead at the eighth, behind
   through the top end. Below the sky, the WORLD SPHERE's lower half —
   the terrain shell (fields, trees, water) — scrolls behind the
   skyline. And the venue carries exactly ONE sign: the square neon
   billboard at DIST_M+4 (the fascia name board is removed below). */
var _slStarCv=null,_slStarKey="";
function _slStars(g,hzY){
  var key=W+"x"+Math.round(hzY);
  if(!_slStarCv||_slStarKey!==key){ _slStarKey=key;
    var c=document.createElement("canvas"); c.width=Math.max(2,W); c.height=Math.max(2,Math.ceil(hzY));
    var x=c.getContext("2d"), seed=515031, rnd=function(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
    var n=Math.round(W*hzY/5200);
    for(var i=0;i<n;i++){ var sx=rnd()*W, sy=Math.pow(rnd(),1.4)*hzY, br=rnd();
      var a=br<0.82?0.13+rnd()*0.33:(br<0.96?0.44+rnd()*0.34:0.78+rnd()*0.22), r=br<0.82?0.7+rnd()*0.5:(br<0.96?1.1+rnd()*0.6:1.7+rnd()*0.7);
      x.fillStyle=rnd()<0.18?("rgba(255,238,214,"+a.toFixed(3)+")"):("rgba(226,238,255,"+a.toFixed(3)+")");
      x.beginPath(); x.arc(sx,sy,r,0,7); x.fill(); }
    var anch=[[0.16,0.30],[0.44,0.15],[0.63,0.44],[0.90,0.24]];
    for(var ai=0;ai<4;ai++){ var ax=anch[ai][0]*W, ay=anch[ai][1]*hzY;
      x.fillStyle="rgba(240,246,255,0.95)"; x.beginPath(); x.arc(ax,ay,1.9,0,7); x.fill();
      x.strokeStyle="rgba(220,235,255,0.28)"; x.lineWidth=1;
      x.beginPath(); x.moveTo(ax-6,ay); x.lineTo(ax+6,ay); x.moveTo(ax,ay-6); x.lineTo(ax,ay+6); x.stroke(); }
    _slStarCv=c; }
  g.drawImage(_slStarCv,0,0);
}
var _slMoonFr=null,_slMoonBusy=false;
function _slMoonBake(){
  if(_slMoonFr||_slMoonBusy) return; var tex=IMG.moonmap; if(!ready(tex)) return; _slMoonBusy=true;
  var S=256,NF=120,TW=1024,TH=512;
  var tc=document.createElement("canvas"); tc.width=TW; tc.height=TH; var tx=tc.getContext("2d"); tx.drawImage(tex,0,0,TW,TH);
  var td; try{ td=tx.getImageData(0,0,TW,TH).data; }catch(e){ _slMoonBusy=false; return; }
  _slMoonFr=[]; var Lx=-0.52,Ly=-0.38,Lz=0.76,Ll=Math.sqrt(Lx*Lx+Ly*Ly+Lz*Lz); Lx/=Ll; Ly/=Ll; Lz/=Ll;
  var k=0;
  (function step(){ var t0=performance.now();
    while(k<NF&&performance.now()-t0<24){ var phi=k/NF*Math.PI*2;
      var c=document.createElement("canvas"); c.width=S; c.height=S; var cx2=c.getContext("2d"), im=cx2.createImageData(S,S), d=im.data;
      for(var y=0;y<S;y++){ var ny=1-(y+0.5)/S*2;
        for(var xx=0;xx<S;xx++){ var nx=(xx+0.5)/S*2-1, r2=nx*nx+ny*ny, o=(y*S+xx)*4;
          if(r2>=1){ d[o+3]=0; continue; }
          var nz=Math.sqrt(1-r2), lon=Math.atan2(nx,nz)-phi, lat=Math.asin(ny>1?1:(ny<-1?-1:ny));
          var u=((lon/(Math.PI*2)+0.5)%1+1)%1, v=0.5-lat/Math.PI;
          var so=(Math.min(TH-1,(v*TH)|0)*TW+Math.min(TW-1,(u*TW)|0))*4;
          var dif=nx*Lx+ny*Ly+nz*Lz, sh=dif<=0?0:Math.pow(dif,0.70), limb=0.50+0.50*nz, li=0.05+0.95*sh*limb;
          var fea=1-Math.max(0,(Math.sqrt(r2)-0.965)/0.035); if(fea<0)fea=0; if(fea>1)fea=1;
          d[o]=td[so]*li; d[o+1]=td[so+1]*li; d[o+2]=td[so+2]*li; d[o+3]=255*fea; } }
      cx2.putImageData(im,0,0); _slMoonFr.push(c); k++; }
    if(k<NF) setTimeout(step,40); else _slMoonBusy=false;
  })();
}
function _slMoonFrame(tsec){ _slMoonBake(); if(!_slMoonFr||!_slMoonFr.length) return null;
  return _slMoonFr[Math.floor((((tsec/960)%1)+1)%1*_slMoonFr.length)%_slMoonFr.length]; }
function _slMoonXY(leadM,hzY){ var D=Math.min(H*0.30,W*0.55,300); if(D<20)D=20;
  return {cx:W/2+((DIST_M/2)-leadM)*W*0.0015, cy:Math.max(D*0.54,hzY*0.24), D:D}; }
function _slMoonDrawAt(g,cx,cy,D,tsec){
  var R=D/2, hg=g.createRadialGradient(cx,cy,R*0.35,cx,cy,R*1.55);
  hg.addColorStop(0,"rgba(215,228,250,0.20)"); hg.addColorStop(0.55,"rgba(190,210,245,0.07)"); hg.addColorStop(1,"rgba(190,210,245,0)");
  g.fillStyle=hg; g.beginPath(); g.arc(cx,cy,R*1.55,0,7); g.fill();
  var fr=_slMoonFrame(tsec);
  if(fr) g.drawImage(fr,cx-R,cy-R,D,D); else if(ready(IMG.moon)) g.drawImage(IMG.moon,cx-R,cy-R,D,D);
}
var _slBbSp=null,_slBbKey="";
function _slBbBake(S){
  if(_slBbSp&&_slBbKey==="bb"+S) return _slBbSp;
  var face=document.createElement("canvas"); face.width=S; face.height=S; var f=face.getContext("2d");
  f.fillStyle="#0a0e18"; f.fillRect(0,0,S,S);
  var fg=f.createLinearGradient(0,0,0,S); fg.addColorStop(0,"rgba(120,150,200,0.10)"); fg.addColorStop(1,"rgba(0,0,0,0.22)");
  f.fillStyle=fg; f.fillRect(0,0,S,S);
  f.strokeStyle="#39445c"; f.lineWidth=Math.max(2,S*0.012); f.strokeRect(S*0.012,S*0.012,S*0.976,S*0.976);
  f.save(); f.globalAlpha=0.30; if(window.SpoolLogo) SpoolLogo.draw(f,S/2,S*0.80,0,{width:S*0.88}); f.restore();
  var glow=document.createElement("canvas"); glow.width=S; glow.height=S; var x=glow.getContext("2d");
  x.save(); x.shadowColor="rgba(255,46,166,0.95)"; x.shadowBlur=S*0.045;
  x.strokeStyle="rgba(255,46,166,0.98)"; x.lineWidth=Math.max(2,S*0.016);
  x.strokeRect(S*0.045,S*0.045,S*0.91,S*0.91); x.strokeRect(S*0.045,S*0.045,S*0.91,S*0.91);
  x.shadowColor="rgba(55,200,255,0.9)"; x.strokeStyle="rgba(55,200,255,0.95)";
  x.strokeRect(S*0.085,S*0.085,S*0.83,S*0.83); x.restore();
  if(window.SpoolLogo) SpoolLogo.draw(x,S/2,S*0.80,0,{width:S*0.88});
  _slBbSp={face:face,glow:glow}; _slBbKey="bb"+S; return _slBbSp;
}
var _slBbT0=-1;
function _slNeon(now){
  /* DRIVEN NEON, cycle-keyed (owner Dec 27 00:54): strikes on as the
     strip wakes, irregular tube flicker at idle (the house flickAt
     mains character), surges on the green (the run phase's first
     beat), celebrates once as the pair clears. Never a loop. */
  if(_slBbT0<0)_slBbT0=now;
  var age=now-_slBbT0, base;
  if(age<1.3){ var st=[0,0.25,0.1,0.7,0.3,1,0.55,1]; base=st[Math.min(7,Math.floor(age/0.16))]*(0.35+0.65*(age/1.3)); }
  else base=0.86;
  var i=base*(0.55+0.45*flickAt(now)), chase=0;
  if(CYC.phase==="run"&&CYC.t<0.9) i=Math.max(i,0.86+0.29*Math.sin(Math.min(1,CYC.t/0.9)*Math.PI));
  if(CYC.phase==="clear"&&CYC.t<1.6){ i=Math.max(i,0.9+0.25*Math.sin(Math.min(1,CYC.t/1.6)*Math.PI)); chase=CYC.t/1.6; }
  return {i:Math.min(1.15,i),chase:chase};
}
/* v9986 ONE SIGN ONLY (owner Dec 27 00:55): the v9931 fascia name
   board is REMOVED, not relocated — the strip's one sign is the
   square neon billboard at DIST_M+4 in the run world (see
   drawRunWorld). The backdrop's ground/roof light pools stay:
   they are light, not signage. drawSignLayer is deleted
   outright, with both of its call sites. */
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
    var centreX=inRun?worldX(POST_X):(L.lineX+POST_X*L.ppmF);
    var kx=centreX-reg.cx*sc, feetY=L.midBase+kh*0.05, dy=feetY-reg.feetY*sc;
    g.fillStyle="rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(centreX,feetY+1,Math.max(3,kh*0.16),Math.max(1.2,kh*0.018),0,0,6.2832); g.fill();
    g.drawImage(kim,kx,dy,dw,dh); }
}
/* ---------- the running strip (run + coast phases) --------------------
   The same plates, scrolled: sky blit, far row at 0.6 parallax with the
   ferris legs riding their tile copies, near row at 1.3, stand + wall +
   grade screen-fixed, asphalt at the world rate, light overlay over it.
   The tree, K, the line and the stripe are world-locked; the cars run
   through all of it and out. */
function drawRunWorld(g,now,L,REDUCED){
  var built=false;
  runCam(lastDt);
  var key=W+"x"+H+"|"+DPR+"|"+plateEpoch()+"|"+VENUE+"|run"+"|"+Math.round(L.lineX)+"|"+Math.round(L.ppmN*10); /* v9936: fitted line + plane in the run bake key, same law as the stage bake */
  if(!runCv1||runKey!==key){ paintRunBackdrops(L); runKey=key; built=true; }
  g.setTransform(1,0,0,1,0,0); g.drawImage(runCv1,0,0);
  g.setTransform(DPR,0,0,DPR,0,0);
  var horizonY=L.horizonY, scroll=runCam.scrollM*runCam.sep;
  var _mm=_slMoonXY(runCam.lead||0,horizonY); _slMoonDrawAt(g,_mm.cx,_mm.cy,_mm.D,performance.now()/1000); /* v9986: the MOON, live — anchored over the eighth-mile: the pair runs toward it, passes under it, leaves it behind */
  if(ready(IMG.terrain)){ var th3=horizonY*0.36, tw3=th3*15, toff=-((scroll*0.35)%tw3); if(toff>0)toff-=tw3; for(var tx3=toff;tx3<W;tx3+=tw3) g.drawImage(IMG.terrain,tx3,horizonY+2-th3,tw3,th3); } /* v9986: the terrain shell, scrolling at 0.35 behind the skyline */
  var far=IMG.far, fh=horizonY*0.80, sF=fh/1067, A=null;
  if(VENUE==="fair") A=slFerris(L);
  if(ready(far)){ var fw=fh*far.naturalWidth/far.naturalHeight;
    var off=-((scroll*0.6)%fw); if(off>0)off-=fw;
    for(var fx=off;fx<W;fx+=fw){ g.drawImage(far,fx,horizonY-fh,fw,fh); } }
  var near=IMG.near;
  if(ready(near)){ var nh=horizonY*0.94, nw=nh*near.naturalWidth/near.naturalHeight;
    var noff=-((scroll*1.3)%nw); if(noff>0)noff-=nw;
    for(var nx=noff;nx<W;nx+=nw) g.drawImage(near,nx,horizonY-nh+2,nw,nh); }
  g.setTransform(1,0,0,1,0,0); g.drawImage(runCv2,0,0);
  g.setTransform(DPR,0,0,DPR,0,0);
  var asph=IMG.asph, VG=VGOF();
  if(ready(asph)){ var ah=H-(horizonY+L.wallH), aw=ah*asph.naturalWidth/asph.naturalHeight;
    var aoff=-((scroll)%aw); if(aoff>0)aoff-=aw;
    g.save(); g.globalAlpha=VG.t;
    for(var ax=aoff;ax<W;ax+=aw) g.drawImage(asph,ax,horizonY+L.wallH,aw,ah);
    g.restore(); }
  g.setTransform(1,0,0,1,0,0); g.drawImage(runCv3,0,0);
  g.setTransform(DPR,0,0,DPR,0,0);
  if(A&&ready(IMG.flegs)) g.drawImage(IMG.flegs,A.x-scroll*0.6-95.675*A.asc,A.y-17.29*A.asc,191*A.asc,514*A.asc); /* v9986 ONE BIG WHEEL: the legs ride the single anchor */
  if(A&&ready(far)&&ready(IMG.fwheel)&&ready(IMG.fgond)) drawFerrisGroup(g,A.x-scroll*0.6,A.y,A,now,REDUCED); /* v9986: ONE wheel in the run too — the quiet strip's composed anchor, drifting with the far plane (scroll*0.6, no wrap): it stands behind the line at the launch and can never tile into two */
  drawSkyLife(g,now,L);
  /* world-locked furniture: tree pole + line at worldX(0), the finish
     stripe at the quarter, distance cones along the lane divider */
  var tx=worldX(0);
  g.fillStyle="#0b0e14"; g.fillRect(tx-L.poleW/2,L.treeTop,L.poleW,L.midBase-L.treeTop+4);
  g.fillStyle="#11141d"; g.fillRect(tx-0.30*L.ppmF,L.treeTop,0.60*L.ppmF,0.10*L.ppmF);
  g.fillStyle="rgba(255,255,255,.10)"; g.fillRect(tx-1,horizonY+L.wallH,2,H-horizonY-L.wallH);
  var finX=worldX(DIST_M);
  if(finX>-80&&finX<W+80){ var cw2=Math.max(6,runCam.sep*1.1);
    for(var fy=horizonY+L.wallH, row=0;fy<H;fy+=cw2,row++)
      for(var fxx=0;fxx<2;fxx++){ if((row+fxx)%2===0){ g.fillStyle="rgba(240,244,248,.45)"; g.fillRect(finX+fxx*cw2,fy,cw2,Math.min(cw2,H-fy)); } } }
  /* v9986 THE BILLBOARD — the strip's ONE sign: a large SQUARE neon
     board at DIST_M+4 on the far side, world-locked through worldX —
     the pair approaches it through the traps and passes it exactly
     once in the coast. The canonical logo fills the square; the neon
     is driven by the cycle's own beats (see _slNeon). */
  { var bbX=worldX(DIST_M+4);
    if(bbX>-360&&bbX<W+360){
      var totM=Math.min(4.3,(L.farBase-10)/L.ppmF); if(totM<1.2)totM=1.2;
      var faceM=totM*0.837, postM=totM-faceM, bF=faceM*L.ppmF, bBase=L.farBase-postM*L.ppmF, bTop=bBase-bF;
      var nI=_slNeon(now), bSp=_slBbBake(512);
      g.save();
      if(nI.i>0.02){ var bG=g.createRadialGradient(bbX,bTop+bF/2,4,bbX,bTop+bF/2,bF*0.95); bG.addColorStop(0,"rgba(255,46,166,"+(0.36*nI.i).toFixed(3)+")"); bG.addColorStop(0.6,"rgba(55,200,255,"+(0.14*nI.i).toFixed(3)+")"); bG.addColorStop(1,"rgba(55,200,255,0)"); g.fillStyle=bG; g.fillRect(bbX-bF,bTop-bF*0.45,bF*2,bF*1.9); }
      g.fillStyle="#141a28"; g.fillRect(bbX-1.55*L.ppmF,bBase,0.22*L.ppmF,L.farBase-bBase); g.fillRect(bbX+1.33*L.ppmF,bBase,0.22*L.ppmF,L.farBase-bBase);
      g.fillStyle="rgba(0,0,0,.35)"; g.fillRect(bbX-bF/2,bTop-3,bF,3);
      g.drawImage(bSp.face,bbX-bF/2,bTop,bF,bF);
      g.globalAlpha=Math.max(0,Math.min(1,nI.i)); g.drawImage(bSp.glow,bbX-bF/2,bTop,bF,bF); g.globalAlpha=1;
      if(nI.chase>0){ var cL=bF*0.91; g.save(); g.strokeStyle="rgba(255,240,200,"+(0.85*(1-nI.chase)).toFixed(3)+")"; g.lineWidth=Math.max(1.6,bF*0.012); g.setLineDash([bF*0.09,bF*0.055]); g.lineDashOffset=-nI.chase*cL*2; g.strokeRect(bbX-cL/2,bTop+(bF-cL)/2,cL,cL); g.restore(); }
      g.restore();
    }
  }
  g.fillStyle="rgba(255,120,40,.85)";
  for(var cm=30.48;cm<DIST_M;cm+=30.48){ var cxp=worldX(cm); if(cxp<-20||cxp>W+20) continue;
    g.beginPath(); g.moveTo(cxp,L.midBase-7); g.lineTo(cxp+4,L.midBase); g.lineTo(cxp-4,L.midBase); g.closePath(); g.fill(); }
  /* v9942 LANE-DEPTH ORDER, running strip: the same far -> tree -> K ->
     near sequence as the ground phases (the bulbs painted after both
     cars here, so a car passing the tree wore the lights on its roof) */
  if(CYC.racers.length===2) drawRunCar(g,CYC.racers[0],L);
  drawTreeAt(g,now,L,tx,treeState()||{stage:true},REDUCED);
  drawKLayer(g,now,L,REDUCED,true);
  if(CYC.racers.length===2) drawRunCar(g,CYC.racers[1],L);
  return built;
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
      if(r.x>=DIST_M){ r.done=true; r.et=r.tL; CYC.lastET[r.car.id]=+r.et.toFixed(3); }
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
      CYC.greenAt=CYC.tAbs; CYC.phase="run"; CYC.t=0;
      try{ auSwell(); }catch(e){}
    }
  }
  else if(CYC.phase==="run"){
    var doneBefore=(R[0].done?1:0)+(R[1].done?1:0);
    R.forEach(function(r){
      if(!r.launched&&CYC.tAbs-CYC.greenAt>=r.react){ r.launched=true; r.tL=0; }
      stepRacerSL(r,dt);
    });
    var doneNow=(R[0].done?1:0)+(R[1].done?1:0);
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

/* ================= the run camera + composed car draw ==================
   The camera is drawScene's own law: fov opens with the leader's speed,
   the anchor springs (4.5/s) toward the line, world points map through
   the leader. Lane bases and car sizes never change — only the world's
   scale does, exactly as the race view reframes at green. */
function runCam(dt){
  var R=CYC.racers, lead=R.length?Math.max(R[0].x,R[1].x,0):0;
  var leadCar=R.length?(R[0].x>=R[1].x?R[0]:R[1]):null;
  var mph=leadCar?leadCar.v*2.23694:0;
  var fov=86+Math.min(40,mph*0.25);
  var sep=W/fov;
  if(!runCam.init){ runCam.anchor=L0.lineX; runCam.init=true; }
  var target=L0.lineX;
  if(CYC.phase==="coast") target=L0.lineX+Math.min(W*0.5,Math.max(0,(lead-DIST_M))*sep*0.30);
  runCam.anchor+=(target-runCam.anchor)*(1-Math.exp(-dt*4.5));
  runCam.sep=sep; runCam.lead=lead;
  runCam.scrollM=lead-(runCam.anchor-L0.lineX)/sep;
  return runCam;
}
function worldX(wx){ return runCam.anchor+(wx-runCam.lead)*runCam.sep; }
var L0=null;                                     /* last frame's layout */
function frontCxFrac(car){
  var D=window.SpoolWheels&&window.SpoolWheels.DATA&&window.SpoolWheels.DATA[car.id];
  if(!D||!D.w||!D.w.length) return -1;
  var mx=-1; for(var i=0;i<D.w.length;i++){ if(typeof D.w[i][0]==="number"&&D.w[i][0]>mx) mx=D.w[i][0]; }
  return mx;                                     /* sprite fraction of the front tire centre */
}
function drawRunCar(g,r,L){
  var car=r.car, im=IMG["car-cy"+r.lane];
  if(!ready(im)) { if(car.sideArt) load("car-cy"+r.lane,car.sideArt); return; }
  var box=contentBox(im); if(!box) return;
  var iw=im.naturalWidth, ih=im.naturalHeight;
  var ppm=r.lane?L.ppmN:L.ppmF, base=r.lane?L.nearBase:L.farBase;
  var disp=1; try{ disp=window.__spoolPhys.scaleOf(car).disp||1; }catch(e){}
  var cw=4.6*ppm*disp*(r.lane?1:0.93), ch=cw*((box.b-box.t)*ih)/Math.max(1,(box.r-box.l)*iw);
  var inRun=(CYC.phase==="run"||CYC.phase==="coast");
  /* the physics point is the FRONT TIRE at the beam (the race's own
     timing): the nose sits (box.r - fc) of the sprite ahead of it */
  var fc=frontCxFrac(car);
  var behind=(fc>=0)?((box.r-fc)/Math.max(0.05,(box.r-box.l)))*cw:(cw*0.5);
  var noseX=inRun?(worldX(r.x)+behind):(L.lineX+r.x*ppm+behind);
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
  g.translate(cx,base);
  var composed=false;
  if(window.SpoolWheels&&window.SpoolWheels.drawCar){
    try{ composed=window.SpoolWheels.drawCar(g,car,cw,ch,[box.l,box.t,box.r,box.b],st,iw,ih,im); }catch(e){ composed=false; }
  }
  if(!composed){ g.drawImage(im,box.l*iw,box.t*ih,(box.r-box.l)*iw,(box.b-box.t)*ih,-cw/2,-ch,cw,ch); }
  g.restore();
}

/* ================= mode B backdrops (the running strip) ================
   The same plates, split for scroll: sky blit, far row at 0.6 parallax,
   near row at 1.3, stand + wall + grade screen-fixed, asphalt + light
   overlay scrolling at the world rate. Painted once per size/venue —
   the frame-cost law holds in both modes. */
var runCv1=null, runCv2=null, runCv3=null, runKey="";
function paintRunBackdrops(L){
  var VG=VGOF();
  function mk(){ var c=document.createElement("canvas"); c.width=cv.width; c.height=cv.height; return c; }
  runCv1=mk(); runCv2=mk(); runCv3=mk();
  var horizonY=L.horizonY, wallH=L.wallH;
  var g1=runCv1.getContext("2d"); g1.setTransform(DPR,0,0,DPR,0,0);
  var sky=IMG.sky;
  if(ready(sky)) drawCover(g1,sky,0,0,W,horizonY+2);
  else { var sg=g1.createLinearGradient(0,0,0,horizonY); sg.addColorStop(0,"#01030a"); sg.addColorStop(.55,"#071426"); sg.addColorStop(1,"#1a2c4c"); g1.fillStyle=sg; g1.fillRect(0,0,W,horizonY+2); }
  _slStars(g1,horizonY); /* v9986: the STAR SPHERE baked into the run sky — the moon itself is drawn LIVE in drawRunWorld, in front of these stars, so its crossing occults them */
  var g2=runCv2.getContext("2d"); g2.setTransform(DPR,0,0,DPR,0,0);
  var stand=IMG.stand;
  if(ready(stand)) g2.drawImage(stand,0,horizonY-0.905*L.sh,W,L.sh);
  else { g2.fillStyle="#0a0e1a"; g2.fillRect(0,horizonY-H*0.16,W,H*0.16); }
  var wall=IMG.wall;
  if(ready(wall)) drawCover(g2,wall,0,horizonY,W,wallH);
  else { g2.fillStyle="#232833"; g2.fillRect(0,horizonY,W,wallH); }
  var ag=g2.createLinearGradient(0,horizonY+wallH,0,H);
  ag.addColorStop(0,VG.a[0]); ag.addColorStop(.45,VG.a[1]); ag.addColorStop(1,VG.a[2]);
  g2.fillStyle=ag; g2.fillRect(0,horizonY+wallH,W,H-horizonY-wallH);
  if(VG.w>0){ var wg=g2.createLinearGradient(0,horizonY+wallH,0,horizonY+wallH+(H-horizonY-wallH)*0.45);
    wg.addColorStop(0,"rgba(255,150,60,"+VG.w+")"); wg.addColorStop(1,"rgba(255,150,60,0)");
    g2.fillStyle=wg; g2.fillRect(0,horizonY+wallH,W,(H-horizonY-wallH)*0.45); }
  var g3=runCv3.getContext("2d"); g3.setTransform(DPR,0,0,DPR,0,0);
  g3.save(); g3.globalCompositeOperation="lighter";
  function poolC3(px,py,prx,pry,rgb,pa){ var pg=g3.createRadialGradient(px,py,0,px,py,prx);
    pg.addColorStop(0,"rgba("+rgb+","+pa.toFixed(3)+")"); pg.addColorStop(1,"rgba("+rgb+",0)");
    g3.fillStyle=pg; g3.save(); g3.translate(px,py); g3.scale(1,pry/prx); g3.translate(-px,-py);
    g3.beginPath(); g3.arc(px,py,prx,0,6.2832); g3.fill(); g3.restore(); }
  poolC3(W*0.5,(L.farBase+L.nearBase)/2,W*0.62,(L.nearBase-L.farBase)*0.9,"255,196,120",VG.p*0.55);
  poolC3(L.lineX,L.farBase,W*0.30,(L.nearBase-L.farBase)*0.62,"255,196,120",VG.p);
  poolC3(L.lineX,L.nearBase,W*0.36,(L.nearBase-L.farBase)*0.8,"255,196,120",VG.p);
  var roofY2=horizonY-0.55*L.sh, Hd2=Math.min(W*0.185,roofY2-2,H*0.34), Wd2=Hd2*0.636;
  var signX=Math.min(W*0.86-Wd2/2,W-Wd2-8)+Wd2/2;
  poolC3(signX,(L.farBase+L.nearBase)/2,W*0.34,(L.nearBase-L.farBase)*1.05,"255,0,149",VG.n[0]);
  poolC3(signX,L.farBase+6,W*0.17,(L.nearBase-L.farBase)*0.5,"255,24,252",VG.n[0]*0.8);
  poolC3(W*0.15,(L.farBase+L.nearBase)/2,W*0.30,(L.nearBase-L.farBase)*0.9,"82,170,255",VG.n[1]);
  poolC3(signX,roofY2+3,Wd2*1.02,Hd2*0.15,"255,0,149",0.20);
  poolC3(signX,roofY2+2,Wd2*0.52,Hd2*0.085,"255,24,252",0.16);
  var sd=9921; function srnd(){ sd=(sd*16807)%2147483647; return sd/2147483647; }
  for(var si2=0;si2<12;si2++){ var sty=horizonY+wallH+srnd()*(H-horizonY-wallH)*0.8, stx=srnd()*W*0.45, stl=W*(0.22+srnd()*0.4), pk2=srnd()<0.58;
    var sgr=g3.createLinearGradient(stx,0,stx+stl,0), rgb2=pk2?"255,0,149":"82,170,255", sal=(pk2?VG.n[0]:VG.n[1])*(0.30+srnd()*0.45);
    sgr.addColorStop(0,"rgba("+rgb2+",0)"); sgr.addColorStop(.5,"rgba("+rgb2+","+sal.toFixed(3)+")"); sgr.addColorStop(1,"rgba("+rgb2+",0)");
    g3.fillStyle=sgr; g3.fillRect(stx,sty,stl,1.4+srnd()*2.6); }
  g3.restore();
  var rg2=g3.createLinearGradient(0,0,W,0);
  rg2.addColorStop(0,"rgba(255,0,149,"+(VG.n[0]*1.9).toFixed(3)+")");
  rg2.addColorStop(.5,"rgba(255,24,252,"+(VG.n[0]*0.9).toFixed(3)+")");
  rg2.addColorStop(1,"rgba(82,170,255,"+(VG.n[1]*1.9).toFixed(3)+")");
  g3.fillStyle=rg2; g3.fillRect(0,horizonY+wallH,W,2);
  g3.fillStyle="rgba(0,0,0,.30)"; g3.fillRect(0,L.farBase-H*0.012,W,H*0.012); g3.fillRect(0,L.nearBase-H*0.016,W,H*0.016);
}
function VGOF(){ return {desert:{a:["#232b3d","#141a28","#070a12"],t:.52,w:0,p:.16,n:[.19,.15]},
  fair:{a:["#2c2129","#1b141f","#0e0a11"],t:.30,w:.10,p:.10,n:[.13,.08]},
  city:{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}}[VENUE]||{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}; }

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
var TRB_EXOTIC8_S=["f40","f488","f8","m720","zr1","sf90","p1","jesko","venomf5","saleens7tt","vector","callaway","gto288"];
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
    if(e2.twg) e2.twg.gain.setTargetAtTime(0.055*Math.pow(T.boost,1.6)*duck*vol,t,0.04); }
   if(e2.tng) e2.tng.gain.setTargetAtTime(0.05*T.boost*Math.max(0.15,ldIn)*duck*vol,t,0.05);
   if(e2.tnf) e2.tnf.frequency.setTargetAtTime(700+1800*T.boost,t,0.06);
  }
  if(e2.crkSrc&&e2.crkG){
   var idleR=A.deep?700:900;
   var lopeW=Math.max(0,Math.min(1,1-(rpm-idleR)/Math.max(1,T.fade-idleR)));
   var rate=(8/Math.max(8,fire))/e2.crkSrc._dur;
   rate*=1+0.05*T.lope*lopeW*(trbHashS(Math.floor(t*2.7)*3+1)-0.5)*2;
   e2.crkSrc.playbackRate.setTargetAtTime(rate,t,0.03);
   T.ph=(T.ph||0)+fire*dt;
   e2.crkG.gain.setTargetAtTime(((T.crank==="cross_plane"?0.85:0)+T.lope*lopeW*0.45)*(0.85+0.3*trbHashS(Math.floor(T.ph)*5+2)),t,0.05);
  }
}
function engStartFor(r){
  if(!r||r.eng||!AU.live||!AU.ctx) return;
  var c=AU.ctx;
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
    if(pan){ g.connect(pan); pan.connect(c.destination); } else g.connect(c.destination);
    var nb=c.createBuffer(1,c.sampleRate,c.sampleRate), nd=nb.getChannelData(0);
    for(var i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    var ns=c.createBufferSource(); ns.buffer=nb; ns.loop=true;
    var nf=c.createBiquadFilter(); nf.type="bandpass"; nf.frequency.value=600; nf.Q.value=0.8;
    var ng=c.createGain(); ng.gain.value=0;
    ns.connect(nf); nf.connect(ng); if(pan){ ng.connect(pan); } else ng.connect(c.destination);
    o1.start(); o2.start(); o3.start(); ns.start();

    /* v9939 layers for this racer (params from the car's own spec) */
    var trbP=null; try{ trbP=engTrbParamsS(r.car,arch); }catch(_){}
    var tw1=null,tw2=null,twg=null,twlp=null,tns=null,tnf=null,tng=null,crkS=null,crkGS=null;
    if(trbP){
      if(arch.fmt){ /* the exhaust LP rides the hp slot (chain edit above) */
        try{ if(hp) hp.frequency.value=(trbP.exh==="muffled")?2500:((trbP.exh==="open")?7000:4500); }catch(_){}
      }
      if(trbP.turbo){
        tns=c.createBufferSource(); tns.buffer=nb; tns.loop=true;
        tnf=c.createBiquadFilter(); tnf.type="bandpass"; tnf.frequency.value=900; tnf.Q.value=0.7;
        tng=c.createGain(); tng.gain.value=0;
        tns.connect(tnf); tnf.connect(tng); if(pan){ tng.connect(pan); } else tng.connect(c.destination); tns.start();
        if(!arch.fmt){ tw1=c.createOscillator(); tw1.type="sine"; tw1.frequency.value=trbP.wbase;
          tw2=c.createOscillator(); tw2.type="sine"; tw2.frequency.value=trbP.wbase*1.5;
          twg=c.createGain(); twg.gain.value=0;
          twlp=c.createBiquadFilter(); twlp.type="lowpass"; twlp.frequency.value=6500; twlp.Q.value=0.5;
          tw1.connect(twg); tw2.connect(twg); twg.connect(twlp); if(pan){ twlp.connect(pan); } else twlp.connect(c.destination);
          tw1.start(); tw2.start(); }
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
    r.eng={o1:o1,o2:o2,o3:o3,flt:flt,gain:g,pan:pan,noise:ns,nflt:nf,ngain:ng,arch:arch,form:form,hp:hp,g3:g3,ph:0,jcy:-1,jdet:0,jamp:1,tlast:-1,loadS:0.75,trb:trbP,tw1:tw1,tw2:tw2,twg:twg,twlp:twlp,tns:tns,tnf:tnf,tng:tng,crkSrc:crkS,crkG:crkGS}; /* v9936: FMT nodes + jitter/load state ride the voice; v9939: trb layers ride too */
  }catch(e){ r.eng=null; }
}
function engStopFor(r,hard){
  if(!r||!r.eng) return; var e=r.eng; r.eng=null;
  try{ var t=AU.ctx?AU.ctx.currentTime:0;
    e.gain.gain.setTargetAtTime(0.0001,t,hard?0.03:0.10); if(e.ngain) e.ngain.gain.setTargetAtTime(0.0001,t,0.08);
    if(e.twg) try{ e.twg.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.tng) try{ e.tng.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    if(e.crkG) try{ e.crkG.gain.setTargetAtTime(0.0001,t,0.05); }catch(_){}
    setTimeout(function(){ try{e.o1.stop();}catch(_){} try{e.o2.stop();}catch(_){} try{e.o3.stop();}catch(_){} try{e.noise.stop();}catch(_){} try{if(e.tw1)e.tw1.stop();}catch(_){} try{if(e.tw2)e.tw2.stop();}catch(_){} try{if(e.tns)e.tns.stop();}catch(_){} try{if(e.crkSrc)e.crkSrc.stop();}catch(_){} },hard?120:450);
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
       if(pp>=96) lvlS*=((Math.sin(t*2*Math.PI*14)>0)?1:0.22);
       e.gain.gain.setTargetAtTime(lvlS,t,0.02);
      } else {
      e.o1.frequency.setTargetAtTime(base,t,0.03);
      e.o2.frequency.setTargetAtTime(base/2,t,0.03);
      e.o3.frequency.setTargetAtTime(base*1.5,t,0.03);
      e.flt.frequency.setTargetAtTime((A.deep?300:500)+p*1400+p*p*35,t,0.05);
      e.nflt.frequency.setTargetAtTime(500+p*2600,t,0.06);
      e.ngain.gain.setTargetAtTime((0.014+p*0.08)*laneG*stateG,t,0.06);
      var lvl=(0.13+p*0.16)*laneG*stateG;
      if(p>=0.96) lvl*=((Math.sin(t*2*Math.PI*14)>0)?1:0.22);   /* limiter bounce, engSet's own */
      e.gain.gain.setTargetAtTime(lvl,t,0.02);
      }
    }
    if(!(A.ev||A.air)){ var ldT2=(CYC.phase==="settle"||CYC.phase==="tree")?0.25:(r.launched?0.9:((CYC.phase==="coast")?0.1:0.3));
      try{ engTrbTickS(r,p,ldT2); }catch(_){}
      /* shift pop: the tach's own drop is the shift event */
      if(e.trb&&e.trb.turbo&&e._pP!==undefined&&p<e._pP-0.16&&ldT2>0.5&&e.trb.boost>0.2){ trbPopS(e,0.15*(e.trb.pop==="DEEP"?1.25:1),laneG*stateG); e.trb.duckT=t+0.12; }
      e._pP=p; }
    if(e.pan&&runCam.sep){ var sx=worldX(r.x); e.pan.pan.setTargetAtTime(Math.max(-0.6,Math.min(0.6,(sx/Math.max(1,W))*2-1)),t,0.1); }
  }catch(_){}
}

buildDom();
})();
