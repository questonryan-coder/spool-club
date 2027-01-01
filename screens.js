/* v7293 pager = one compact UP/DOWN half-button unit (owner Dec 17 showroom shots: two big separate buttons covered the footer). v7221 PHONE SCREENS (owner Dec 17: pager over startup — intro is fixed so offsetParent is null, check computed display+rect; brand pill covered logo on phone, hidden (nav already says DRAG STRIP NIGHT); pager clears challenger pill; blank-page guard clamps index to real content bottom; phone header compact). v7077 SECTIONS FILL SCREEN, NO SCROLL (owner Dec 16: "sections should
   fill a screen and be separated by screen not scroll"; UP/DOWN flips).
   Arcade model: each of the six doors is a full-viewport screen; content
   taller than one screen flips by whole screens (UP/DOWN pager, arrow
   keys, wheel, swipe) — never a scrollbar, never clipped/unreachable
   (the v6525 pagination failure). Locked parts untouched: race, exhaust,
   wheels, logo, six doors, four buttons, attract. Race-live/fs/result
   clears the track transform so position:fixed race-card stays viewport.
   v9879 CONSOLIDATION (component 1, PLANNED PAGES): measure() no longer
   slices the track at blind viewport-height multiples — the system that
   cut the Crew Bracket card mid-sentence, shattered the Prize Counter
   into 6/11 pages and ended pages in void (owner exhibits, Dec 20
   03:49-04:03 MST). Pages are PACKED FROM CONTENT BLOCKS (cards,
   shelves, rows, notes); grid/flex rows merge into one block; headings
   glue to the block they name; a break may only fall BETWEEN blocks;
   the last page is rebalanced so no page ends in void; a >641px gutter
   is reserved while a screen has pages so the pager never covers
   content. ONE exception, named honestly: a single composed surface
   taller than the stage that cannot decompose into blocks (the race
   grid) pages INTERNALLY at its own offsets — never shared with other
   content. Shell, stage construction, pager unit and every trigger
   below are the v7293-v9867 system, unchanged. */
