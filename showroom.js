/* v7293 SHOWROOM REBUILD (owner Dec 17: "showroom needs alot of work").
   v9878 RENAME (owner Dec 20 05:38, marketing/showroom/SPEC.md NAMING
   LAW): this viewer is THE SHOWROOM — side/front/rear stills are not a
   360, and no surface claims 360 until a car's full 16-angle filmstrip
   is live for that car. Internal ids (showroom360, __spool360) predate
   the law and stay; every player-visible label was renamed.
   v9871 INTERIM FIX: the turntable held only its TRUE rendered angles:
   4 stops x 90deg (FRONT 3/4 -> SIDE -> REAR 3/4 -> SIDE), every frame
   flat on its wheels on one ground line, plain dissolves between true
   frames, transport controls BELOW the stage.
   v9903 SIDE-PROFILE ONLY (owner ruling Dec 22, 2026 ~17:03, Finish
   Patch scope): the Showroom is downgraded to ONE view per car — the
   side profile — in a single scroll through all cars. The standard for
   that view: every car COMPLETE, CENTERED, and FLAWLESS. The turntable,
   the front 3/4 and rear 3/4 stops, auto-spin, drag-spin, the angle
   dots and the degree badge are REMOVED from the showroom UI. The
   front/rear art is BANKED, never deleted — it still lives at
   art/front/<id>.webp and art/rear/<id>.webp for every car and is
   simply no longer referenced here. Each card keeps the proven
   normalization: the side sprite's alpha bbox is measured once and the
   car is laid out on one turntable width fraction + one ground line,
   with the v9846 Compressed Truth scale (a kart sits small on the ring,
   a giant stays full width), so the scroll reads as one collection on
   one stage, car after car, whole and centered.
   v9916 INSPECT ZOOM (owner Dec 23, 2026, Live Window): pinch /
   double-tap / wheel zoom + drag pan inside each car's stage — the
   collector-inspect moment — with an honest per-car cap set by the
   sprite's own resolution. Full block at zOf/zApply below. */
(function(){
"use strict";
var host=document.getElementById("showroom360"); if(!host||typeof CARS==="undefined") return;
var ALL=CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
function owned(id){ try{return JSON.parse(localStorage.getItem("spoolclub_garage")||"[]").some(function(g){return g.id===id;});}catch(e){return false;} }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dimsOf(c){ /* v9846: the spec line carries the car's real dimensions */
 try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len) return " · "+s.len.toFixed(2)+" m long · "+s.h.toFixed(2)+" m tall"; }catch(e){}
 return "";
}
function scaleFactor(c){ /* v9846 Compressed Truth */
 var _sf=1; try{ var _so=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(_so&&_so.disp) _sf=Math.min(1,Math.pow(_so.disp,0.7)); }catch(e){}
 return _sf;
}
var startIdx=0;
ALL.forEach(function(c,i){ if(c.id==="r34") startIdx=i; });
/* v9903 SURFACE (owner ruling Dec 22 ~17:07): the showroom is its OWN
   surface — a fixed full-screen overlay with its own styled scroll —
   never a card inside the garage pager (two surfaces sharing one pager
   was the defect: the garage's page count and slices swallowed both).
   It opens from the jumpbar door or the garage door button below and
   closes with its own in-flow BACK bar; nothing of it lives in the
   stage pager any more. The native <select> picker is GONE (owner:
   raw OS chrome inside a styled game) — the scroll is the picker. */
host.style.cssText="position:fixed;inset:0;z-index:9700;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#070a12;display:none"; /* z 9700: above the screen pager bar (9600), which otherwise paints over the overlay's bottom edge; below the CHALLENGER edge tab (10002) */
host.setAttribute("role","dialog"); host.setAttribute("aria-label","The Showroom — every machine, side profile");
host.innerHTML=
 '<div style="position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(180deg,rgba(5,8,16,.97),rgba(5,8,16,.92));border-bottom:2px solid rgba(255,46,166,.55)">'
