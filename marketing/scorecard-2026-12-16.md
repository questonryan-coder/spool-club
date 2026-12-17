# Spool Club 5/5 scorecard — Dec 16, 2026 (v3517)
Owner law: every attribute 5/5 before screenshots. No screenshot
replacement (14-slot manifest) until all 5/5 or owner waives.
Scores from evidence only: owner phone screenshots (freeze/overlap,
pre-fix), itch live captures (clean race, popout fills frame),
live-byte verification, stub tests. Owner phone verdict on current
build NOT yet received — nothing visual/performance scores 5 without it.

| Attribute | Score | Evidence | To reach 5/5 |
|---|---|---|---|
| Layout | 4/5 | Mode screens live; home = marquee+mode+strip | Owner phone first-screen verdict |
| Overlap | 3/5 | Banner/taunt/tuning gated to bracket; one message; results panel. Unproven on owner phone | Owner landscape race+results screenshots clean |
| Performance/freeze | 3/5 | Per-frame filters/blur/observers/sync removed v3349-v3517; freeze cause never proven | Owner phone full race, no freeze |
| Race feel | 3/5 | Shift tick, DOOR TO DOOR, heartbeat, perfect streak; owner scored feel 3/10 Dec 15 | Owner player verdict after clean race |
| Art | 3/5 | 96 machines side/front/rear; sprites vs target-concept depth gap | Bigger hero cars / v2 art pass |
| Device fit | 3/5 | Tiers portrait/landscape/short/foldable/TV; popout verified itch | Owner phone + tablet/TV spot checks |
| Results | 4/5 | Clean timeslip panel, REMATCH/CHANGE CAR/MENU, CONTINUE countdown | Owner results screenshot |
| Doors/navigation | 4/5 | Arcade screens, sticky MENU, back-button, deep links | Owner navigation walk |
| Sound | 3/5 | Engine/shift tick/heartbeat wired; attract silent till tap; owner unconfirmed | Owner tap-to-race sound verdict |
| Save/progress | 4/5 | Cloud save, SPOOL1 code, carry-over; sync pauses mid-race | Cross-device restore proof |

Lowest first: overlap/performance/feel/art/device/sound (3/5).
This batch (v3494-v3517) attacked performance: meter/HUD element
caching, heartbeat change-only, progress dots off calc(), bars
transform-only, nos class change-only. Test diag/test-v3517.js 11/11.
Screenshot manifest stays OWED, not replaced, per owner law.

## Re-capture verdict (v3517 capture) — FAIL, incomplete fix not cache
Live sw.js matched repo v3517, so failures were incomplete fixes:
mode select not first (PRESS START + header stats top 38%), center
logo behind Lane 2 plate, HUD wrap, cab sublabels clipped, timeslip
clipped at 1/4 MPH, CONTINUE persisting over Garage (cycles 2-11).
Vault + MENU passed. Layout/overlap/device/results/doors remain
below 5/5. v3541 class fixes: home header compact (stats/tag/streak
hidden on home), center race logo deleted both draw sites, cabinet
reserve btn+88px, dash nowrap/ellipsis, result slip max-height above
panel + landscape compact slip, CONTINUE display gated to
data-flow=continue + timer dies on screen change, SW register
cache-busted (was sw.js?v=289). Awaiting cache-busted re-capture;
screenshots still NOT replaced.

## v3645 update — still NOT 5/5, screenshots still gated
Shipped: best-of-3 versus set (first to 2, rematch carries, resets),
crew select row on VS card (active highlighted), crew sting playback
at theme BPM (throttled per crew), canvas strip dressing (rival
accent underglow/marquee edge, cached accent — no per-frame style
read), show mode judged show-and-go card in Garage. Test
diag/test-v3645.js 15/15 incl. functional set/show checks.
Scores unchanged: no owner phone verdict yet, so layout/overlap/
performance/feel/art/device/sound remain below 5/5. Screenshot
manifest remains OWED, not replaced, per owner law.

## v3717 recapture fixes — still NOT 5/5
Recapture: mode/VS/assist PASS. FAIL: bracket banner behind lane
plates + track signs covered; fullscreen timeslip clipped at
1/4 MPH; CONTINUE looped in-page after fullscreen exit.
Fixes: banner moved below plates as centered pill (logo/sub yield
under 900px), canvas marquee/barrier signs yield while bracket
active, fullscreen slip top-anchored with full-height scroll +
visible gold scrollbar + compact slip, CONTINUE spent-latch
(expiry or fullscreen exit ends it once to menu, no restart).
Awaiting recapture + owner phone verdict. Screenshots still gated.

## v3741 crew championship + show trophy — still NOT 5/5
Crew Championship season board behind Garage door (standings,
themes/BPM, next target), show-mode trophy shelf persists best
judged car, last "slips" talk line cleaned. Test diag/test-v3741.js
9/9. Scores unchanged without owner phone verdict; screenshot
manifest remains OWED, not replaced, per owner law.

## v3765 banner/slip definitive — still NOT 5/5
Recapture: turbo-O PASS, Crew Bracket PASS, CONTINUE PASS, timeslip
reachable caveat, banner still overlapped by lane plates FAIL.
Fixes: banner width now = actual gap between lane plates (same plate
formula), positioned below plate bottom, shortened to text-only under
320px, yields entirely if gap <170px or no vertical room above barrier.
Fullscreen slip: centered panel, compact slip/detail/button rows,
overflow hidden (no scroll dependence), zoom tiers for short landscape
(.72) and portrait (.86). Crew board rows now carry signature/style/
scouted weakness. Awaiting recapture + owner phone; screenshots gated.

## v3789 crew/show depth — still NOT 5/5
Crew callout (call out a crew member on season board, delivered/
receipt line on result, callout wins tracked, 48px targets), show
classes rotate daily (Stance/Speed/Balance weighting), trophy shelf
history (6). Pink-slip wording verified absent user-visible (internal
save ids only, compat). Test diag/test-v3789.js 8/8. Scores unchanged
without owner phone verdict; screenshots still gated.

