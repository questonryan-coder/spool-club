/* GARAGE BEAUTY VIEW — the Showroom, consolidated (owner ruling
   Dec 31, 2026 ~19:13 MST: "Consolidate it, it keeps breaking and im
   tired of trying to fix it"). The showroom's one real job — the big
   true-scale stage + inspect zoom — now lives at the head of the
   garage's own car dossier, rendered the garage's way: the car's
   canonical side art as a plain img (the same file the strip races),
   sized by ONE common metres-to-pixels constant for the whole fleet
   (physics scaleOf — the house Compressed Truth the race surface
   already uses), seated on one ground line. [v10044 P3-A AMENDMENT:
   the at-rest stage fit is now fit-to-stage — see layout(); the
   fleet-common scale rendered the subject at thumbnail size on this
   stage. FINISH-GATES D43 records the trade.] None of the showroom's
   machinery comes across: no baked-box framing math, no masks, no
   name plates or overlay chips on the car, no driver overlay, no
   livery swap, no per-car filters. One design per car, identical on
   every surface (owner law, Dec 31, 2026 ~19:17 MST) — where the
   showroom presented a car differently (Overboost's brightness lift,
   the livery swap), the garage/race presentation is the design and
   the variant died with the surface.
   ENGINE REV rides along, re-homed from the showroom cards: the
   button under the stage is the same button — same spec synth
   (enginerev.js, window.__spoolRev), same labels, same torque-rock +
   exhaust-puff gesture read off the rev envelope through the play()
   hooks. The rock rides the CSS individual rotate/translate
   properties, which compose OUTSIDE the transform list, so the
   inspect-zoom transform is never touched. */
