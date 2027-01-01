// Spool Club v7317 — PHYSICS v2 + tire slip/weight-transfer/heat model (owner research Dec 17: longitudinal slip, Pacejka peak, load transfer, sidewall wrinkle, heat window) + true relative scale.
// Pure module (browser + node diag). No save/balance writes.
//
// Model: each machine's launch constant A0 is still solved from its real
// (or concept) 0-60 and capped at its real top speed, so balance is
// anchored exactly where it was. On top of that anchor, v2 adds the
// physics the single curve was faking:
//   - traction cap per class, rising with weight transfer + downforce
//   - aero drag per class (streamliners slippery, rigs/trucks barn doors)
//   - powerband: torque follows rpm through geometric gear bands
//   - launch ramp per class (boats plane, trains load, karts snap)
//   - nitrous ramp-in + taper instead of a square-wave boost
//   - fixed-step integration (240 Hz) — deterministic across frame rates
// Calibration law: with the class profile in the solver, every machine's
// 0-60 reproduces its spec and quarter ET stays within ~1% of v130
// (diag/test-physics-v131.js proves it over the whole roster).
// Ghost/leaderboard compatibility: ETs are preserved, so best ETs, ghost
// codes (SCG1) and board entries stay valid; submissions tag phys:2.
(function(root){
"use strict";
var PHYS_VERSION=4; /* v198 per-machine profiles; v9843 Monster card-truth MTUNE calibration */

// Per-class profile. vk: power-falloff speed (m/s). kd: aero drag coeff.
// trac: traction cap m/s^2 at rest; wt: weight-transfer/downforce growth
// of the cap with speed. launchTau/launchSoft: launch ramp. pb: powerband
// depth. nosRamp: nitrous ramp-in seconds. gears: default band count.
var CLASS={
 car:     {vk:26,kd:0.00018,trac:21.0,wt:0.35,launchTau:0.10,launchSoft:0.25,pb:0.05,nosRamp:0.14,gears:7,len:4.6,h:1.25},
 bike:    {vk:24,kd:0.00022,trac:19.0,wt:0.30,launchTau:0.12,launchSoft:0.30,pb:0.06,nosRamp:0.12,gears:6,len:2.2,h:1.15},
 kart:    {vk:20,kd:0.00030,trac:16.0,wt:0.20,launchTau:0.06,launchSoft:0.20,pb:0.07,nosRamp:0.10,gears:6,len:1.9,h:0.65},
 topfuel: {vk:34,kd:0.00006,trac:62.0,wt:0.45,launchTau:0.04,launchSoft:0.06,pb:0.02,nosRamp:0.08,gears:1,len:10.2,h:1.0},
 rocket:  {vk:60,kd:0.00010,trac:26.0,wt:0.15,launchTau:0.55,launchSoft:0.55,pb:0.01,nosRamp:0.30,gears:1,len:16.5,h:3.7},
 chariot: {vk:44,kd:0.00014,trac:20.0,wt:0.10,launchTau:0.40,launchSoft:0.50,pb:0.02,nosRamp:0.22,gears:2,len:7.0,h:2.2},
 hover:   {vk:30,kd:0.00016,trac:16.0,wt:0.05,launchTau:0.35,launchSoft:0.45,pb:0.02,nosRamp:0.20,gears:2,len:5.0,h:2.0},
 rig:     {vk:20,kd:0.00036,trac:13.0,wt:0.40,launchTau:0.45,launchSoft:0.40,pb:0.04,nosRamp:0.25,gears:6,len:12.0,h:4.5},
 legend:  {vk:26,kd:0.00018,trac:20.0,wt:0.35,launchTau:0.10,launchSoft:0.25,pb:0.05,nosRamp:0.12,gears:6,len:5.2,h:1.25},
 truck:   {vk:19,kd:0.00040,trac:13.5,wt:0.45,launchTau:0.30,launchSoft:0.35,pb:0.04,nosRamp:0.22,gears:5,len:5.2,h:3.7},
 formula: {vk:28,kd:0.00026,trac:20.0,wt:0.85,launchTau:0.08,launchSoft:0.20,pb:0.06,nosRamp:0.12,gears:8,len:5.6,h:1.0},
 sphere:  {vk:38,kd:0.00013,trac:23.0,wt:0.30,launchTau:0.07,launchSoft:0.14,pb:0.03,nosRamp:0.20,gears:2,len:8.8,h:2.5},
 boat:    {vk:40,kd:0.00012,trac:19.0,wt:0.10,launchTau:0.60,launchSoft:0.55,pb:0.02,nosRamp:0.26,gears:2,len:9.0,h:2.5},
 train:   {vk:52,kd:0.00008,trac:15.0,wt:0.10,launchTau:0.80,launchSoft:0.60,pb:0.01,nosRamp:0.35,gears:2,len:26.0,h:3.4},
 absurd:  {vk:18,kd:0.00020,trac:12.5,wt:0.20,launchTau:0.10,launchSoft:0.25,pb:0.06,nosRamp:0.12,gears:5,len:2.6,h:1.1}
};
// Real-dimension table (v7125, owner: scale all cars as accurately as
// possible to each other). len/h in metres, factory figures for the 50
// road cars; concept/Monster figures are honest estimates of the machine
// as drawn (Hazard monsters use the real pocket-hatch shell, streamliners/karts/
// trucks use their real class dimensions). Every roster id is present —
// no car falls back to a generic 4.6 m any more.
var DIMS={
 biturbo:{len:4.15,h:1.31}, gto288:{len:4.29,h:1.12}, p959:{len:4.27,h:1.28},
 f40:{len:4.36,h:1.13}, callaway:{len:4.48,h:1.19}, xj220:{len:4.93,h:1.15},
 r32:{len:4.55,h:1.34}, r33:{len:4.68,h:1.36}, r34:{len:4.60,h:1.36},
 supra:{len:4.52,h:1.28}, rx7:{len:4.29,h:1.23}, z32:{len:4.31,h:1.26},
 gto3000:{len:4.58,h:1.29}, p993:{len:4.25,h:1.30}, p996:{len:4.44,h:1.30},
 f488:{len:4.57,h:1.21}, amggt:{len:4.55,h:1.29}, rs6:{len:4.98,h:1.46},
 m4:{len:4.79,h:1.39}, bentley:{len:4.85,h:1.39}, r35:{len:4.71,h:1.37},
 turbos992:{len:4.54,h:1.30}, m720:{len:4.54,h:1.20}, fordgt:{len:4.76,h:1.11},
 overboost:{len:5.15,h:1.13}, /* v10040 OVERBOOST SCALE (owner ruling Dec 31): the 4.62 x 1.01 line described a compact coupe, but the car of record is a full-size tube-chassis Pro Mod coupe — at 4.62 she rendered as the smallest car on the strip. Re-based to her design basis (5.15 m x 1.13 m) at her sprite's own aspect (4.57 — no distortion, no trim); wheelbase scales to 2.94 m and the rear slick to 0.75 m, both true to the class. Fleet sweep for the same derivation error: clean — every other sub-1.12 m full-size car is a genuinely low design (fordgt/vector/saleens7tt/apex pair/streamliners) */ nissanz:{len:4.38,h:1.32}, raptor:{len:5.89,h:2.00}, dustverdict:{len:5.89,h:2.03},
 sf90:{len:4.71,h:1.19}, m5g90:{len:5.10,h:1.51}, p1:{len:4.58,h:1.19},
 cosmo:{len:4.81,h:1.31}, stagea:{len:4.80,h:1.45}, legacyb4:{len:4.63,h:1.41},
 alpina:{len:4.72,h:1.41}, vector:{len:4.37,h:1.08}, soarer:{len:4.86,h:1.34},
 sl65:{len:4.54,h:1.29}, f8:{len:4.61,h:1.21}, mc20:{len:4.67,h:1.22},
 giulia:{len:4.64,h:1.44}, dbs:{len:4.71,h:1.28}, p997:{len:4.45,h:1.30},
 s8:{len:5.19,h:1.47}, jesko:{len:4.61,h:1.21}, venomf5:{len:4.67,h:1.13},
 wagoneer:{len:5.45,h:1.92}, ct6v:{len:5.22,h:1.47}, sho:{len:5.15,h:1.54},
 skyline2027:{len:4.70,h:1.38}, saleens7tt:{len:4.77,h:1.04},
 zr1xv4e:{len:4.73,h:1.24}, jeskov4e:{len:4.61,h:1.21},
 hazardcrx:{len:3.76,h:1.27}, crxdrag:{len:3.76,h:1.27},
 phantom:{len:4.70,h:1.18}, stormarc:{len:4.65,h:1.15},
 carbonwraith:{len:4.72,h:1.12}, nightforge:{len:4.80,h:1.20},
 bandit1216:{len:2.10,h:1.15}, salvanoscbx:{len:2.28,h:1.15},
 hassserafini:{len:2.35,h:1.15}, lightningbolt:{len:5.50,h:1.00},
 ackattack:{len:5.50,h:1.00}, twinfang:{len:2.20,h:1.10},
 podroller:{len:2.30,h:1.05}, crimsoncapsule:{len:2.25,h:1.05},
 lumentrail:{len:2.20,h:1.20}, sonicpursuit:{len:2.30,h:1.10},
 dunereins:{len:6.50,h:2.10}, saltreins:{len:6.80,h:2.15},
 floatfang:{len:5.00,h:2.00}, driftfang:{len:5.20,h:1.90},
 stackrig:{len:10.50,h:4.00}, chromerig:{len:11.00,h:4.20},
 nightscanner:{len:5.06,h:1.27}, dawnscanner:{len:5.06,h:1.27},
 superkart:{len:1.90,h:0.65}, blendzall:{len:1.80,h:0.70},
 jetkart:{len:2.00,h:0.75}, voltkart:{len:1.90,h:0.70},
 nitromonster:{len:10.10,h:1.10}, nitroqueen:{len:10.10,h:1.10},
 sonicneedle:{len:16.50,h:3.70}, machneedle:{len:17.50,h:3.80},
 crushking:{len:5.20,h:3.70}, mudking:{len:5.40,h:3.80},
 apexformula:{len:5.63,h:0.97}, indyapex:{len:5.12,h:0.97},
 hydrofang:{len:8.60,h:2.40}, wavefang:{len:8.80,h:2.50}, flatline:{len:4.42,h:1.40},
 maglevneedle:{len:26.00,h:3.40}, railneedle:{len:25.00,h:3.80},
 snowkart:{len:3.20,h:1.20}, mowmonster:{len:2.40,h:1.10},
 stoolracer:{len:1.60,h:1.00}, roadster2:{len:4.55,h:1.15}
};
/* v9856 THE SCALE BIBLE — non-machine objects at true size, recorded
   beside DIMS so every build inherits them (owner Dec 19, 2026,
   02:14-02:15). The cone is the smallest STANDING object in the game;
   the ticket is the smallest object of any kind. Cast statures live in
   the poster bible (diag/make-scale-poster-all-v9851.py, CAST) and are
   mirrored there alongside these entries. */
var SCALE_BIBLE={
 cone:{h:0.71,base:0.36,note:"28in strip cone — lane-edge + shutdown rows (index.html _drawCone) and the near foreground strip (juice.js)"},
 ticket:{len:0.0508,wid:0.0254,note:"arcade redemption ticket, 2in x 1in — the Prize Counter's drawn form (prizecounter.js ticketSVG)"},
 /* v9859 THE WORLD — real dragstrip dimensions, researched Dec 19,
    2026 (owner: MAX AUTHENTICITY — every number sourced, deviations
    named in the build report, never silently faked). The scene draws
    from these through the same scale law as the cars wherever the
    side-view framing allows; where it cannot, the shipped size and
    the reason are on record in the v9859 report. */
 world:{
  laneW:9.14,       // one lane: NHRA average 30 ft (NHRA Pro media guide); sanctioned minimum 25 ft = 7.62 m
  stripW:18.29,     // whole strip 60 ft incl. 1 ft walls each side -> racing surface 17.68 m (NHRA standard)
  wallLine:0.76,    // guard wall min height, start line to 1000 ft: 30 in (NHRA rulebook)
  wallTop:1.07,     // guard wall min height, 1000 ft to shutdown: 42 in (NHRA); top-end trap walls 1.22 m
  treeH:1.83,       // starting tree overall height 6 ft (PortaTree National Event Tree)
  treeW:0.46,       // tree 18 in wide at top; lamp column 1.015 m, lamps 0.12 m dia (TAG Heuer HL190)
  quarter:402.34,   // 1320 ft — DIST_OPTS "4" already exact
  shutdown:619,     // shutdown beyond the finish: 2030 ft at a typical NHRA strip (Firebird); NHRA range 610-914 m
  poleH:24.4,       // floodlight mast class 80 ft (Musco sports-lighting submittals; dragstrip competition poles to 27.4 m)
  board:0.25,       // v9861 sponsor board zone above the concrete (wall face total 0.76+0.25 = 1.01 m, under the 1.07 top-end spec)
  poleBase:0.55, poleTopD:0.30, crossarm:1.80, crossarmD:0.25, luminaire:[0.45,0.55], // v9861 mast anatomy: tapered shaft, crossarm, four luminaires -> fixture top 25.08 m
  waterbox:4.6,     // v9861 burnout box length (15 ft) behind the start line
  starterPost:-0.91, // v9872 the starter's post: 0.91 m (3 ft) UP-TRACK of the line, centred between the lanes at the tree. Sources: NHRA — the tree is "the electronic starting device between the lanes on the starting line" and the stage beam sits ON the line (front tires break it; pre-stage beam 0.18 m behind it); the starter works the tree from immediately up-track of it, one pace behind the beams, clear of the cars' front overhang — the post K the flagger holds, behind the staged cars' timing point (their front tires at x=0). World frame: x=0 at the line, down-track positive (waterbox spans -5.6..-1.0 by this same frame).
  dialBoard:[0.9,0.62], markerBoard:[0.9,0.6], scoreBoard:[3.7,2.4], scorePost:1.0, // v9861 trackside boards (m)
  riser:0.30,       // grandstand row rise: maker/code range 0.20-0.36 m (GT Grandstands 14 in; FCPS spec 8 in)
  tread:0.80,       // grandstand row depth: range 0.61-0.91 m (GT Grandstands 36 in; FCPS spec 24 in)
  trapLen:73.15,    // v9867 sand trap: 240 ft (Indy top-end system, the v9859 citation) = 73.152 m; the trap fills the LAST trapLen metres of the 619 m shutdown
  trapDepth:0.45,   // v9867 sand depth ~18 in (0.457 m) — the trap is a filled pit, drawn as a lip + worked sand surface
  netAt:[57.91,65.53], // v9867 catch nets 190 ft / 215 ft INTO the trap (57.912 / 65.532 m from the trap mouth; 25 ft apart, last net 25 ft before the trap end wall)
  netH:2.4,         // v9867 catch-net height above the trap floor — top-end nets stand well clear of a 1.2 m car body plus bounce
  fenceH:1.1, fencePost:2.7, // v9881 spectator fence above the wall: 1.1 m of mesh, posts at 2.7 m (v9861 render values, now bible-sourced) — UNSOURCED: no rulebook or manufacturer figure on record for spectator fencing; flagged in the v9881 proof table for the owner's call, never presented as a sourced figure
  dialPost:0.50,    // v9881 dial-board post: board bottom 0.50 m / top 1.12 m as drawn since v9861 — UNSOURCED, same flag as fenceH
  netW:1.35,        // v9881 catch-net frame depth as drawn in side view since v9867 — UNSOURCED, same flag as fenceH
  skylineNearDist:29, skylineFarDist:65, // v9904 (owner, Dec 23) the two city planes, in car-plane-distance multiples (car plane 1.0; wall plane 1/0.93 = 1.075): a plane's px-per-metre = car-plane ppm / dist. At a 10 m car-plane distance the near row is the low-rise district ~290 m out, the far row downtown ~650 m — real city-behind-a-strip geography. Scroll-ratio check: 0.6/1.3 = 0.46 vs dist ratio 29/65 = 0.45. Tower data in index.html _skylineTile is METRES at these planes (downtown 26-74 m, mid-rise 14-34 m — real building ranges; the set is composed to the planes, not surveyed, same flag class as fenceH)
  skylineNearTileM:110, skylineFarTileM:360, // v9904 city frontage per skyline tile (m)
  floorH:3.1,       // v9904 office floor-to-floor height (m) — the far row's lit office strips stand one floorH tall
  camDistM:10,      // v9904 camera anchor: the car plane sits 10 m from the camera (composed anchor, flagged like fenceH — every plane/angular size in the scene hangs off it consistently)
  moonDeg:0.515,    // v9904 the moon's mean angular diameter, degrees (sourced astronomy) — drawn through camDistM at the car-plane focal length
  neonSignR:0.55, neonSignH:0.72, // v9904 the night-meet neon turbo ring at the wall plane: 1.10 m across, centre 0.72 m above the wall line (composed, flagged)
  stringSpace:0.9, stringBulbD:0.05, stringGlowR:0.28, stringSag:0.16, stringRowGap:0.28, stringAbove:3.0, // v9904 festoon strings over the stand, at the stand plane: bulbs every 0.9 m, 5 cm bulbs, 0.28 m glow, 0.16 m sag, rows 0.28 m apart, strung 3.0 m over the stand top (festoon-standard spacing; composed set, flagged)
  fasciaH:0.30, phoneGlowR:0.16, stickLen:0.22, stickGlowR:0.20, // v9904 stand-plane smalls: fascia board 0.30 m tall; a phone's light blooms 0.16 m; a light stick is 0.22 m long inside a 0.20 m glow (real object sizes)
  note:"world section added v9859; cone/ticket entries untouched"
 },
 /* v9859d CAST STATURES — the bible source for people. Owner
    corrections Dec 19, 2026: Queston is 6 ft 2 in (the old 1.83 was
    wrong); Nealon is about 6 ft (the old 1.73 was wrong). index.html
    CAST_CROWD mirrors the seven humans for the crowd renderer; the
    diag/ poster scripts carry the same table for print. */
 cast:{
  queston:1.88, // 6 ft 2 in — owner-stated Dec 19, 2026
  nealon:1.83,  // about 6 ft — owner-stated Dec 19, 2026
  mia:1.68, dex:1.76, zeke:1.78, ricky:1.80,
  k:1.52,       // 5 ft 0 in — owner-stated Dec 19, 2026; the starting-line flagger, now also a face in the stands (v9862)
  kong:{forms:{silverback:1.70, human:2.03, mix:1.90}, span:2.6, note:"THREE FORMS, bible-internal (owner ruling Dec 19, 2026): silverback 1.70 m upright — his scale presence is bulk and a 2.6 m arm span, not height; human 2.03 m; mix 1.90 m. Never a beatable opponent, never a menu card. EGG DISCIPLINE (binding): no in-game surface states or hints at any connection between KONG and the Keeper, and the Keeper's in-game height stays 'undisclosed' exactly as shipped — since v9862 he is not a crowd figure at all (the stands are the seven cast; he is at the Prize Counter only). This entry is data for scale contexts only; it renders nowhere."}
 }
};
function clsOf(c){ if(!c) return "car"; return c.cls||(c.bike?"bike":(c.kart?"kart":"car")); }
function profile(c){ return CLASS[clsOf(c)]||CLASS.car; }
// v198 PER-MACHINE physics: grip/wheelie/shift/nitrous/aero/powerband derived
// from the machine's own hp, weight, top speed, drivetrain + engine character.
// machine() solver re-anchors 0-60 + quarter ET, so balance/ghosts hold while
// HOW each machine launches, shifts, sprays and pulls top-end differs.
function machineProfile(c){
 var base=profile(c), p={}, k; for(k in base) p[k]=base[k];
 if(!c||!c.hp) { p.grip=1;p.wheelie=1;p.shift=1;p.nos=1; return p; }
 var wt=c.wt||3200, pw=c.hp/(wt/1000);              // hp per tonne
 var pwN=Math.max(0.35,Math.min(2.6,pw/320));        // 320hp/t = 1.0
 var eng=String(c.engine||"").toLowerCase();
 var turbo=/turbo/.test(eng), rotary=/rotary/.test(eng), blown=/supercharg|blower/.test(eng);
 var ev=/electric|motor|thruster/.test(eng)||c.thruster;
 p.grip=Math.max(0.72,Math.min(1.38,(c.awd?1.22:1)*(c.bike?0.82:1)*(0.88+0.14*Math.min(1.6,pwN))));
 p.wheelie=Math.max(0.25,Math.min(1.9,(c.bike?1.8:(c.awd||ev?0.35:0.75+0.45*pwN))*(wt<2600?1.15:1)));
 p.shift=Math.max(0.7,Math.min(1.35,ev?1.3:(rotary?1.25:(turbo?0.88:(blown?1.05:1.0)))));
 p.nos=Math.max(0.7,Math.min(1.4,ev?0.75:(turbo?1.25:(blown?1.15:1.0))));
 p.trac=base.trac*p.grip;
 p.wt=base.wt*(0.7+0.5*Math.min(1.5,pwN));
 p.kd=base.kd*Math.max(0.55,Math.min(1.7,190/Math.max(90,c.top||150))); // slippery top-end cars
 p.pb=base.pb*(rotary?1.8:(turbo?1.5:(ev?0.3:1)));
 p.nosRamp=base.nosRamp*(turbo?0.75:(ev?1.6:1));
 p.launchTau=base.launchTau*Math.max(0.6,Math.min(1.8,wt/3200))*(ev?0.5:1);
 p.launchSoft=Math.max(0.03,Math.min(0.65,base.launchSoft*(2-p.grip)));
 return p;
}

// True relative scale (v7125): display width is the REAL length ratio vs
// a 4.6 m reference car, linear and exact through the whole car/bike/kart
// range (<=6.2 m: Twinheart 0.90, Ironblock 0.98, Clubroom 1.05, Trophy Truck 1.28,
// bike ~0.46, kart ~0.41). Only beyond 6.2 m — dragsters, rigs, boats,
// rocket cars, trains — does a soft exponent keep the machine inside its
// lane while still reading huge. v9846 Compressed Truth retune: exponent
// 0.42 -> 0.50, ceiling 1.95 -> 2.30, so the giants separate instead of
// tying at one width (active fleet: Top Fuel pair 1.720, stackrig 1.754,
// chromerig 1.795). Height class rides along for the
// renderer's tall-vehicle cap; sprite art carries each car's real
// height/length proportion.
function scaleOf(c){
 var p=profile(c), d=(c&&DIMS[c.id])||p;
 var disp=d.len<=6.2 ? d.len/4.6 : (6.2/4.6)*Math.pow(d.len/6.2,0.50);
 disp=Math.max(0.34,Math.min(2.30,disp));
 return {len:d.len,h:d.h,disp:disp,tall:d.h>=1.9};
}

// Powerband: rpm fraction inside the current geometric gear band.
// Band edges are geometric in speed so low gears are short, top gear long,
// like a real box. Multiplier mean ~1 so calibration holds.
function powerband(v,cap,p,gearIdx,gearCount){
 var n=gearCount||p.gears; if(!n||n<2||cap<=0) return 1;
 var g=Math.max(0,Math.min(n-1,gearIdx||0));
 var lo=cap*Math.pow(g/n,1.35), hi=cap*Math.pow((g+1)/n,1.35);
 if(hi<=lo) return 1;
 var rpm=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
 // torque curve: soft below the band, peak late, slight fall at redline
 var tq=0.94+0.10*Math.sin(Math.PI*Math.min(1,0.15+rpm*0.85));
 return 1+(tq-1)*(p.pb/0.05)*0.5;
}
function gearAt(v,cap,p,gearCount){
 var n=gearCount||p.gears; if(!n||n<2||cap<=0) return 0;
 var f=Math.pow(Math.max(0,Math.min(1,v/cap)),1/1.35);
 return Math.max(0,Math.min(n-1,Math.floor(f*n)));
}

// --- GEAR BAND LAW (v9717, owner gear audit Dec 17) ---
// Player-facing gear ceilings are geometric in TRAP speed — the speed the
// machine actually traps at in the quarter (solver sim below) — never in
// top speed and never in elapsed time. The old index.html gearDur sweep
// advanced gears on a clock: TOP END arrived at ~50-57% of trap with
// ~1,050 ft still to go on 95 of 96 machines (diag/audit-gears-v9717.js).
// Exponent 0.7 spreads bands like a real box: 1st ends near 1/3 of trap.
// The LAST DRIVEN ceiling (index n-2) is then raised to trap/0.92 (capped
// at top speed): you cannot run out of the last driven gear before the
// stripe, so its shift zone (~78-97% of the band) puts TOP END entry at
// ~85-105% of trap — a stripe-and-beyond gear, like a real top gear.
// The final band itself runs from that entry to top speed.
var GEAR_EXP=0.7;
function gearCeilings(trapMph,topMph,n){
 if(!n||n<2||!(trapMph>0)) return [];
 var out=[],i,top=Math.max(topMph||trapMph,trapMph);
 for(i=0;i<n-1;i++) out.push(trapMph*Math.pow((i+1)/n,GEAR_EXP));
 out.push(top);
 out[n-2]=Math.min(Math.max(out[n-2],trapMph/0.92),top);
 return out;
}
// True in-game quarter-mile trap speed (mph): the same machine()/simTo
// the race itself runs, skill 1, no nitrous/penalties.
function quarterTrap(zero,top,car){
 var m=machine(zero,top,car);
 return simTo(m.A0,top,1,402.34,0,m.prof).v*2.23694;
}

// --- TIRE MODEL (v7317) ---
// Longitudinal slip ratio kappa = (wheel surface speed - ground speed) /
// ground speed. Grip follows a Pacejka "Magic Formula" shape: traction
// peaks at slight spin (kappa ~0.12, mu=1.00) then FALLS as spin grows
// (mu 0.96 at 0.30, 0.84 at 1.0) — overpowering the tire does not just
// cap acceleration, it loses grip into a burnout, exactly like a slick.
function tireMu(slip){
 var s=Math.max(0,slip||0), x=14*s;
 return Math.sin(1.9*Math.atan(x-0.95*(x-Math.atan(x))));
}
var MU_PEAK=tireMu(0.12);
// Burnout heat window: cold tires are greasy, the green zone bites,
// smoke-out heat goes away again. Optimal (0.65-0.88) = 1.00 exactly,
// so solver calibration (which assumes optimal heat) is untouched.
function heatFactor(heat01){
 var h=(heat01===undefined||heat01===null)?0.76:Math.max(0,Math.min(1.1,heat01));
 if(h>=0.65&&h<=0.88) return 1;
 if(h<0.65) return 0.94+0.06*(h/0.65);          // cold: -6% grip
 return Math.max(0.90,1-0.10*((h-0.88)/0.22));  // overheated: up to -10%
}
// Full tire state for physics + rendering. demand = engine accel asked
// for (m/s^2). Returns slip ratio, mu, dynamic load transfer fraction
// (a*h_cg/(g*wheelbase) from the machine's REAL dims), driven-axle load,
// sidewall wrinkle amount (drag slicks squat/wrinkle under launch
// torque, growing the contact patch), and the effective grip cap.
function tireState(car,p,v,demand,heat01){
 p=p||CLASS.car; v=Math.max(0,v||0); demand=Math.max(0,demand||0);
 var cap=p.trac*(1+p.wt*Math.min(1,v/28))*heatFactor(heat01);
 var ratio=cap>0?demand/cap:0, slip;
 if(ratio<=1) slip=0.12*Math.pow(ratio,1.5);    // climbing to the peak
 else slip=0.12+0.88*(1-Math.exp(-(ratio-1)*1.6)); // past peak: spin grows
 var mu=tireMu(slip);
 var d=scaleOf(car), wb=Math.max(1.2,d.len*0.62), hcg=Math.max(0.25,d.h*0.45);
 var aEff=Math.min(demand,cap*(mu/MU_PEAK));
 var transfer=Math.max(0,Math.min(0.42,aEff*hcg/(9.81*wb))); // load to rear
 var drive=(car&&car.awd)?"awd":((car&&car.fwd)?"fwd":"rwd");
 var rearStatic=(car&&car.bike)?0.52:0.50;
 var rearLoad=Math.min(0.92,rearStatic+transfer), frontLoad=1-rearLoad;
 var drivenLoad=drive==="awd"?1:(drive==="fwd"?frontLoad:rearLoad);
 // sidewall wrinkle: tall soft slicks (topfuel/legend/rig) wrinkle most;
 // driven load + launch torque drive it, speed centrifugal growth undoes it
 var soft=(p===CLASS.topfuel)?1:((p.trac>19)?0.7:0.45);
 var wrinkle=Math.max(0,Math.min(1,soft*drivenLoad*Math.min(1,demand/16)*(1-Math.min(0.7,v/70))));
 return {slip:slip,mu:mu,cap:cap,gripCap:cap*(mu/MU_PEAK),ratio:ratio,
  transfer:transfer,rearLoad:rearLoad,frontLoad:frontLoad,drivenLoad:drivenLoad,
  wrinkle:wrinkle,heat:heatFactor(heat01),drive:drive};
}

// Core acceleration. state (optional): {tL, gear, gears, heat01, car}
function accelAt(A0,v,p,cap,st){
 var a=A0/(1+v/p.vk);
 a*=powerband(v,cap||v+1,p,st?st.gear:gearAt(v,cap||1,p,st&&st.gears),st&&st.gears);
 a-=p.kd*v*v;                                   // aero drag, per class
 // Tire limit via slip curve, not a hard cap: demand past the mu peak
 // spins the tire up and grip falls (see tireState). Solver re-anchors
 // A0/vk under this model, so 0-60 + quarter ET calibration holds.
 var _ts=tireState(st&&st.car,p,v,Math.max(0,a),st&&st.heat01);
 if(st) st._ts=_ts; /* v9888: the tire state THIS step actually used, published back on the step state — the drivetrain state (and through it every reader) reads the sim's own number, never a parallel recomputation */
 if(a>_ts.gripCap) a=_ts.gripCap;
 if(st&&st.tL!==undefined&&st.tL<2.5){          // launch ramp (plane/load/snap)
  var ramp=1-Math.exp(-Math.max(0,st.tL)/p.launchTau);
  a*= (1-p.launchSoft)+p.launchSoft*ramp;
 }
 return a<0.3?0.3:a;
}
// Nitrous: ramp-in, hold, taper — no square wave.
function boostFactor(boostF,tAbs,boostStart,boostTill,p){
 if(!boostF||boostF===1||tAbs>=boostTill) return 1;
 var ramp=p?p.nosRamp:0.14, dur=Math.max(0.01,boostTill-boostStart);
 var up=Math.min(1,Math.max(0,(tAbs-boostStart)/ramp));
 up=up*up*(3-2*up);                            // smoothstep
 var down=Math.min(1,Math.max(0,(boostTill-tAbs)/(dur*0.28)));
 down=Math.min(1,down);
 return 1+(boostF-1)*Math.min(up,0.25+0.75*down);
}
function simTo(A0,top,skill,dist,fd,p){
 p=p||CLASS.car;
 var v=0,x=0,t=0,dt=1/240,cap=top*0.44704;
 while(t<120){
  v+=accelAt(A0,v,p,cap,{tL:t})*skill*(1+(fd||0)*(0.012-0.00045*v))*dt;
  if(v>cap)v=cap; x+=v*dt; t+=dt;
  if(x>=dist) return {t:t,v:v};
 }
 return {t:t,v:v};
}
function solveA0(zero,top,p){
 p=p||CLASS.car;
 var lo=2,hi=180,mid=10,cap=top*0.44704;
 for(var i=0;i<20;i++){
  mid=(lo+hi)/2;
  var v=0,t=0,dt=1/240;
  var vT=Math.min(26.8,cap*0.92); while(t<14){ v+=accelAt(mid,v,p,cap,{tL:t})*dt; if(v>cap)v=cap; t+=dt; if(v>=vT)break; }
  if(t>zero) lo=mid; else hi=mid;
 }
 return mid;
}

// --- legacy v130 model, kept as the calibration target ---
function legacyAccel(A0,v){ var a=A0/(1+v/26)-0.00018*v*v; return a<0.3?0.3:a; }
function legacySolve(zero,top){ var lo=2,hi=34,mid=10,cap=top*0.44704;
 for(var i=0;i<16;i++){ mid=(lo+hi)/2; var v=0,t=0;
  while(t<12){ v+=legacyAccel(mid,v)*0.01; if(v>cap)v=cap; t+=0.01; if(v>=26.8)break; }
  if(t>zero) lo=mid; else hi=mid; } return mid; }
function legacyET(zero,top,dist){ var A0=legacySolve(zero,top),cap=top*0.44704,v=0,x=0,t=0;
 while(t<120){ v+=legacyAccel(A0,v)*0.01; if(v>cap)v=cap; x+=v*0.01; t+=0.01; if(x>=dist) return t; } return 60; }
// Two-parameter calibration: A0 reproduces the spec 0-60 under the v2
// profile; vkScale then reproduces the v130 quarter ET. Both anchors
// exact => balance, best ETs, ghosts and boards carry over untouched,
// while traction/drag/powerband/launch shape the run between anchors.
// ===== MONSTER CARD-TRUTH TUNE (v9843 — owner decision Dec 18, 2026: tune physics to the cards) =====
// The v130 legacy anchor cannot express the Monster cards: legacySolve caps A0 at 34, so the
// legacy ET saturates (a 0.88s 0-60 Top Fuel car "ran" 7.41 @ 180 no matter its inputs) and every
// Monster raced far off its stated card. MTUNE calibrates each Monster directly: a 0-60 offset
// (dz, applied to the incoming zero so mod-stage cuts still stack on top), a vk scale (ks) that
// replaces the legacy vkScale bisection, and optional launch/drag trims (ls/lt/kd). With MTUNE,
// machine() output reproduces the card ET and trap (verified roster-wide at ship time).
// Road cars carry no MTUNE entry and keep the exact legacy two-anchor calibration.
var MTUNE={
 zr1xv4e:{dz:-0.084,ks:0.912,kd:2.4},
 jeskov4e:{dz:-0.111,ks:1.138,kd:1.6},
 hazardcrx:{dz:-0.633,ks:0.24},
 phantom:{dz:-0.43,ks:0.092,kd:1.6},
 crxdrag:{dz:-0.642,ks:0.146},
 stormarc:{dz:-0.285,ks:0.878,kd:3.2},
 carbonwraith:{dz:-0.496,ks:0.085,kd:1.6},
 nightforge:{dz:-0.229,ks:1.069,kd:3.2},
 bandit1216:{dz:-0.416,ks:0.691,kd:2.4},
 salvanoscbx:{dz:-0.302,ks:1.067,kd:3.2},
 hassserafini:{dz:-0.037,ks:2.626,kd:3.2},
 twinfang:{dz:0,ks:0.826},
 podroller:{dz:-0.485,ks:0.395,kd:1.6},
 crimsoncapsule:{dz:-0.118,ks:0.142,ls:0.8,lt:0.9,kd:3.2},
 lumentrail:{dz:-0.074,ks:2.487,kd:3.2},
 sonicpursuit:{dz:-0.007,ks:2.131,kd:1.6},
 stackrig:{dz:-0.635,ks:0.911,ls:0.95,lt:0.9,kd:1.6},
 chromerig:{dz:-0.548,ks:1.115,ls:0.95,lt:0.9,kd:1.6},
 nightscanner:{dz:-0.751,ks:0.091},
 dawnscanner:{dz:-0.531,ks:0.074,ls:0.6,lt:0.6,kd:1},
 superkart:{dz:-0.389,ks:0.483,kd:2.4},
 blendzall:{dz:-0.523,ks:0.082,ls:0.95,lt:0.9,kd:3.2},
 jetkart:{dz:-0.237,ks:0.575,kd:1.6},
 voltkart:{dz:-0.272,ks:0.166,kd:1.6},
 nitromonster:{dz:0.28,ks:0.419,ls:0.95,lt:2,kd:0.4},
 nitroqueen:{dz:0.252,ks:0.397,ls:0.95,lt:2,kd:0.4},
 crushking:{dz:0.034,ks:0.053},
 mudking:{dz:0.014,ks:0.083},
 apexformula:{dz:-0.317,ks:0.156,ls:0.95,lt:0.9,kd:2.4},
 indyapex:{dz:-0.074,ks:0.274,ls:0.8,lt:1.4,kd:1},
 snowkart:{dz:-0.005,ks:0.233},
 mowmonster:{dz:0.156,ks:0.04,kd:1.6},
 stoolracer:{dz:-2.5},
 roadster2:{dz:-0.025,ks:0.103,kd:1.6},
 wavefang:{dz:0,ks:5.954},
 flatline:{dz:0,ks:5}
};
var _machCache={};
function machine(zero,top,car){
 var base=machineProfile(car), key=(car&&car.id||clsOf(car))+"|"+zero+"|"+top+"|"+(car&&car.hp)+"|"+(car&&car.wt);
 if(_machCache[key]) return _machCache[key];
 var mt=(car&&MTUNE[car.id])||null;
 if(top*0.44704<26.8){ var sp={}; for(var kk in base) sp[kk]=base[kk]; sp.vk=26; sp.kd=0.00018; sp.trac=999; sp.launchSoft=0; sp.pb=0; var sA=legacySolve(zero+(mt?mt.dz:0),top); _machCache[key]={A0:sA,prof:sp,vkScale:1,et:simTo(sA,top,1,402.34,0,sp).t,target:legacyET(zero,top,402.34)}; return _machCache[key]; }
 if(mt&&mt.ks){ var mp={}; for(var mk2 in base) mp[mk2]=base[mk2]; mp.vk=base.vk*mt.ks; if(mt.ls!==undefined)mp.launchSoft=mt.ls; if(mt.lt!==undefined)mp.launchTau=mt.lt; if(mt.kd!==undefined)mp.kd=base.kd*mt.kd; var mA0=solveA0(zero+mt.dz,top,mp), mEt=simTo(mA0,top,1,402.34,0,mp).t; _machCache[key]={A0:mA0,prof:mp,vkScale:mt.ks,et:mEt,target:(car&&car.et)||mEt}; return _machCache[key]; }
 var target=legacyET(zero,top,402.34), lo=0.08, hi=3.2, best=null;
 for(var i=0;i<18;i++){
  var ks=(lo+hi)/2, p={}, k;
  for(k in base) p[k]=base[k];
  p.vk=base.vk*ks;
  var A0=solveA0(zero,top,p), et=simTo(A0,top,1,402.34,0,p).t;
  best={A0:A0,prof:p,vkScale:ks,et:et,target:target};
  if(et>target) lo=ks; else hi=ks;   // larger vk = power holds longer = quicker
 }
 _machCache[key]=best; return best;
}
// ============ v9888 MECHANICAL TRUTH phase 3: THE DRIVETRAIN STATE ====
// One state per car that everything reads: gear, engine RPM, clutch
// engagement and slip, and the THREE SPEEDS that must agree — engine
// speed, driven-wheel speed, road speed (TRUESPOOL P1: three speeds,
// one truth). Bog and limiter are physical STATES here with entry/exit
// conditions, not scripted penalties; tire shake reads the state's own
// slip, so body, smoke and state can never disagree. The step is pure:
// the sim feeds it only quantities it already measured (the tire state
// accelAt itself used this step, the gear the car is actually in, the
// tach-law ceilings the dash uses). Maglev: no drivetrain — the state
// is exact zeros forever, probe-verified like every phase before it.
function _dc01(x){ return x<0?0:(x>1?1:x); }
function shakeBand(slip, mph){ /* the v9884 shake band, single-sourced:
   bodyFactors reads THIS law now (fed the state's slip), so the band
   the body feels and the band the state publishes are one computation */
 var b=_dc01(((+slip||0)-0.14)/0.18)*(1-_dc01(((+slip||0)-0.85)/0.35));
 return b*(0.35+0.65*_dc01((+mph||0)/25));
}
var _DRV_HZ={car:7,bike:9,kart:8,topfuel:6,rocket:4,train:3,rig:5,sway:6,hover:0};
function driveNew(car,o){
 o=o||{};
 var cls=clsOf(car), eng=String((car&&car.engine)||'').toLowerCase(); /* lowercased like machineProfile's own EV test */
 var ev=!!(car&&(car.thruster||/electric|motor|thruster/.test(eng)));
 var direct=ev||cls==='hover'; /* EV law: direct drive, no clutch to slip, instant torque cannot bog. Hover: no contact patch at all. */
 var ceil=(o.ceilMph||[]).map(function(m){return m/2.23694;});
 return {
  id:car?car.id:'', maglev:!!(car&&car.id==='maglevneedle'), ev:ev, direct:direct,
  gears:Math.max(1,(o.gears|0)||1), ceil:ceil, cap:(o.capMs||0)||(ceil.length?ceil[ceil.length-1]:0),
  hold:(o.hold==null?null:o.hold), holdModelled:!(o.hold!=null),
  tauC:o.tauC||0.55, hz:_DRV_HZ[cls]==null?7:_DRV_HZ[cls], depth:cls==='topfuel'?0.05:(cls==='rocket'?0.04:0.03),
  gear:0, tach:0, rpm:0, rpmLim:0, engV:0, wheelV:0, roadV:0,
  slip:0, transfer:0, ratio:0, tire:null,
  clutch:direct?1:0, clutchState:direct?'direct':'staged', clutchSlip:0,
  bog:false, bogSrc:'', bogT:0, bogRuns:0, _launchBog:false,
  limiter:false, limT:0, limHits:0,
  shake:0, lastShift:null, shifts:[], events:[], t:0, _shiftT:-9
 };
}
function driveStep(st,inp,dt){
 if(st.maglev){ st.t+=dt; return st; } /* exact zeros, forever */
 var v=Math.max(0,inp.v||0), t=inp.t||0, tL=inp.tL||0;
 var gear=Math.max(0,Math.min(st.gears-1,inp.gear|0));
 var ceilG=st.ceil[gear]||st.cap||v;
 var tach=ceilG>0?v/ceilG:0;
 if(gear!==st.gear&&st.t>0){
  var pc=st.ceil[st.gear]||st.cap||v;
  var drop=(pc>0?v/pc:0)-tach;
  st.lastShift={from:st.gear,to:gear,drop:+Math.max(0,drop).toFixed(3),t:+tL.toFixed(3)};
  st.shifts.push(st.lastShift); if(st.shifts.length>24)st.shifts.shift();
  st._shiftT=t;
  if(!st.direct) st.clutch=Math.min(st.clutch,0.45); /* the shift interrupts torque: the clutch dips, then re-engages */
 }
 st.gear=gear; st.tach=tach; st.roadV=v;
 if(inp.tire){ st.tire=inp.tire; st.slip=inp.tire.slip; st.transfer=inp.tire.transfer; st.ratio=inp.tire.ratio; }
 st.wheelV=v*(1+st.slip);
 var tau=(t-st._shiftT<0.3)?0.07:st.tauC;
 if(!st.direct) st.clutch=1-(1-st.clutch)*Math.exp(-dt/Math.max(0.02,tau)); else st.clutch=1;
 var c=st.clutch;
 /* engine speed: locked, the engine IS the driven wheel (one shaft —
    engine speed and wheel speed are the same number). Slipping, the
    engine runs ahead toward the launch hold: the player's own needle
    at green when he launched it; the AI lane has no needle, so its
    hold is unpublished (holdModelled) and its engine reads the wheel. */
 var wheelFrac=ceilG>0?st.wheelV/ceilG:0;
 var holdFrac=st.hold!=null?st.hold:wheelFrac;
 var engFrac=wheelFrac+(1-c)*Math.max(0,holdFrac-wheelFrac);
 st.rpm=engFrac; st.engV=engFrac*ceilG; st.clutchSlip=Math.max(0,st.engV-st.wheelV);
 st.clutchState=st.direct?'direct':((t-st._shiftT<0.12)?'shift':(c<0.985?'slipping':'locked'));
 /* BOG: revs fell out of the band under load and the car sags until
    they recover. Two honest entries: the launch (the needle the driver
    actually held — flagged by the launch producer, the only place a
    launch bog is observable) and the shift (derived here: after a
    gear change the tach fraction is a measurement, and below the
    floor with grip (not spin) and demand, the engine is bogged).
    Exit has hysteresis so the state cannot flicker. Direct-drive
    cars cannot bog — instant torque has no band to fall out of. */
 var demand=(inp.demand01==null?1:inp.demand01);
 if(st.direct){ if(st.bog){st.bog=false;st.bogSrc='';} }
 else if(!st.bog){
  if(st._launchBog&&tL<1.35&&st.slip<0.30){ st.bog=true; st.bogSrc='launch'; st.bogRuns++; }
  else if(st.gears>=2&&tach<0.36&&st.slip<0.30&&demand>0.4&&v>1.5&&(t-st._shiftT)<1.6&&st._shiftT>-9){ st.bog=true; st.bogSrc='shift'; st.bogRuns++; } /* floor 0.36: a floor-shift landing measures ~0.34 of the new band on the tach law; a zone shift lands >= ~0.44 and never enters */
 } else {
  if(tach>0.44||st.slip>=0.30||(st.bogSrc==='launch'&&tL>=1.35)){ st.bog=false; st.bogSrc=''; }
 }
 if(st.bog) st.bogT+=dt;
 /* LIMITER: the top of the band. A geared car kisses it on the way to
    a redline shift (counted); in the last gear at the speed cap it is
    SUSTAINED, and the engine reading bounces with the car's own
    character (hz/depth) — a state reading for phase 5's sound and any
    future reader; the speed integration never sees the bounce. */
 var atTop=gear>=st.gears-1&&st.cap>0&&v>=st.cap*0.995;
 var limNow=tach>=0.985||atTop;
 if(limNow&&!st.limiter) st.limHits++;
 st.limiter=limNow; if(limNow) st.limT+=dt;
 st.rpmLim=atTop?(1-st.depth*(0.5+0.5*Math.sin(2*Math.PI*st.hz*t))):st.rpm;
 st.shake=shakeBand(st.slip, v*2.23694);
 st.t+=dt;
 return st;
}
/* ===== v9889 MECHANICAL TRUTH phase 4: POWERTRAIN SIGNATURES =====
   One signature state per car, stepped from the SAME measured numbers
   the drivetrain state (phase 3) already publishes — never scripted
   alongside it. Classification uses machineProfile's own regex tests on
   the car's own engine string (turbo / supercharg|blower / electric|
   motor|thruster), so there is exactly one taxonomy in the building.
   Precedence: maglev (no signatures, exact zeros) > thruster (the
   Orbital Roadster's cold-gas burst + barrel roll) > turbo (spool with
   lag, surge, lift/shift flutter) > blower (boost is a direct function
   of RPM — no lag, no flutter; the two families never share an effect)
   > pure EV (instant torque: boost theatre would be a lie) > none
   (jets / plasma / NA — no boost state at all).
   Header flames exist ONLY on the fuel class (topfuel) and only where
   the state produces them: the launch hit, a limiter bounce (pulsed by
   the bounce's own rpmLim reading), and the post-stripe overrun.
   Parachutes are carried by trap-speed class, NHRA-style: an in-game
   quarter trap >= 150 mph carries chutes, >= 200 carries two — except
   the classes that never pack them (hover flies, boats are water,
   trains are rail). Deployment is stepped from the coast state. */
function sigNew(car,o){
 o=o||{};
 var cls=clsOf(car), eng=String((car&&car.engine)||'').toLowerCase();
 var maglev=!!(car&&car.id==='maglevneedle');
 var thruster=!!(car&&car.thruster);
 var turbo=/turbo/.test(eng), blown=/supercharg|blower/.test(eng), ev=!!(car&&(car.thruster||/electric|motor|thruster/.test(eng)));
 var fam=maglev?'maglev':(thruster?'thruster':(turbo?'turbo':(blown?'blower':(ev?'ev':'none'))));
 var trap=+o.trapMph||0;
 var chutes=0; if(!maglev&&trap>=150&&cls!=='hover'&&cls!=='boat'&&cls!=='train') chutes=trap>=200?2:1;
 return {
  id:car?car.id:'', fam:fam, cls:cls, fuel:cls==='topfuel', thruster:thruster, maglev:maglev,
  trap:trap, chutes:chutes, chuteDiam:chutes?(trap>=250?3.0:(trap>=200?2.7:2.4)):0,
  t:0, boost:0, boostEff:0, surge:0, flutter:0, flutterPulse:0, _flutT:0, _flutAmp:0, _prevDem:null, _surgeEnv:0,
  flame:0,
  nos:(maglev?'none':'armed'), purgeT:0, nosFlow:0, _nosOff:0,
  chute:'packed', chuteT:0, chuteOpen:0, deployV:0,
  roll:{active:false,done:false,t:0,dur:0.9,p:0,e:0,flip:1,k:0,angle:0}
 };
}
function sigStep(st,inp,dt){
 if(!st||!(dt>0)) return st;
 st.t+=dt;
 if(st.maglev) return st; /* exact zeros forever: no boost, no flame, no bottle, no chutes, no roll */
 var dem=inp.demand01==null?0:Math.max(0,Math.min(1.2,inp.demand01));
 var tach=inp.tach==null?0:inp.tach, v=inp.v||0;
 /* --- boost families --- */
 if(st.fam==='turbo'){
  var target=dem*_dc01((tach-0.22)/0.5); /* spool needs revs: below ~a fifth of the band there is nothing to spool */
  if(st._flutT>0){ st._flutT-=dt; target=0; var _fe=Math.max(0,st._flutT/0.5); st.flutter=st._flutAmp*_fe; st.flutterPulse=st.flutter*(0.5+0.5*Math.sin(2*Math.PI*11*(0.5-st._flutT))); }
  else { st.flutter=0; st.flutterPulse=0; }
  var liftEdge=st._prevDem!=null&&st._prevDem>0.6&&dem<0.25;
  if(st._flutT<=0&&st.boost>0.55&&(inp.shifted||liftEdge)){ st._flutT=0.5; st._flutAmp=st.boost; } /* compressor flutter: the pressure has nowhere to go on a lift or a shift — turbo only, boost-gated */
  var tau=st._flutT>0?0.05:((target>st.boost)?0.45:0.18); /* spool lag up, quicker shed down */
  st.boost+=(target-st.boost)*(1-Math.exp(-dt/tau)); if(st.boost<0)st.boost=0;
  var ceil89=_dc01((tach-0.05)/0.5); /* the compressor's stable ceiling at this shaft speed: ask for more than the wheel can stably give at low revs and it surges — the gap IS the surge drive */
  var surgeDrive=(tach<0.6&&st._flutT<=0)?_dc01((dem-ceil89)/0.5):0;
  st._surgeEnv+=(surgeDrive-st._surgeEnv)*(1-Math.exp(-dt/(surgeDrive>st._surgeEnv?0.3:0.25)));
  st.surge=st._surgeEnv;
  st.boostEff=Math.max(0,Math.min(1.15,st.boost+st._surgeEnv*0.06*Math.sin(2*Math.PI*6.5*st.t)));
 } else if(st.fam==='blower'){
  var bt=dem*_dc01((tach-0.12)/0.45); /* belt-driven: boost IS rpm, the step IS the response — no lag term exists to share with the turbo */
  st.boost+=(bt-st.boost)*(1-Math.exp(-dt/0.03)); if(st.boost<0)st.boost=0;
  st.boostEff=st.boost; st.surge=0; st.flutter=0; st.flutterPulse=0;
 } else { st.boost=0; st.boostEff=0; st.surge=0; st.flutter=0; st.flutterPulse=0; }
 st._prevDem=dem;
 /* --- nitrous: armed -> purging -> purged -> hit -> spent (thruster: the burst states) --- */
 st.nosFlow=inp.flow||0;
 if(st.thruster){
  if(inp.burstActive&&st.nos==='armed') st.nos='firing';
  else if(!inp.burstActive&&st.nos==='firing') st.nos='spent';
 } else {
  if(inp.purgeEvt&&st.nos==='armed'){ st.nos='purging'; st.purgeT=0.55; }
  if(st.nos==='purging'){ st.purgeT-=dt; if(st.purgeT<=0){ st.purgeT=0; st.nos='purged'; } }
  if(st.nosFlow>0.03&&(st.nos==='armed'||st.nos==='purged'||st.nos==='purging')){ st.nos='hit'; st.purgeT=0; st._nosOff=0; }
  else if(st.nos==='hit'){ if(st.nosFlow<=0.03){ st._nosOff+=dt; if(st._nosOff>0.1) st.nos='spent'; } else st._nosOff=0; }
 }
 /* --- header flames: fuel class only, state conditions only --- */
 if(st.fuel){
  var ft=0;
  if(!inp.coast&&(inp.tL||0)>=0&&(inp.tL||0)<0.6&&dem>0.7) ft=1; /* the launch hit */
  if(inp.limiter){ var _ld=inp.limDepth||0.05, _ln=_dc01(((inp.rpmLim==null?1:inp.rpmLim)-(1-_ld))/_ld); ft=Math.max(ft,0.45+0.55*_ln); } /* pulsed by the bounce's own reading */
  if(inp.coast&&(inp.coastT||0)<0.9&&v>15) ft=Math.max(ft,0.85*(1-(inp.coastT||0)/0.9)); /* overrun, first breath past the stripe */
  st.flame+=(ft-st.flame)*(1-Math.exp(-dt/(ft>st.flame?0.03:0.09))); if(st.flame<0.001)st.flame=0;
 } else st.flame=0;
 /* --- parachutes: stepped from the coast state, sequence is earned --- */
 if(st.chutes>0&&inp.coast){
  var ct=(inp.chuteT==null?-1:inp.chuteT); /* v9992: the canopy sequence is earned at the STRIPE, not at the lift — chuteT is the time since the car's own physical crossing (stepSignatureCoast derives it from rc.stripeT); a car that never crossed (finish()'s extrapolated loser, a failure) passes null and stays packed forever, while flutter and the overrun flame keep reading coastT from the lift, as they should */
  if(ct>=0){
  if(st.chute==='packed'&&ct>=0.12){ st.chute='pilot'; st.chuteT=0; st.deployV=Math.max(20,v); }
  else if(st.chute==='pilot'){ st.chuteT+=dt; st.chuteOpen=0.12*Math.min(1,st.chuteT/0.3); if(st.chuteT>=0.3){ st.chute='blossom'; st.chuteT=0; } }
  else if(st.chute==='blossom'){ st.chuteT+=dt; st.chuteOpen=0.12+0.88*Math.min(1,st.chuteT/0.7); if(st.chuteT>=0.7){ st.chute='full'; st.chuteOpen=1; st.chuteT=0; } }
  else if(st.chute==='full'){ st.chuteOpen=1; if(v<3.6){ st.chute='slack'; st.chuteT=0; } }
  else if(st.chute==='slack'){ st.chuteOpen+=(0.12-st.chuteOpen)*(1-Math.exp(-dt/0.4)); }
  }
 }
 /* --- the Orbital Roadster barrel roll: the burst IS the roll --- */
 if(st.thruster){
  var R=st.roll;
  if(!R.active&&!R.done&&inp.burstActive){
   if(inp.burstClean){ R.active=true; R.t=0; R.dur=Math.max(0.3,inp.burstDur||0.9); }
   else R.done=true; /* a mistimed burst spends the one shot — the card's promise: no roll */
  }
  if(R.active){
   R.t+=dt; var rp=R.t/R.dur; if(rp>=1){ rp=1; R.active=false; R.done=true; }
   R.p=rp; R.e=rp-0.22*Math.sin(rp*2*Math.PI)/(2*Math.PI); /* near-constant angular velocity, soft kick + catch (the v187 profile, now state-owned) */
   var fl=Math.cos(R.e*2*Math.PI); R.flip=Math.abs(fl)<0.02?(fl<0?-0.02:0.02):fl;
   R.k=Math.sin(rp*Math.PI); R.angle=R.e*2*Math.PI;
  }
 }
 return st;
}
var api={version:131,PHYS_VERSION:PHYS_VERSION,DIMS:DIMS,CLASS:CLASS,clsOf:clsOf,profile:profile,
 SCALE_BIBLE:SCALE_BIBLE,scaleOf:scaleOf,machineProfile:machineProfile,powerband:powerband,gearAt:gearAt,GEAR_EXP:GEAR_EXP,gearCeilings:gearCeilings,quarterTrap:quarterTrap,accelAt:accelAt,
 boostFactor:boostFactor,tireMu:tireMu,heatFactor:heatFactor,tireState:tireState,simTo:simTo,solveA0:solveA0,machine:machine,legacyET:legacyET,STEP:1/240,
 shakeBand:shakeBand,driveNew:driveNew,driveStep:driveStep,sigNew:sigNew,sigStep:sigStep};
if(typeof module!=="undefined"&&module.exports) module.exports=api;
root.__spoolPhys=api;
})(typeof window!=="undefined"?window:globalThis);
