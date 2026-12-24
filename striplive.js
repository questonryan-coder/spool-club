// Spool Club — STRIP LIVE (v9917): the living dragstrip. An arcade attract
// mode, modernised (owner order Dec 23, 2026): the strip alive at rest,
// built to be left on a TV as a background. VISTA owns the scene, GRID the
// chrome/exit behaviour, SCREEN the endurance standard.
//
// ENTRY, two doors: (a) IDLE ATTRACT — the main menu (home screen) left
// untouched for ~45 s slips into Strip Live on its own; (b) the STRIP LIVE
// hub door enters it immediately (the TV route).
// EXIT: ANY input (tap, click, keypress, wheel, controller) leaves at once
// and returns to the menu EXACTLY as it was — this module never calls the
// screen router, never scrolls, never writes save state; the exiting input
// itself is swallowed in the capture phase so it cannot land on the menu
// underneath. No confirm, no intermediate screen.
// SCENE: today's venue (the v9910 day rotation, window.__spoolVenue) drawn
// fullscreen from the game's own plates — sky, far + near skyline rows, the
// cast stand, the wall, the asphalt — with two cars staged at the line:
// the Daily Drop car in the near lane and a rotating cast member in the
// far lane (slow rotation, crossfaded). K stands at her post by the tree;
// the tree breathes its idle cycle. Every motion is driven by its real
// factor — the gust formula and flicker law are Asset Life's own (v9904),
// the horizon glow breathes as drawScene's does, K's pose rides the same
// unstaged-time stare the race staging uses, the light follows the real
// local time of day. Nothing is a flat loop pasted on.
// CHROME: none. While Strip Live is up there are no buttons, no HUD, no
// text overlays — the scene only.
// SOUND: silent by design. Idle entry has no user gesture, so audio could
// not legitimately start there; a background must not demand attention.
// ENDURANCE (SCREEN's standard): one rAF loop capped at 30 fps, canvas
// pixels capped like the race scene's own cap, guest rotation computed
// from the view clock (no accumulating timers), listeners added on entry
// and removed on exit, tab-hidden exits cleanly so a returning tab lands
// on the undisturbed menu with venue/diurnal state resynced by
// construction (both are pure functions of the day and the hour).
(function(){
"use strict";
var qs=new URLSearchParams(location.search);
var PIN=qs.get("striplive")==="1";              // check pin, house style (cf. ?venue=): shortens the idle arm for rig verification
var IDLE_MS=PIN?1500:45000;                     // the idle attract arm: ~45 s on the menu
var ROTATE_MS=PIN?20000:240000;                 // guest car rotation: 4 minutes a guest, crossfaded (pin shortens it so the rig can watch a rotation land)
var FADE_MS=1600;                               // guest crossfade — calm, this is a background
var FPS_MS=1000/30;                             // render cap: 30 fps is plenty for a living still
var K_REG={idle:{w:369,h:1025,cx:170.5,feetY:1024.4,span:1024.0},
           stare:{w:318,h:1026,cx:149.0,feetY:1025.2,span:1024.0}}; // K_POSE_REG (v9872), idle + stare only — her at-rest poses
var K_H=1.52;                                   // SOUL.K.HEIGHT_M — K is 1.52 m at her post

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
function guestAt(slot){ if(!POOL.length) return null;
  var c=POOL[(((DI*13+slot*7)%POOL.length)+POOL.length)%POOL.length];
  if(DROP&&c.id===DROP.id) c=POOL[(POOL.indexOf(c)+1)%POOL.length];
  return c; }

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
  load("asph","bg4k/asphalt.webp"); load("sign","bg4k/sign.webp"); load("moon","bg4k/moon.webp");
  if(VENUE==="fair"){ load("fwheel","bg4k/fair-wheel.webp"); load("fgond","bg4k/fair-gondola.webp"); load("flegs","bg4k/fair-legs.webp"); } /* v9922: the ferris wheel's lifted rotating group + level-hung gondola; v9924: its legs + hub ride their own sprite in the backdrop */
  load("k-idle","art/crew-crowd/k-pose-idle.webp?v=9872");
  load("k-stare","art/crew-crowd/k-pose-stare.webp?v=9872");
  if(DROP) load("car-drop",DROP.sideArt);
  var g0=guestAt(0); if(g0) load("car-g0",g0.sideArt);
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
var stats={frames:0,ms:0,maxMs:0,entered:0,lastEntry:""};
window.__striplive={isOn:function(){return on;},enter:function(){enter("api");},exit:function(){exitLive();},
  stats:function(){ return {on:on,frames:stats.frames,avgMs:stats.frames?+(stats.ms/Math.max(1,stats.frames)).toFixed(2):0,maxMs:+stats.maxMs.toFixed(2),entered:stats.entered,lastEntry:stats.lastEntry,venue:VENUE,drop:DROP?DROP.id:null,guest:stats.guest||null}; }};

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
  root.classList.add("on"); document.body.classList.add("striplive-on");
  document.body.style.overflow="hidden";
  EXIT_EV.forEach(function(ev){ window.addEventListener(ev,swallow,{capture:true,passive:false}); });
  sizeCanvas(); raf=requestAnimationFrame(frame);
}
function exitLive(){
  if(!on) return;
  on=false; if(raf) cancelAnimationFrame(raf); raf=0;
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
  lastFrame=now;
  var t0=performance.now(); var built=draw(now/1000); var ms=performance.now()-t0;
  if(!built){ stats.frames++; stats.ms+=ms; if(ms>stats.maxMs) stats.maxMs=ms; } /* backdrop-build frames are one-off paints, not the running cost */
}
function drawCover(g,im,x,y,w,h){ /* cover-fit a plate into a band, centre-cropped */
  var s=Math.max(w/im.naturalWidth,h/im.naturalHeight), dw=im.naturalWidth*s, dh=im.naturalHeight*s;
  g.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function drawCar(g,key,base,lineX,ppm,gapM,alpha){
  var im=IMG[key]; if(!ready(im)) return;
  var box=contentBox(im)||{l:0,r:1,t:0,b:1};
  var cw=4.6*ppm, dw=cw/Math.max(0.05,(box.r-box.l)), dh=dw*im.naturalHeight/im.naturalWidth;
  var dx=lineX-gapM*ppm-box.r*dw, dy=base-box.b*dh;
  g.save(); g.globalAlpha=alpha;
  g.fillStyle="rgba(0,0,0,.38)"; g.beginPath();
  g.ellipse(dx+(box.l+box.r)/2*dw,base+2,cw*0.46,Math.max(2,dh*0.05),0,0,6.2832); g.fill();
  g.drawImage(im,dx,dy,dw,dh); g.restore();
}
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
  if(VENUE==="city"&&ready(IMG.moon)){ var mz=Math.max(20,H*0.075); g.drawImage(IMG.moon,W*0.82-mz/2,H*0.09-mz/2,mz,mz); }
  /* skyline rows (far smaller, near larger — depth), bottoms at the stand.
     The plates are the race strip's own tiles: they wrap by design. */
  var far=IMG.far, near=IMG.near;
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
  var VG={desert:{a:["#4b3644","#33252f","#1d151e"],t:.34,w:.18,p:.13,n:[.11,.06]},
          fair:{a:["#2c2129","#1b141f","#0e0a11"],t:.30,w:.10,p:.10,n:[.13,.08]},
          city:{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}}[VENUE]||{a:["#1a2130","#101623","#070a12"],t:.30,w:0,p:.08,n:[.19,.15]}; /* v9921: n = the logo-neon strength [pink, cyan] per venue — city fullest, desert dusk-true */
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
  /* lane grooves + the line */
  g.fillStyle="rgba(0,0,0,.30)"; g.fillRect(0,L.farBase-H*0.012,W,H*0.012); g.fillRect(0,L.nearBase-H*0.016,W,H*0.016);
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
  var horizonY=H*(land?0.60:0.46), wallH=Math.max(9,H*0.045);
  var nearBase=H-Math.max(14,H*0.055), farBase=horizonY+wallH+(nearBase-horizonY-wallH)*0.42;
  var lineX=W*(land?0.58:0.78);
  var ppmN=(Math.min(W*(land?0.36:0.70),land?560:380))/4.6, ppmF=ppmN*0.93;
  var midBase=(farBase+nearBase)/2, treeTop=midBase-2.55*ppmF, poleW=Math.max(3,0.09*ppmF);
  var stand=IMG.stand, sh=ready(stand)?W*stand.naturalHeight/stand.naturalWidth:0;
  var L={horizonY:horizonY,wallH:wallH,nearBase:nearBase,farBase:farBase,lineX:lineX,ppmF:ppmF,midBase:midBase,treeTop:treeTop,poleW:poleW,sh:sh};
  var key=W+"x"+H+"|"+DPR+"|"+plateEpoch()+"|"+VENUE, built=false;
  if(!backCv||backKey!==key){ paintBackdrop(L); backKey=key; built=true; }
  g.setTransform(1,0,0,1,0,0); g.drawImage(backCv,0,0);
  g.setTransform(DPR,0,0,DPR,0,0);
  /* v9922 FERRIS WHEEL, v9924 RE-LAYERED: the turning group rides the
     composed anchor (slFerris) — ONE wheel, whole against the sky at
     every size, its legs + hub standing in the backdrop underneath. It
     turns at the race scene's 40 s motor pace, gondolas counter-hung
     level, rim bulbs chasing on the wheel's own angle. REDUCED holds it
     still, like every Strip Live motion. */
  if(VENUE==="fair"&&ready(IMG.far)&&ready(IMG.fwheel)&&ready(IMG.fgond)){
    var _slA=slFerris(L), _slS=_slA.asc;
    var _slPhi=REDUCED?0:now*0.15708; window.__slFerrisPhi=_slPhi;
    var _slCols=["255,217,160","255,154,106","122,208,255","255,217,160","255,122,138","255,217,160"];
    var _slHx=_slA.x, _slHy=_slA.y, _slR=_slA.R, _slWs=345*_slS;
    g.save(); g.translate(_slHx,_slHy); g.rotate(_slPhi); g.drawImage(IMG.fwheel,-_slWs/2,-_slWs/2,_slWs,_slWs); g.restore();
    for(var _slGd=0;_slGd<10;_slGd++){ var _slGa=-(_slGd*0.62832+0.31)+_slPhi, _slGx=_slHx+Math.cos(_slGa)*_slR, _slGy=_slHy+Math.sin(_slGa)*_slR+1.15*_slA.ppm;
      g.drawImage(IMG.fgond,_slGx-12*_slS,_slGy-13*_slS,24*_slS,26*_slS); }
    for(var _slBb=0;_slBb<28;_slBb++){ var _slBa=-(_slBb*0.22440)+_slPhi, _slBi=0.30+0.70*Math.pow(Math.max(0,Math.cos(_slBb*0.89760-_slPhi*3)),2);
      bulb(g,_slHx+Math.cos(_slBa)*_slR,_slHy+Math.sin(_slBa)*_slR,Math.max(0.8,3.2*_slS),_slCols[_slBb%6],_slBi*0.85); }
  }
  var gust=gustAt(now), di=diurnal();
  if(VENUE==="city"){
    for(var si=0;si<40;si++){ var sx=(si*97.3)%W, sy=(si*37.7)%Math.max(24,horizonY*0.62);
      g.fillStyle="rgba(235,244,255,"+(0.30+0.55*Math.abs(Math.sin(si*2.7+now*0.7))).toFixed(3)+")";
      g.beginPath(); g.arc(sx,sy,si%7?0.8:1.3,0,6.2832); g.fill(); }
  }
  /* horizon glow — breathes, as drawScene's does */
  var brA=0.05+0.04*Math.sin(now*0.16), glowC=VENUE==="desert"?"255,150,60":(VENUE==="fair"?"200,120,80":"70,110,190");
  var bg2=g.createRadialGradient(W*0.5,horizonY,10,W*0.5,horizonY,W*0.55);
  bg2.addColorStop(0,"rgba("+glowC+","+brA.toFixed(3)+")"); bg2.addColorStop(1,"rgba("+glowC+",0)");
  g.fillStyle=bg2; g.fillRect(0,0,W,horizonY);
  /* the club's neon spool, on the stand roof, flickering by its own law */
  var sign=IMG.sign;
  if(ready(sign)&&ready(stand)){ var roofY=horizonY-0.905*sh+0.355*sh;
    /* v9919: drawn from the sprite's ring crop with the pole bottoms ON
       the roof plane, plus the halo and the six blades, all riding the
       same flicker. v9923 ANCHOR + MOTOR (owner Dec 24 01:13 "anchor the
       sign so it reads as a rooftop sign", 01:14 "Animate it"): the
       sprite's own poles are 27 px of dark art — under 3 px on a phone —
       so the ring still floated in the sky. The sign now stands on drawn
       steel that survives the small screen: two posts at the sprite
       poles' own x (±0.703 of the ring radius, measured on the sprite),
       a crossbar, braces and foot plates on the roofline, and a dark hub
       housing at the axle. And the wheel TURNS: the ring crop (poles
       excluded — the steel replaces them) and the six blades rotate as
       one rigid group at a rooftop motor pace, one revolution per 16 s,
       under the same halo + flicker. The steel never flickers (it is not
       neon) and REDUCED holds the wheel still. */
    var Hd=Math.min(W*0.185,roofY-2,H*0.34), Wd=Hd*0.636;
    var dx=Math.min(W*0.86-Wd/2,W-Wd-8), sy=roofY-Hd;
    var scx=dx+Wd/2, scy=sy+Hd*0.318, snr=Hd*0.317, fl=0.35+0.65*flickAt(now);
    var phi=REDUCED?0:now*0.3927; /* 2π/16 — one revolution per 16 s */
    g.save();
    var hg=g.createRadialGradient(scx,scy,0,scx,scy,snr*2.1);
    hg.addColorStop(0,"rgba(255,64,192,"+(0.30*fl).toFixed(3)+")");
    hg.addColorStop(0.55,"rgba(64,224,255,"+(0.13*fl).toFixed(3)+")");
    hg.addColorStop(1,"rgba(64,224,255,0)");
    g.fillStyle=hg; g.beginPath(); g.arc(scx,scy,snr*2.1,0,6.2832); g.fill();
    /* the fixed steel: posts, braces, crossbar, feet, hub housing */
    var pw=Math.max(3.2,snr*0.16), postDX=snr*0.703, postTop=scy+snr*0.70;
    g.strokeStyle="#07090f"; g.fillStyle="#07090f"; g.lineCap="round"; g.lineWidth=pw;
    g.beginPath(); g.moveTo(scx-postDX,postTop); g.lineTo(scx-postDX,roofY); g.stroke();
    g.beginPath(); g.moveTo(scx+postDX,postTop); g.lineTo(scx+postDX,roofY); g.stroke();
    var braceY=postTop+(roofY-postTop)*0.52; g.lineWidth=Math.max(2,pw*0.72);
    g.beginPath(); g.moveTo(scx-postDX,braceY); g.lineTo(scx-postDX-snr*0.30,roofY-1); g.stroke();
    g.beginPath(); g.moveTo(scx+postDX,braceY); g.lineTo(scx+postDX+snr*0.30,roofY-1); g.stroke();
    var barH=Math.max(2.5,pw*0.85);
    g.fillRect(scx-postDX-snr*0.34,roofY-barH,(postDX+snr*0.34)*2,barH);
    g.fillRect(scx-postDX-pw*1.1,roofY-2,pw*2.2,2); g.fillRect(scx+postDX-pw*1.1,roofY-2,pw*2.2,2);
    g.beginPath(); g.arc(scx,scy,snr*0.30,0,6.2832); g.fill();
    /* the rotating wheel group — ring + blades, one rigid body */
    g.save(); g.translate(scx,scy); g.rotate(phi); g.globalAlpha=fl;
    g.drawImage(sign,280,194,462,462,-snr,-snr,2*snr,2*snr);
    g.strokeStyle="rgba(210,238,255,"+(0.9*fl).toFixed(3)+")"; g.lineWidth=Math.max(1.5,snr*0.09);
    for(var bi=0;bi<6;bi++){ var a2=bi*1.0472;
      g.beginPath();
      g.moveTo(Math.cos(a2)*snr*0.18,Math.sin(a2)*snr*0.18);
      g.lineTo(Math.cos(a2)*snr*0.58,Math.sin(a2)*snr*0.58);
      g.stroke(); }
    g.restore();
    /* roof spill shimmer — the thrown light breathes a trace in step
       with the wheel (two soft pulses a revolution, never a strobe) */
    g.save(); g.globalCompositeOperation="lighter";
    var shimA=(0.045+0.028*Math.sin(phi*2))*fl;
    var sg2=g.createRadialGradient(scx,roofY+2,0,scx,roofY+2,snr*1.45);
    sg2.addColorStop(0,"rgba(255,0,149,"+shimA.toFixed(3)+")"); sg2.addColorStop(1,"rgba(255,0,149,0)");
    g.fillStyle=sg2; g.translate(scx,roofY+2); g.scale(1,0.20); g.translate(-scx,-roofY-2);
    g.beginPath(); g.arc(scx,roofY+2,snr*1.45,0,6.2832); g.fill(); g.restore();
    g.restore(); }

  /* the far lane: a cast guest, rotating on the view clock, crossfaded */
  var slot=Math.floor(now*1000/ROTATE_MS), cur=guestAt(slot), prv=guestAt(slot-1);
  stats.guest=cur?cur.id:null;
  var into=(now*1000)%ROTATE_MS, fadeA=REDUCED?1:Math.min(1,into/FADE_MS);
  if(prv&&fadeA<1){ load("car-gp",prv.sideArt); drawCar(g,"car-gp",farBase,lineX,ppmF,0.35,1-fadeA); }
  if(cur){ load("car-g"+(slot%2),cur.sideArt); drawCar(g,"car-g"+(slot%2),farBase,lineX,ppmF,0.35,fadeA);
    var nxt=guestAt(slot+1); if(nxt) load("car-gn",nxt.sideArt); }
  /* the near lane: the Daily Drop car, staged all day */
  if(DROP) drawCar(g,"car-drop",nearBase,lineX,ppmN,0.35,1);

  /* the tree, breathing its idle cycle (8 s programme) — pole is backdrop */
  var treeX=lineX;
  var cyc=now%8, br=Math.max(2.2,0.075*ppmF);
  var a1=cyc>2.0&&cyc<5.3, a2=cyc>2.7&&cyc<5.3, a3=cyc>3.4&&cyc<5.3, grn=cyc>=4.1&&cyc<5.3, redOn=cyc>=6.5;
  var bx1=treeX-0.11*ppmF, bx2=treeX+0.11*ppmF, by=treeTop+0.24*ppmF, bs=0.30*ppmF;
  bulb(g,bx1,by,br,"255,240,200",1); bulb(g,bx2,by,br,"255,240,200",1);
  bulb(g,bx1,by+bs,br,"255,176,32",a1?1:0.12); bulb(g,bx2,by+bs,br,"255,176,32",a1?1:0.12);
  bulb(g,bx1,by+2*bs,br,"255,176,32",a2?1:0.12); bulb(g,bx2,by+2*bs,br,"255,176,32",a2?1:0.12);
  bulb(g,bx1,by+3*bs,br,"255,176,32",a3?1:0.12); bulb(g,bx2,by+3*bs,br,"255,176,32",a3?1:0.12);
  bulb(g,treeX,by+4*bs,br*1.15,"64,255,120",grn?1:0.12);
  bulb(g,treeX,by+5*bs,br*1.15,"255,64,64",redOn?1:0.12);
  /* a pennant on the tree, moving with the venue's wind (gust factor) */
  var fw=0.34*ppmF, fh2=0.13*ppmF, wave=REDUCED?0:Math.sin(now*6.0)*(0.10+0.30*gust)*fh2;
  g.fillStyle="#ff1e8a"; g.beginPath();
  g.moveTo(treeX+poleW/2,treeTop+2); g.quadraticCurveTo(treeX+poleW/2+fw*0.55,treeTop+2+wave,treeX+poleW/2+fw,treeTop+2+wave*1.4);
  g.quadraticCurveTo(treeX+poleW/2+fw*0.55,treeTop+2+fh2*0.6,treeX+poleW/2,treeTop+fh2); g.closePath(); g.fill();

  /* K at her post, between the lanes at the tree — her at-rest poses ride
     the same unstaged clock her staging stare does (idle, then the stare) */
  var unstagedS=(performance.now()-enterAt)/1000, pose=unstagedS>25?"stare":"idle";
  var kim=IMG["k-"+pose], reg=K_REG[pose];
  if(ready(kim)&&reg){ var kh=K_H*ppmF, sc=kh/reg.span, dw=reg.w*sc, dh=reg.h*sc;
    var kx=treeX-0.55*ppmF-reg.cx*sc, feetY=midBase+kh*0.05, dy=feetY-reg.feetY*sc;
    g.fillStyle="rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(treeX-0.55*ppmF,feetY+1,Math.max(3,kh*0.16),Math.max(1.2,kh*0.018),0,0,6.2832); g.fill();
    g.drawImage(kim,kx,dy,dw,dh); }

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

buildDom();
})();
