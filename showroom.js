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
   sprite's own resolution. Full block at zOf/zApply below.
   v9940 SHOWROOM AUDIT FIXES (owner photos Dec 24, 2026 23:00-23:07):
   (1) ONE COMMON TRUE SCALE — every card now renders at a single
   metres-to-pixels constant K fitted Barely-Fit-style on the fleet's
   largest effective content box (physics scaleOf disp = the house
   Compressed Truth for >6.2 m giants, true metres below that); the
   v9846/v9903 per-car fill-the-card normalization is GONE from this
   surface, so a 2.00 m Trophy Truck stands honestly taller than a
   1.12 m Gruppo. (2) GROUND ANCHOR — every car's lowest drawn point
   (its alpha-bbox bottom: the very lowest part of the vehicle as
   drawn) sits exactly on the one common ground line, as before, now
   under the common scale too. (3) HEADER — solid opaque backing (the
   translucent gradient let captions/stages ghost through while
   scrolling) and the game's fixed #global-back pill is hidden while
   the Showroom is open (it rendered on top of this surface's own
   BACK, offset a few px — the ghost double BACK in the owner's
   photos). (4) SPEC LINES — imperial first, metric in parentheses
   (owner standing preference Dec 23). (5) COUNT COPY — the header
   names what this surface actually lists: the collectable machines,
   with the parked four noted as parked (roster total stays 96 =
   92 collectable + 4 PARKED, which nothing in the game iterates).
   (6) WHEEL GHOSTING — several sprites carry semi-transparent tire
   bands (worst: zr1 annulus alpha ~50, f488 ~83, sf90 front-lower
   ~70 vs ~250 on solid cars); over the stage's bright blue floor
   glow they washed out see-through ("wheels half gone"). The stage
   floor is darkened under the car (glow moved up + weakened, floor
   band deepened, platform disc centre darkened) so the art's own
   alpha reads as tire, not glass. The sprites themselves are NOT
   redrawn here — Zero Lag's tire is thin grey in the art itself
   (see the v9940 verdict file for the art/rendering split).
   v9953 ROUND 2 / SR-1 (Showroom 100-round campaign, owner Dec 25
   22:11 "Showroom need 100 rounds"): the v9940 settled math was
   honest, but every card reached it through a FILL-THE-CARD FALLBACK
   (92% x 82%, bottom 9%) that held until the sprite's runtime canvas
   measure landed — 0.39x-5.75x off true scale, Gearjumper at 2.17x
   on the owner's own phone. The bbox of a finished art file is a
   static fact, so it is now BAKED at build time: showroom-boxes.js
   (diag/bake-showroom-boxes.js, the identical 180px / alpha>24
   measure run in the rig's Chromium) loads before this file, meta is
   keyed by CAR ID, MAXH is final at first paint, and layout never
   reads a runtime decode. The fallback is DELETED — a car with no
   baked box renders at the one common scale from its spec aspect.
   The livery swap still only replaces pixels: layout keys off the
   baked table by id, never off img.src, so a swapped (or failed)
   data-URL can neither feed nor corrupt a layout. The v9940 off-DOM
   preload loop is gone with the measure it fed.
   v9959 NEON SHOWROOM RESTYLE (owner Dec 26, 2026, brand reference
   marketing/brand-prep/showroom-style-reference-2026-12-26.png):
   presentation layer ONLY — every card's stage now wears the neon
   arcade showroom of the reference: a dedicated backdrop
   (art/showroom-neon-backdrop-land.webp — pink neon left, cyan neon
   right, palms, skyline window, glossy dark floor, NO text baked in;
   the nightmeet backdrop asset itself is untouched, other surfaces
   still use it), the gold platform ring becomes a glowing TURNTABLE
   DISC (cyan neon rim + magenta inner ring, centre kept dark per the
   v9940 tire-alpha law), the canonical Spool Club lockup
   (art/logo-primary-alpha.webp, the ONLY logo asset per logo.js brand
   law — no filter, no recreation) sits in the stage's TOP-LEFT
   corner, and a neon name plate in the TOP-RIGHT corner carries the
   car's SPOOL CLUB roster name + rarity (NAME LAW: Spool Club is the
   make for every vehicle — a real manufacturer/model name never
   appears on this surface; locked secret cars read SECRET MACHINE).
   The SIDE chip moves under the lockup; the inspect RESET chip moves
   to bottom-right so it never collides with the name plate (SR-8's
   click-path fix is in the chip's own handlers, position-free; the
   Round 6 rig only requires the chip inside the stage). Layout,
   scale, ground line, zoom caps, pan bounds, driver pivot and the
   livery re-arm are all untouched.
   v9960 HERO FIT + CONTACT GLOW (owner ruling Dec 26, 2026, on the
   live v9959 phone capture: "Good style but where's the bottom of
   the cars and why so small?"): two presentation defects, one ship.
   (1) SIZE — the v9940 fit anchors the ONE common scale on the
   fleet's extremes, and the extreme tail is three needle trains at
   10.1-10.6 m effective: every ordinary car paid for them, rendering
   at ~37% of stage width / ~17% of stage height on a phone — a
   small car in a big room. The showroom's display length now
   extends the house Compressed Truth (physics disp already
   sqrt-compresses past 6.2 m for the race surface): lenEff stays
   EXACT to 5.0 m effective (73 of 92 machines — every ordinary car
   keeps its exact true size against its neighbours) and
   power-compresses beyond it (dispCurve, exponent 0.55), so the
   giants still read biggest, still fit the stage whole, and no
   longer tax the fleet. The fit formula itself is byte-unchanged
   (Math.min(.94*W/MAXL,.80*H/MAXH); scale=K*lenEff/m.box.w) — only
   lenEff's tail changed, so MAXL settles at the curve's 7.56 m cap
   and MAXH at chromerig's compressed drawn height. Zoom caps and
   pan bounds derive from the rendered size as always (Round 5
   formulas untouched; a bigger base render honestly lowers the
   per-car cap, the sprite's pixels are the same pixels).
   (2) THE BOTTOM — pixel evidence, not geometry: the layout always
   seated the bbox bottom exactly on the ground line, but a tire's
   lower third is matte black over the disc's near-black centre
   (rgba(0,0,0,.85) by the v9940 tire-alpha law), so at phone size
   the eye loses the tire where it meets the disc and the car reads
   sliced at the rim — worst on the 41 sprites whose art reaches
   the canvas bottom edge, whose lowest row is a wide flat slice
   with no contact detail of its own. The fix is the reference's
   own device: a soft CONTACT GLOW on the disc under each car (a
   .sr-glow ellipse laid under the sprite in layout(), sized from
   the car's own rendered width, centred on its ground contact) —
   the black tire now sits ON a lit disc and reads as a whole tire
   with a contact patch, the way the style reference's car does.
   The glow is floor, not car: it does not zoom, does not move, and
   its peak (.20 cyan) stays far under the bright floor wash the
   v9940 law darkened, so semi-transparent tire art still reads as
   tire. The 41 canvas-edge sprites' missing tire bottoms are ART
   (the SR-5 re-export class, art pipeline) — this ship makes the
   slice read as contact; it does not invent tire pixels.
   v9962 SR-12 — THE PLATE SHRINKS (owner ruling Dec 26, 2026, on
   the live v9960 Mudking capture: "Beautiful but, make and model
   needs to be smaller to view all of vehicle"): the v9959 plate
   (name 15px / rarity 9px, up to ~290px wide on the long roster
   names) sat on the tall trucks — pixel-measured under the old
   plate on a 412px phone stage, 6 cars lost real sprite pixels
   to it (chromerig −36.5px of cab, stackrig −29.5, mudking −15.3,
   crushking −11.6, saltreins −9.4, dunereins −6.4). The plate is
   now viewport-clamped: name clamp(8.5px,2.1vw,13.5px), rarity
   clamp(6px,1.55vw,9px) with a pinned 1.2 line-height, tighter
   clamped padding and insets, and a max-width of
   clamp(124px,32%,460px) so a long name wraps inside a narrow
   plate instead of stretching across the stage — narrow buys
   more than tall costs, because the rigs' tall content lives in
   the middle columns and the right columns are hood-low. On the
   phone stage the plate renders 124x34 (was ~290x44 on the long
   names); on desktop it caps at 13.5px/9px, a notch under the old
   15px/9px, and never reaches a sprite at all. Verified in the
   rig's Chromium against the real rendered plate + sprite alpha
   (diag probe, all 92 cards, both viewports): ZERO cars lose a
   single opaque pixel to the plate — worst phone clearance
   chromerig +3.0px, then stackrig +7.3, mudking +18.6; the plate
   rect still crosses the transparent corner of three alpha
   bboxes (chromerig/stackrig/mudking) where no vehicle pixel
   exists. The plate stays top-right, the lockup stays top-left,
   the SR-8 reset chip stayed bottom-right until v10040 (moved to
   bottom-center — it covered front wheels at fit-zoom, see the
   chip's own note); NAME LAW unchanged
   (roster names only; locked secret cars read CLASSIFIED /
   SECRET MACHINE). Layout, scale, ground line, zoom, glow —
   untouched.
   v10028 SR-13 — THE PLATE FITS THE NAME (owner-approved plan
   Dec 29, 2026, on the verification sweep's PROVEN verdict): the
   v9962 narrow plate made long names WRAP inside it — measured
   on the live build, the name span wrapped to 2+ lines on 30/92
   cards at 412px and 29/92 at 360px (hassserafini to 3 lines;
   wrapped plate 33.7px vs 21.7px single-line). The fix is width,
   not smaller type: the plate's max-width clamp grows from 32%
   to 76% of the stage (460px cap and 124px floor unchanged), so
   the plate claims the empty centre-top headroom the v9962 pass
   left unused, and the name span gains white-space:nowrap. The
   name font clamp is UNCHANGED — clamp(8.5px,2.1vw,13.5px) —
   so no name renders one pixel smaller than the v9962 design
   the owner approved; 8.5px stands as the plate's readability
   floor and no car needed a pillName alias (the longest name,
   hassserafini at 41 chars, measures 232.4px of text at 8.5px =
   a 251px plate, inside the widened cap at both phone widths).
   Sprite safety re-proven by direct alpha measurement on the
   shipped bytes (all 92 cards, both viewports): a plate only
   widens to its own car's name, the only two sprites that reach
   the plate band (stackrig, chromerig) carry short names whose
   plates stay at ~142px/~151px, and ZERO cars lose a single
   opaque sprite pixel to the widened plate — the v9962 law
   holds. Rarity line, spec line, layout, scale, ground line,
   zoom, glow — untouched. The class is gated permanently by the
   v10025 PILL GATE in diag/test-v9837.js (probe
   diag/probe-v10025-pill.js), carried into the shipped suite by
   the v10025 halo ship in its failing state and flipped to PASS
   by this ship: zero wrapped names at 360px + 412px. */
(function(){
"use strict";
var host=document.getElementById("showroom360"); if(!host||typeof CARS==="undefined") return;
var ALL=CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
function owned(id){ try{return JSON.parse(localStorage.getItem("spoolclub_garage")||"[]").some(function(g){return g.id===id;});}catch(e){return false;} }
/* ENGINE REV (freeze-gate Phase 3): the rev spec comes from enginerev.js,
   which derives it from the car's own declared engine string. A car with
   no derivable spec gets a disabled NO REV button — its specs are never
   guessed. Cached per car id; enginerev loads before this file. */
var _revSpecCache={};
function revSpec(c){ if(!(c.id in _revSpecCache)){ var s=null; try{ s=window.__spoolRev?__spoolRev.specFor(c):{kind:"ice"}; }catch(e){ s={kind:"ice"}; } _revSpecCache[c.id]=s; } return _revSpecCache[c.id]; }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function ftIn(m){ /* v9940: imperial first (owner Dec 23 standing preference) */
 var t=Math.round(m*39.3701), f=Math.floor(t/12), i=t-f*12; return f+" ft "+i+" in";
}
function dimsOf(c){ /* v9846 real dimensions; v9940 imperial first, metric in parentheses */
 try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len) return " · "+ftIn(s.len)+" long ("+s.len.toFixed(2)+" m) · "+ftIn(s.h)+" tall ("+s.h.toFixed(2)+" m)"; }catch(e){}
 return "";
}
/* v9940 COMMON TRUE SCALE (owner Dec 24 23:05): ONE metres-to-pixels
   constant for every card. Effective length = physics disp x 4.6 m —
   disp is the house Compressed Truth (true metres to 6.2 m, sqrt-
   compressed and capped beyond), so giants stay capped the same way
   the race surface caps them and everything else is true. MAXL is
   data-only and exact; MAXH starts from spec heights and is raised
   by each sprite's DRAWN height (bbox aspect x effective length) as
   its measure lands, so the fit never trusts the spec over the art. */
var MAXL=7.56, MAXH=0; /* v9960: the display-curve cap — dispCurve tops the disp cap's 10.58 m out at 5.0*(10.58/5.0)^0.55 = 7.55 m; the loop below still raises MAXL from the fleet itself, the floor is the curve's ceiling */
function dispCurve(x){ return x<=5.0?x:5.0*Math.pow(x/5.0,0.55); } /* v9960 HERO FIT: exact to 5.0 m effective, power-compressed beyond — see the header block */
function lenEff(c){
 try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.disp) return dispCurve(s.disp*4.6); }catch(e){}
 return 4.6;
}
function specHEff(c){
 try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len&&s.h) return s.h*(lenEff(c)/s.len); }catch(e){}
 return 1.3;
}
function drawnHEff(c,m){
 if(m&&m.box&&m.box.w){ try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len) return (m.box.h/m.box.w)*lenEff(c); }catch(e){} }
 return specHEff(c);
}
/* v9960: spec heights seed MAXH only for a car with NO baked box
   (the fallback path sizes such a car from its spec aspect, so its
   spec height is the honest reserve). A boxed car's height enters
   MAXH by its DRAWN height in the v9953 pass below — the v9940
   rule was "never trust the spec over the art", and in the bake
   era the art is always measured before first paint. The old
   seed-everything rule let the two monster trucks' physics cab
   heights (3.67/3.64 m spec vs 2.61/2.53 m as drawn) reserve a
   third again of every stage's height for cars that never draw
   that tall — the second half of the "why so small" tax. */