+'<button id="sr-back" type="button" style="min-height:48px;min-width:104px;padding:8px 14px;border-radius:999px;border:2px solid #37c8ff;background:rgba(10,18,36,.9);color:#fff;font-weight:900;font-size:15px;cursor:pointer">◀ BACK</button>'
+'<b style="font-size:17px;letter-spacing:.04em;color:#fff">THE SHOWROOM</b><span style="color:#9aa3ad;font-size:12px">all '+ALL.length+' machines · side profile · scroll the whole collection · pinch or double-tap a car to inspect it up close</span></div>'
+'<div style="padding:12px;background:radial-gradient(ellipse at 50% 0%,#1d2a47,#070a12 72%)">'
+'<div id="sr-scroll">'
+ALL.map(function(c,i){
 var lock=c.secret&&!owned(c.id), own=owned(c.id);
 var side=(c.sideArt||"art/side/"+c.id+".webp").split("?")[0]+"?v=9911";
 return '<div class="sr-card" id="sr-card-'+i+'" data-car="'+esc(c.id)+'" style="margin:0 0 14px">'
 +'<div class="sr-stage" style="position:relative;height:clamp(150px,44vw,240px);border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 84%,rgba(46,124,246,.38),transparent 56%),linear-gradient(180deg,rgba(5,8,16,.18),rgba(5,8,16,.66)),url(art/nightmeet-backdrop-land.webp?v=9878) center/cover;'+(c.id==="roadster2"?"box-shadow:inset 0 0 0 3px rgba(255,210,63,.85),inset 0 0 64px rgba(255,170,40,.45);":"")+'">'
 +'<div style="position:absolute;left:9%;right:9%;bottom:6.5%;height:15%;border-radius:50%;border:2px solid rgba(245,197,66,.6);box-shadow:0 0 26px rgba(46,124,246,.55) inset,0 0 18px rgba(245,197,66,.25);background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 72%);pointer-events:none"></div>'
 +'<img class="sr-img" data-i="'+i+'" alt="'+(lock?"Secret machine":esc(c.name))+'" draggable="false" loading="lazy" decoding="async" src="'+esc(side)+'" style="position:absolute;pointer-events:none;'+(lock?"filter:blur(14px) brightness(.55) drop-shadow(0 14px 18px rgba(0,0,0,.65));":"filter:drop-shadow(0 14px 18px rgba(0,0,0,.65));")+'">'
 +'<span style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.68);color:#f5c542;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none">'+(c.id==="roadster2"?"WHITE ROADSTER · DRIVABLE · WINNABLE · ":"")+'SIDE</span>'
 +'</div>'
 +'<div style="text-align:center;font-weight:800;font-size:16px;margin-top:7px">'+(lock?"Secret machine":esc((window.__spoolNumTag?window.__spoolNumTag(c):"")+c.name))+(own?"  ✓ IN YOUR GARAGE":"")+'</div>'
 +'<div style="text-align:center;color:#9aa3ad;font-size:12.5px">'+(lock?"Earn it by dethroning the Drag King — then see it here.":(c.hp+" hp · 0–60 "+c.zero+"s · top "+c.top+" mph · "+(c.years||"")+dimsOf(c)))+'</div>'
 +'</div>';
}).join("")
+'</div></div></div>';
var meta={}; /* src -> {nw,nh,box:{x,y,w,h}|null} alpha bbox, measured once */
var zst={}; /* v9916 inspect zoom: data-i -> {z,x,y}; declared here because layout() runs before the zoom block below */
function measure(src,img){
 if(meta[src]&&meta[src].box!==undefined)return;
 var m={nw:img.naturalWidth,nh:img.naturalHeight,box:null};
 try{
  var S=180, cv=document.createElement("canvas"),
      sc=Math.min(1,S/Math.max(m.nw,m.nh));
  cv.width=Math.max(1,Math.round(m.nw*sc)); cv.height=Math.max(1,Math.round(m.nh*sc));
  var cx=cv.getContext("2d",{willReadFrequently:true});
  cx.drawImage(img,0,0,cv.width,cv.height);
  var d=cx.getImageData(0,0,cv.width,cv.height).data,
      x0=cv.width,y0=cv.height,x1=-1,y1=-1;
  for(var y=0;y<cv.height;y++)for(var x=0;x<cv.width;x++){
   if(d[(y*cv.width+x)*4+3]>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  }
  if(x1>=0)m.box={x:x0/sc,y:y0/sc,w:(x1-x0+1)/sc,h:(y1-y0+1)/sc};
 }catch(e){ m.box=null; }
 meta[src]=m;
}
function layout(img){
 var stage=img.parentElement; if(!stage)return;
 var W=stage.clientWidth,H=stage.clientHeight; if(!W||!H)return;
 var c=ALL[+img.getAttribute("data-i")];
 var src=img.getAttribute("src");
 var m=meta[src];
 if(!m||!m.nw||!m.box){ /* not measured yet: safe contain, bottom-anchored, centered */
  img.style.left="4%"; img.style.width="92%"; img.style.height="82%";
  img.style.top=""; img.style.bottom="9%"; img.style.objectFit="contain"; img._capZ=2; zApply(img); return;
 }
 img.style.objectFit=""; img.style.objectPosition=""; img.style.bottom="";
 var targetW=W*.94*scaleFactor(c), scale=targetW/m.box.w;
 var maxH=H*.80; if(m.box.h*scale>maxH)scale=maxH/m.box.h;
 var iw=m.nw*scale, ih=m.nh*scale;
 var ground=H*.885; /* one ground line for every car */
 img.style.width=iw+"px"; img.style.height=ih+"px";
 img.style.left=(W/2-(m.box.x+m.box.w/2)*scale)+"px"; /* bbox center on stage center */
 img.style.top=(ground-(m.box.y+m.box.h)*scale)+"px";
 /* v9916: the honest inspect-zoom cap for this car at this size — the
    zoom stops where the sprite's own pixels run out (see zZoomAt) */
 img._capZ=Math.max(1.6,Math.min(3,1.3/(scale*(window.devicePixelRatio||1))));
 zApply(img);
}
var imgs=[].slice.call(host.querySelectorAll(".sr-img"));
imgs.forEach(function(img){
 function go(){ measure(img.getAttribute("src"),img); layout(img); }
 if(img.complete&&img.naturalWidth)go();
 img.addEventListener("load",go);
});
var rto=null;
window.addEventListener("resize",function(){ if(rto)clearTimeout(rto); rto=setTimeout(function(){ imgs.forEach(layout); },120); });
/* v9916 INSPECT ZOOM (owner Dec 23 15:57, Live Window; Layout Crew
   charter — GRID supervises, FIT verifies): the collector-inspect moment.
   Pinch / double-tap / wheel zooms the car's side profile inside its own
   stage; drag pans nose to tail. The transform rides the layout box the
   proven layout() already placed (left/top/width/height untouched) — no
   re-render, no new pipeline, transform-only cost. The cap is HONEST,
   per car: capZ = clamp(1.3 / (layoutScale * devicePixelRatio), 1.6, 3)
   — the zoom stops where the sprite's own pixels run out (a 1400px kart
   sprite caps lower than a 2800px master), never a blanket 3x into blur.
   Zoom state lives ONLY in this closure: it resets on car change (a new
   zoom elsewhere), on close/reopen, on resize/orientation change, and on
   Escape — it can never leak into racing, the Daily Drop, or any other
   surface. K's zoom (soul.js SOUL.MOMENT) is a different system and is
   NOT touched. Locked secret cars stay a blur — no zoom wired on them. */
var zstDeclaredAbove=true; /* zst itself is declared with meta above */
function zOf(img){ var i=img.getAttribute("data-i"); if(!zst[i])zst[i]={z:1,x:0,y:0}; return zst[i]; }
function zOrigin(img){
 var m=meta[img.getAttribute("src")];
 if(m&&m.box&&m.nw&&m.nh)return {x:(m.box.x+m.box.w/2)/m.nw*100,y:(m.box.y+m.box.h/2)/m.nh*100};
 return {x:50,y:50};
}
function zResetImg(img){ var s=zOf(img); s.z=1; s.x=0; s.y=0; zApply(img); }
function zResetAll(except){ imgs.forEach(function(im){ if(im!==except)zResetImg(im); }); }
function zApply(img){
 var s=zOf(img), st=img.parentElement; if(!st)return;
 if(img._capZ&&s.z>img._capZ)s.z=img._capZ; /* a resize can lower the honest cap */
 if(s.z<=1.001){ s.z=1; s.x=0; s.y=0; }
 else{
  var mx=st.clientWidth*0.85, my=st.clientHeight*0.95;
  s.x=Math.max(-mx,Math.min(mx,s.x)); s.y=Math.max(-my,Math.min(my,s.y));
 }
 var o=zOrigin(img);
 img.style.transformOrigin=o.x+"% "+o.y+"%";
 img.style.transform=s.z>1?("translate("+s.x+"px,"+s.y+"px) scale("+s.z+")"):"";
 st.style.touchAction=s.z>1?"none":"pan-y";
 st.style.cursor=s.z>1?"grab":"";
 var chip=st.querySelector(".sr-zreset"); if(chip)chip.style.display=s.z>1?"block":"none";
}
function zZoomAt(img,nz,cx,cy){ /* keep the stage point (cx,cy) fixed */
 var s=zOf(img), cap=img._capZ||3;
 nz=Math.max(1,Math.min(cap,nz));
 if(nz>1)zResetAll(img);
 var o=zOrigin(img);
 var Ox=img.offsetLeft+o.x/100*img.offsetWidth, Oy=img.offsetTop+o.y/100*img.offsetHeight;
 var r=nz/s.z;
 s.x=cx-Ox-(cx-Ox-s.x)*r; s.y=cy-Oy-(cy-Oy-s.y)*r; s.z=nz;
 zApply(img);
}
imgs.forEach(function(img){
 var st=img.parentElement; if(!st)return;
 var c=ALL[+img.getAttribute("data-i")];
 if(c&&c.secret&&!owned(c.id))return; /* locked: the blur is the view */
 var chip=document.createElement("button");
 chip.type="button"; chip.className="sr-zreset"; chip.textContent="⟲ RESET";
 chip.style.cssText="display:none;position:absolute;top:8px;right:8px;z-index:4;min-height:36px;padding:6px 12px;border-radius:999px;border:2px solid #37c8ff;background:rgba(5,8,16,.88);color:#fff;font-weight:800;font-size:12px;cursor:pointer";
 chip.addEventListener("click",function(e){ e.stopPropagation(); zResetImg(img); });
 st.appendChild(chip);
 /* ---- touch path: pinch + pan + double-tap (decided per gesture) ---- */
 var pinch=null, tPan=null, tapT=0, tapX=0, tapY=0, lastTouchEnd=0, tDown=null;
 st.addEventListener("touchstart",function(e){
  if(e.touches.length===2){
   var a=e.touches[0], b=e.touches[1], r=st.getBoundingClientRect();
   pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),
          cx:(a.clientX+b.clientX)/2-r.left, cy:(a.clientY+b.clientY)/2-r.top};
   tPan=null; tDown=null; e.preventDefault();
  }else if(e.touches.length===1){
   var t0=e.touches[0]; tDown={t:Date.now(),x:t0.clientX,y:t0.clientY};
   if(zOf(img).z>1)tPan={x:zOf(img).x,y:zOf(img).y,sx:t0.clientX,sy:t0.clientY,moved:false};
  }
 },{passive:false});
 st.addEventListener("touchmove",function(e){
  if(pinch&&e.touches.length===2){
   var a=e.touches[0], b=e.touches[1], r=st.getBoundingClientRect();
   var d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
   if(pinch.d>0&&d>0)zZoomAt(img,zOf(img).z*d/pinch.d,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);
   pinch.d=d; e.preventDefault();
  }else if(tPan&&e.touches.length===1){
   var t=e.touches[0], s=zOf(img);
   s.x=tPan.x+(t.clientX-tPan.sx); s.y=tPan.y+(t.clientY-tPan.sy);
   if(Math.abs(t.clientX-tPan.sx)+Math.abs(t.clientY-tPan.sy)>6)tPan.moved=true;
   zApply(img); e.preventDefault();
  }
 },{passive:false});
 st.addEventListener("touchend",function(e){
  lastTouchEnd=Date.now();
  if(e.touches.length<2)pinch=null;
  if(e.touches.length===0){
   var wasPan=tPan; tPan=null;
   if(wasPan&&wasPan.moved)return;
   if(e.changedTouches&&e.changedTouches.length){
    var t=e.changedTouches[0], now=Date.now();
    /* a tap is short and still — a scroll swipe that ends on the stage
       must never read as half of a double-tap */
    if(!tDown||now-tDown.t>300||Math.abs(t.clientX-tDown.x)+Math.abs(t.clientY-tDown.y)>14){ tDown=null; tapT=0; return; }
    tDown=null;
    if(now-tapT<350&&Math.abs(t.clientX-tapX)<48&&Math.abs(t.clientY-tapY)<48){
     var r=st.getBoundingClientRect(), s=zOf(img);
     if(s.z>1)zResetImg(img); else zZoomAt(img,Math.min(2.2,img._capZ||3),t.clientX-r.left,t.clientY-r.top);
     tapT=0;
    }else{ tapT=now; tapX=t.clientX; tapY=t.clientY; }
   }
  }
 });
 st.addEventListener("touchcancel",function(){ pinch=null; tPan=null; });
 /* ---- mouse path: drag-pan + double-click-tap + wheel ---- */
 var mPan=null, mTapT=0;
 st.addEventListener("pointerdown",function(e){
  if(e.pointerType!=="mouse")return;
  if(zOf(img).z>1){ mPan={x:zOf(img).x,y:zOf(img).y,sx:e.clientX,sy:e.clientY,moved:false}; try{st.setPointerCapture(e.pointerId);}catch(_){}}
 });
 st.addEventListener("pointermove",function(e){
  if(!mPan||e.pointerType!=="mouse")return;
  var s=zOf(img);
  s.x=mPan.x+(e.clientX-mPan.sx); s.y=mPan.y+(e.clientY-mPan.sy);
  if(Math.abs(e.clientX-mPan.sx)+Math.abs(e.clientY-mPan.sy)>6)mPan.moved=true;
  zApply(img);
 });
 st.addEventListener("pointerup",function(e){
  if(e.pointerType!=="mouse")return;
  var was=mPan; mPan=null;
  if(Date.now()-lastTouchEnd<700)return; /* synthesized mouse after touch */
  if(was&&was.moved)return;
  var now=Date.now();
  if(now-mTapT<350){
   var r=st.getBoundingClientRect(), s=zOf(img);
   if(s.z>1)zResetImg(img); else zZoomAt(img,Math.min(2.2,img._capZ||3),e.clientX-r.left,e.clientY-r.top);
   mTapT=0;
  }else mTapT=now;
 });
 st.addEventListener("pointercancel",function(){ mPan=null; });
 st.addEventListener("wheel",function(e){
  e.preventDefault();
  var r=st.getBoundingClientRect();
  zZoomAt(img,zOf(img).z*Math.exp(-e.deltaY*0.0016),e.clientX-r.left,e.clientY-r.top);
 },{passive:false});
});
document.addEventListener("keydown",function(e){
 if(e.key!=="Escape"||host.style.display==="none")return;
 var anyZ=imgs.some(function(im){return zOf(im).z>1;});
 if(anyZ)zResetAll(null); else closeShowroom();
});
function setCar(i){ /* programmatic jump: scroll the car into view, whole and centered */
 var card=document.getElementById("sr-card-"+i); if(!card)return;
 card.scrollIntoView({block:"center",behavior:"smooth"});
 var st=card.querySelector(".sr-stage");
 if(st){ var old=st.style.boxShadow; st.style.boxShadow=(old?old+",":"")+"0 0 0 3px rgba(245,197,66,.9)"; setTimeout(function(){ st.style.boxShadow=old; },1100); }
}
function openShowroom(){ zResetAll(null); host.style.display="block"; host.scrollTop=0; document.body.style.overflow="hidden"; }
function closeShowroom(){ zResetAll(null); host.style.display="none"; document.body.style.overflow=""; }
var backBtn=document.getElementById("sr-back");
if(backBtn)backBtn.addEventListener("click",closeShowroom);
document.addEventListener("click",function(e){
 var a=e.target&&e.target.closest?e.target.closest("[data-showroom-open]"):null;
 if(a){ e.preventDefault(); openShowroom(); }
});
/* the garage door: the showroom's way in from the garage surface it used
   to live inside — a styled button at the head of the garage list */