## v3813 attract minimal — owner NOT RIGHT verdict addressed
Owner portrait attract screenshots: lane plates over SPOOL CLUB logo,
event title/subtext over plates, name strips clipped, HUD clutter.
Fix class: portrait plates below header (py>=104, pw 36% width, center
gap), sub + meta hidden portrait (logo + one event line + TAP TO RACE),
landscape plates drop below header when center gap <440. Geometry test
diag/test-v3813.js 9/9 all device classes. Awaiting owner recapture;
scores still below 5/5, screenshots gated.

- v3909 exhaust fire both lanes (staging pops/burnout/launch/shift/nitrous, lowfx-shortened, REDUCED off) live; awaiting owner capture, not 5/5.

## v3933 slip root cause + exhaust + brand — still NOT 5/5
Recapture v3885: logo/attract/staging/banner PASS; fullscreen
timeslip left-clipped FAIL. Root cause: index centered slip via
left:50%+translateX(-50%); racefs.js sheet loads later, reset
left:10px but not transform -> panel shifted half-width off-screen.
Fix: margin-auto centering + transform:none in BOTH sheets.
Capture-proven headless: 1280x720 left360/right920, 844x390
142/702, 390x844 12/378, all inside viewport, 1/4 MPH visible,
screenshot eyeballed (marketing/slip-proof-1280x720.png).
Exhaust polish: wet reflection, dual-tip, anti-lag crackle, rival
spray jet, light spill. Brand: pink CLUB (was orange), sparkles,
night-meet theme/manifest/OG, icons regen; itch/Microsoft assets
prepped in marketing/brand-prep, gated, not uploaded.
Awaiting owner phone verdict; screenshots still gated.

## v3957 ultimate portrait target + flame clip — still NOT 5/5
Target: combined portrait (logo top-left, mode pills, lane plates,
wet strip, dash, 4-button deck) + brand soul. Capture defects:
flames rectangular hard-clipped/misplaced lane 2, slip left-cropped.
Slip already root-fixed v3933 (re-verified geometry 3 viewports).
Flame root: jet length/glow ran past left canvas edge (car rear
near edge in portrait), glow clipped hard. Fix: jet length capped
by room to edge, anchor at rear bumper, portrait car anchor/base
shifted for flame room. Capture eyeballed: tapered flames at both
bumpers inside frame (marketing/portrait-staging-proof.png).
Screenshots still gated; owner phone verdict governs.

## v3981 ultimate portrait message law — still NOT 5/5
Owner: "This is the game" (combined portrait target). Proof-image
audit found taunt pill over lane plates, COLD pop over tree, dash/msg
crowding launch label. Fixes: portrait announcer pill below plates
(top:66px, pink border), dragpop top 23% clears tree, msg lifted.
Brand everywhere: trailer.html/watch.html CLUB orange -> pink,
turbo blades pink. Test diag/test-v3981.js 7/7. Headless capture
blocked on this VM (Chromium WebGL policy) — parent browser
recapture + owner phone verdict owed. Screenshots still gated.

## v4005 exhausts right + attract target — still NOT 5/5
Owner emphasis GET EXHAUSTS RIGHT vs targets 18945/18946: blue-white
jet (you) / orange fireball (rival), jet width .16->.105 tapered,
tailpipe anchor scales with car height at rear bumper, dy up-back.
Attract: city skyline + neon turbo sign + tapered tailpipe jets.
Capture compare owed via parent browser (headless blocked here);
owner phone verdict governs. Screenshots still gated.

## v4029 exhausts right + attract neon — still NOT 5/5
Fat teardrop fireball (wid .165), bright pipe core, smoke billow,
palette-correct glow/reflection (blue you / orange rival), shock
diamonds on jet axis. Attract: pink neon SPOOL CLUB sign, string
lights, fatter exhaust, tree red bulb correct order. Test
diag/test-v4029.js 8/8. Capture compare + owner phone owed;
screenshots gated.

## v4053 capture-fail exhaust/attract fix — still NOT 5/5
v4005 capture FAIL: exhaust oversized, overlapped other lane, hard
clipped, detached gap at bumper all phases; attract skyline absent
(drawn before crowd, buried). v4029 fattening risked worse.
Fixes: flame width capped to 30% car height (<=60% car height total,
inside lane), length capped 52% car width, anchor moved inside bumper
(cx-w*.405, no gap), glow contained, slim rear/attract jets capped.
Attract skyline/neon/string-lights redrawn AFTER crowd, taller/brighter.
Capture compare + owner phone owed; screenshots gated.

## v4077 exhaust palette crash + attract single-jet — still NOT 5/5
Found: rear-chase _flame used undefined _pal (draw crash on launch/
boost), sideways light-spill/ground-glow orange on blue lane, Hazard
jets inherited prior palette, attract drew double flames (tapered jet
+ downward triangles), skyline buried under crowd height.
Fixes: _pal derived from lane color, palette layers/glow/spill both
lanes, Hazard palette explicit + slim stacks, attract triangles
deleted (single tapered jet), skyline taller translucent silhouette
rising above crowd. Test diag/test-v4077.js 8/8. Capture compare +
owner phone owed; screenshots gated.

## v4101 exhaust behind-sprite root-cause fix — still NOT 5/5
v4053 capture FAIL: detached flat clip below bumper between lanes.
Root cause: flame base drawn AFTER sprite at cx-w*.405, ty=base-h*.09
— flat vertical base edge visible in transparent notch below bumper
silhouette (Supra body left edge cx-.402w, alpha bbox measured).
Fix: exhaust drawn BEHIND sprite (geometry precomputed, same formula),
anchor cx-w*.36 inside body so flame emerges at bumper, ty raised to
base-h*.20, width capped min(h*.13, laneGap*.16), gradient-alpha base
fade. Geometry proof marketing/exhaust-geometry-proof.png (labeled
proof, not screenshot): landscape flame span inside lane, tip in-frame.
Test diag/test-v4101.js 6/6. Recapture + owner phone owed; gated.