var SRB=(typeof window!=="undefined"&&window.__srBoxes)||{};
ALL.forEach(function(c){ var le=lenEff(c); if(le>MAXL)MAXL=le; if(!SRB[c.id]){ var he=specHEff(c); if(he>MAXH)MAXH=he; } });
/* v9953 (SR-1): BAKED BOXES — meta is seeded here, keyed by CAR ID,
   from window.__srBoxes (showroom-boxes.js, loaded before this file;
   baked by diag/bake-showroom-boxes.js with the identical measure).
   The drawn-height pass below makes MAXH FINAL before the first
   layout: the common scale never settles mid-scroll again. */
var meta={}; /* car id -> {nw,nh,box:{x,y,w,h}|null} — baked at build time, never runtime-measured */
(function(){ var B=(typeof window!=="undefined"&&window.__srBoxes)||{};
 ALL.forEach(function(c){ var b=B[c.id]; if(b)meta[c.id]={nw:b[0],nh:b[1],box:{x:b[2],y:b[3],w:b[4],h:b[5]}}; });
 ALL.forEach(function(c){ var m=meta[c.id]; if(m&&m.box){ var dh=drawnHEff(c,m); if(dh>MAXH)MAXH=dh; } });
})();
/* v9960 SR-11: the no-data fallback (MAXH=3.8) applies ONLY when no
   height was measured at all. It used to sit BEFORE the drawn pass,
   where it silently FLOORED MAXH: harmless while the drawn max
   (3.808, uncompressed) sat a hair above it, but the v9960 curve
   brought the true drawn max to 3.038 — under the floor — and the
   fleet rendered at the fallback's K (33.3 phone) instead of the
   fit's (41.7) until the Round 6 rig caught the settled mismatch. */