var gar=document.getElementById("garage");
if(gar&&gar.parentElement){
 var door=document.createElement("button");
 door.type="button"; door.setAttribute("data-showroom-open","1");
 door.textContent="🏆 THE SHOWROOM — every machine, side profile";
 door.style.cssText="display:block;width:100%;min-height:52px;margin:0 0 12px;padding:12px;border-radius:12px;border:2px solid #f5c542;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5a623 68%);color:#191919;font-weight:900;font-size:15px;cursor:pointer;box-shadow:0 0 14px rgba(245,197,66,.45)";
 gar.parentElement.insertBefore(door,gar);
}
window.__spool360={count:ALL.length, sideOnly:true,
 open:openShowroom, close:closeShowroom, isOpen:function(){return host.style.display!=="none";},
 zoomState:function(i){ var img=imgs[i]; if(!img)return null; var s=zOf(img); return {z:s.z,x:s.x,y:s.y,cap:img._capZ||null}; },
 zoomTo:function(i,z,fx,fy){ var img=imgs[i]; if(!img)return; var st=img.parentElement; zZoomAt(img,z,(fx==null?.5:fx)*st.clientWidth,(fy==null?.5:fy)*st.clientHeight); },
 resetZoom:function(i){ if(i==null||i===undefined)zResetAll(null); else if(imgs[i])zResetImg(imgs[i]); },
 frames:function(){return ["SIDE"];},
 setCar:setCar, angle:function(){return 90;},
 setAngle:function(){},
 measured:function(){ return imgs.map(function(img){ var m=meta[img.getAttribute("src")]; return !!(m&&m.box); }); },
 cards:function(){ return imgs.map(function(img){ var st=img.parentElement, r=img.getBoundingClientRect(), sr=st.getBoundingClientRect(), m=meta[img.getAttribute("src")];
   var out={ car:ALL[+img.getAttribute("data-i")].id, img:{x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)}, stage:{x:+sr.x.toFixed(1),y:+sr.y.toFixed(1),w:+sr.width.toFixed(1),h:+sr.height.toFixed(1)},
     measured:!!(m&&m.box), loaded:!!(img.complete&&img.naturalWidth) };
   if(m&&m.box&&m.nw){ var kx=r.width/m.nw, ky=r.height/m.nh;
     out.bbox={ x:+(r.x+m.box.x*kx).toFixed(1), y:+(r.y+m.box.y*ky).toFixed(1), w:+(m.box.w*kx).toFixed(1), h:+(m.box.h*ky).toFixed(1) };
     out.bboxCenterOff=+((out.bbox.x+out.bbox.w/2)-(sr.x+sr.width/2)).toFixed(1);
     out.bboxInside= out.bbox.x>=sr.x-1 && (out.bbox.x+out.bbox.w)<=sr.x+sr.width+1 && out.bbox.y>=sr.y-1 && (out.bbox.y+out.bbox.h)<=sr.y+sr.height+1;
   }
   return out; }); }};
})();