## v4125 brand/exhaust anchor consistency — still NOT 5/5
Turbo-O center hex orange->pink (logo.js SVG+canvas), selection pink;
Hazard low side jet aligned to v4101 anchor/height/lane-width;
shock diamonds aligned to cx-w*.36 anchor axis; attract jet anchor
inside body (0.20cw), raised 0.14ih, gradient base fade both palettes
(no flat edge). Test diag/test-v4125.js 8/8. Capture + owner phone
verdict still owed; screenshots gated.

## v4149 exhaust exact-tip + brand/attract — still NOT 5/5
v4101 capture: lane-contained PASS, anchored/flat-edge FAIL both lanes,
lane2 detached, lane1 core flat under wheel. Root cause: universal
anchor cx-w*.36/base-h*.20 sits below bumper silhouette; sprite alpha
measured all 95 side arts — Supra tip fx.102/fy.685, Nissan Z
fx.132/fy.651 (lane geometry differs). Fix: EXH_TIP per-car map,
jet/particles anchored exact tailpipe, bright core rounded +
alpha-faded + offset out of body, base triangle inset, pipe-base
palette-correct. Brand: panel cab-logo CLUB orange->pink (last
leftover). Attract jet drawn behind sprite, base hidden.
Test diag/test-v4149.js 12/12. Recapture enlarged crops + owner
phone owed; screenshots gated.

## v4173 exhaust tip recompute + brand — still NOT 5/5
Audit of v4149 EXH_TIP: fy sat mid-bumper (Supra .685, tip ~15px
above exhaust at landscape scale) and fx outliers (z32 .29, raptor
.355, rs6 .234 — shadow/wheel picks). Recomputed all 95 from sprite
alpha: fx = rear-edge quartile in 45-78% body band, fy = 84% of
alpha-bbox height (Supra .102/.802, Nissan Z .124/.718, z32
.127/.815, raptor .111/.854). _tipXY now crop-aware (fy/cropF,
.97 side / .80 cut) instead of raw-image approx. Attract jet tip
raised to 82% sprite height. Brand: cycles chrome-theme orange
accents -> pink #ff2ea6 (remaining #ff7a1a = cones/N2O/fire button,
legit). Test diag/test-v4173.js 11/11. Recapture enlarged crops +
owner phone owed; screenshots gated.

## v4197 sprite normalization + exhaust — still NOT 5/5
Audit: 96 cars but only 95 EXH_TIP (mc20 missing); side sprites carry
uneven transparent padding (DBS bbox bottom .649 = floating, z32 top
.396, Supra inset .10) so cars rendered small/floating and exhaust
anchors landed in padding. Fix class: SPRITE_BOX alpha-bbox map all
96, _drawSide/_sideGeom/_tipXY all bbox-normalized (wheels planted,
hero cars bigger toward target, tip at true bumper), mc20 tip added.
Test diag/test-v4197.js 10/10. Capture + owner phone owed; gated.

## v4221 wet mirror + night-meet neon — still NOT 5/5
Race scene toward ultimate target: car wet reflection alpha .07->.17
with softer fade (target wet-asphalt mirror), neon turbo sign
(cyan/pink rings, spinning blades) + 3 strands string lights over
crowd, barrier alternate segment pink neon SpoolLogo + pink stripe
(was plain gold stripe). Rear-art alpha audit: all 96 rear sprites
clean padding (attract needs no bbox normalization). Test
diag/test-v4221.js 7/7, inline syntax OK. Capture + owner phone
owed; screenshots gated.

## v4245 exhaust core/glow radial — still NOT 5/5
v4149 capture FAIL core flat vertical rectangular glow gap bumper
(lane pass); v4197 bbox may help anchor. Root causes: glow arc edge
alpha>0 (gradient radius != arc radius), jet base straight vertical
segment, pipe-base triangle, ground-spill/wet-streak ellipses with
radial/linear gradients = flat band edges. Fixes: glow gradient
radius = arc radius alpha 0 at edge; jet base rounded quadratic
bulging into body (overlaps bumper); pipe base rounded ellipse;
spill + wet streak scaled-radial (alpha 0 every edge). Test
diag/test-v4245.js 8/8, syntax OK. Recapture enlarged crops +
owner phone owed; screenshots gated.

## v4269 — still NOT 5/5, screenshots gated
Shock diamonds + nitrous ground glow radial alpha (hard ellipse/flat clip removed); attract gantry pink brand, shadow radial, jet rounded base. Test diag/test-v4269.js 8/8. Owner phone verdict + recapture govern.

## v4293 lane-dash mask + raised anchor — still NOT 5/5
v4245 capture: rounded radial/wet/neon PASS; FAIL lane dash drawn
through flame (translucent flame over dash) + detached below bumper
on nitrous. Fixes: lane dashes masked in both flame zones (player +
rival gap-tracked), exhaust anchor raised (tip -7% car height, capped
20% above base) and shifted into body (+3.5% width) overlapping
bumper; dual-tip/Hazard/particles raised with anchor; contact shadow
and reflection fade narrowed clear of flame base (drawn after flame,
were slicing it). Test diag/test-v4293.js 10/10. Recapture enlarged
crops + owner phone owed; screenshots gated.

## v4317 soft smoke + buoyancy — still NOT 5/5
Particles were hard-edged solid circles (smoke bubbles, capture drift
note) and gravity sank smoke into lane. Fix both draw loops
(sideways + rear-chase): grow>0 smoke = radial gradient alpha 0 at
edge, buoyancy vy-34/-26 rises; sparks stay solid/fall. Test
diag/test-v4317.js 7/7. Recapture + owner phone owed; gated.

## v4341 glowing tree lenses — still NOT 5/5
Live flip v4317 verified. Tree bulbs were flat DOM dots / flat attract
circles; target has big glowing lenses. Race setDot: white-hot radial
lens + double halo, unlit reset clean. Attract bulbs: radial halo
alpha 0 edge + lens gradient, correct amber/green/red order. Test
diag/test-v4341.js 7/7. Recapture + owner phone owed; gated.