if(!(MAXH>0))MAXH=3.8;
function metaFor(img){ var c=ALL[+img.getAttribute("data-i")]; return c?(meta[c.id]||null):null; }
/* v9955 SR-7 (Showroom Round 4): the dead r34 startIdx is DELETED —
   it was computed here and read NOWHERE (worktree-wide grep: the only
   hits were these two lines; the similarly named locals in diag tools
   are unrelated). The v9903-era "open at your car" intent has no
   consumer and no current-state meaning: openShowroom() opens at the
   top by design ("the scroll is the picker"), and setCar(i) is the
   live programmatic jump. Dead intent misleads audits; it is gone. */
/* v9903 SURFACE (owner ruling Dec 22 ~17:07): the showroom is its OWN
   surface — a fixed full-screen overlay with its own styled scroll —
   never a card inside the garage pager (two surfaces sharing one pager
   was the defect: the garage's page count and slices swallowed both).
   It opens from the jumpbar door or the garage door button below and
   closes with its own in-flow BACK bar; nothing of it lives in the
   stage pager any more. The native <select> picker is GONE (owner:
   raw OS chrome inside a styled game) — the scroll is the picker. */
host.style.cssText="position:fixed;inset:0;z-index:9700;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#070a12;display:none"; /* z 9700: above the screen pager bar (9600), which otherwise paints over the overlay's bottom edge; the CHALLENGER edge tab (10002) sits above this in z but is suppressed while the surface is open (SR-3, below) */
host.setAttribute("role","dialog"); host.setAttribute("aria-label","The Showroom — every machine, side profile");
var NPARK=(typeof PARKED!=="undefined"&&PARKED&&PARKED.length)?PARKED.length:0;
host.innerHTML=
 '<div style="position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:8px 12px;background:#050810;box-shadow:0 8px 22px rgba(0,0,0,.5);border-bottom:2px solid rgba(255,46,166,.55)">'
+'<button id="sr-back" type="button" style="min-height:48px;min-width:104px;padding:8px 14px;border-radius:999px;border:2px solid #37c8ff;background:rgba(10,18,36,.9);color:#fff;font-weight:900;font-size:15px;cursor:pointer">◀ BACK</button>'
/* v9949 GRID STRUCTURE PASS (audit fix 5): the header's descriptive span used to sit BESIDE the title in the flex row, so on portrait it wrapped into a ~135px-wide column ~7 lines tall and the sticky bar ate 120px before card 1 (audit-measured). The copy now stacks UNDER the title across the full remaining width and is condensed — every fact survives: count, side profile, scroll, one true scale, parked count, inspect gesture. Flagged condensations: "every machine on one true scale" -> "one true scale"; "more stand parked off the roster" -> "parked off the roster"; "a car to inspect it up close" -> "to inspect up close". */
+'<div style="min-width:0"><b style="font-size:17px;letter-spacing:.04em;color:#fff">THE SHOWROOM</b><div style="color:#9aa3ad;font-size:11px;line-height:1.25;margin-top:2px">the '+ALL.length+' collectable machines · side profile · scroll the whole collection · one true scale'+(NPARK?' · '+NPARK+' parked off the roster':'')+' · pinch or double-tap to inspect up close</div></div></div>'
+'<div style="padding:12px;background:radial-gradient(ellipse at 50% 0%,#1d2a47,#070a12 72%)">'
+'<div id="sr-scroll">'
+ALL.map(function(c,i){
 var lock=c.secret&&!owned(c.id), own=owned(c.id);
 var side=(c.sideArt||"art/side/"+c.id+".webp").split("?")[0]+"?v=10040";
 return '<div class="sr-card" id="sr-card-'+i+'" data-car="'+esc(c.id)+'" style="margin:0 0 14px">'
 +'<div class="sr-stage" style="position:relative;height:clamp(150px,44vw,240px);border-radius:12px;overflow:hidden;background:radial-gradient(ellipse 95% 42% at 50% 88%,rgba(2,4,9,.88),rgba(2,4,9,.5) 55%,transparent 78%),radial-gradient(ellipse at 50% 26%,rgba(46,124,246,.16),transparent 55%),linear-gradient(180deg,rgba(5,8,16,.10),rgba(5,8,16,.38) 55%,rgba(3,5,10,.90)),url(art/showroom-neon-backdrop-land.webp?v=9959) center/cover;'+(c.id==="roadster2"?"box-shadow:inset 0 0 0 3px rgba(255,210,63,.85),inset 0 0 64px rgba(255,170,40,.45);":"box-shadow:inset 0 0 0 1.5px rgba(255,46,166,.40),inset 0 0 46px rgba(255,46,166,.10),inset 0 0 60px rgba(46,124,246,.12);")+'">'
 +'<div class="sr-ring-o" style="position:absolute;left:8%;right:8%;bottom:5.5%;height:17%;border-radius:50%;border:2px solid rgba(55,200,255,.9);box-shadow:0 0 24px rgba(55,200,255,.45),0 0 44px rgba(255,46,166,.30),inset 0 0 30px rgba(255,46,166,.30),inset 0 0 22px rgba(46,124,246,.35);background:radial-gradient(ellipse,rgba(0,0,0,.85),rgba(6,4,14,.62) 55%,rgba(16,6,26,.30) 78%);pointer-events:none"></div>'
 +'<div class="sr-ring-i" style="position:absolute;left:15.5%;right:15.5%;bottom:8.3%;height:11.5%;border-radius:50%;border:1.5px solid rgba(255,46,166,.65);box-shadow:0 0 14px rgba(255,46,166,.30),inset 0 0 16px rgba(55,200,255,.22);background:radial-gradient(ellipse,rgba(0,0,0,.82),transparent 75%);pointer-events:none"></div>'
 +'<div class="sr-glow" style="position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(64,200,255,.20),rgba(64,200,255,.07) 45%,rgba(255,46,166,.05) 62%,transparent 75%);pointer-events:none"></div>'
 +'<img class="sr-img" data-i="'+i+'" alt="'+(lock?"Secret machine":esc(c.name))+'" draggable="false" loading="lazy" decoding="async" src="'+esc(side)+'" style="position:absolute;pointer-events:none;'+(lock?"filter:blur(14px) brightness(.55) drop-shadow(0 14px 18px rgba(0,0,0,.65));":c.id==="overboost"?"filter:brightness(1.22) drop-shadow(0 14px 18px rgba(0,0,0,.65));":"filter:drop-shadow(0 14px 18px rgba(0,0,0,.65));")+'">' /* CLOSURE PASS T6b: Overboost only — her sprite is a bright gunmetal car at full size (silver highlight band, polished wheels, black glass all separate), but at card size against the dark stage her mid-tones average down and body/glass/wheels merge into one dark mass. A presentation-only brightness lift on HER card img separates the tones again (body lifts ~+30 levels, glass stays near-black). Sprite file untouched, every other car's filter string byte-identical — same per-car special-case pattern as roadster2's stage shadow above. */
 +'<img src="art/logo-primary-alpha-768.webp" alt="Spool Club" style="position:absolute;top:8px;left:10px;height:32px;width:auto;pointer-events:none">'
 +'<span style="position:absolute;top:clamp(2px,.6vw,8px);right:clamp(7px,1.7vw,10px);max-width:clamp(124px,76%,460px);text-align:right;background:linear-gradient(135deg,rgba(10,6,20,.90),rgba(24,8,30,.90));border:1.5px solid rgba(255,46,166,.8);border-radius:9px;padding:clamp(2px,.5vw,5px) clamp(8px,1.9vw,11px) clamp(2px,.5vw,7px);box-shadow:0 0 16px rgba(255,46,166,.35),inset 0 0 14px rgba(46,124,246,.16);pointer-events:none">'+(lock?'<span style="display:block;color:#ff5fc8;font-size:clamp(6px,1.55vw,9px);font-weight:800;letter-spacing:.22em;line-height:1.2">CLASSIFIED</span><span style="display:block;color:#fff;font-size:clamp(8.5px,2.1vw,13.5px);font-weight:900;letter-spacing:.03em;line-height:1.15">SECRET MACHINE</span>':'<span style="display:block;color:#ff5fc8;font-size:clamp(6px,1.55vw,9px);font-weight:800;letter-spacing:.22em;line-height:1.2">'+esc(String(c.rarity||"").toUpperCase())+'</span><span style="display:block;color:#fff;font-size:clamp(8.5px,2.1vw,13.5px);font-weight:900;letter-spacing:.03em;line-height:1.15;white-space:nowrap">'+esc(String(c.name).toUpperCase())+'</span>')+'</span>'
 +'<span style="position:absolute;top:48px;left:10px;background:rgba(0,0,0,.68);color:#f5c542;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none">'+(c.id==="roadster2"?"WHITE ROADSTER · DRIVABLE · WINNABLE · ":"")+'SIDE</span>'
 +'</div>'
 +'<div style="text-align:center;font-weight:800;font-size:16px;margin-top:7px">'+(lock?"Secret machine":esc((window.__spoolNumTag?window.__spoolNumTag(c):"")+c.name))+(own?"  ✓ IN YOUR GARAGE":"")+'</div>'
 +'<div style="text-align:center;color:#9aa3ad;font-size:12.5px">'+(lock?"Earn it by dethroning the Drag King — then see it here.":(c.hp+" hp · 0–60 "+c.zero+"s · top "+c.top+" mph · "+(c.years||"")+dimsOf(c)))+'</div>'
 +(lock?"":('<div style="text-align:center;margin-top:8px"><button class="sr-rev" data-rev="'+i+'" type="button" '+(revSpec(c)?"":"disabled")+' style="min-height:44px;padding:9px 26px;border-radius:999px;border:2px solid '+(revSpec(c)?"#ffd23f":"#3a4152")+';background:'+(revSpec(c)?"radial-gradient(circle at 35% 30%,#fff3c4,#f5a623 68%)":"rgba(10,14,24,.85)")+';color:'+(revSpec(c)?"#191919":"#7d8595")+';font-weight:900;font-size:14px;letter-spacing:.06em;cursor:'+(revSpec(c)?"pointer":"default")+'">'+(revSpec(c)?(revSpec(c).kind==="ev"?"⚡ REV":"🔊 REV"):"NO REV — SPEC NOT ON FILE")+'</button></div>'))
 +'</div>';
}).join("")
+'</div></div></div>';
/* meta + metaFor are declared with the scale block above (v9953: baked, keyed by car id). The runtime canvas measure() is DELETED — it lives on only in diag/bake-showroom-boxes.js, at build time. */
var zst={}; /* v9916 inspect zoom: data-i -> {z,x,y}; declared here because layout() runs before the zoom block below */
/* v9960 CONTACT GLOW: the .sr-glow ellipse is floor dressing laid
   under the sprite — sized from the car's own rendered content
   width, centred on the stage centre (the bbox centre rides there
   by construction), straddling the one ground line. It is NOT part
   of the car: zApply never transforms it, so under inspect zoom it
   stays on the disc exactly where the contact patch sits. */