(function(){"use strict";
var wrap=document.querySelector(".wrap");if(!wrap)return;
var css=document.createElement("style");css.textContent=
"html,body{height:100dvh!important;overflow:hidden!important}"+
"body{padding-bottom:0!important}"+
".wrap{height:100dvh;display:flex;flex-direction:column;overflow:hidden}"+
".wrap>header,.wrap>#arcade-nav,.wrap>#jumpbar{flex:none}"+
"header .logo img{max-height:13dvh;width:auto!important;max-width:min(560px,86vw)}"+
"body.subpage header .logo img{max-height:11dvh}"+
"#jumpbar{gap:6px!important;padding:6px 0 2px!important}#jumpbar a{min-height:44px!important;font-size:13px!important}#jumpbar a.mode-race{min-height:48px!important;font-size:17px!important}"+
"#arcade-nav{padding:5px 10px 5px 112px!important} /* v8685 reserve BACK pill zone: MENU never hides behind it */#arcade-nav button{min-height:44px!important;padding:6px 12px!important}"+
"body:not(.race-live):not(.race-fs) #screen-race #drag-scene{min-height:0!important;height:min(34dvh,330px)!important}"+
"#screen-stage{flex:1;min-height:0;position:relative;overflow:hidden}"+
".screen-page{height:100%;overflow:hidden}"+
".screen-page[hidden]{display:none!important}"+
".page-track{transition:transform .35s ease;will-change:transform}"+
"body.race-fs .page-track,body.race-live .page-track{transform:none!important;will-change:auto!important}"+ /* v7533 will-change:transform made track the containing block for fixed race-card: card sat at wrap padding x=10, EXIT/Lane2/dash clipped right edge on phone */
"@media(prefers-reduced-motion:reduce){.page-track{transition:none}}"+
".screen-page .sec{min-height:0;margin-top:0;padding-top:14px;box-sizing:border-box}"+ /* v9879: secs size to content — min-height:100% manufactured void inside sections */
"@media(max-width:640px){.screen-page[data-page-screen=\"home\"]{height:calc(100% - 64px)}}"+ /* v9879: on the hub's screen the pager docks across the bottom — the home page's visible window ends 64px early so translated content can never bleed under the dock (fit.js sizeHub sizes the hub to match) */
".screen-page .sec,.screen-page .mini{content-visibility:visible}"+ /* v9879: block geometry must be real, not contain-intrinsic estimates */
".screen-page .sec{margin-right:0!important}"+ /* v9879: the v9870 frame-fill reclaim (fit.js: pink/shop secs at margin-right:-62/-68px) slid card ground under the pager — the owner exhibits show it eating ledger values and card names. With a real gutter the reclaim stands down: the pager never covers content, any width, either orientation. */
"@media(min-width:641px){.screen-page.pg-on{padding-right:86px;box-sizing:border-box}}"+ /* v9879: pager gutter at desktop/TV/landscape widths too — the landscape exhibits had NO gutter and the pager ate content */
".screen-page .screen-bar{position:static!important}"+
"#page-pager{position:fixed;right:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:9600;display:flex;flex-direction:column;align-items:stretch;width:68px;border-radius:16px;overflow:hidden;border:2px solid rgba(245,184,65,.55);box-shadow:0 6px 18px rgba(0,0,0,.6)}"+
"#page-pager[hidden]{display:none!important}"+
"#page-pager button{min-height:44px;padding:6px 4px;border:0;color:#fff;font-weight:900;font-size:12.5px;cursor:pointer;touch-action:manipulation}"+
"#page-up{background:linear-gradient(180deg,#232f4d,#0b0e17);color:#ffd23f;text-shadow:0 1px 0 #000} /* v9851 palette law (owner Dec 19, 00:14): pager joins the navy/gold family, same treatment both directions — the blue-up/pink-down pair fought every screen it floated over */"+
"#page-down{background:linear-gradient(0deg,#232f4d,#0b0e17);color:#ffd23f;text-shadow:0 1px 0 #000}"+
"#page-pager button:disabled{opacity:.38;cursor:default}"+
"#page-count{background:rgba(5,8,16,.96);color:#ffd23f;font-weight:900;font-size:11px;letter-spacing:.08em;padding:2px 0;text-align:center;border-top:2px solid rgba(245,184,65,.6);border-bottom:2px solid rgba(245,184,65,.6)}"+
"body.race-live #page-pager,body.race-fs #page-pager,body.attract-on #page-pager,body.initials-open #page-pager{display:none!important}"+
"@media(max-width:640px){.screen-page{padding-right:70px;box-sizing:border-box}.screen-page .sec{box-sizing:border-box}#drag-scene{margin-right:-62px!important} /* v8997 pager zone: lobby text/Prize CTA/Garage title/Clubhouse card never under floating UP/DOWN; race scene full width */#brand-night{display:none!important}header .tag{display:none!important}header .logo img{max-height:10dvh}#page-pager{bottom:calc(74px + env(safe-area-inset-bottom));right:8px;width:62px}#page-pager button{min-height:42px}#fs-exit,#result-exit{max-width:calc(100vw - 28px)!important;margin-right:12px!important;box-sizing:border-box!important}}";
document.head.appendChild(css);

/* Build stage: group every [data-screen] element by door, in DOM order. */
var stage=document.createElement("div");stage.id="screen-stage";
var first=wrap.querySelector("[data-screen]");
if(first)wrap.insertBefore(stage,first);else wrap.appendChild(stage);
var pages={},order=[];
wrap.querySelectorAll("[data-screen]").forEach(function(el){
 var name=el.getAttribute("data-screen");
 if(!pages[name]){
  var page=document.createElement("div");page.className="screen-page";page.setAttribute("data-page-screen",name);
  var track=document.createElement("div");track.className="page-track";
  page.appendChild(track);stage.appendChild(page);
  pages[name]={page:page,track:track,index:0,count:1,shift:0,content:0};
  order.push(name);
 }
 pages[name].track.appendChild(el);
});
/* Late arrivals (cycles card etc.) join their door's track. */
function adopt(){
 wrap.querySelectorAll(":scope > [data-screen]").forEach(function(el){
  var name=el.getAttribute("data-screen");
  if(pages[name])pages[name].track.appendChild(el);
 });
}

var pager=document.createElement("div");pager.id="page-pager";pager.setAttribute("aria-label","Screen pages");
pager.innerHTML='<button type="button" id="page-up" aria-label="Previous screen">▲ UP</button><div id="page-count" role="status">1 / 1</div><button type="button" id="page-down" aria-label="Next screen">▼ DOWN</button>';
document.body.appendChild(pager);
var upBtn=pager.querySelector("#page-up"),downBtn=pager.querySelector("#page-down"),countEl=pager.querySelector("#page-count");

function cur(){return document.body.getAttribute("data-arcade-screen")||"home";}
function racing(){var c=document.body.classList;return c.contains("race-live")||c.contains("race-fs")||c.contains("attract-on");}
/* ---- v9879 PLANNED PAGES: block collection ----------------------
   A block is the smallest surface that must never be split: a card,
   a shelf, a bay, a note, a row. Flow containers (known ids + the
   prize case + mini-grids + the gallery) recurse so their children
   become blocks; transparent wrappers (plain divs that only group
   blocks) recurse too; headings and the twin-strip GLUE to the block
   they name; the hub stays whole (fit.js sizes it to the stage). */
var FLOW_IDS={"prize-counter":1,"ps-card":1,"cy-card":1,"garage":1,"vault":1,"pc-gear":1,"crew":1,"sets":1,"trophies":1,"spool-crew-board":1};
var CARD_SEL=".card,.mini,.pc-top,.pc-shelf,.pc-counter-line,.ps-stage,.hub-cc,.sg-row";
function isCard(el){ try{ return !!(el.matches&&el.matches(CARD_SEL)); }catch(e){ return false; } }
function isFlow(el){
 if(el.id&&FLOW_IDS[el.id]) return true;
 if(el.id&&el.id.indexOf("cy-sec-")===0) return true; /* v9949 GRID STRUCTURE PASS (audit fixes 1+2): the clubhouse card's named sections (cy-sec-look/train/crew/wall/log/coach/ladder) decompose into their own sub-blocks, and the crew championship board joins FLOW_IDS — both were monolith blocks that stranded their page half-empty (clubhouse page 1 filled 37%, garage page 1 60%) and forced the sections behind them into blind oversize spans. Breaks now fall between sub-blocks; no block is ever cut, no content moves. */
 if(el.classList&&(el.classList.contains("pc-case")||el.classList.contains("mini-grid")||el.classList.contains("beats"))) return true;
 return false;
}
function isTransparent(el){
 if(isCard(el)||isFlow(el)) return false;
 var kids=el.children; if(!kids||!kids.length) return false;
 for(var i=0;i<kids.length;i++){ var k=kids[i];
  if(isFlow(k)||isCard(k)||isTransparent(k)) return true; }
 return false;
}
function collect(track){
 var out=[];
 (function walk(el){
  var kids=el.children;
  for(var i=0;i<kids.length;i++){ var k=kids[i];
   if(k.classList&&k.classList.contains("screen-bar")){ out.push({el:k,glue:true}); continue; }
   if(k.tagName==="H2"||k.id==="twin-strip"||(k.classList&&(k.classList.contains("ps-h")||k.classList.contains("bay-h")||k.classList.contains("cy-h")))){ out.push({el:k,glue:true}); continue; } /* v9949: .cy-h section headings glue to the block they name, same law as .bay-h — a clubhouse heading never strands at a page bottom now that its section decomposes */
   if(k.id==="hub-sec"){ out.push({el:k,glue:false}); continue; }
   if(isFlow(k)||isTransparent(k)){ walk(k); continue; }
   out.push({el:k,glue:false});
  }
 })(track);
 return out;
}
function topOf(el,track){ var t=0,n=el; while(n&&n!==track&&n!==stage){ t+=n.offsetTop||0; n=n.offsetParent; } return t; }
function measure(p){
 var H=stage.clientHeight||1;
 if(window.innerWidth<=640&&p.page&&p.page.getAttribute("data-page-screen")==="home") H=Math.max(200,H-64); /* v9879: on the hub's own screen at phone widths the pager DOCKS across the bottom (fit css6) — page windows end 64px early so no block or oversize span ever runs under the dock (probe-caught on the race-card spans, run4) */
 p.H=H;
 var raw=collect(p.track), bs=[];
 raw.forEach(function(b){
  var h=b.el.offsetHeight||0; if(h<=0) return;
  var t=topOf(b.el,p.track);
  bs.push({el:b.el,glue:!!b.glue,top:t,bottom:t+h,h:h});
 });
 /* merge blocks whose vertical ranges overlap (grid/flex rows are
    one visual unit — a break may not fall between row neighbours) */
 var merged=[];
 bs.forEach(function(b){
  var last=merged[merged.length-1];
  if(last&&b.top<last.bottom-2){ last.bottom=Math.max(last.bottom,b.bottom); last.h=last.bottom-last.top; last.els.push(b.el); }
  else merged.push({top:b.top,bottom:b.bottom,h:b.h,els:[b.el],glue:b.glue});
 });
 /* hairline blocks (<=4px dividers/spacers) fold into a neighbour —
    they name nothing and fill nothing; left alone, one landing at a
    boundary became a 2px page of its own (probe-caught, clubhouse) */
 for(var hi=merged.length-1;hi>=0;hi--){ if(merged[hi].h<=4&&merged.length>1){ var ht=merged[hi-1]||merged[hi+1]; if(merged[hi-1]){ ht.bottom=Math.max(ht.bottom,merged[hi].bottom); ht.h=ht.bottom-ht.top; } else { ht.top=Math.min(ht.top,merged[hi].top); ht.h=ht.bottom-ht.top; } merged.splice(hi,1); } }
 p.blocks=merged;
 p.content=merged.length?merged[merged.length-1].bottom:0;
 /* ---- pack: breaks only between blocks ---- */
 var plan=[], page=null, pending=[];
 function startPage(off,items){ var pg={off:Math.max(0,off),items:items||[],fill:0,oversize:false}; plan.push(pg); return pg; }
 function closePage(){ if(page){ if(page.items.length){ page.fill=page.items[page.items.length-1].bottom-page.off; } else { var ix=plan.indexOf(page); if(ix>=0) plan.splice(ix,1); } } page=null; } /* v9879: a page whose items were all carried away as glue is REMOVED, never shipped as a blank page */
 merged.forEach(function(b){
  if(b.els&&b.els[0]&&b.els[0].id==="hub-sec"){ /* the hub is exactly one page by design, never spanned */
   closePage(); var hp=startPage(b.top,[b]); hp.fill=b.h; pending=[]; page=null; return; }
  if(b.h>H-44){ /* oversize single surface: internal spans, never shared */
   if(page){ var cg=[]; while(page.items.length&&page.items[page.items.length-1].glue) cg.unshift(page.items.pop()); if(cg.length) pending=cg; }
   closePage();
   var o=(pending.length?pending[0].top:b.top), first=true;
   while(true){
    var pg=startPage(o,first?(pending.concat([b])):[b]); pg.oversize=true;
    pg.fill=Math.min(H,b.bottom-o);
    if(o+H>=b.bottom-2) break;
    if(b.bottom-(o+H)<=14){ pg.fill=b.bottom-o; break; } /* v9879: a <=14px tail never becomes its own page — the span stretches to the block's end (the tail is a border/padding sliver; a page turn for 11px of border is the void-page defect in a wig, caps-caught on the landscape showroom) */
    var nx=o+(H-6);
    if(b.bottom-nx<H*0.5) nx=b.bottom-Math.ceil(H*0.5); /* v9909 FINISH PATCH (owner ruling 6): the tail span of an oversize block never ships as a sliver page — a 45px tail on a 786px window WAS the blank pager screen (shop page 5, cap-caught Dec 23: the club ledger's last two lines alone on a dark page; the drop card's tail page was the same shape at 237px). The final span now starts early enough to carry at least half a window, and the content that follows the block flows into the same window — the page reads full. Span count is unchanged; only the last boundary moves. */
    o=nx; first=false;
   }
   pending=[]; page=null;
   return;
  }
  if(!page){ page=startPage((pending.length?pending[0].top:b.top),pending.slice()); pending=[]; }
  if(b.bottom-page.off>H-2&&page.items.length){
   var carried=[];
   while(page.items.length&&page.items[page.items.length-1].glue) carried.unshift(page.items.pop());
   closePage();
   if(carried.length&&carried.reduce(function(s,g){return s+g.h;},0)<=44) pending=carried;
   page=startPage((pending.length?pending[0].top:b.top),pending.slice()); pending=[];
  }
  page.items.push(b);
 });
 closePage();
 if(!plan.length) plan.push({off:0,items:[],fill:0,oversize:false});
 /* ---- rebalance: no page ends in void ---- */
 /* a lone final block may ride the unused tail of an oversize span
    when it fits WHOLE inside that span's window (it is placed, not
    sliced — the span's own content ends above it) */
 if(plan.length>=2){
  var l0=plan[plan.length-1], p0=plan[plan.length-2];
  if(p0.oversize&&!l0.oversize&&l0.items.length===1&&!l0.items[0].glue){
   var fb=l0.items[0];
   if(fb.bottom-p0.off<=H-2){ p0.items.push(fb); p0.fill=fb.bottom-p0.off; plan.pop(); }
  }
 }
 for(var r=0;r<3;r++){
  if(plan.length<2) break;
  var last=plan[plan.length-1], prev=plan[plan.length-2];
  if(last.oversize||prev.oversize) break;
  if(last.fill>=H*0.45) break;
  if(prev.items.length<2) break;
  var mv=prev.items[prev.items.length-1]; if(mv.glue) break;
  var lastBottom=last.off+last.fill;
  if(lastBottom-mv.top>H-2) break;
  prev.items.pop(); prev.fill=prev.items.length?prev.items[prev.items.length-1].bottom-prev.off:0;
  last.items.unshift(mv); last.off=mv.top; last.fill=lastBottom-last.off;
 }
 /* v9909 (ruling 6, second half of the class): the same no-void rule
    for MIDDLE pages. A page that closed short because the next block
    is tall pulls the next page's first block up when that block fits
    WHOLE inside its window (seam law intact — blocks are never cut;
    a glued candidate stays with its successor and is skipped). A page
    whose only neighbour is a too-tall block keeps its short fill: it
    carries a complete card, which is a short page, not a void. */
 for(var pi=0;pi<plan.length-1;pi++){
  var cp=plan[pi], np=plan[pi+1];
  if(cp.oversize||np.oversize) continue;
  if(cp.fill>=H*0.45) continue;
  if(!np.items.length) continue;
  var cand=np.items[0];
  if(cand.glue) continue;
  if(cand.bottom-cp.off>H-2) continue;
  if(np.items.length>1 && np.items[np.items.length-1].bottom-np.items[1].top<H*0.45) continue; /* v9915 GRID donor guard: a pull that fills this page by stranding the NEXT page under the void floor only moves the void (Prize Counter crew tail: the pull lifted the crew grid up and left the supporters wall alone on a 10% page). A pull that empties the donor outright still merges the pages. */
  np.items.shift();
  cp.items.push(cand); cp.fill=cand.bottom-cp.off;
  if(np.items.length){ np.off=np.items[0].top; np.fill=np.items[np.items.length-1].bottom-np.off; }
  else { plan.splice(pi+1,1); pi--; }
 }
 p.plan=plan; p.count=plan.length;
 if(p.index>p.count-1)p.index=p.count-1;
 if(p.index<0)p.index=0;
 p.shift=0;
}
function apply(){
 adopt();
 var name=cur();
 order.forEach(function(n){
  var p=pages[n],on=n===name;
  p.page.hidden=!on;
  if(on){
   p.page.classList.toggle("pg-on",p.count>1); /* v9879: gutter state from the previous measure; this measure re-runs under it if it just appeared (converges in one extra pass) */
   measure(p);
   var pg=p.plan&&p.plan[p.index]; var off=pg?pg.off:0; p.track.style.transform=(racing()||off===0)?"none":"translateY("+(-off)+"px)";
   if(pg){ var cb=Math.max(0,(p.H||stage.clientHeight||0)-pg.fill); var raceUp=racing()||document.body.classList.contains("race-result")||document.body.classList.contains("race-done"); p.page.style.clipPath=(!raceUp&&cb>2)?("inset(0 0 "+cb+"px 0)"):""; } /* v9879: clip the page at its planned fill — the next block never peeks into the window's bottom band (the Prize Counter shelf label bled 30px into page 1, caps-caught). Full pages (fill=H, incl. every race span) get NO clip-path: a clip would trap the position:fixed race card. v9978: the fill=H assumption FAILED live (Dec 26 results sweep): the home page's current plan page can carry a stale short fill (measured 69px) when the fixed race card takes the stage, and the clip then erased the whole fs results panel below y=69 — REMATCH / CHANGE CAR / SHARE painted nowhere and hit-tested to #screen-stage (the owner's dead CHANGE CAR carried this second cause under the v9976 pointer-events one). While any race state is up the clip is never applied; apply() re-runs on body class changes, so the clip clears the moment a race starts and returns when the race state clears. */
  }
 });
 var p=pages[name];
 if(p){
  countEl.textContent=(p.index+1)+" / "+p.count;
  upBtn.disabled=p.index<=0;downBtn.disabled=p.index>=p.count-1;
  var intro=document.getElementById("intro");var introOn=!!(intro&&!intro.hidden&&getComputedStyle(intro).display!=="none"&&intro.getBoundingClientRect().height>40); /* v7221 fixed intro: offsetParent always null */
  var cm=document.getElementById("car-modal");var modalOn=!!(cm&&getComputedStyle(cm).display!=="none"); /* v10045 FIX PROTOCOL P1-B (class: fixed chrome over modal): openCar (index.html, v10038 R3) hides the pager on open, but this apply() is the pager's visibility OWNER and recomputed hidden without a modal term — any apply() during the modal (measure/resize/page pass) un-hid the pager (z 9600) over the dossier (modal z 80), covering the Close button's right edge and clipping driver text (live captures v10040 + v10041). The modal term now lives here, with the owner; openCar's own hide stays as the immediate path. */
  pager.hidden=p.count<2||racing()||introOn||modalOn;
 }
 stage.scrollTop=0;window.scrollTo(0,0);wrap.scrollTop=0;if(document.documentElement)document.documentElement.scrollTop=0;if(document.body)document.body.scrollTop=0; /* v8685 shell scroll reset: BACK pill/nav never leave viewport */
}
function flip(d){
 if(racing())return;
 var p=pages[cur()];if(!p)return;
 measure(p);
 var next=Math.min(p.count-1,Math.max(0,p.index+d));
 if(next!==p.index){p.index=next;p.shift=0;apply();}
}
upBtn.onclick=function(){flip(-1);};
downBtn.onclick=function(){flip(1);};

document.addEventListener("keydown",function(e){
 if(racing()||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||""))return;
 if(e.key==="ArrowDown"||e.key==="PageDown"){e.preventDefault();flip(1);}
 else if(e.key==="ArrowUp"||e.key==="PageUp"){e.preventDefault();flip(-1);}
});
var wheelAcc=0,wheelLock=0;
stage.addEventListener("wheel",function(e){
 if(racing())return;
 e.preventDefault();
 var now=Date.now();if(now<wheelLock)return;
 wheelAcc+=e.deltaY;
 if(Math.abs(wheelAcc)>60){flip(wheelAcc>0?1:-1);wheelAcc=0;wheelLock=now+400;}
},{passive:false});
var touchY=null,swiped=false;
stage.addEventListener("touchstart",function(e){touchY=e.touches[0].clientY;swiped=false;},{passive:true});
stage.addEventListener("touchend",function(e){
 if(touchY===null||racing())return;
 var dy=touchY-e.changedTouches[0].clientY;touchY=null;
 if(Math.abs(dy)>70){swiped=true;flip(dy>0?1:-1);}
},{passive:true});
stage.addEventListener("click",function(e){
 if(swiped){e.preventDefault();e.stopPropagation();swiped=false;}
},true);

/* scrollIntoView = flip to the screen-page holding the target.
   v7245 Jesko switch break: target in another door measured while its
   page was hidden (rect 0) -> landed page 1 / stale blank instead of
   the race card. Unhide+measure first, offsetTop chain (transform-free). */
var origSIV=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(opts){
 var scr=this.closest?this.closest("[data-screen]"):null;
 if(scr&&scr.getAttribute("data-screen")!==cur()&&window.__spoolScreen){
  window.__spoolScreen(scr.getAttribute("data-screen"),true);
 }
 var p=pages[cur()];
 if(p&&p.track.contains(this)){
  apply();measure(p);
  var top=0,n=this;
  while(n&&n!==p.track&&n!==stage){top+=n.offsetTop||0;n=n.offsetParent;}
  /* v9879: the target lands on its PLANNED page — the page whose
     offset most recently passed the target's top. The v7293
     centering shift is retired: planned pages put a whole card on
     its own page by construction, no shift required. */
  var idx=0; for(var i=0;i<p.plan.length;i++){ if(top>=p.plan[i].off-2) idx=i; }
  p.index=idx;
  apply();return;
 }
 if(this.id==="global-back"||this.id==="page-pager"||this.id==="cab-panel"||this.id==="arcade-nav")return; /* v8685 fixed chrome: already in viewport, native scroll would shove the shell */
 if(!scr)return origSIV.call(this,opts);
};

/* Recompute on screen/race change, resize, and content growth. */
var pending=false;
function soon(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;apply();});}
/* v9867 rider (b) FREEZE FIX: content-growth mutations inside the
   stage used to schedule a full apply() (adopt() querySelectorAll +
   measure() forced-layout reads + style writes) on the next frame —
   and the game mutates stage DOM every frame of a race (HUD text),
   so apply() ran PER FRAME and starved the main thread on weak
   CPUs (the owner's Xbox Edge freezes; throttled-profile evidence
   in marketing/proof-v9867/BUILD-REPORT.md). During racing the
   pager is inert by design (flip() refuses, the pager hides, the
   transform is forced "none"), so mid-race content growth needs no
   pagination work at all — race start/end still reach apply()
   through the body class/attribute observer below. Off-race,
   growth coalesces to one trailing pass per 250 ms instead of one
   per frame. Nothing about what apply() computes changes. */