## v4365 floodlight/light-stick radial + brand tint — still NOT 5/5
Race+attract floodlight heads: radial lens halo alpha-0 edge (was
hard rects); crowd light-sticks radial glow; near-lane tint orange
-> brand pink. Exhaust capture PASS at v4293 (anchored, no dash
through flame). Test diag/test-v4365.js 7/7. Owner phone verdict
governs; screenshots gated.

## v4389 skyline windows + soft glow class — still NOT 5/5
Race skyline was flat dark blocks: lit windows added (warm/cyan,
twinkle). Stars square pixels -> soft radial. Neon turbo sign halo,
string bulbs radial glow (race+attract), attract windows twinkle.
Cones flat triangles -> shaded gradient + shadow. Speed lines hard
tail -> gradient fade. Near lane edge orange -> brand pink.
Test diag/test-v4389.js 12/12. Owner phone verdict governs;
screenshots gated.

## v4413 update — still NOT 5/5, screenshots gated
Owner approved go-ahead (do whatever smartest). Rear-chase stars/distant
lights/flood lamps radial, gantry + billboard brand neon pink/cyan,
attract crowd phone lights radial. Exhaust capture PASS at v4293 stands.
Test diag/test-v4413.js. Owner phone verdict still governs.

## v4437 finish/shutdown/aisle/reflector/taillight glow — still NOT 5/5
Owner: do whatever smartest always. Audit hard-edge leftovers:
shutdown cones flat orange -> shaded gradient + shadow (race-cone
class); split label + finish sign gold -> brand pink neon, finish
sign night-meet gradient; crowd aisle lights flat bars -> vertical
gradient fade; divider reflectors flat squares -> radial glow;
rear taillight points -> radial halo. Attract tree pole was a
horizontal bar (fillRect w/h swapped) -> vertical gradient pole.
Test diag/test-v4437.js. Exhaust capture PASS v4293 stands.
Owner phone verdict governs; screenshots gated.

## v4461 NOTHING BLOCKS THE RACE — still NOT 5/5
Owner law Dec 16 13:46: nothing blocks view of drag racing unless
truly makes sense. Audit every overlay/banner/HUD/pop: Crew Bracket
banner whole-race -> staging only; announcer pill -> slim top-edge
ticker (portrait below plates, single line); dragpop center-lanes ->
above lanes smaller; SHIFT cue -> bottom edge smaller; toasts/
coinfloat/xb-toast/dev-banner hidden+deferred race-live; combo pill
off lane plate -> edge above deck; EXIT -> top corner sky; drag-msg
shrunk/transparent; canvas gap pill deleted (dash carries gap);
reaction/rival/letterbox shrunk; flyby strip slimmer. Kept (makes
sense): tree, lane plates, dash/RPM, staging taunt/tune (shrunk),
split/START signage, edge vignette. Test diag/test-v4461.js 10/10.
Owner phone verdict governs; screenshots gated.

## v4485 nothing-blocks canvas boards — still NOT 5/5
Owner law continued: split boards opaque .94 -> slim translucent
.52 at track top edge; YOUR BEST ghost pills .96 -> .55 both
views; reaction pill .78 -> .45; START board .96 -> .55.
Kept (makes sense): tree, lane plates, dash/RPM, edge indicators.
Test diag/test-v4485.js 8/8. Owner phone verdict governs;
screenshots gated.

v4533 nothing blocks: announcer pill auto-clears 1.9s into racing
(was persisting whole pass), launch note fades 2.2s, shift note
fades 1.6s (pop already said it); result/staging full opacity.
Kept (makes sense): lane plates, dash/RPM, tree staging.
Test diag/test-v4533.js 7/7. Still not 5/5; screenshots gated.

v4557 nothing blocks: reaction pill fades 2.7-3.6s into pass both
views (result full), rear gap LENGTHS pill .88->.48, finish
letterbox 16px/.85 -> 9px/.5, finish flash .22->.1, vignette
.32+.16 -> .2+.07, nitro edge .22->.12, streaks capped faint,
lane plates .90/.88 -> .82/.80. Kept (makes sense): plates,
dash/RPM, tree staging, shift cue, dragpop transient.
Test diag/test-v4557.js 8/8. Still not 5/5; screenshots gated.

v4581 nothing blocks: sideways (main view) letterbox/vignette/nitro
matched rear light values (v4557 missed main view), finish/gantry/
next-split signs translucent, rival edge slim, dash translucent,
shift-flash edge-only light, dragpop higher/slimmer, combo pill
translucent. Kept (makes sense): plates, dash/RPM, tree staging,
shift cue. Test diag/test-v4581.js 9/9. Still not 5/5; gated.

v4605 nothing blocks: fullscreen progress rail full-width opaque
.92/10px over near lane -> inset slim 6px/.5 translucent; RPM
instrument band opaque 16px -> 10px translucent; progress rail
bg .85 -> .5; deck shadow -18px/.65 -> -6px/.35; Tesla flyby
strip 56px -> 44px. Kept (makes sense): lane plates, dash/RPM
read, tree staging, shift cue, 4-button deck. Test
diag/test-v4605.js 8/8. Still not 5/5; screenshots gated.

v4629 nothing blocks: portrait shift label sat center over near lane
whole pass -> opacity only when actionable (SHIFT NOW 1, GET READY
.8, else 0; staging full, top-end hidden); tree housing .92 -> .55
translucent; EXIT .72 -> .48 ghost (hover/focus full); arcade
fire/chant .92/.85 -> .68, combo .92 -> .78. Kept (makes sense):
lane plates, dash/RPM, tree staging, SHIFT cue, 4-button deck.
Test diag/test-v4629.js 9/9. Still not 5/5; screenshots gated.