function glowFor(img,bw,ground,W){
 var g=img._glow||(img._glow=img.parentElement?img.parentElement.querySelector(".sr-glow"):null); if(!g)return;
 var gw=bw*1.22, gh=Math.max(9,bw*0.20);
 g.style.width=gw+"px"; g.style.height=gh+"px";
 g.style.left=((W-gw)/2)+"px"; g.style.top=(ground-gh*0.40)+"px";
}
/* v9992 PLATFORM RING SCALES TO THE VEHICLE (owner Dec 27: the ring was one size for everything — 6-ft karts floated in a huge empty ring while big cars filled it): the decorative platform now sizes from the car's own rendered content width, centred on the stage centre and straddling the one ground line — the glow's law. Car-to-car true scale is untouched; only the ring moves. Like the glow, zApply never transforms it. */
function ringsFor(img,bw,ground,W){
 var st=img.parentElement; if(!st)return;
 var o=st.querySelector(".sr-ring-o"), i2=st.querySelector(".sr-ring-i"); if(!o||!i2)return;
 var ow=bw*1.30, oh=Math.max(7,ow*0.135), iw2=bw*1.02, ih2=Math.max(5,iw2*0.115);
 o.style.left=((W-ow)/2)+"px"; o.style.right="auto"; o.style.width=ow+"px"; o.style.height=oh+"px"; o.style.top=(ground-oh/2)+"px"; o.style.bottom="auto";
 i2.style.left=((W-iw2)/2)+"px"; i2.style.right="auto"; i2.style.width=iw2+"px"; i2.style.height=ih2+"px"; i2.style.top=(ground-ih2/2)+"px"; i2.style.bottom="auto";
}
function layout(img){
 var stage=img.parentElement; if(!stage)return;
 var W=stage.clientWidth,H=stage.clientHeight; if(!W||!H)return;
 var c=ALL[+img.getAttribute("data-i")];
 var m=metaFor(img);
 if(!m||!m.nw||!m.box){ /* v9953: no baked box for this car — the ONE common scale still rules, sized from the spec aspect and grounded on the same line; the fill-the-card fallback (92% x 82% / bottom 9%) is DELETED, it rendered cars at 0.39x-5.75x true scale */
  var K0=Math.min(.94*W/MAXL,.80*H/MAXH), wpx=K0*lenEff(c), hpx=K0*specHEff(c);
  img.style.objectFit=""; img.style.objectPosition=""; img.style.bottom="";
  img.style.width=wpx+"px"; img.style.height=hpx+"px";
  img.style.left=((W-wpx)/2)+"px"; img.style.top=(H*.885-hpx)+"px";
  img._capZ=2;
  /* v10040 FRAMING (owner phone catch Dec 31, 2026; showroom lane, ported in the finish campaign): fit + base camera
     zooms for this car at this stage size — see the boxed path below. */
  img._fitZ=Math.max(1,Math.min(img._capZ,Math.min(.97*W/wpx,.85*H/hpx)));
  img._baseZ=Math.max(1,Math.min(img._fitZ,.68*W/wpx));
  glowFor(img,wpx*img._baseZ,H*.885,W); ringsFor(img,wpx*img._baseZ,H*.885,W);
  zApply(img); return;
 }
 img.style.objectFit=""; img.style.objectPosition=""; img.style.bottom="";
 /* v9940: the ONE common scale — K px per effective metre, fitted on
    the fleet's largest content box (Barely-Fit: width 94% / height
    80% of the stage, whichever binds); this car's uniform sprite
    scale follows from its own effective length, nothing else. */
 var K=Math.min(.94*W/MAXL,.80*H/MAXH), scale=K*lenEff(c)/m.box.w;
 var iw=m.nw*scale, ih=m.nh*scale;
 var ground=H*.885; /* one ground line for every car */
 img.style.width=iw+"px"; img.style.height=ih+"px";
 img.style.left=(W/2-(m.box.x+m.box.w/2)*scale)+"px"; /* bbox center on stage center */
 img.style.top=(ground-(m.box.y+m.box.h)*scale)+"px";
 /* v10040 FRAMING (owner phone catch Dec 31, 2026 — three defects, one
    mechanism; showroom lane, ported in the finish campaign): the ONE common scale above is untouched (v9940 law —
    relative scale between vehicles stays true), but the CAMERA now
    frames each vehicle. _fitZ = the zoom at which this car's whole
    bbox fits the stage (97% of width, top clearing the stage top by
    3.5% of height) — opening a car (double-tap) goes to _fitZ, never
    again a blanket 2.2x that clipped both ends of every long car.
    _baseZ = the resting framing floor: a vehicle whose true-scale
    width is under 68% of the stage (the 2.1 m bike rendered at ~26%,
    Encore/Cockpit small in a sea of backdrop) rests at the camera
    zoom that frames it at 68% — the vehicle is NOT rescaled, the
    camera moves; where vehicles stand together nothing changes.
    _baseZ never exceeds _fitZ, so at rest the whole vehicle is always
    in frame. The glow/rings are laid out at the framed width so the
    car keeps sitting on its own disc. */
 var bwF=m.box.w*scale, bhF=m.box.h*scale, capF=Math.max(1.6,Math.min(8,1.3/(scale*(window.devicePixelRatio||1))));
 img._fitZ=Math.max(1,Math.min(capF,Math.min(.97*W/bwF,.85*H/bhF)));
 img._baseZ=Math.max(1,Math.min(img._fitZ,.68*W/bwF));
 glowFor(img,m.box.w*scale*img._baseZ,ground,W); ringsFor(img,m.box.w*scale*img._baseZ,ground,W);
 drvLayout(img,iw,ih); /* v9947: the driver overlay rides the same layout box */
 /* v9916: the honest inspect-zoom cap for this car at this size — the
    zoom stops where the sprite's own pixels run out (see zZoomAt).
    v9956 SR-6 (Showroom Round 5; owner ruling Dec 26 00:36 — "whatever
    is best for game" = the HEADROOM variant): the ceiling is 8, not 3.
    Round 4 measured the old 3.0 ceiling binding 91–92 of 92 cars — the
    per-car formula under it was already honest; the ceiling was the
    blanket. At 8 the formula rules per car (2.13 chromerig → 8.00 for
    the smallest sprites at phone DPR 3, median ≈ 7.45); the 8 sanity
    bound keeps inspect from becoming a pixel safari on those smallest
    sprites (stoolracer's uncapped value is 11.0). NOT the pixel-strict
    numerator-1.0 variant — the owner was offered both and chose
    best-for-game. Pan bounds scale with z in zApply (same round). */
 img._capZ=Math.max(1.6,Math.min(8,1.3/(scale*(window.devicePixelRatio||1))));
 zApply(img);
}
/* v9958 SR-10 (Showroom Round 7): the livery swap attempt, factored
   out of go() so openShowroom can RE-ARM it. The v9949 one-shot
   (_livTried set once, 10 retries x 450ms, then never again) had a
   session-permanent failure: process() declines an FM swap until the
   FM seal art decodes, so a seal slower than the ~4.5s retry window
   (a cold cache on a slow connection) cost the car its livery for
   the WHOLE session — proven by starving the seal 6.5s at the server:
   the swap never landed even 12s after the seal arrived. Now: the
   retry window is longer (24 x 450ms), exhaustion RE-ARMS instead of
   dying, a mid-session equip is picked up (the one-shot is only
   consumed when a try loop actually starts), and every open retries
   any car whose livery has not landed. */