var contentPending=false;
function soonContent(){
 if(racing())return;
 if(contentPending)return; contentPending=true;
 setTimeout(function(){contentPending=false;apply();},250);
}
new MutationObserver(function(muts){
 for(var i=0;i<muts.length;i++){
  if(muts[i].type==="attributes"){soon();return;}
 }
 soon();
}).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen","class"]});
new MutationObserver(soonContent).observe(stage,{childList:true,subtree:true});
addEventListener("resize",soon);
addEventListener("orientationchange",function(){setTimeout(apply,120);});
apply();setTimeout(apply,300);setTimeout(apply,1200);
window.__spoolPages={flip:flip,apply:apply,state:function(){var p=pages[cur()];return p?{screen:cur(),page:p.index+1,pages:p.count}:null;},
/* v9879 probe surface: the current screen's page plan, for the
   seam-law gate (no block crosses a page boundary; oversize spans
   are flagged, never mixed with other content) */
plan:function(){var p=pages[cur()];if(!p||!p.plan)return null;
 function tagOf(b){ if(!b.els) return ""; return b.els.map(function(e){
   return (e.tagName||"").toLowerCase()+(e.id?"#"+e.id:"")+((e.className&&typeof e.className==="string")?"."+e.className.split(" ")[0]:"");
  }).join("+"); }
 return {screen:cur(),H:p.H,count:p.count,content:p.content,
  pages:p.plan.map(function(pg){ return {off:pg.off,fill:pg.fill,oversize:!!pg.oversize,
    blocks:pg.items.map(function(b){ return {top:b.top,bottom:b.bottom,h:b.h,glue:!!b.glue,tag:tagOf(b)}; })}; })}; }};
})();