v4653 nothing blocks: announcer pill landscape .88 opaque -> .34
translucent (lanes show through, text shadow carries read); dash
gradient .94 -> .66 translucent instruments; popout toggle .94 ->
.45 ghost during pass (hover/focus full); dragpop .88 -> .8.
Kept (makes sense): lane plates, dash/RPM read, tree staging,
SHIFT cue, 4-button deck. Test diag/test-v4653.js 8/8. Still not
5/5; screenshots gated, owner phone verdict governs.

v4677 nothing blocks: lane plates .82/.80 -> .60 translucent both
views (crowd/sky/horizon show through, ET/MPH read kept), rear
billboards .95 -> .62, speed lines .55/.42 -> .36/.27 faint across
lanes, scene inset vignette 60px/.35 -> 34px/.20, dragpop .8 -> .72,
deck shadow -14px/34px/.6 -> -6px/18px/.35 in panel.js + pinkslip.js
injectors (index override could not beat them). Kept (makes sense):
plates read, dash/RPM, tree staging, SHIFT cue, 4-button deck.
Test diag/test-v4677.js 10/10. Still not 5/5; screenshots gated,
owner phone verdict governs.

v4701 nothing blocks: tree fade was dead code (opacity .94 rule won
specificity) AND race-live starts at burnout, so a working fade would
have hidden the staging tree. New race-running class set at launch
only: tree full at staging, ghosts to .16 during pass, cleared on
exit/result/foul. Test diag/test-v4701.js 9/9. Still not 5/5;
screenshots gated, owner phone verdict governs.

v4725 nothing blocks: Crew Bracket banner/taunt/tuning staging
detection matched LAUNCH, so all three could cover tree/lanes at
green and lag into the pass (700ms poll). Staging now ends at
burnout/heat (never WAIT FOR GREEN/LAUNCH), stagingTick guards
race-running, and CSS hard-offs ps-banner/ps-taunt/ps-tune once
racing in both index + pinkslip injectors. Rich staging kept,
pass clean. Test diag/test-v4725.js 10/10. Still not 5/5;
screenshots gated, owner phone verdict governs.

v4749 nothing blocks: system pills audited — gamepad-connected
pill (top-center, z296, 4.2s) could land over lane plates mid-pass,
now deferred until race ends + index belt hides it racing; offline
pill (top-right, z300) over Lane 2 plate hidden race-live in xbox.js
+ index, returns after; CONTINUE pill .92 -> .62 translucent.
Kept (makes sense): plates read, dash/RPM, tree staging, SHIFT cue,
4-button deck. Test diag/test-v4749.js 9/9. Still not 5/5;
screenshots gated, owner phone verdict governs.

v4773 nothing blocks: initials ceremony fired on blind 2.1s timer —
fast REMATCH put full-screen ceremony (inset, z220, .82) over the
next staging/pass. ceremony() now defers while race-running or
race-live-without-result (retry 1.2s, initials kept), CSS hard-off
in arcade + index belts, backdrop .82 -> .62, combo .78 -> .62.
Kept (makes sense): initials card at result, plates read, dash/RPM,
tree staging, SHIFT cue, 4-button deck. Test diag/test-v4773.js
10/10. Still not 5/5; screenshots gated, owner phone verdict governs.

v4797 nothing blocks: first-run tutorial was opaque full-width,
hidden only race-live, so it returned over the result slip/deck
and its 45s expiry burned unseen during the pass. Now defers
while race-live/running/result/fs (retry 1s), CSS hard-off in
polish + index belts, translucent slim centered card, expiry
counts visible seconds only. Kept (makes sense): tutorial on
menu, plates read, dash/RPM, tree staging, SHIFT cue, deck.
Test diag/test-v4797.js 10/10. Still not 5/5; screenshots
gated, owner phone verdict governs.

v4821 nothing blocks: system chrome audited — install banner
(full-width opaque, hidden only race-live/fs) returned over result
slip/deck and its 2.5s prompt could land mid-staging; achievement
toast (opaque bottom-center z300) popped over slip and its 3.6s
timer burned unseen while hidden race-live; xb dock + kiosk
Attract button (z9998, opaque, over deck) unguarded at result.
Now install prompt + achievement queue defer off
staging/pass/result/fs (timers not burned), CSS hard-off in
device/xbox/attract + index belts, banner/toast/dock/keys/kiosk
translucent slim. Kept (makes sense): plates read, dash/RPM,
tree staging, SHIFT cue, 4-button deck, Keys corner at result.
Test diag/test-v4821.js 12/12. Still not 5/5; screenshots
gated, owner phone verdict governs.

v4845 nothing blocks: store/pad/offline pills audited — pad pill
deferred only race-live (could land top-center over result slip),
store note opaque bottom-center hidden only race-live/fs with 7s
timer burning unseen during pass, offline pill returned over
Lane 2 plate at result. Now all defer/hard-off
staging/pass/result/fs (timers not burned, expiry counts visible
seconds), store note translucent slim, index belt added. Kept
(makes sense): plates read, dash/RPM, tree staging, SHIFT cue,
4-button deck, dev-car safety lock opaque. Test
diag/test-v4845.js 11/11. Still not 5/5; screenshots gated,
owner phone verdict governs.

v4869 nothing blocks: toast/coinfloat audited — toast deferred
only race-live-without-result, so trophy/offline toasts landed
bottom-center opaque over result slip/deck with timer burning
while hidden; coinfloat animation burned unseen race-live.
Now both defer/hard-off staging/pass/result/fs (timers not
burned, expiry counts visible seconds), toast translucent
slim. Kept (makes sense): plates read, dash/RPM, tree staging,
SHIFT cue, 4-button deck. Test diag/test-v4869.js 10/10.
Still not 5/5; screenshots gated, owner phone verdict governs.

v4893 nothing blocks: keys panel + car dossier + win sting audited
— keys panel hard-off only race-live/running, so an open panel
returned over the result slip; car dossier backdrop .82+blur5
opaque with no race-state guard; win sting full-screen + reload
had no guard and could kill a pass. Now keys panel/dossier
hard-off staging/pass/result/fs (device + index belts), panel
.86 -> .72, dossier backdrop .62/blur2, sting defers off
staging/pass/result/fs. Kept (makes sense): Keys corner button
at result, dossier in garage, sting on collect, plates read,
dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v4893.js 10/10. Still not 5/5; screenshots gated,
owner phone verdict governs.