function livArm(img){
 if(img._livDone||img._livTried)return;
 var livCar=ALL[+img.getAttribute("data-i")];
 if(!(window.SpoolLiveries&&livCar&&SpoolLiveries.forCar(livCar.id)&&SpoolLiveries.equipped(livCar.id)===SpoolLiveries.forCar(livCar.id).brand))return;
 if((img.getAttribute("src")||"").indexOf("data:")===0){ img._livDone=1; return; }
 img._livTried=1;
 var livTry=function(n){
  try{ if(SpoolLiveries.showroomSwap(img,livCar)){ img._livDone=1; return; } }catch(e){}
  if(n<24) setTimeout(function(){ livTry(n+1); },450);
  else img._livTried=0; /* window exhausted — re-arm for the next open */
 };
 livTry(0);
}
var imgs=[].slice.call(host.querySelectorAll(".sr-img"));
/* v9947 DRIVER PILOT (owner Dec 25): the pilot cars carry a seated
   driver on this surface too — an overlay element laid over the car's
   own img with the SAME box layout() computes, clipped by the register's
   cabinClip polygon (percentages of the driver canvas), at the
   register's driverAlpha for windowed cars. It is the shipped draw
   path's geometry (drivers.js), not a second system: same seat pin,
   same scale, same clip. Locked secret cars get no overlay (the blur
   is the view, same as zoom).
   v9979 (owner rejected v9977 on THIS surface's live zoom): the claim
   above was only half true — the overlay hardcoded the V1 figure
   (SpoolDrivers.SRC) and V1's square-canvas anchor math for EVERY car,
   so the Dec 26 figure variants (reclined/seated/helmet) never reached
   the showroom: the formula pair wore the bolt-upright V1 pilot here
   while the canvas surfaces wore the reclined figure the passes had
   verified. The overlay now takes the seat row's OWN figure record
   (src, pivot, aspect) from SpoolDrivers.FIGURES — the same record
   SpoolDrivers.draw consumes — so the two surfaces cannot diverge
   again. v1 rows compute identically to the old math. */