(function(){
"use strict";
function fleet(){ var a=[]; if(typeof CARS!=="undefined")a=a.concat(CARS); if(typeof MONSTERS!=="undefined")a=a.concat(MONSTERS); return a; }
function carById(id){ var A=fleet(); for(var i=0;i<A.length;i++) if(A[i].id===id) return A[i];
 if(typeof PARKED!=="undefined") for(var j=0;j<PARKED.length;j++) if(PARKED[j].id===id) return PARKED[j]; return null; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function phys(c){ try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len) return s; }catch(e){} return null; }
function effL(c){ var s=phys(c); return s? s.disp*4.6 : 4.6; } /* effective metres — physics disp is the house Compressed Truth (true to 6.2 m, compressed beyond), the same length the race surface races */
function effH(c){ var s=phys(c); if(!s) return 1.3; return s.h*(effL(c)/s.len); }
var MAXL=0, MAXH=0;
function fleetMax(){ if(MAXL>0) return; fleet().forEach(function(c){ var l=effL(c), h=effH(c); if(l>MAXL)MAXL=l; if(h>MAXH)MAXH=h; });
 if(!(MAXL>0))MAXL=7.6; if(!(MAXH>0))MAXH=3.1; }
function sideSrc(c){ return c.sideArt||("art/side/"+c.id+".webp"); }
function revSpec(c){ try{ return window.__spoolRev?__spoolRev.specFor(c):null; }catch(e){ return null; } }

var CSS=
 ".gv-stage{position:relative;height:clamp(240px,58vw,360px);border-radius:12px;overflow:hidden;background:radial-gradient(ellipse 90% 60% at 50% 96%,#1a2a4a,#0a101f 62%,#06080f);box-shadow:inset 0 0 0 1.5px rgba(46,124,246,.45),inset 0 0 46px rgba(46,124,246,.10);margin-bottom:10px}"
+".gv-floor{position:absolute;left:4%;right:4%;bottom:11.5%;height:2px;background:linear-gradient(90deg,transparent,rgba(94,177,255,.55),transparent);pointer-events:none}"
+".gv-img{position:absolute;pointer-events:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.55))}"
+".gv-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:2px 0 10px}"
+".gv-rev{min-height:44px;padding:9px 26px;border-radius:999px;border:2px solid #ffd23f;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5a623 68%);color:#191919;font-weight:900;font-size:14px;letter-spacing:.06em;cursor:pointer}"
+".gv-rev[disabled]{border-color:#3a4152;background:rgba(10,14,24,.85);color:#7d8595;cursor:default}"
+".gv-hint{color:#9aa3ad;font-size:12px;line-height:1.35}";
var styleEl=document.createElement("style"); styleEl.textContent=CSS; document.head.appendChild(styleEl);

function stageHTML(c){
 var sp=revSpec(c);
 var btn=sp?('<button type="button" class="gv-rev" data-gv-rev>'+(sp.kind==="ev"?"⚡ REV":"🔊 REV")+'</button>')
           :('<button type="button" class="gv-rev" data-gv-rev disabled>NO REV — SPEC NOT ON FILE</button>');
 return '<div class="gv-stage" data-gv-stage data-gv-car="'+esc(c.id)+'">'
  +'<div class="gv-floor"></div>'
  +'<img class="gv-img" data-gv-img alt="'+esc(c.name)+'" draggable="false" data-lt-src="'+esc(sideSrc(c))+'">'
  +'</div>'
  +'<div class="gv-bar">'+btn+'<span class="gv-hint">Pinch or double-tap the car to inspect it up close — double-tap again to put it back.</span></div>';
}

/* ---- layout: fit-to-stage, one ground line ---- */
function layout(img){
 var stage=img.parentElement; if(!stage) return;
 var W=stage.clientWidth, H=stage.clientHeight; if(!W||!H) return;
 var c=carById(stage.getAttribute("data-gv-car")); if(!c) return;
 /* v10044 FIX PROTOCOL P3-A (class: flagship-surface subject under-scale):
    the v10041 fit used ONE fleet-common scale, K=min(.94W/MAXL,.82H/MAXH)
    — true-to-fleet, but on the 346px dossier stage it rendered the car
    at thumbnail size (Hazard 116x40 = 33% of stage width, Mowmonster
    21%), a small car on the floor under ~200px of empty stage, on the
    surface whose own hint promises an inspect view. The retired
    showroom filled its stage; the dossier stage does the same now:
    fit by width (.94W) with a height cap (.92H), centred, seated on the
    same ground line. effL/effH remain only as the no-natural-dims
    fallback aspect. Recorded in FINISH-GATES D43 — the fleet-common
    scale's relative-size read is the trade this pass makes, owner's
    call to revisit. */
 var w=.94*W;
 var h=(img.naturalWidth&&img.naturalHeight)? w*img.naturalHeight/img.naturalWidth : w*(effH(c)/effL(c));
 if(h>.92*H){ h=.92*H; w=(img.naturalWidth&&img.naturalHeight)? h*img.naturalWidth/img.naturalHeight : h*(effL(c)/effH(c)); }
 img.style.width=w+"px"; img.style.height=h+"px";
 img.style.left=((W-w)/2)+"px"; img.style.top=(H*.885-h)+"px";
 img._gvW=w; img._gvH=h;
 img._gvCap=img.naturalWidth? Math.max(1.6,Math.min(8, 1.3/((w/img.naturalWidth)*(window.devicePixelRatio||1)))) : 3;
 img._gvFit=Math.max(1.6,Math.min(img._gvCap, 2)); /* at rest the car already fills the stage — double-tap is now a true inspect zoom (2x, resolution-capped), not a fit */
 if(!img._gv) img._gv={z:1,x:0,y:0};
 apply(img);
}
function apply(img){
 var s=img._gv; if(!s) return;
 var stage=img.parentElement;
 if(s.z<=1.001){ s.z=1; s.x=0; s.y=0; img.style.transform=""; if(stage)stage.style.touchAction="pan-y"; return; }
 var mx=(img._gvW||img.offsetWidth)*s.z/2, my=(img._gvH||img.offsetHeight)*s.z*.5;
 s.x=Math.max(-mx,Math.min(mx,s.x));
 s.y=Math.max(0,Math.min(my,s.y)); /* ground law: the car may sink under pan, never lift off the line */
 img.style.transformOrigin="50% 100%";
 img.style.transform="translate("+s.x+"px,"+s.y+"px) scale("+s.z+")";
 if(stage)stage.style.touchAction="none";
}
function zoomAtPoint(img,nz,px){
 /* px is stage-relative. The zoom origin is the car's ground-centre
    (rendered at stage centre + translate x): solve the new translate
    so the stage point under the finger/cursor stays fixed
    horizontally. Vertically the ground law rules — apply() clamps y
    so the car's bottom never leaves the ground line. */
 var s=img._gv||(img._gv={z:1,x:0,y:0});
 var cap=img._gvCap||3; nz=Math.max(1,Math.min(cap,nz));
 var stage=img.parentElement, W=stage?stage.clientWidth:0;
 var r=nz/s.z; if(r===1){ apply(img); return; }
 s.x=(px-W/2)-((px-W/2)-s.x)*r;
 s.z=nz; apply(img);
}
function resetImg(img){ var s=img._gv||(img._gv={z:1,x:0,y:0}); s.z=1; s.x=0; s.y=0; apply(img); }
function toggleZoom(img){
 var s=img._gv||(img._gv={z:1,x:0,y:0});
 if(s.z>1.01) resetImg(img); else { s.z=img._gvFit||2; s.x=0; s.y=0; apply(img); }
}

/* ---- Engine Rev: the showroom's gesture, re-homed ---- */
var revVis=null;
function revStopVisuals(){
 if(!revVis) return;
 var v=revVis; revVis=null;
 if(v.img){ v.img.style.rotate=""; v.img.style.translate=""; }
 v.puffs.forEach(function(p){ if(p.el.parentElement)p.el.parentElement.removeChild(p.el); });
}
function stopRev(){ revStopVisuals(); try{ if(window.__spoolRev) __spoolRev.stop(); }catch(e){} }
function pressRev(stage,btn){
 var c=carById(stage.getAttribute("data-gv-car")); if(!c) return;
 var img=stage.querySelector(".gv-img"); if(!img) return;
 revStopVisuals();
 if(!window.__spoolRev) return;
 var puffs=[], lastFrac=0, lastPuff=0, token={};
 var hooks={
  onFrac:function(frac,load){
   if(!revVis||revVis.token!==token) return;
   if(!img.isConnected){ stopRev(); return; }
   var jit=frac>0.88?Math.sin(performance.now()*0.09)*0.13:0;
   var ang=(-(0.18+0.85*frac*load)+jit).toFixed(3)+"deg";
   var squat=(frac*load*1.9).toFixed(2)+"px";
   img.style.rotate=ang; img.style.translate="0 "+squat;
   var now=performance.now(), dF=frac-lastFrac; lastFrac=frac;
   for(var k=puffs.length-1;k>=0;k--){ var p=puffs[k], age=(now-p.t)/750;
    if(age>=1){ if(p.el.parentElement)p.el.parentElement.removeChild(p.el); puffs.splice(k,1); continue; }
    var sz=10+age*30; p.el.style.width=sz+"px"; p.el.style.height=sz+"px";
    p.el.style.left=(p.x-age*36)+"px"; p.el.style.top=(p.y-age*13)+"px";
    p.el.style.opacity=String(0.34*(1-age)); }
   if(dF<-0.004&&frac>0.32&&now-lastPuff>85&&puffs.length<12){
    lastPuff=now;
    var ir=img.getBoundingClientRect(), sr=stage.getBoundingClientRect();
    var el=document.createElement("span");
    el.style.cssText="position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(200,205,215,.85),rgba(140,145,155,.25) 60%,transparent 75%);pointer-events:none";
    var px=ir.left-sr.left+ir.width*0.05, py=ir.top-sr.top+ir.height*0.90;
    el.style.left=px+"px"; el.style.top=py+"px"; el.style.width="10px"; el.style.height="10px";
    stage.appendChild(el); puffs.push({el:el,t:now,x:px,y:py});
   }
  },
  onEnd:function(){ if(revVis&&revVis.token===token) revStopVisuals(); }
 };
 var r=__spoolRev.play(c,hooks);
 if(r&&r.ok) revVis={img:img,puffs:puffs,token:token};
}

/* ---- wiring (called by the dossier renders in index.html) ---- */
function wire(root){
 stopRev();
 var stage=root.querySelector?root.querySelector("[data-gv-stage]"):null;
 if(!stage) return;
 /* the car modal focuses its Close button on open, which scrolls the
    box to the bottom — with the stage leading the dossier that buried
    the car above the fold. The box starts at the top: the car first. */
 if(root.id==="car-modal"){ var bx=root.querySelector(".box"); if(bx) bx.scrollTop=0; }
 var img=stage.querySelector(".gv-img"); if(!img) return;
 if(!img._gv) img._gv={z:1,x:0,y:0};
 /* hydration fallback: the LT sweep owns data-lt-src, but a dossier
    opened off-viewport must never sit empty */
 setTimeout(function(){ if(img.getAttribute("data-lt-src")){ img.src=img.getAttribute("data-lt-src"); img.removeAttribute("data-lt-src"); } },600);
 if(img.complete&&img.naturalWidth) layout(img);
 img.addEventListener("load",function(){ layout(img); });
 requestAnimationFrame(function(){ layout(img); });
 /* REV button: label/disabled settled from the car's own spec */
 var btn=root.querySelector("[data-gv-rev]");
 if(btn){
  var c=carById(stage.getAttribute("data-gv-car")), sp=c?revSpec(c):null;
  if(sp){ btn.disabled=false; btn.textContent=(sp.kind==="ev"?"⚡ REV":"🔊 REV"); }
  else { btn.disabled=true; btn.textContent="NO REV — SPEC NOT ON FILE"; }
  btn.addEventListener("click",function(){ if(!btn.disabled) pressRev(stage,btn); });
 }
 /* inspect gestures on the stage */
 var pinch=null, pan=null, tapT=0, tapX=0, tapY=0, downT=null;
 stage.addEventListener("touchstart",function(e){
  if(e.touches.length===2){
   var a=e.touches[0], b=e.touches[1], r=stage.getBoundingClientRect();
   pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),cx:(a.clientX+b.clientX)/2-r.left,cy:(a.clientY+b.clientY)/2-r.top};
   pan=null; downT=null; e.preventDefault();
  }else if(e.touches.length===1){
   var t0=e.touches[0]; downT={t:Date.now(),x:t0.clientX,y:t0.clientY};
   if(img._gv.z>1.001) pan={x:img._gv.x,y:img._gv.y,sx:t0.clientX,sy:t0.clientY,moved:false};
  }
 },{passive:false});
 stage.addEventListener("touchmove",function(e){
  if(pinch&&e.touches.length===2){
   var a=e.touches[0], b=e.touches[1], r=stage.getBoundingClientRect();
   var d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
   if(pinch.d>0&&d>0) zoomAtPoint(img,img._gv.z*d/pinch.d,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);
   pinch.d=d; e.preventDefault();
  }else if(pan&&e.touches.length===1){
   var t=e.touches[0], s=img._gv;
   s.x=pan.x+(t.clientX-pan.sx); s.y=pan.y+(t.clientY-pan.sy);
   if(Math.abs(t.clientX-pan.sx)+Math.abs(t.clientY-pan.sy)>6)pan.moved=true;
   apply(img); e.preventDefault();
  }
 },{passive:false});
 stage.addEventListener("touchend",function(e){
  if(e.touches.length<2)pinch=null;
  if(e.touches.length===0){
   var was=pan; pan=null;
   if(was&&was.moved)return;
   if(e.changedTouches&&e.changedTouches.length){
    var t=e.changedTouches[0], now=Date.now();
    if(!downT||now-downT.t>300||Math.abs(t.clientX-downT.x)+Math.abs(t.clientY-downT.y)>14){ downT=null; tapT=0; return; }
    downT=null;
    if(now-tapT<350&&Math.abs(t.clientX-tapX)<48&&Math.abs(t.clientY-tapY)<48){ toggleZoom(img); tapT=0; }
    else { tapT=now; tapX=t.clientX; tapY=t.clientY; }
   }
  }
 });
 stage.addEventListener("touchcancel",function(){ pinch=null; pan=null; });
 var mPan=null, mTapT=0, lastTouchEnd=0;
 stage.addEventListener("touchend",function(){ lastTouchEnd=Date.now(); });
 stage.addEventListener("pointerdown",function(e){
  if(e.pointerType!=="mouse")return;
  if(img._gv.z>1.001){ mPan={x:img._gv.x,y:img._gv.y,sx:e.clientX,sy:e.clientY,moved:false}; try{stage.setPointerCapture(e.pointerId);}catch(_){} }
 });
 stage.addEventListener("pointermove",function(e){
  if(!mPan||e.pointerType!=="mouse")return;
  var s=img._gv;
  s.x=mPan.x+(e.clientX-mPan.sx); s.y=mPan.y+(e.clientY-mPan.sy);
  if(Math.abs(e.clientX-mPan.sx)+Math.abs(e.clientY-mPan.sy)>6)mPan.moved=true;
  apply(img);
 });
 stage.addEventListener("pointerup",function(e){
  if(e.pointerType!=="mouse")return;
  var was=mPan; mPan=null;
  if(Date.now()-lastTouchEnd<700)return;
  if(was&&was.moved)return;
  var now=Date.now();
  if(now-mTapT<350){ toggleZoom(img); mTapT=0; } else mTapT=now;
 });
 stage.addEventListener("pointercancel",function(){ mPan=null; });
 stage.addEventListener("wheel",function(e){
  var s0=img._gv;
  if(s0.z<=1.001&&!e.ctrlKey&&!e.metaKey)return; /* at rest the wheel belongs to the page */
  e.preventDefault();
  var r=stage.getBoundingClientRect();
  zoomAtPoint(img,s0.z*Math.exp(-e.deltaY*0.0016),e.clientX-r.left,e.clientY-r.top);
 },{passive:false});
}
var rto=null;
window.addEventListener("resize",function(){ if(rto)clearTimeout(rto); rto=setTimeout(function(){
 document.querySelectorAll(".gv-img").forEach(function(im){ layout(im); });
},120); });
document.addEventListener("click",function(e){
 var t=e.target&&e.target.id;
 if(t==="cdoss-close"||t==="mdoss-close"||t==="cm-close"||t==="cm-race") stopRev();
},true);
window.__spoolGarageView={ stageHTML:stageHTML, wire:wire, stop:stopRev };
})();