v4917 nothing blocks: Crew Bracket staging overlays audited —
banner .90, taunt solid white, tuning .88 sat over the staging
strip, and result/fs had no hard-off if staging class lagged.
Now banner .62, taunt .82 slim, tuning .68 (strip shows
through at staging where identity/taunt/tuning make sense),
hard-off pass/result/fs-nonstaging in pinkslip + index belts.
Kept (makes sense): staging identity/taunt/tuning, plates
read, dash/RPM, tree staging, SHIFT cue, 4-button deck.
Test diag/test-v4917.js 10/10. Still not 5/5; screenshots
gated, owner phone verdict governs.

v4941 nothing blocks: arcade pills + full-screen gates audited —
win-streak fire (top-right over Lane 2 plate), crowd chant
(bottom-center over near lane/slip) and combo pill were hidden
only race-live, so all three returned over the result slip;
intro/sting/attract full-screen gates had no race-state guard.
Now fire/chant/combo hard-off result/fs (arcade + index belts),
intro/sting/attract hard-off staging/pass/result/fs (attract +
index belts). Kept (makes sense): intro at entry, sting on
collect, attract idle, fire/chant/combo on menu, plates read,
dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v4941.js 10/10. Still not 5/5; screenshots gated,
owner phone verdict governs.

v4965 nothing blocks: CONTINUE pill sat bottom-center over the
fullscreen timeslip buttons (slip bottom cab+6, pill cab+14);
belt holes: combo/attract/dock had no race-fs hard-off in index,
Keys button sat bottom-right over the deck during pass/fs.
Now continue pill top-edge slim in fs, combo/attract/dock
hard-off fs, Keys button hard-off running/fs-nonresult (arcade +
device + index belts). Kept (makes sense): continue countdown,
Keys corner at result, plates read, dash/RPM, tree staging,
SHIFT cue, 4-button deck. Test diag/test-v4965.js 12/12. Still
not 5/5; screenshots gated, owner phone verdict governs.

v4989 nothing blocks: header/modelinks chrome + theme deck
shadows audited — modelinks/install/ios-hint/music/mute had no
race-state guard (could peek over fs slip/deck), cycles theme
deck shadows (-14/-16/-18px, .6-.7) and cabMarquee animation
shadow overrode the light deck shadow and crept over near lane.
Now header/modelinks hard-off staging/pass/fs (music + index
belts), theme/marquee shadows -6px/18px/.35. Kept (makes
sense): header chrome on menu, jumpbar at result, plates read,
dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v4989.js 14/14. Still not 5/5; screenshots gated,
owner phone verdict governs.

v5013 nothing blocks: mode chrome audited — sticky jumpbar
.94 opaque hidden only race-live (fs staging relied on racefs
injector alone), fs-toggle ghost only race-live. Now jumpbar/
fs-toggle hard-off pass/fs (racefs + index belts), sticky
jumpbar .62 translucent. Kept (makes sense): jumpbar on menu/
result, fs-toggle at staging, plates read, dash/RPM, tree
staging, SHIFT cue, 4-button deck. Test diag/test-v5013.js
10/10. Still not 5/5; screenshots gated, owner phone verdict
governs.

v5037 nothing blocks: screen-bar MENU chrome audited — sticky
bar solid #0a0c10 + heavy shadow, no race-state guard (hidden
only by data-screen attr). Now hard-off staging/pass/fs
(arcade + index belts), bar .62 translucent, shadow light.
Kept (makes sense): MENU bar on mode screens/result, plates
read, dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v5037.js 10/10. Still not 5/5; screenshots gated,
owner phone verdict governs.

v5061 nothing blocks: initials ceremony audited — backdrop .62
and opaque card covered the result strip/slip in fs; portrait
jumpbar kept backdrop blur over menu/strip. Now ceremony
backdrop .38, card .82/.78 translucent slim with viewport-fit
scroll, jumpbar blur off (arcade + index belts). Kept (makes
sense): initials entry after result, plates read, dash/RPM,
tree staging, SHIFT cue, 4-button deck. Test
diag/test-v5061.js 13/13. Still not 5/5; screenshots gated,
owner phone verdict governs.

v5085 nothing blocks: skip-link focus (opaque gold z999 over
Lane 1 plate on keyboard tab), popout toggle (solid + blur at
staging), VS/rocket/heritage cards (heritage guarded race-live
only, VS/rocket unguarded) audited. Now skip-link translucent
slim, toggle .62 blur-off, VS/rocket/heritage hard-off
pass/result/fs (racefs + index belts). Kept (makes sense):
skip-link reachable, VS/rocket/heritage at staging, plates
read, dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v5085.js 13/13. Still not 5/5; screenshots gated,
owner phone verdict governs.

v5109 nothing blocks: car lock (opaque fullscreen), car
dossier (opaque box + blur), attract slide (.88-.96) +
sound pill, pad pill audited. Now all translucent slim,
dossier blur off (device/attract/store + index belts).
Kept (makes sense): car-lock safety read, dossier at
garage, attract idle, pad pill off-race, plates read,
dash/RPM, tree staging, SHIFT cue, 4-button deck. Test
diag/test-v5109.js 15/15. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5133 nothing blocks: result exit (.92), timeslip paper
(opaque #f4f1e8), intro shade (.78) + press-start (opaque
blue), rocket demo banner (opaque) audited. Now all
translucent slim (index belt + source). Kept (makes sense):
result exit corner, slip read, press-start entry, demo
banner at staging, plates read, dash/RPM, tree staging,
SHIFT cue, 4-button deck. Test diag/test-v5133.js 13/13.
Still not 5/5; screenshots gated, owner phone verdict
governs.