var drvByI={};
imgs.forEach(function(img){
 var c=ALL[+img.getAttribute("data-i")];
 if(!c||(c.secret&&!owned(c.id)))return;
 var seat=(typeof SpoolDrivers!=="undefined")?SpoolDrivers.SEATS[c.id]:null;
 if(!seat||seat.cockpitMode==="none")return;
 var fig=(typeof SpoolDrivers!=="undefined"&&SpoolDrivers.FIGURES)?(SpoolDrivers.FIGURES[seat.figure||"v1"]||SpoolDrivers.FIGURES.v1):null;
 var o=document.createElement("img");
 o.className="sr-drv"; o.setAttribute("data-lt-src",fig?fig.src:SpoolDrivers.SRC); /* LOAD TRIM: overlay art hydrates on showroom open */ o.alt=""; o.draggable=false;
 o.style.cssText="position:absolute;pointer-events:none;display:none";
 img.parentElement.appendChild(o);
 drvByI[img.getAttribute("data-i")]={el:o,seat:seat,fig:fig};
});
function drvLayout(img,iw,ih){
 var dv=drvByI[img.getAttribute("data-i")]; if(!dv)return;
 var m=metaFor(img); if(!m||!m.nw||!m.nh){ dv.el.style.display="none"; return; }
 var seat=dv.seat, fig=dv.fig, asp=m.nw/m.nh;
 var cwF=seat.driverScale*(fig?fig.aspect:1)/asp;   /* driver canvas width, sprite-x fractions — the figure's true aspect, as in SpoolDrivers.draw (v9979: was driverScale/asp, the square-canvas assumption) */
 var cl=seat.seatX-(fig?fig.pivot[0]:0.5)*cwF, ct=seat.seatY-(fig?fig.pivot[1]:1)*seat.driverScale; /* the figure's own pivot anchors on the seat pin, exactly as the canvas draw places it */
 dv.el.style.left=(parseFloat(img.style.left)+cl*iw)+"px";
 dv.el.style.top=(parseFloat(img.style.top)+ct*ih)+"px";
 dv.el.style.width=(cwF*iw)+"px";
 dv.el.style.height=(seat.driverScale*ih)+"px";
 dv.el.style.clipPath="polygon("+seat.cabinClip.map(function(p){
  return ((p[0]-cl)/cwF*100).toFixed(2)+"% "+((p[1]-ct)/seat.driverScale*100).toFixed(2)+"%";
 }).join(",")+")";
 dv.el.style.opacity=seat.cockpitMode==="windowed"?seat.driverAlpha:1;
 /* v10000 ROUND 6: the register's optional rotation field applies here too (v9979 parity law — one geometry, both surfaces). The overlay's transform-origin belongs to zApply's zoom tracking (the shared car point, SR-9), so the tilt is made exact about the figure's hip pivot with a compensating translate: with origin O and hip H (element px), translate t=(I-R)(H-O) makes the CSS rotate land exactly on the canvas draw's pivot rotation at rest, and zApply rewrites the identical origin on zoom, so the pair never fights. */
 if(seat.rotation){
  var th6=seat.rotation*Math.PI/180, cs6=Math.cos(th6), sn6=Math.sin(th6);
  var ew6=cwF*iw, eh6=seat.driverScale*ih;
  var oxf6=m.box?(m.box.x+m.box.w/2)/m.nw:0.5, oyf6=m.box?(m.box.y+m.box.h)/m.nh:0.5;
  var Ox6=oxf6*(parseFloat(img.style.width)||iw)-cl*iw, Oy6=oyf6*(parseFloat(img.style.height)||ih)-ct*ih;
  var Hx6=(fig?fig.pivot[0]:0.5)*ew6, Hy6=(fig?fig.pivot[1]:1)*eh6;
  var vx6=Hx6-Ox6, vy6=Hy6-Oy6;
  /* v10018 COMPOSITION FIX (PROOF pin-metric census, 2026-12-29): the
     tilt used to ride the CSS INDIVIDUAL translate/rotate properties.
     Those sit OUTSIDE the transform list — the used matrix is
     origin * individual * list * -origin, so zApply's zoom list
     applied to the point FIRST and the tilt re-ran on top of the
     zoomed result: the hip landed at H + (R-I)*s + (z-1)*R*(H-O)
     instead of the car's O + s + z*(H-O). At rest (z=1, s=0) it was
     exact — every showroom check passed — but under inspect zoom/pan
     the figure slid off its seat pin (rig-measured: blendzall 34px at
     z6, saltreins 150px; the owner caught blendzall's driver up by
     the SIDE badge on his phone, Dec 29). All nine rotation rows
     carried the defect; it only READ as detachment where the driver
     is small. The tilt is now stored as rest components (dv.restT —
     the same (I-R)(H-O) compensation, unchanged) and zApply folds it
     INTO the driver's transform list, so one matrix about the shared
     origin carries layout, tilt and zoom together. */
  dv.restT={tx:vx6-(vx6*cs6-vy6*sn6), ty:vy6-(vx6*sn6+vy6*cs6), rot:seat.rotation};
  dv.el.style.transformOrigin=(Ox6/ew6*100)+"% "+(Oy6/eh6*100)+"%";
  dv.el.style.translate=""; dv.el.style.rotate="";
  /* DRIVER MASK FIX (Dec 29, 2026, showroom lane): the tilt above
     rotates the whole element — clip-path included — so the glass
     mask swung off the cabin by the seat rotation and the leaning
     figure showed across the door panel below the window line
     (owner's Gruppo phone catch, Dec 29). The canvas reference
     (SpoolDrivers.draw) clips in CAR space and tilts only the
     figure; match it here: run every clip point through the INVERSE
     of the element's rest transform — rest(p) = O + t + R(p - O)
     with O the shared origin and t/rot the restT components above —
     so the mask the tilt lands on the car is the traced cabin
     itself, while the figure keeps its lean. zApply's zoom law
     (dev = O + s + z*(rest - O), the identical law the car image
     follows) then keeps the mask on the glass at every zoom and
     pan. Seats without rotation never enter this block: their
     clip-path is untouched. */
  var cth6=-th6, ccs6=Math.cos(cth6), csn6=Math.sin(cth6);
  dv.el.style.clipPath="polygon("+seat.cabinClip.map(function(p){
   var qx6=(p[0]-cl)*iw-Ox6-dv.restT.tx, qy6=(p[1]-ct)*ih-Oy6-dv.restT.ty;
   var rx6=Ox6+qx6*ccs6-qy6*csn6, ry6=Oy6+qx6*csn6+qy6*ccs6;
   return (rx6/ew6*100).toFixed(2)+"% "+(ry6/eh6*100).toFixed(2)+"%";
  }).join(",")+")";
 }
 else { dv.restT=null; dv.el.style.rotate=""; dv.el.style.translate=""; }
 dv.el.style.display="block";
}
imgs.forEach(function(img){
 layout(img); /* v9953: layout from baked data at build — a hidden host has no stage size yet, so this lands for real in openShowroom; either way no decode is ever awaited */
 function go(){ layout(img);
  /* v9949 HOUSE LIVERY: an equipped, earned livery dresses the card —
     alpha/dims are unchanged by the process, so the baked layout above
     stays true. The swap retries while its art (sprite decode, the FM
     seal) is still arriving.
     v9953: the swap replaces img.src with a data-URL; layout keys off
     the baked table by car id, so the swapped src can neither feed
     nor corrupt it — the load this swap fires re-runs layout() and
     gets the identical box.
     v9958: the attempt itself lives in livArm() above (SR-10 re-arm). */
  livArm(img); }
 if(img.complete&&img.naturalWidth)go();
 img.addEventListener("load",go);
});
/* v9953: the v9940 off-DOM preload loop is GONE — it existed only to
   feed the runtime measure (92 sprite decodes, ~25.5 MB, at every
   page build). Layout needs no decode now; the card sprites lazy-load
   as the player scrolls and each lands in a box that is already
   final. (SR-4's up-front tax dies with SR-1's fix.) */
var rto=null;
window.addEventListener("resize",function(){ if(rto)clearTimeout(rto); rto=setTimeout(function(){ imgs.forEach(layout); },120); });
/* v9916 INSPECT ZOOM (owner Dec 23 15:57, Live Window; Layout Crew
   charter — GRID supervises, FIT verifies): the collector-inspect moment.
   Pinch / double-tap / wheel zooms the car's side profile inside its own
   stage; drag pans nose to tail. The transform rides the layout box the
   proven layout() already placed (left/top/width/height untouched) — no
   re-render, no new pipeline, transform-only cost. The cap is HONEST,
   per car: capZ = clamp(1.3 / (layoutScale * devicePixelRatio), 1.6, 8)
   (v9956: ceiling 3 → 8, SR-6 Round 5 — see layout() for the ruling)
   — the zoom stops where the sprite's own pixels run out (a 1400px kart
   sprite caps lower than a 2800px master), never a blanket ceiling into blur.
   Zoom state lives ONLY in this closure: it resets on car change (a new
   zoom elsewhere), on close/reopen, on resize/orientation change, and on
   Escape — it can never leak into racing, the Daily Drop, or any other
   surface. K's zoom (soul.js SOUL.MOMENT) is a different system and is
   NOT touched. Locked secret cars stay a blur — no zoom wired on them. */