v5157 nothing blocks: sting (opaque black fullscreen),
attract root (opaque) + QR card (.96), theme cards
(desert/chrome/blend opaque, future blur) audited. Now all
translucent slim, blur off (attract/cycles + index belts).
Kept (makes sense): sting reveal, attract idle, QR scan
contrast, theme identity, plates read, dash/RPM, tree
staging, SHIFT cue, 4-button deck. Test diag/test-v5157.js
13/13. Still not 5/5; screenshots gated, owner phone verdict
governs.

v5181 nothing blocks: intro root (opaque), initials
letters (opaque), offline pill (.72) audited. Now all
translucent slim, deck shadow lightened (arcade/xbox +
index belts). Kept (makes sense): press-start entry,
initials read, offline notice off-race, plates read,
dash/RPM, tree staging, SHIFT cue, 4-button deck.
Test diag/test-v5181.js 12/12. Still not 5/5;
screenshots gated, owner phone verdict governs.

v5205 nothing blocks: cabinet deck (opaque gradient,
future theme opaque), achievement toast (.78), install
button (opaque) audited. Now all translucent slim
(panel/cycles/xbox + index belts); buttons stay opaque
for control read. Kept (makes sense): 4-button deck,
achievement off-race, install off-race, plates read,
dash/RPM, tree staging, SHIFT cue. Test
diag/test-v5205.js 13/13. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5229 nothing blocks: Crew Bracket card + cycle card base
(opaque gradients), show/crew boards (.92), fullscreen hint
keys (opaque) audited. Now all translucent slim
(pinkslip/cycles/arcade/racefs + index belts); theme cards
keep their themed translucent overrides. Kept (makes sense):
bracket/cycle identity off-strip, show/crew boards at garage,
hint keys landscape fs, plates read, dash/RPM, tree staging,
SHIFT cue, 4-button deck. Test diag/test-v5229.js 12/12.
Still not 5/5; screenshots gated, owner phone verdict governs.

v5253 nothing blocks: mode-select tiles + RACE tile
(opaque gradients), card base (opaque panel vars),
dossier box source (opaque panel vars), modelink tiles,
marquee glow (.45) audited. Now all translucent slim
(index source + belt); race tile .88 entry read kept.
Kept (makes sense): mode select below strip, RACE entry,
plates read, dash/RPM, tree staging, SHIFT cue,
4-button deck. Test diag/test-v5253.js 11/11.
Still not 5/5; screenshots gated, owner phone verdict
governs.

v5277 DEFECT FIX (v5229 screenshot): Lane 2 Nissan Z
raced as oversized flat red silhouette vs detailed
Supra. Root cause class: art gate gave up at 2.5s on
fresh itch load, rival sprite still loading, fallback
silhouette flat #e5484d at .92 of w*.4 height covered
upper track. Fix class (all cars/lanes/views): gate
polls until both sprites ready, 8s cap, retry preload;
rear art preloaded too; loading ghost now dark
translucent + lane outline, sprite-proportioned
(side w*.32, rear w*.34), both draw paths. Kept:
lane identity outline, plates, dash/RPM, tree, SHIFT,
4-button deck. Test diag/test-v5277.js 12/12. Live
capture owed (parent browser) + owner phone verdict.
Still not 5/5; screenshots gated.

v5301 DEFECT FIX (art-gate bypass): v5277 gate could be
bypassed by a second SHIFT/tap while art was loading —
__artGate=true made the guard false and burnout started
with a loading ghost in a lane. Also, changing cars during
the wait gated the old pair, and the LOADING ART label could
stick if phase moved on. Now repeat taps return at the gate,
matchup changes re-gate the new pair from zero, and the
button label restores if the race no longer auto-starts.
Kept: 8s cap, retry preload, dark translucent ghost, plates,
dash/RPM, tree staging/ghost racing, SHIFT cue, 4-button
deck. Test diag/test-v5301.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5325 DEFECT FIX (conditions at load): the v233 light-realism
conditions block sat inside arcade finish(), so the first race
of every session ran with no shown conditions, no tire-zone
shift, no lane grip, and no DA/wind until a counted finish
published __spoolCond. Now conditions initialize at arcade load
(before finish), finish still paints the fire pill, and the
arcade cache-bust moves to v5325 in index + sw. Also closed a
nested <style> tag that dropped the nothing-blocks belt's first
rule. Kept: conditions small/skill-wins, plates, dash/RPM,
tree staging/ghost racing, SHIFT cue, 4-button deck. Test
diag/test-v5325.js 12/12. Still not 5/5; screenshots gated,
owner phone verdict governs.

v5349 nothing blocks: dash (.92 gradient + heavy shadow),
progress rail (.85), fs exit (.88), fs result msg (.96)
audited. Now dash .78/.72, progress/exit .62, result msg
.88, shadows lightened (index belt + racefs source, cache-
bust racefs v5349). Kept (makes sense): dash/RPM read,
progress rail, exit corner, result read, plates, tree
staging/ghost racing, SHIFT cue, 4-button deck. Test
diag/test-v5349.js 13/13. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5373 nothing blocks: Crew Bracket cabinet deck was an
unconditional opaque purple gradient injected after the
index belt, overriding the v5205 translucent deck on every
race and covering the near lane. Now scoped to bracket
(ps-active) and translucent .88/.84, normal grey deck
restored; future bracket card .88→.82, theme bracket
glows, fire glow, tutorial/banner shadows, panel inset
all slimmed (pinkslip/cycles/arcade/polish/device/panel
sources + index belt, cache-bust v5373). Kept (makes
sense): bracket identity, 4-button deck opaque buttons,
plates, dash/RPM, tree staging/ghost racing, SHIFT cue.
Test diag/test-v5373.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5397 nothing blocks: Crew Bracket CSS leaked outside
bracket — unconditional purple-black race backdrop,
cabinet button recolors (SHIFT red / NITROUS blue),
and deck frame applied to every race. Now scoped to
ps-active (pinkslip source + index belt restoring normal
blue/black/amber/red outside bracket); staging portrait/
bubble shadows slim, dial translucent. Kept (makes
sense): bracket identity in bracket, 4 opaque buttons,
plates, dash/RPM, tree staging/ghost racing, SHIFT cue.
Test diag/test-v5397.js 16/16. Still not 5/5;
screenshots gated, owner phone verdict governs.

v5421 nothing blocks: initials ceremony arrows/save were
opaque over the result strip; now translucent .82/.88,
save shadow slim (arcade source + index belt, cache-bust
v5421). Kept (makes sense): initials entry after result,
plates, dash/RPM, tree staging/ghost racing, SHIFT cue,
4-button deck. Test diag/test-v5421.js. Still not 5/5;
screenshots gated, owner phone verdict governs.

v5445 nothing blocks: heritage card, Crew Bracket GO
button, and RPM/control/progress meter tracks were
opaque; now translucent .82/.78, .88, .62 with slim
shadows (index/pinkslip/xbox sources + belt, cache-bust
v5445). Kept (makes sense): heritage at staging/home,
bracket entry, meter read, plates, dash/RPM, tree
staging/ghost racing, SHIFT cue, 4-button deck.
Test diag/test-v5445.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5469 nothing blocks: VS pick/rival panels, screen-back/
cycle/bracket buttons, cycle GO, taunt bubble arrow, and
cloud-save/leaderboard panels were opaque; now translucent
.82/.88 (index/cycles/pinkslip/cloudsave/leaderboard
sources + belt, cache-bust v5469). Kept (makes sense): VS
identity at staging, bracket/cycle entry, cloud/leaderboard
read, plates, dash/RPM, tree staging/ghost racing, SHIFT
cue, 4-button deck. Test diag/test-v5469.js. Still not
5/5; screenshots gated, owner phone verdict governs.

v5493 nothing blocks: drag-card staging panels (13),
car/dial-in selects, spec/opt/bar, and showroom select
were opaque #0d1015; now translucent .82/.62 (index/
showroom sources + belt, cache-bust v5493). Kept (makes
sense): card-art backing, merch tiles, plates, dash/RPM,
tree staging/ghost racing, SHIFT cue, 4-button deck.
Test diag/test-v5493.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5517 nothing blocks: garage service/stamp panels,
list rows, garage sort, top-3 cards, jumpbar links,
founding boxes, ghost/cloud/leaderboard inputs, and
cycle progress tracks were opaque; now translucent
.82/.62 (index/cloudsave/leaderboard/cycles sources
+ belt, cache-bust v5517). Kept (makes sense):
card-art/merch backing, plates, dash/RPM, tree
staging/ghost racing, SHIFT cue, 4-button deck.
Test diag/test-v5517.js 16/16. Still not 5/5;
screenshots gated, owner phone verdict governs.

v5541 nothing blocks: Crew Bracket race backdrop,
fullscreen result message, season/build progress
tracks, and split ticks were opaque/.96; now
translucent .82/.88/.62 (index/pinkslip sources +
belt, cache-bust v5541). Kept (makes sense):
bracket identity, result read, plates, dash/RPM,
tree staging/ghost racing, SHIFT cue, 4-button deck.
Test diag/test-v5541.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5565 nothing blocks: top-3 calendar banner + image
backing, advanced-tuning wrap, first-race note,
coin-claim box, Crew Bracket tune-bar track, and
leaderboard tabs were opaque; now translucent
.82/.62 (index/pinkslip/leaderboard sources + belt,
cache-bust v5565). Kept (makes sense): product/card
art backing, plates, dash/RPM, tree staging/ghost
racing, SHIFT cue, 4-button deck. Test
diag/test-v5565.js. Still not 5/5; screenshots
gated, owner phone verdict governs.

v5589 smartest rights + nothing blocks: factual real-car
homage kept in free game; Tesla/Starman and real-builder/
movie/record homage naming fictionalized; Terms/footer
strengthened; in-game merch leads original/generic and
direct real-car merch/card promotion removed pending
replacement/pause externally. Dash/shop/giveaway/orbital
surfaces translucent .82. Art audit honest: small badges/
trade dress remain in some front/rear art; not zero-risk,
no own-all-rights claim. Test diag/test-v5589.js. Still
not 5/5; screenshots gated, owner phone verdict governs.

v5637 overlap kills + actual portrait gameplay composition:
reaction pill hard-off during pass both views (never covers
tree/cars/lanes); rival taunt/announcer one-line ticker below
lane plates; drag pops sky band left of tree; EXIT RACE
right-edge ghost between lanes, off Lane 2 plate; neon turbo
sign left above barrier, clear of Lane 2 MPH; launch/shift
copy reserved row below dash, msg hard-off staging/pass;
gear value only (no GEAR-over-GEAR); bigger lit tree housing
staging, ghost racing retained; Crew Bracket card contained
(bubble/portrait/tuning), staging soul below plates; chrome/
carbon deck; portrait logo full-bleed screen-blend, mode
links one demoted row. Local portrait capture-compare:
plates/ticker/tree/cars/dash/launch row/deck composed, no
plate/dash/tree overlap; still not target 5/5 (scene soul,
crowd/skyline density, wet asphalt, exhaust scale, home
four-pill hierarchy owed). Test diag/test-v5637.js 14/14.
Screenshots gated, owner phone verdict governs.

v5661 brand sweep: literal portrait hierarchy (Night pill,
four mode pills, Twin-Turbo strip), logo on trailer/watch/
terms/privacy/footer, associated family doors. Capture
home2 verified pills; still not 5/5, screenshots gated.

v5781 night-meet soul + exhaust scale + audio expansion:
skyline towers/beacons, denser string lights, crowd phone lights,
wet neon asphalt, wider/longer dual-tip exhaust, Orbital attract
cameo; ~85 distinct synthesized cue types (~140+ with variants),
6 crew motifs, 12 machine-family signatures, Terms audio ownership.
Capture-compare owed via browser (headless Chrome policy-blocked
in VM); still not 5/5, screenshots gated.