var zstDeclaredAbove=true; /* zst itself is declared with meta above */
function zOf(img){ var i=img.getAttribute("data-i"); if(!zst[i])zst[i]={z:1,x:0,y:0}; return zst[i]; }
function zBox(img){ var m=metaFor(img); return (m&&m.box&&m.nw&&m.nh)?m.box:null; }
function zOrigin(img){
 var m=metaFor(img);
 if(m&&m.box&&m.nw&&m.nh)return {x:(m.box.x+m.box.w/2)/m.nw*100,y:(m.box.y+m.box.h)/m.nh*100}; /* v9941: origin = the bottom tire-contact line, not the bbox centre — zoom grows the car UP from its disc, never off it */
 return {x:50,y:50};
}
function zResetImg(img){ var s=zOf(img); s.z=img._baseZ||1; s.x=0; s.y=0; zApply(img); } /* v10040: reset returns to the car's framed rest (its _baseZ), not a blanket 1 */
function zResetAll(except){ imgs.forEach(function(im){ if(im!==except)zResetImg(im); }); }
function zApply(img){
 var s=zOf(img), st=img.parentElement; if(!st)return;
 if(img._capZ&&s.z>img._capZ)s.z=img._capZ; /* a resize can lower the honest cap */
 var bz=img._baseZ||1; /* v10040: "rest" is the car's framed base zoom — at or below it the state seats centred on the disc line, pan zeroed (a vehicle framed whole is never dragged off its disc) */
 if(s.z<=bz+0.001){ s.z=bz; s.x=0; s.y=0; }
 else{
  /* v9956 SR-6 (Showroom Round 5): pan bounds are DERIVED FROM THE
     RENDERED CAR at the current z — half the rendered extent about the
     zoom origin, per axis. Any point of the car can be brought to the
     stage centre (nose-to-tail inspect at any allowed zoom — the point
     of the raised cap), and the car can never be dragged off into the
     void: its rendered box always covers the stage centre. (Was: fixed
     ±0.85 stage widths / 0.95 stage heights at every z — at a 7x cap a
     player could pan only a fraction of a zoomed car's width, while a
     small car could be dragged wholly off-stage into empty backdrop.) */
  var box=zBox(img);
  if(box){
   var sc5=img.offsetWidth/metaFor(img).nw, bw5=box.w*sc5*s.z, bh5=box.h*sc5*s.z;
   var mx5=bw5/2;
   /* vertical: the origin is the tire-contact line, so the bbox bottom
      rides at ground + s.y at every z (z-independent, v9941); the sink
      bound lets the bbox top reach the stage centre and no further */
   var my=Math.max(0,bh5-(st.clientHeight*0.885-st.clientHeight/2));
   s.x=Math.max(-mx5,Math.min(mx5,s.x));
   s.y=Math.max(0,Math.min(my,s.y)); /* v9941 GROUND CLAMP: a measured car may sink under inspection pan but never lifts off the disc line */
  }else{
   var mx6=img.offsetWidth*s.z/2, my6=img.offsetHeight*s.z/2;
   s.x=Math.max(-mx6,Math.min(mx6,s.x));
   s.y=Math.max(-my6,Math.min(my6,s.y));
  }
 }
 var o=zOrigin(img);
 img.style.transformOrigin=o.x+"% "+o.y+"%";
 img.style.transform=s.z>1?("translate("+s.x+"px,"+s.y+"px) scale("+s.z+")"):"";
 /* v9947: the driver overlay takes the IDENTICAL transform about the
    IDENTICAL stage point (its own origin % is recomputed from the
    shared point, since % origins are relative to each element's box) */
 var dv=drvByI[img.getAttribute("data-i")];
 if(dv){
  /* v9958 SR-9 (Showroom Round 7, the owner's-garage walk): the shared
     pivot and both boxes are read from the FRACTIONAL style geometry
     layout()/drvLayout() set — never offsetLeft/offsetWidth, which are
     rounded to whole px. The rounding error in the driver's pivot grew
     with zoom: rig-measured a constant 1.83px off-model at saltreins'
     cap 5.42, identical at every pan extreme (pan contributed zero —
     the offset scaled by exactly z but sat (1-z)*epsilon off the car,
     epsilon ~= 0.41px of compounded integer rounding). Style values
     keep the driver's pivot on the car's pivot to float precision. */
  var Ox=(parseFloat(img.style.left)||0)+o.x/100*(parseFloat(img.style.width)||0),
      Oy=(parseFloat(img.style.top)||0)+o.y/100*(parseFloat(img.style.height)||0);
  var ew=parseFloat(dv.el.style.width)||1, eh=parseFloat(dv.el.style.height)||1;
  dv.el.style.transformOrigin=((Ox-(parseFloat(dv.el.style.left)||0))/ew*100)+"% "+((Oy-(parseFloat(dv.el.style.top)||0))/eh*100)+"%";
  if(dv.restT){
   /* v10018: fold the rest tilt into the zoom list about the shared
      origin — translate(s + z*t) scale(z) rotate(rot) maps every rest
      point p to O + s + z*(rest(p) - O), the identical law the car
      image follows, so the hip stays on the seat pin at every zoom
      and pan. At z=1 (s zeroed above) it reduces to the exact rest
      rendering the individual properties produced. */
   dv.el.style.transform="translate("+(s.x+s.z*dv.restT.tx)+"px,"+(s.y+s.z*dv.restT.ty)+"px) scale("+s.z+") rotate("+dv.restT.rot+"deg)";
  }
  else dv.el.style.transform=img.style.transform;
 }
 st.style.touchAction=s.z>(img._baseZ||1)+0.001?"none":"pan-y"; /* v10040: at the framed rest the list still scrolls — only a true inspect zoom captures the touch */
 st.style.cursor=s.z>(img._baseZ||1)+0.001?"grab":"";
 var chip=st.querySelector(".sr-zreset"); if(chip)chip.style.display=s.z>(img._baseZ||1)+0.001?"block":"none";
}
function zZoomAt(img,nz,cx,cy){ /* zoom fit: horizontally the stage point (cx) stays fixed; vertically the GROUND point (bbox bottom centre, the origin) stays on the disc line at every fit — with the origin on the tire-contact line the bottom's rendered height is z-independent, so s.y seats to 0 (v9941; was: tap point fixed on both axes around the bbox centre, which sank tall cars through the disc at fit and floated them after the recovery pan) */
 var s=zOf(img), cap=img._capZ||8; /* v9956: fallback matches the SR-6 ceiling (layout always sets _capZ first) */
 nz=Math.max(img._baseZ||1,Math.min(cap,nz)); /* v10040: the floor is the car's framed rest, never below it */
 if(nz>(img._baseZ||1))zResetAll(img);
 var o=zOrigin(img);
 var Ox=img.offsetLeft+o.x/100*img.offsetWidth, Oy=img.offsetTop+o.y/100*img.offsetHeight;
 var r=nz/s.z;
 s.x=cx-Ox-(cx-Ox-s.x)*r;
 if(zBox(img))s.y=0; else s.y=cy-Oy-(cy-Oy-s.y)*r;
 s.z=nz;
 zApply(img);
}
imgs.forEach(function(img){
 var st=img.parentElement; if(!st)return;
 var c=ALL[+img.getAttribute("data-i")];
 if(c&&c.secret&&!owned(c.id))return; /* locked: the blur is the view */
 var chip=document.createElement("button");
 chip.type="button"; chip.className="sr-zreset"; chip.textContent="⟲ RESET";
 chip.style.cssText="display:none;position:absolute;bottom:8px;left:50%;transform:translateX(-50%);z-index:4;min-height:36px;padding:6px 12px;border-radius:999px;border:2px solid #37c8ff;background:rgba(5,8,16,.88);color:#fff;font-weight:800;font-size:12px;cursor:pointer"; /* v9959: bottom-right — the top-right corner now carries the car's name plate. v10040 RELOCATED to bottom-center (owner-eye defect, Dec 31): at fit-zoom the bottom-right corner is exactly where a nose-right car's FRONT WHEEL sits — the chip sat on Nightforge's front wheel and the wheel vanished under it (owner: "See wheels?"). Bottom-center lands under the sill between the wheels: no roster hub sits in the stage's center band at the ground line (the needle bogies at 0.54-0.66 ride at 0.62-0.68 of sprite height, far above the chip's 44px band) */
 chip.addEventListener("click",function(e){ e.stopPropagation(); zResetImg(img); });
 /* v9957 SR-8 (Showroom Round 6, the stranger's walk): a DESKTOP mouse
    press on this chip never reached its click handler — the stage's
    pointerdown handler below calls st.setPointerCapture() for any press
    at z>1, and pointer capture retargets the following pointerup AND
    click to the STAGE, so a single click on ⟲ RESET did nothing at all
    (it merely armed the stage's double-tap detector; only a double-click
    reset, by accident of that path). Touch was unaffected (no explicit
    capture is taken on the touch path, so the tap's click lands on the
    chip). The chip now stops its own pointerdown/touchstart from ever
    reaching the stage handlers: the press belongs to the button, the
    click lands on the button, one click resets — mouse and touch alike. */
 chip.addEventListener("pointerdown",function(e){ e.stopPropagation(); });
 chip.addEventListener("touchstart",function(e){ e.stopPropagation(); },{passive:true});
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
   if(zOf(img).z>(img._baseZ||1)+0.001)tPan={x:zOf(img).x,y:zOf(img).y,sx:t0.clientX,sy:t0.clientY,moved:false}; /* v10040: pan arms only beyond the framed rest */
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
     if(s.z>(img._baseZ||1)+0.01)zResetImg(img); else zZoomAt(img,img._fitZ||Math.min(2.2,img._capZ||8),r.width/2,r.height/2); /* v10040: opening a car fits the WHOLE car in frame (fit-to-frame on open, centred) — the old blanket 2.2x about the tap point clipped both ends of every long car (owner phone catch Dec 31) */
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
  if(zOf(img).z>(img._baseZ||1)+0.001){ mPan={x:zOf(img).x,y:zOf(img).y,sx:e.clientX,sy:e.clientY,moved:false}; try{st.setPointerCapture(e.pointerId);}catch(_){}} /* v10040: pan arms only beyond the framed rest */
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
   if(s.z>(img._baseZ||1)+0.01)zResetImg(img); else zZoomAt(img,img._fitZ||Math.min(2.2,img._capZ||8),r.width/2,r.height/2); /* v10040: fit-to-frame on open, as the touch path */
   mTapT=0;
  }else mTapT=now;
 });
 st.addEventListener("pointercancel",function(){ mPan=null; });
 st.addEventListener("wheel",function(e){
  /* v9954 SR-2 (Showroom Round 3): at true scale the wheel belongs to
     the LIST — the event is left untouched (no preventDefault) and the
     host scroller takes it, so a desktop player can wheel through the
     collection again. Wheel-zoom lives where the player asked for it:
     inside inspect (z>1), or with a modifier held (ctrl/cmd — which is
     also how a trackpad pinch arrives). The moment zoom settles back
     to z=1 the wheel hands the list back. Touch path untouched. */
  var s0=zOf(img);
  if(s0.z<=(img._baseZ||1)&&!e.ctrlKey&&!e.metaKey)return; /* v10040: "at rest" = at the framed base zoom */
  e.preventDefault();
  var r=st.getBoundingClientRect();
  zZoomAt(img,s0.z*Math.exp(-e.deltaY*0.0016),e.clientX-r.left,e.clientY-r.top);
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
/* v9940: the game's fixed #global-back pill (nav.js, z 22000) renders
   ON TOP of this overlay (z 9700) a few px off this surface's own
   BACK — the ghost double BACK in the owner's Dec 24 photos. Same
   remedy the attract/race surfaces use: a body class that hides the
   pill while this surface is open. */
var gbStyle=document.createElement("style");
/* v9954 SR-3 (Showroom Round 3): the CHALLENGER? drawer (phonejoin.js,
   card z 10001 / attract 10002, backdrop 10000) paints OVER this
   surface's cards the same way the BACK pill did — the owner's Dec 25
   screenshot has its pink edge tab sitting on Twister's card
   mid-scroll. Same remedy, same body class: while the Showroom is
   open the drawer and its backdrop are hidden; the moment the surface
   closes they return exactly as they were, and on every other surface
   the tab is untouched. */
gbStyle.textContent="body.showroom-on #global-back{display:none!important}body.showroom-on #p2join-card,body.showroom-on #p2join-backdrop{display:none!important}";
document.head.appendChild(gbStyle);
function openShowroom(){ try{ window.__spoolCount&&__spoolCount("showroom_opens"); }catch(e){} zResetAll(null); host.style.display="block"; host.querySelectorAll("img[data-lt-src]").forEach(function(o){ o.src=o.getAttribute("data-lt-src"); o.removeAttribute("data-lt-src"); }); imgs.forEach(layout); imgs.forEach(livArm); host.scrollTop=0; document.body.style.overflow="hidden"; document.body.classList.add("showroom-on"); }
function closeShowroom(){ revStopVisuals(); try{ if(window.__spoolRev) __spoolRev.stop(); }catch(e){} zResetAll(null); host.style.display="none"; document.body.style.overflow=""; document.body.classList.remove("showroom-on"); }
/* ===== ENGINE REV interaction (freeze-gate Phase 3) =====
   One press = one gesture. The sound lives in enginerev.js (synthesized
   from the car's own spec, driven by its blip envelope, never looped);
   this block is the visible half of the same envelope: the TORQUE ROCK
   rides the CSS individual rotate/translate properties — they compose
   OUTSIDE the transform list, so the zoom/pan law (zApply) and the
   driver's seat law (v10018) are never touched — and the EXHAUST PUFFS
   spawn only while the envelope falls through overrun. Both read the
   envelope through the play() hooks; when the gesture ends, every
   visual is cleared. */
var revVis=null;
function revStopVisuals(){
 if(!revVis) return;
 var v=revVis; revVis=null;
 [v.img,v.dv].forEach(function(el){ if(el){ el.style.rotate=""; el.style.translate=""; } });
 v.puffs.forEach(function(p){ if(p.el.parentElement)p.el.parentElement.removeChild(p.el); });
}
host.addEventListener("click",function(e){
 var b=e.target&&e.target.closest?e.target.closest("[data-rev]"):null;
 if(!b||b.disabled) return;
 var i=+b.getAttribute("data-rev"), c=ALL[i]; if(!c) return;
 var card=document.getElementById("sr-card-"+i); if(!card) return;
 var img=card.querySelector(".sr-img"), stage=card.querySelector(".sr-stage");
 var dv=stage?stage.querySelector(".sr-drv"):null;
 revStopVisuals();
 if(!window.__spoolRev) return;
 var puffs=[], lastFrac=0, lastPuff=0, token={};
 var hooks={
  onFrac:function(frac,load){
   if(!revVis||revVis.token!==token) return;
   var jit=frac>0.88?Math.sin(performance.now()*0.09)*0.13:0;
   var ang=(-(0.18+0.85*frac*load)+jit).toFixed(3)+"deg";
   var squat=(frac*load*1.9).toFixed(2)+"px";
   img.style.rotate=ang; img.style.translate="0 "+squat;
   if(dv){ dv.style.rotate=ang; dv.style.translate="0 "+squat; }
   var now=performance.now(), dF=frac-lastFrac; lastFrac=frac;
   for(var k=puffs.length-1;k>=0;k--){ var p=puffs[k], age=(now-p.t)/750;
     if(age>=1){ if(p.el.parentElement)p.el.parentElement.removeChild(p.el); puffs.splice(k,1); continue; }
     var s=10+age*30; p.el.style.width=s+"px"; p.el.style.height=s+"px";
     p.el.style.left=(p.x-age*36)+"px"; p.el.style.top=(p.y-age*13)+"px";
     p.el.style.opacity=String(0.34*(1-age)); }
   if(stage&&dF<-0.004&&frac>0.32&&now-lastPuff>85&&puffs.length<12){
     lastPuff=now;
     var ir=img.getBoundingClientRect(), sr2=stage.getBoundingClientRect();
     var el=document.createElement("span");
     el.style.cssText="position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(200,205,215,.85),rgba(140,145,155,.25) 60%,transparent 75%);pointer-events:none";
     var px=ir.left-sr2.left+ir.width*0.05, py=ir.top-sr2.top+ir.height*0.90;
     el.style.left=px+"px"; el.style.top=py+"px"; el.style.width="10px"; el.style.height="10px";
     stage.appendChild(el); puffs.push({el:el,t:now,x:px,y:py});
   }
  },
  onEnd:function(){ if(revVis&&revVis.token===token) revStopVisuals(); }
 };
 var r=__spoolRev.play(c,hooks);
 if(r&&r.ok) revVis={img:img,dv:dv,puffs:puffs,token:token};
});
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
 measured:function(){ return imgs.map(function(img){ var m=metaFor(img); return !!(m&&m.box); }); },
 cards:function(){ return imgs.map(function(img){ var st=img.parentElement, r=img.getBoundingClientRect(), sr=st.getBoundingClientRect(), m=metaFor(img);
   var out={ car:ALL[+img.getAttribute("data-i")].id, img:{x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)}, stage:{x:+sr.x.toFixed(1),y:+sr.y.toFixed(1),w:+sr.width.toFixed(1),h:+sr.height.toFixed(1)},
     measured:!!(m&&m.box), loaded:!!(img.complete&&img.naturalWidth) };
   if(m&&m.box&&m.nw){ var kx=r.width/m.nw, ky=r.height/m.nh;
     out.bbox={ x:+(r.x+m.box.x*kx).toFixed(1), y:+(r.y+m.box.y*ky).toFixed(1), w:+(m.box.w*kx).toFixed(1), h:+(m.box.h*ky).toFixed(1) };
     out.bboxCenterOff=+((out.bbox.x+out.bbox.w/2)-(sr.x+sr.width/2)).toFixed(1);
     out.bboxInside= out.bbox.x>=sr.x-1 && (out.bbox.x+out.bbox.w)<=sr.x+sr.width+1 && out.bbox.y>=sr.y-1 && (out.bbox.y+out.bbox.h)<=sr.y+sr.height+1;
   }
   return out; }); }};
})();
