/* DRIVER PILOT — v9947 (owner GO Dec 25, 2026 11:25 MST: "Start the
   driver pilot now", after the itch cover showed every cockpit empty).
   Spec: marketing/driver-pilot-spec-2026-12-25.md (LOCKED). This file is
   the pilot implementation: the seat register (DATA), the VAL-11/VAL-12
   gate, and the shipped draw path used by wheels.js drawCar (parked +
   chassis-transform branches) and by the Showroom overlay.

   Geometry law (from the spec):
   - All seat geometry is in FULL-SPRITE fractions, the same space as
     SpoolWheels.DATA wheel tuples and SPRITE_BOX: x = fraction of the
     sprite's width, y = fraction of its height, y pointing DOWN.
   - DRIVER_PILOT_V1 (art/driver/driver-pilot-v1.png): 1024x1024,
     pelvis pivot at canvas (0.50, 1.00), figure crown at canvas y 0.04
     -> normHeight 0.96. driverScale is the drawn canvas height in
     sprite-height fractions; the figure's crown lands at
     seatY - 0.96*driverScale (VAL-12's formula).
   - The canvas is square in PIXELS: its width in sprite-x fractions is
     driverScale * (spriteHeight / spriteWidth).
   - The driver is drawn OVER the body sprite but clipped to cabinClip
     (traced INSIDE the glass / cage opening), so only the part of the
     figure the opening reveals is ever visible — the frame stays crisp
     over the driver's shoulders. Windowed cars draw at driverAlpha in
     the locked band [0.35..0.75].
   - cockpitMode "none" (opaque glass or a baked-in driver) NEVER gets
     an added figure. Zero double-driver tolerance.

   PILOT SET (Step 3 authoring, measured on the shipped art Dec 25):
   - gto288 Gruppo #5 — windowed (painted interior, pale glass)
   - f40 Addio #6 — windowed (painted interior, green tint)
   - alpina Boost Dial #48 — windowed candidate (clear glass, pale
     interior visible; its v9941 sprite rebuild cured the ghosting the
     spec waited on)
   - dunereins — open chariot, SINGLE wheel tuple: exercises Amendment 1
     (aft bound from the measured bodyBounds register field)
   - biturbo Twinheart #1 — none (opaque black glass), the control row:
     proves a none car renders with NO added driver.
   Authoring is painted-cabin fitted per the spec's picker rules (pin on
   the painted seat pan, helmet under the painted roof line); the side
   art's interiors are painted at their own scale, so driverScale is a
   per-car fit, exactly like SCALE_TRIM is for body proportions. */
(function(){
"use strict";
var NORM_H=0.96;                    /* DRIVER_PILOT_V1 figure span, canvas fractions */
var ALPHA_MIN=0.35, ALPHA_MAX=0.75; /* VAL-12 locked band (spec + code, Dec 25 00:14) */
var SRC="art/driver/driver-pilot-v1.png";

/* FIGURE VARIANTS (Dec 26, 2026 — owner verdict on the finish-push captures:
   the V1 figure sits bolt upright with its hands up by the helmet, so on
   open-cockpit cars he read PERCHED ON the car instead of seated IN it, and
   through sedan glass the raised hands read as waving at the window). Each
   variant is the SAME driver in the SAME locked livery, re-posed — never a
   new character. A seat row names its figure with figure:"<key>" (absent =
   "v1", the original upright kart pose). pivot = the pelvis point in the
   figure's own canvas fractions (the point the seat pin anchors); normH =
   the crown-to-pelvis span in canvas-height fractions (VAL-12's crown law
   reads the seat figure's own normH); aspect = canvas width/height in
   pixels (the draw keeps the canvas's true aspect — never distorted).
   - v1:       upright, hands high — karts with a high wheel, the reins.
   - reclined: formula recline — torso ~30 deg above horizontal, head low,
               arms forward-DOWN, hands together at the wheel, legs long
               and low. For halo/open-wheel cockpits, where only helmet +
               shoulders + arms may show above the rim.
   - seated:   upright in a car seat, leaning slightly back, arms forward
               and DOWN, hands together low at the wheel in his lap. For
               windowed cabins and low-wheel open cars.
   - helmet:   HELMET ONLY (v9979) — the pilot's own helmet, extracted
               from the reclined figure along its shell line (no neck, no
               torso, nothing below the chin exists in the asset). For
               the formula pair: three figure passes (v9974/75/77) proved
               a clipped full figure can still read as a body in the
               opening on SOME surface; with this asset there is no body
               to read. Pivot = the chin point (bbox bottom-centre);
               normH 1.00 = the tight crop's full height.
   - standing: STANDING RIDER (v9981) — photoreal full figure in the
               pilot's livery (white/yellow helmet, black/yellow suit),
               braced riding stance, generated for the Mower's platform:
               feet planted, arms steep, gloves together at hip height
               working the handle controls. Pivot = the boot midpoint at
               the sole line; normH 1.00 = the tight crop's full height;
               a soft contact shadow is baked under the boots. */
var FIGURES={
 v1:{src:SRC,pivot:[0.50,1.00],normH:0.96,aspect:1},
 reclined:{src:"art/driver/driver-pilot-reclined.png",pivot:[0.499,0.907],normH:0.810,aspect:2},
 seated:{src:"art/driver/driver-pilot-seated.png",pivot:[0.459,0.875],normH:0.833,aspect:1},
 helmet:{src:"art/driver/driver-helmet.png",pivot:[0.50,1.00],normH:1.00,aspect:0.8828},
 standing:{src:"art/driver/driver-standing.png",pivot:[0.540,1.00],normH:1.00,aspect:0.3198},
 seatedPhoto:{src:"art/driver/driver-seated-photo.png",pivot:[0.1506,0.5813],normH:0.581,aspect:0.7439},
 reach:{src:"art/driver/driver-pilot-reach.png",pivot:[0.3271,0.6201],normH:0.5967,aspect:1},
 kart:{src:"art/driver/driver-pilot-kart.png",pivot:[0.179,0.885],normH:0.868,aspect:0.793}
 /* AR-C2 (Dec 28, 2026): the seated KART figure — same pilot (white/yellow helmet, black/yellow suit), purpose-drawn in the kart pose the v1/seated figures provably cannot make (driver program §5 span proofs): legs extended nearly straight forward, feet up at the pedals, hands together low-forward at lap height. Pivot = the seat-pan contact point under the hip; normH 0.868 = crown-to-pivot on its own canvas (measured on the keyed asset: crown y 0.017, pan plane y 0.885); hands at canvas (0.646, 0.743), feet at (0.952, 0.871). */
};
function figOf(seat){ return FIGURES[(seat&&seat.figure)||"v1"]||null; }

var SEATS={
 gto288:{cockpitMode:"windowed",figure:"seated",seatX:0.463,seatY:0.788,driverScale:0.69,rotation:-13,roofYAtSeat:0.205,driverAlpha:0.75,
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/gto288.md. */
  /* Seat fix 2026-12-26: SEATED figure; clip re-traced to the FULL glass (the old clip was a small polygon around the old figure and waist-cut any correctly sized driver).
     CORRECTIVE 2026-12-26 (v9975): the v9974 row's own comment claimed "crown 0.280, back on the painted seat" — its numbers said otherwise (crown = 0.641-0.833x0.360 = 0.341, pin at x 0.480 well ahead of the painted headrest at x~0.385): the render showed a lone helmet floating low in the glass, no torso, off the seat. Row re-derived: scale 0.420, pin x 0.406 (helmet centre 0.420, rear edge just ahead of the painted headrest), crown = 0.635-0.833x0.420 = 0.285 just under the 0.268 glass top; shoulders + upper torso now fill the glass. Bright cyan glass still keeps him the quietest of the windowed four at the 0.75 band max — a contrast limit of the glass art, not the seating; recorded honestly in the corrective audit. */
  /* DRIVER MASK FIX (Dec 29, 2026, showroom lane): bottom edge pulled up to the measured glass line. The Dec 26 "FULL glass" re-trace overshot the sill: sprite pixel columns put the glass bottom at y~0.432 (seat column; cabin profile 0.41-0.448) while the traced bottom sat at 0.583-0.589 — a ~0.155 band of door panel inside the mask, so the driver painted across the door (owner's Gruppo phone catch, Dec 29). Bottom vertices now [0.65,0.46]/[0.27,0.44] (sill + ~0.01); top/side vertices untouched. */
  cabinClip:[[0.26,0.213],[0.35,0.179],[0.53,0.179],[0.62,0.213],[0.69,0.363],[0.714,0.543],[0.65,0.43],[0.27,0.425]] /* CORRECTIVE (Dec 31, 2026, showroom lane, ported in the finish campaign): same audit as alpina — fraction-grid overlay on the sprite puts the glass bottom at fy~0.42 vs the mask bottom at ~0.45 at the seat, a ~0.025 band of door inside the mask. Bottom vertices now [0.65,0.43]/[0.27,0.425] = glass bottom + ~0.008; the [0.714,0.543] vertex is inert (the figure never reaches x=0.714) and is left alone. */},
 f40:{cockpitMode:"windowed",figure:"reclined",seatX:0.521,seatY:0.716,driverScale:0.71,rotation:7,roofYAtSeat:0.098,driverAlpha:0.58,
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/f40.md. */
  /* Seat fix 2026-12-26: SEATED figure scaled to the painted bucket seat (the old 0.229 fit floated a small bust mid-glass); crown 0.135, back at the seat's front face, arm reaching down-forward with the hand at the glass bottom toward the wheel; clip re-traced to the full glass. */
  /* DRIVER MASK FIX (Dec 29, 2026, showroom lane): bottom edge pulled up to the measured glass line — sprite columns put the sill at y~0.341 at the seat (profile 0.28-0.35 across the cabin) while the traced bottom sat at 0.498-0.509, so the reclined figure painted a wedge across the door (verified on a live inspect capture, Dec 29). Bottom vertices now [0.7,0.36]/[0.26,0.34]; top/side vertices untouched. */
  cabinClip:[[0.249,0.014],[0.348,-0.03],[0.524,-0.03],[0.623,0.014],[0.7,0.201],[0.733,0.421],[0.7,0.36],[0.26,0.34]]},
 alpina:{cockpitMode:"windowed",figure:"seated",seatX:0.4579,seatY:0.6613,driverScale:0.699,rotation:-5,roofYAtSeat:0.048,driverAlpha:0.7,
  /* H-POINT REVISION (Round 6 revision pass, STAGED — not shipped): pin re-derived from the measured SgRP (hip = SgRP + 0.10 m fwd / 0.04 m up). See rounds/ROUND-6.md addendum + staging/round6/notes/alpina.md. */
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/alpina.md. */
  /* Seat fix 2026-12-26: SEATED figure — the old V1 row was the owner's named offender (hands pressed up against the glass, floating mid-window). Crown 0.100 under the glass top, torso filling the sedan glass, arm forward-down, hand low at the dash line; clip re-traced to the full front side glass. */
  cabinClip:[[0.377,-0.013],[0.433,-0.049],[0.583,-0.057],[0.663,-0.003],[0.737,0.227],[0.729,0.367],[0.633,0.338],[0.383,0.343]] /* DRIVER MASK FIX (Dec 29, 2026, showroom lane): bottom edge pulled up to the measured beltline — sprite columns put the glass bottom at y~0.435 vs the traced 0.451-0.457; the thin full-width band below the beltline made the filled figure read as a pasted block across both doors on a live inspect capture. Bottom vertices = beltline + ~0.008; rest untouched. */
  /* CORRECTIVE (Dec 31, 2026, showroom lane, ported in the finish campaign — owner phone catch, Dec 31: driver torso painted across the door at inspect zoom): the Dec 29 "glass bottom y~0.435" was the DOOR-HANDLE crease line, not the glass. Native-res fraction-grid overlay on the sprite (alpina-cabin-zoom) puts the glass + window-frame bottom at fy~0.335; the band 0.35-0.44 is blue door panel, so ~900+ figure px (torso/arms/hands) painted across the door inside the old mask. Bottom vertices now [0.633,0.338]/[0.383,0.343] = glass bottom + ~0.005; top/side vertices untouched. Same polygon feeds the canvas drawCar path, so both surfaces are fixed by this one edit. */},
 dunereins:{cockpitMode:"open",figure:"seated",seatX:0.5514,seatY:0.4692,driverScale:0.378,rotation:-16,roofYAtSeat:null,
  /* H-POINT REVISION (Round 6 revision pass, STAGED — not shipped): pin re-derived from the measured SgRP (hip = SgRP + 0.10 m fwd / 0.04 m up). See rounds/ROUND-6.md addendum + staging/round6/notes/dunereins.md. */
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/dunereins.md. */
  bodyBounds:{aftX:0.001,foreX:0.999}, /* measured: the side sprite's alpha bbox spans the full frame (jet pods aft, wheel fore) */
  /* Seat fix 2026-12-26: the V1 row floated the driver FORWARD of his (visibly empty) seat, bottom cut flat, hands gripping the roll cage. SEATED figure with the pin shifted aft onto the painted cushion and sunk: back meets the seat back, arms forward-DOWN toward the wheel (this car's wheel sits low on a long column — V1's fixed high hands could never reach it). Clip bottom extended so the shins drop into the dark footwell instead of slicing at the cushion. */
  cabinClip:[[0.475,0.1],[0.52,0.035],[0.635,0.045],[0.68,0.3],[0.665,0.44],[0.66,0.6],[0.545,0.6],[0.5,0.42]]},
 saltreins:{cockpitMode:"open",figure:"seated",seatX:0.634,seatY:0.615,driverScale:0.397,rotation:-21,roofYAtSeat:null,
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/saltreins.md. */
  bodyBounds:{aftX:0.001,foreX:0.999}, /* measured: alpha bbox x 4..2796 of 2800 (jet pods aft, wheel fore) — same full-frame span as dunereins */
  /* Seat fix 2026-12-26: same correction as dunereins — SEATED figure, pin aft onto the purple cushion, back at the seat back, hands down toward the low wheel; clip bottom extended into the footwell. */
  cabinClip:[[0.562,0.245],[0.64,0.218],[0.712,0.228],[0.768,0.375],[0.782,0.465],[0.74,0.7],[0.6,0.7],[0.55,0.47]]},
 voltkart:{cockpitMode:"open",figure:"reclined",seatX:0.44,seatY:0.40,driverScale:0.346,roofYAtSeat:null,
  /* AR-C2 SPAN FIT (Dec 28, 2026) + ART/RECORD CONFLICT, named: the record says 1.9 m kart; the sprite is a full-size belly-tank lakester. Fitted to the car's own PAINTED spans (the saltreins method, per the Dec 28 ruling): figure class changed seated -> RECLINED — a tank driver lies back; only helmet + shoulders + arms exist in the oval, the asset class a belly tank wants (the seated figure's full torso in a 0.15-wide oval was the old misfit). ds 0.346 from the painted span itself: pin on the pan (0.44, 0.40), crown = 0.40 - 0.810x0.346 = 0.120, just under the headrest fairing line; shoulders fill the oval. Registry correction owed (record len/class vs the lakester sprite). Clip unchanged (the tank oval, traced Dec 26). Render-proofed this pass: helmet seated in the oval, nothing outside it. */
  /* Batch 2026-12-26: belly-tank cockpit oval measured x 0.37-0.52, rim y~0.19-0.33. Seat fix 2026-12-26: SEATED figure (V1's hands hung raised mid-air inside the tank); crown 0.122 just under the headrest fairing line, shoulders fill the opening, arm angles down-forward toward the hidden wheel. Clip unchanged (the tank oval). */
  cabinClip:[[0.365,0.33],[0.37,0.2],[0.4,0.09],[0.46,0.065],[0.505,0.1],[0.525,0.19],[0.515,0.3],[0.47,0.345],[0.4,0.345]]},
 supra:{cockpitMode:"windowed",figure:"seated",seatX:0.44,seatY:0.793,driverScale:0.762,rotation:-5,roofYAtSeat:0.102,driverAlpha:0.65,
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/supra.md. */
  /* Batch 2026-12-26: semi-transparent smoky glass with a legibly painted interior (headrest at full x~0.345, steering wheel at the mirror base) — windowed by the spec test. Seat fix 2026-12-26: SEATED figure at the painted seat's own scale (the old 0.185 V1 fit read as a small bust at the B-pillar); crown 0.120 under the 0.102 glass top, torso fills the glass, hand low toward the wheel at the mirror base; clip re-traced to the full glass. */
  cabinClip:[[0.192,-0.0],[0.339,-0.032],[0.584,-0.025],[0.744,0.037],[0.829,0.257],[0.817,0.416],[0.633,0.335],[0.205,0.315]] /* DRIVER MASK FIX (Dec 29, 2026, showroom lane): bottom edge pulled up to the measured glass line — sill y~0.318 at the seat (profile 0.29-0.33) vs the traced 0.448-0.453; the torso showed as a block on the door under the window line on a live inspect capture. Bottom vertices = sill + ~0.01; rest untouched. */},
 superkart:{cockpitMode:"open",figure:"kart",seatX:0.445,seatY:0.50,driverScale:1.722,roofYAtSeat:null,
  /* AR-C2 KART BUILD (Dec 28, 2026): the new KART figure at the car's own scale (736.8 px/m, census len 1.9 m): ds 1.722 puts crown-to-pivot at 0.868x1.722x424/736.8 = 0.86 m, the pilot's true seated measure — the v1 fit's 0.63 m person is retired. Pin on the painted pan; gloves land on the wheel rim's lower arc; legs extend forward and tuck behind the tank/pod (clip bottom = pod top line); crown rides above the frame — a kart driver is the machine's tallest part and the stage absorbs it (fleet fit law). Clip widened at hand height so the reaching gloves are never amputated (the v9977 jetkart lesson). Render-proofed this pass on white. */
  /* Batch 2026-12-26: kart seat back measured at x~0.44-0.51 behind the engine; pan hidden behind the sidepod. A kart driver is the tallest part of the machine — crown just above the sprite frame, which the stage absorbs (fleet fit max 80% of stage height). Seat fix 2026-12-26: pin +0.020 forward so V1's hands land ON the high kart wheel's rim (they hovered just short), +0.020 sunk; clip bottom re-traced along the sidepod top line so the legs tuck behind the pod instead of slicing flat across the thighs. Render-verified: glove on the rim, back in the bucket. */
  cabinClip:[[0.395,0.56],[0.40,-0.30],[0.44,-1.02],[0.58,-1.02],[0.635,-0.35],[0.65,0.05],[0.66,0.30],[0.64,0.52],[0.47,0.585]]},
 jetkart:{cockpitMode:"open",figure:"kart",seatX:0.425,seatY:0.53,driverScale:1.609,rotation:-8,roofYAtSeat:null,
  /* AR-C2 KART BUILD (Dec 28, 2026): the new KART figure at the car's own scale (700.0 px/m, census len 2.0 m): ds 1.609 puts crown-to-pivot at 0.86 m true seated measure — the v1 fit's 0.66 m person is retired. rotation -8 leans the pilot back into the seat so the gloves settle on this kart's lower, closer wheel; clip widened on the back side (the first proof's clip sliced the leaning figure's back — re-traced) and at hand height. Render-proofed this pass on white: back and helmet whole, glove on the rim. */
  /* Batch 2026-12-26: kart seat back measured at x~0.44-0.50; crown at the frame top — the driver is the machine's tallest part, as on a real kart. Seat fix 2026-12-26: pin forward + scale up so the hands reach the wheel, and the clip's right side widened to the rim — the old clip edge AMPUTATED the reaching hands at x~0.566, which is why they read as hovering short of the wheel. Render-verified: glove on the rim. */
  cabinClip:[[0.375,0.55],[0.365,-0.30],[0.40,-1.0],[0.56,-1.0],[0.60,-0.4],[0.615,0.10],[0.625,0.32],[0.60,0.50],[0.47,0.56]]},
 indyapex:{cockpitMode:"open",figure:"helmet",seatX:0.508,seatY:0.47,driverScale:0.237,roofYAtSeat:null,
  /* ROUND 6 (refining campaign 2026-12-27, STAGED — not shipped): driver refit at true physical scale. See staging/round6/notes/indyapex.md. */
  /* RE-DERIVED 2026-12-26 for the v9967 visibility re-cut: the restored sprite (complete car, true proportions) puts the halo opening at x 0.475-0.615, floor y 0.405, read off a 0.05-fraction grid overlay at native res. Both cars share identical framing in the new exports.
     HELMET-ONLY CORRECTIVE 2026-12-26 (v9979 — owner rejected v9977 on the LIVE SHOWROOM zoom: "Nah still not seated right"): the v9977 research fix was measured on the canvas drawCar path and passed there (helmet only, x 0.486-0.527, y 0.283-0.424), but the live showroom disagreed — root cause found this pass: the SHOWROOM overlay (showroom.js drvLayout) never took the figure variants. It drew SpoolDrivers.SRC — the V1 UPRIGHT figure — for every car, anchored with V1's square-canvas math (centre-bottom pivot, no aspect factor), so on the surface the owner judges, the formula pair wore the bolt-upright pilot at the wrong anchor: helmet high in the opening, the black torso/shoulder mass under it, an arm reaching to the mirror — the perched read, whatever this register said. v9974/75/77 all verified on drawCar only; the showroom was never in the measurement loop. TWO fixes, one per layer. (1) showroom.js: the overlay now reads the SAME figure record as the canvas draw (FIGURES src/pivot/aspect) — one geometry, both surfaces, all 13 rows; v1 rows compute identically to the old math, seated/reclined rows now match their render-verified canvas geometry. (2) This row changes ASSET CLASS: figure "helmet" is the pilot's own helmet extracted from the reclined figure along its shell line (art/driver/driver-helmet.png) — no neck, no torso, nothing below the chin EXISTS in the asset, so no surface, present or future, can show a body in this cockpit. Placement is the reference-rules read (seat-fix research/reference-rules.md): driverScale 0.19 = the full helmet height, 1.24x the 0.153 rim-to-halo band (R2); seatY 0.470 = the chin point (the figure pivot), 27% of the helmet below the rim 0.42, crown at 0.280, 0.08 helmet-heights under the halo underside (R2/R3); seatX 0.508 centres the helmet with its rear edge at 0.487 against the opening's rear (R4); the sprite paints no wheel, so no hands (R5); the inventory is the helmet alone (R1/R6). The v9975 opening-interior clip is UNCHANGED. Canvas diff vs no-driver render: visible x 0.487-0.528, y 0.283-0.424 — the helmet, nothing else. This pass is verified on the LIVE showroom (card + inspect zoom), the surface that convicted v9977. */
  cabinClip:[[0.478,0.42],[0.478,0.345],[0.495,0.295],[0.53,0.27],[0.575,0.267],[0.608,0.3],[0.605,0.35],[0.598,0.422],[0.55,0.428]]},
 blendzall:{cockpitMode:"open",figure:"kart",seatX:0.395,seatY:0.44,driverScale:0.271,rotation:14,roofYAtSeat:null,
  /* AR-C2 KART BUILD (Dec 28, 2026) + ART/RECORD CONFLICT, named: the record says 1.8 m kart (777.8 px/m), but the sprite is a full lakester whose painted cockpit cannot take a record-scale driver in any pose — at ds 1.70 the pilot sits ON the car, not in it (proof render, rejected). Fitted instead to the car's own PAINTED spans (the voltkart/saltreins method): KART figure (legs extended along the cockpit floor, the pose this long cockpit wants), pin on the cream pan (0.395, 0.44), crown 0.205 at the painted headrest top, rotation +14 leaning toward the wheel. The painted wheel (0.545, 0.31) stays out of reach from the painted seat at any in-cockpit scale — the art's seat and wheel spans are mutually inconsistent; hands angle at it from the seat, recorded as the old row recorded it. Registry correction owed (record len/class vs the lakester sprite), same debt as voltkart. Render-proofed this pass: driver fully inside the cockpit, head on the headrest. */
  /* Batch 2026-12-26: open lakester cockpit, cream bucket seat measured on the sprite (pan 0.35/0.43, back top y~0.24). Seat fix 2026-12-26: SEATED figure (V1 perched on the seat's front lip with hands raised well short of the low cowl wheel); pin in the bowl, arms forward-DOWN toward the wheel — the hands still stop short of the small painted wheel at 0.545, the figure family's fixed reach, but they now angle down at it from a seated posture instead of waving above it. Clip bottom re-traced along the cockpit rim so the legs lie along the seat instead of slicing at the cushion's mid-line. */
  cabinClip:[[0.315,0.475],[0.318,0.24],[0.345,0.185],[0.40,0.175],[0.44,0.20],[0.475,0.28],[0.50,0.40],[0.47,0.475],[0.38,0.48]]},
 apexformula:{cockpitMode:"open",figure:"helmet",seatX:0.508,seatY:0.470,driverScale:0.19,roofYAtSeat:null,
  /* HELMET-ONLY CORRECTIVE 2026-12-26 (v9979): same fix as indyapex (identical framing) — figure "helmet" (the pilot's helmet alone, extracted from the reclined figure; nothing below the chin exists in the asset), driverScale 0.19 (full helmet height = 1.24x the rim-to-halo band), seatY 0.470 (chin point; crown 0.280 under the halo underside, 27% of the helmet below the rim), seatX 0.508 (rear edge 0.487 against the opening's rear). Root cause of the v9977 live failure was the showroom overlay drawing the V1 figure with V1 anchor math for every car — fixed in showroom.js the same pass. See the indyapex row for the full measured account. Canvas diff vs no-driver: visible x 0.487-0.528, y 0.283-0.424. Verified on the LIVE showroom. */
  cabinClip:[[0.478,0.42],[0.478,0.345],[0.495,0.295],[0.53,0.27],[0.575,0.267],[0.608,0.30],[0.605,0.35],[0.598,0.422],[0.55,0.428]]},
 biturbo:{cockpitMode:"none"}, /* Twinheart #1: opaque black glass (spec classification) — control row, never drawn */
 /* v10020 SEAT REFIT (owner Dec 28 23:45 MST: "driver needs his body seated in the chair"): the v10019 fit held glove + boot exactly but left the figure perched — its under-pelvis contact mapped to sprite (0.2222,0.4998), 0.050 above the saddle pan top (green-piping measure: pan top y 0.550, x 0.26-0.34; pocket corner (0.252,0.540)). The three contacts are provably over-constrained for this rigid figure (contact-to-sole span 0.337 figure-canvas vs pan-to-step span 0.2365 sprite: seat+boot forces scale 0.7018 = a 0.65 m child; seat+glove forces 1.0915 = a giant), so the solve holds scale 0.8555 true and translates the pin (+0.008,+0.030): under-pelvis contact now (0.2302,0.5298) — 0.018 INSIDE the pocket curve (pressure, trimmed by the clip); mid-thigh float closes 0.055 -> 0.025; glove centroid (0.3575,0.3475) stays on the rim right arc (surface x 0.3545 at that height); boot figure-sole rides 0.032 below the step top in figure space and the clip island floor (the step line, max y 0.7854) trims it — the visible sole rests exactly on the step. Clip RE-TRACED for the exhaust ruling (owner Dec 29 00:02 MST: "Exhaust and flames on outside of driver"): the v10019 clip carved the leg around the header bundle — measured 54.4% of the leg pixels in the bundle zone hidden, the chrome tubes reading as crossing over his body. The clip is re-traced as ONE 200-point polygon from the target mask (old clip UNION the figure leg across the bundle band x 0.30-0.56, y 0.46-0.7854, weave pockets filled): mask IoU 0.9975 at native res; the leg now draws WHOLE over the tubes — the exhaust runs behind him on the outside line, its mouths forward of his body — while the crown overflow (-0.1206) and the step-line floor (0.7863) are preserved and 28 figure px are lost at trace boundaries against 17,477 leg px gained. The painted pipes themselves do not move (they are baked into the master art across his station projection); register geometry sets the occlusion, which is what the eye reads. Named trade: the mid-thigh air wedge and the figure-space sole offset — the art spans are mutually inconsistent and no pin/scale satisfies all three contacts at once. */
mowmonster:{cockpitMode:"open",figure:"seatedPhoto",seatX:0.2269,seatY:0.4650,driverScale:0.8555,roofYAtSeat:null,
  /* S2 COCKPIT 2026-12-26 (v9983 — owner pick Dec 26 21:50 MST: "S2 — Cockpit" on the D — Neon Works design; refinement laws 22:05 + palette rulings 22:07/22:08): the v9981 stand-on platform + standing rider are retired for this machine (the standing figure stays registered, unreferenced here). The plate is ONE main art piece at photoreal quality carrying D's neon scheme IN the master art (iridescent pink/blue/violet chrome, lime-to-hot-pink fade, cyan pinstripes, pink/cyan rim rings) — palette adopted at the source, never a wash (doctrine 3b). The rider is the photoreal seatedPhoto figure (same pilot: white/yellow helmet, black/yellow suit), registered in this system so showroom and strip render identically by construction. Scale: the S2 machine is a bigger monster than the v9981 mower — 627 px/m from its own proportions (0.82 m rear tire, 2.90 m overall); driverScale 0.883 puts the figure's crown-to-hip at 0.86 m, the 1.78 m rider's true seated measure. Fit solved from the figure's measured geometry (pivot = hip joint): pin sunk ~16px into the cushion at its rear (buttocks compress the pad), back on the seat back, gloves on the wheel rim's top-right arc (glove centre 72px from the hub centre on a 60px rim — the fingers wrap the rim), shins tucked behind the zoomies by the clip, boots over the diamond-plate step. Crown rides 0.065 sprite-heights above the frame, absorbed by the stage like the kart rows. Ground line on the shipped sprite: rear contact row 1045 / front contact row 1045 — DELTA 0 (alpha-measured). VAL-11: pin x 0.2147 sits inside the axle span [0.1556, 0.9135] — no exception needed; the v9981 platform seatException is retired with the platform. Harness-verified before wiring (marketing/mower-redesign-2026-12-26/build/). */
  /* REFIT 2026-12-28 (v10019 — owner: "Also give driver legs"; the v9983 clip cut the figure at mid-thigh in open air and the S2 line above ("shins tucked behind the zoomies, boots over the step") was never actually true of the shipped clip: the boots mapped to y 0.720-0.807, entirely below its floor. Measured this pass at native res: the figure asset is COMPLETE (thighs, knees, shins, both boots; sole at figure y 0.994); the diamond-plate step's top edge is y 0.7865 (x 0.435-0.615), NOT 0.72-0.76 (that band is the header U-bend bottoms). Fit re-solved on TWO contact constraints at once: glove centroid (figure 0.520,0.444) held on the wheel rim's top-right arc at sprite (0.3495,0.3175), and the boot sole set exactly on the step top (0.7865): seatX 0.2189, seatY 0.4350, driverScale 0.8555 (crown-to-hip 0.835 m at 627 px/m — a 1.73 m rider; the old 0.883 fit could satisfy the glove OR the step, not both). Clip re-traced from the sprite's own occlusion (the gto288 method, mask-built): new clip = old clip UNION the leg the old floor cut off, MINUS the header bundle carved back out by the tubes' own bright-chrome silhouette — the leg is genuinely in three visible pieces (thigh+knee+upper shin; a mid-shin window between the uprights; the boot island on the step, severed by the U-bend bundle) plus the far boot's toe fragment, so the 257-point path is ONE serpentine polygon: zero-width bridges cross the bundle at its darkest seams (main->shin window 30 px at the column gap, shin->boot 5 px at the bend seam, boot->far-toe 16 px) and read as the pipes' own edge lines at any shipped scale; two sub-340 px slivers in the pipe gaps stay occluded. Mask fidelity vs the traced target: IoU 0.9956 at native res. Render-proofed in the game's own draw path (poster rig + showroom + strip): thigh, knee, shin glimpsed between the uprights, boot resting ON the step tread — sole on the step line, not sunk, not floating. */
  cabinClip:[[0.1408,0.1491],[0.1746,0.2972],[0.1999,0.4416],[0.2041,0.4549],[0.2041,0.4577],[0.2083,0.471],[0.2083,0.4739],[0.2247,0.5356],[0.259,0.548],[0.2991,0.5736],[0.3154,0.5992],[0.3386,0.5204],[0.356,0.4891],[0.3739,0.4862],[0.3787,0.4872],[0.3824,0.49],[0.3914,0.49],[0.3935,0.4919],[0.3966,0.4995],[0.3972,0.5147],[0.4019,0.528],[0.403,0.5375],[0.4045,0.5394],[0.4056,0.5489],[0.4066,0.5499],[0.4082,0.5594],[0.4098,0.5622],[0.4103,0.5689],[0.4119,0.5717],[0.4119,0.5764],[0.413,0.5774],[0.413,0.5821],[0.414,0.5831],[0.4135,0.5888],[0.4156,0.5897],[0.4156,0.5926],[0.4135,0.5954],[0.4119,0.585],[0.4109,0.584],[0.413,0.584],[0.4114,0.5774],[0.4109,0.5793],[0.4077,0.5793],[0.4077,0.5821],[0.4114,0.5859],[0.4093,0.5869],[0.4114,0.5964],[0.4066,0.5812],[0.4008,0.5907],[0.3998,0.5907],[0.3998,0.603],[0.4019,0.603],[0.4019,0.5945],[0.4051,0.5897],[0.4072,0.5897],[0.4072,0.5954],[0.4093,0.5935],[0.4093,0.5964],[0.4082,0.6002],[0.4066,0.6002],[0.4061,0.5983],[0.4051,0.5992],[0.404,0.6021],[0.404,0.6068],[0.4072,0.6011],[0.4109,0.6059],[0.4098,0.6125],[0.4082,0.6154],[0.4056,0.6135],[0.4051,0.6192],[0.4003,0.6287],[0.4003,0.6315],[0.4014,0.6287],[0.4066,0.6287],[0.4066,0.6315],[0.4035,0.6363],[0.403,0.641],[0.4003,0.6439],[0.4008,0.6458],[0.3993,0.6467],[0.4014,0.6515],[0.4056,0.6524],[0.4051,0.66],[0.4088,0.6705],[0.4088,0.6724],[0.4072,0.6752],[0.4045,0.6762],[0.4024,0.6819],[0.4056,0.6847],[0.4098,0.6857],[0.4119,0.6838],[0.4124,0.6857],[0.4119,0.6914],[0.4093,0.6933],[0.4093,0.6952],[0.4056,0.6999],[0.4056,0.7075],[0.4082,0.7151],[0.4082,0.7198],[0.4146,0.7255],[0.4151,0.7293],[0.4177,0.7274],[0.4283,0.7369],[0.433,0.7369],[0.4256,0.7436],[0.4251,0.7455],[0.4219,0.7455],[0.4098,0.736],[0.4077,0.7502],[0.4135,0.7597],[0.4156,0.7578],[0.4182,0.7635],[0.4182,0.7702],[0.4151,0.7854],[0.5132,0.7863],[0.5174,0.7816],[0.5237,0.7816],[0.5258,0.7787],[0.5269,0.7749],[0.5264,0.7683],[0.5227,0.7607],[0.5179,0.7578],[0.5005,0.755],[0.4947,0.7493],[0.4905,0.7474],[0.4931,0.7464],[0.5079,0.7493],[0.5084,0.7512],[0.5158,0.7502],[0.5179,0.7455],[0.5016,0.7407],[0.4921,0.7331],[0.49,0.7284],[0.4889,0.7293],[0.4937,0.7388],[0.5032,0.7445],[0.4879,0.7455],[0.4858,0.7417],[0.4826,0.7407],[0.4778,0.736],[0.4889,0.735],[0.4836,0.7246],[0.4826,0.7293],[0.481,0.7303],[0.472,0.7293],[0.4689,0.7255],[0.4684,0.7198],[0.4641,0.7085],[0.4631,0.7018],[0.4589,0.6961],[0.4562,0.6866],[0.4562,0.6828],[0.4589,0.68],[0.4578,0.6724],[0.4562,0.6714],[0.4568,0.6581],[0.452,0.6486],[0.452,0.6372],[0.4488,0.6192],[0.4415,0.5897],[0.4388,0.5745],[0.4325,0.5518],[0.4325,0.547],[0.4304,0.5413],[0.4214,0.4948],[0.4146,0.4682],[0.4109,0.4587],[0.4082,0.4454],[0.4167,0.4444],[0.5005,0.4995],[0.5448,0.4691],[0.6002,0.3409],[0.6002,-0.1206],[0.0596,-0.1206],[0.0976,0.0009],[0.0986,0.0019],[0.0997,0.0076],[0.1007,0.0085],[0.1018,0.0142],[0.1028,0.0152],[0.1039,0.0209],[0.105,0.0218],[0.106,0.0275],[0.1071,0.0285],[0.1081,0.0342],[0.1092,0.0351],[0.1102,0.0408],[0.1113,0.0418],[0.1171,0.0627],[0.1181,0.0636],[0.1192,0.0693],[0.1203,0.0703],[0.1213,0.076],[0.1224,0.0769],[0.1234,0.0826],[0.1245,0.0836],[0.1255,0.0893],[0.1266,0.0902],[0.1276,0.0959],[0.1287,0.0969]]},
 snowkart:{cockpitMode:"open",figure:"reach",seatX:0.475,seatY:0.3533,driverScale:0.928,roofYAtSeat:null,cabinClip:[[0.415,-0.215],[0.675,-0.215],[0.675,0.235],[0.650,0.305],[0.620,0.38],[0.595,0.46],[0.565,0.52],[0.530,0.50],[0.500,0.44],[0.475,0.40],[0.450,0.385],[0.425,0.375]]}, /* v9988 wheeled conversion + CONTACT LAW (owner Dec 27): the machine had NO handlebar painted anywhere (contact pass proved it at 3x on the track art; verified absent on the wheeled art + masters too) — bars now painted at the derived grip zone (post rooted in the console at the windshield base; grip centre (1789,291), 0.072m from the derived zone centre (1833,270), inside the zone derivation tolerance). New forward-reach figure "reach" (same pilot, drag crouch): pin at the saddle front rise, crown-to-pivot 0.860m at 677.5 px/m (content 2168px / 3.20m), normH 0.5967 -> ds 0.928; gloves land ON the grip (residual 0.000 to the painted grip; 0.072m NEAR to the derived zone); head: no headrest on this machine — posture only per the law; shins clip behind the tunnel fairing, feet toward the running boards (board segment contact +0.001 was proven on this machine by the contact pass with the seated figure; the reach figure's toes tuck behind the tunnel at the same boards) */
 zr1xv4e:{cockpitMode:"windowed",figure:"reclined",seatX:0.579,seatY:0.747,driverScale:0.725,roofYAtSeat:0.155,driverAlpha:0.65,
  /* AR-C2 DRIVER BUILD (Dec 28, 2026 — owner ruling 09:20: every car has a driver fully inside; this row is the Dec 27 driver program's proof 6, PASSED then, never shipped — shipped now with its banked values untouched: pin (0.579, 0.747), ds 0.725, alpha 0.65). Clip traced this pass off a 0.05-fraction grid overlay at native res on the CURRENT sprite: the purple glasshouse (side pane + windshield as one polygon). roofYAtSeat 0.155 = the glass top at the crown's station (x~0.51, measured 0.155): crown = 0.747 - 0.810x0.725 = 0.160, 0.005 inside the glass top — the proof's tight cockpit tuck. Render-proofed this pass by simulating this file's own draw path over the sprite on white + dark: helmet seated in the glass over the painted seat, crown under the glass line, nothing outside the glasshouse. */
  cabinClip:[[0.42,0.16],[0.47,0.145],[0.54,0.165],[0.60,0.22],[0.65,0.29],[0.685,0.355],[0.63,0.36],[0.55,0.315],[0.46,0.30],[0.42,0.295]]},
 hydrofang:{cockpitMode:"open",figure:"seated",seatX:0.494,seatY:0.402,driverScale:0.248,rotation:18,roofYAtSeat:null,
  bodyBounds:{aftX:0.001,foreX:0.999}, /* measured: the hull's alpha bbox spans the full frame (fin tip to bow, x 0.0..0.9996) */
  seatException:{reason:"wheel-less hull (wheel DATA d:\"none\", w:[]) — VAL-11 Amendment 3 hull-span row",approvedBy:"AR-C2 repair commission Dec 28 2026 (owner driver ruling 09:20)"},
  /* AR-C2 DRIVER BUILD (Dec 28, 2026 — parked #80, the last row-less open cockpit): fitted from the art's own painted spans off a 0.05-fraction grid overlay (seat back x~0.45, pan y~0.35, wheel at x~0.567-0.585 / y 0.27-0.33, cockpit rim y~0.355). The painted cockpit is compact against the hull's length scale — the fit follows the PAINTED spans (the saltreins/voltkart method): SEATED figure, pin on the pan, rotation +18 leans the pilot forward so the gloves land on the wheel's column/rim line; the back takes a reach hunch off the seat back, recorded honestly — the wheel is low and far in this capsule and no in-band figure reaches it sitting bolt upright. Render-proofed this pass (white + dark, three rejected variants: upright = hands 0.06 short of the rim; -15/-22 = lean-back wave): crown inside the opening, nothing outside the clip. */
  cabinClip:[[0.435,0.225],[0.47,0.205],[0.55,0.21],[0.60,0.23],[0.615,0.30],[0.615,0.355],[0.55,0.362],[0.46,0.358],[0.435,0.30]]},
 /* AR-C2 REGISTER (Dec 28, 2026 — owner ruling 09:20: every car has a driver, visible or not, fully inside. The rows below complete the register: 96/96 roster cars now carry a seat record. Closed-car rows were written ONLY after the Dec 28 light-background glass census (car-ledger B1 record): every closed car below reads SEALED — a car with clear glass and no visible driver would be a BUILD, not a register row.) */
 /* B1-sealed: glass keyed out in production, sealed by the AR-C2 B1 repair (v10008) — driver inside, not visible through the smoked glass: */
 p997:{cockpitMode:"none"}, rx7:{cockpitMode:"none"}, p996:{cockpitMode:"none"}, r34:{cockpitMode:"none"},
 crxdrag:{cockpitMode:"none"}, raptor:{cockpitMode:"none"}, dustverdict:{cockpitMode:"none"},
 /* Baked: the rider/driver is painted into the art itself (contact-audited Dec 27) — never drawn twice: */
 stoolracer:{cockpitMode:"none"}, bandit1216:{cockpitMode:"none"}, salvanoscbx:{cockpitMode:"none"}, hassserafini:{cockpitMode:"none"},
 lumentrail:{cockpitMode:"none"}, twinfang:{cockpitMode:"none"}, sonicpursuit:{cockpitMode:"none"}, nitroqueen:{cockpitMode:"none"},
 /* Sealed shells: driver inside a sealed cockpit by design: */
 roadster2:{cockpitMode:"none"}, podroller:{cockpitMode:"none"}, crimsoncapsule:{cockpitMode:"none"}, railneedle:{cockpitMode:"none"},
 lightningbolt:{cockpitMode:"none"}, sonicneedle:{cockpitMode:"none"}, machneedle:{cockpitMode:"none"}, ackattack:{cockpitMode:"none"},
 maglevneedle:{cockpitMode:"none"},
 /* Cowl: the driver sits under the engine cowl, no visible cockpit: */
 nitromonster:{cockpitMode:"none"},
 /* Register-as-none: opaque/tinted glass per the Dec 27 census as corrected by the Dec 28 light-background census — driver inside, not visible: */
 p959:{cockpitMode:"none"}, callaway:{cockpitMode:"none"}, xj220:{cockpitMode:"none"}, r32:{cockpitMode:"none"},
 r33:{cockpitMode:"none"}, z32:{cockpitMode:"none"}, gto3000:{cockpitMode:"none"}, p993:{cockpitMode:"none"},
 f488:{cockpitMode:"none"}, amggt:{cockpitMode:"none"}, rs6:{cockpitMode:"none"}, m4:{cockpitMode:"none"},
 bentley:{cockpitMode:"none"}, r35:{cockpitMode:"none"}, turbos992:{cockpitMode:"none"}, m720:{cockpitMode:"none"},
 fordgt:{cockpitMode:"none"}, overboost:{cockpitMode:"none"}, nissanz:{cockpitMode:"none"}, sf90:{cockpitMode:"none"},
 m5g90:{cockpitMode:"none"}, p1:{cockpitMode:"none"}, cosmo:{cockpitMode:"none"}, stagea:{cockpitMode:"none"},
 legacyb4:{cockpitMode:"none"}, vector:{cockpitMode:"none"}, soarer:{cockpitMode:"none"}, sl65:{cockpitMode:"none"},
 f8:{cockpitMode:"none"}, mc20:{cockpitMode:"none"}, giulia:{cockpitMode:"none"}, dbs:{cockpitMode:"none"},
 s8:{cockpitMode:"none"}, jesko:{cockpitMode:"none"}, venomf5:{cockpitMode:"none"}, wagoneer:{cockpitMode:"none"},
 ct6v:{cockpitMode:"none"}, sho:{cockpitMode:"none"}, skyline2027:{cockpitMode:"none"}, saleens7tt:{cockpitMode:"none"},
 jeskov4e:{cockpitMode:"none"}, hazardcrx:{cockpitMode:"none"}, phantom:{cockpitMode:"none"}, stormarc:{cockpitMode:"none"},
 carbonwraith:{cockpitMode:"none"}, nightforge:{cockpitMode:"none"}, stackrig:{cockpitMode:"none"}, chromerig:{cockpitMode:"none"},
 nightscanner:{cockpitMode:"none"}, dawnscanner:{cockpitMode:"none"}, crushking:{cockpitMode:"none"}, mudking:{cockpitMode:"none"},
 flatline:{cockpitMode:"none"}, wavefang:{cockpitMode:"none"}, floatfang:{cockpitMode:"none"}, driftfang:{cockpitMode:"none"},
};

/* ---------- VAL-11 / VAL-12 gate (spec Step 0, finalized) ----------
   validate(id, seat, wheelEntry) -> array of failure strings (empty =
   pass). wheelEntry is SpoolWheels.DATA[id] ({d, w:[[x,y,rx,ry],...]}).
   No silent fallbacks: a missing/invalid wheel tuple FAILS. */
function validate(id,seat,wheelEntry){
 var errs=[];
 if(!seat)return ["no seat block for "+id];
 var mode=seat.cockpitMode;
 if(mode!=="open"&&mode!=="windowed"&&mode!=="none")errs.push("cockpitMode missing/invalid: "+mode);
 if(mode==="none")return errs; /* nothing else is required of a none row */
 function num(v){return typeof v==="number"&&isFinite(v);}
 if(!num(seat.seatX)||!num(seat.seatY))errs.push("seatX/seatY not numeric");
 if(!num(seat.driverScale)||seat.driverScale<=0)errs.push("driverScale not a positive number");
 if(seat.figure!==undefined&&!FIGURES[seat.figure])errs.push("figure variant unknown: "+seat.figure);
 if(seat.rotation!==undefined&&!num(seat.rotation))errs.push("rotation not a number: "+seat.rotation);
 if(!Array.isArray(seat.cabinClip)||seat.cabinClip.length<3)errs.push("VAL-12: cabinClip needs >= 3 points");
 else seat.cabinClip.forEach(function(p,i){ if(!Array.isArray(p)||p.length<2||!num(p[0])||!num(p[1]))errs.push("VAL-12: cabinClip["+i+"] not a numeric [x,y]"); });
 /* VAL-11: wheel tuples + axle span */
 if(!wheelEntry||!Array.isArray(wheelEntry.w))errs.push("VAL-11: wheel DATA missing for "+id);
 else{
  var xs=[],bad=false;
  wheelEntry.w.forEach(function(t,i){
   if(!Array.isArray(t)||t.length<4||!num(t[0])||!num(t[1])||!num(t[2])||!num(t[3])){ bad=true; errs.push("VAL-11: wheel tuple "+i+" for "+id+" missing/invalid — no fallback allowed"); }
   else xs.push(t[0]);
  });
  if(!bad){
   if(!xs.length){
    /* Amendment 3 (AR-C2, Dec 28 2026): wheel-less vehicles (wheel DATA d:"none", w:[] — the boats) have no axle span. A fitted row for one passes ONLY with a measured bodyBounds hull span {aftX, foreX} AND a recorded seatException, with seatX inside the hull span; missing either keeps the original FAIL. No silent fallback. */
    var bb=seat.bodyBounds, ex3=seat.seatException;
    if(!bb||!num(bb.aftX)||!num(bb.foreX))errs.push("VAL-11: "+id+" has no wheel tuples — no axle span exists");
    else if(!ex3||!ex3.reason||!ex3.approvedBy)errs.push("VAL-11 Amendment 3: wheel-less "+id+" needs a recorded seatException for its hull-span row");
    else if(num(seat.seatX)&&(seat.seatX<Math.min(bb.aftX,bb.foreX)||seat.seatX>Math.max(bb.aftX,bb.foreX)))errs.push("VAL-11 Amendment 3: seatX "+seat.seatX+" for "+id+" is outside the measured hull span ["+bb.aftX+","+bb.foreX+"]");
   }
   else{
    var lo,hi;
    if(xs.length===1){
     /* Amendment 1 (single-axle): the aft bound comes from the measured
        bodyBounds register field; missing field = FAIL. */
     if(!seat.bodyBounds||!num(seat.bodyBounds.aftX))errs.push("VAL-11 Amendment 1: single-axle "+id+" has no measured bodyBounds.aftX");
     else{ lo=Math.min(xs[0],seat.bodyBounds.aftX); hi=Math.max(xs[0],seat.bodyBounds.aftX); }
    }else{ lo=Math.min.apply(null,xs); hi=Math.max.apply(null,xs); }
    if(lo!==undefined&&num(seat.seatX)&&(seat.seatX<lo||seat.seatX>hi)){
     /* Amendment 2: out-of-span seat passes ONLY with a recorded exception */
     var ex=seat.seatException;
     if(!ex||!ex.reason||!ex.approvedBy)errs.push("VAL-11: seatX "+seat.seatX+" for "+id+" is outside the axle span ["+lo.toFixed(3)+","+hi.toFixed(3)+"] with no recorded seatException");
    }
   }
  }
 }
 /* VAL-12: roof law per mode */
 if(mode==="open"){
  if(seat.roofYAtSeat!==null)errs.push("VAL-12: open car "+id+" must carry roofYAtSeat: null (explicit)");
 }else if(mode==="windowed"){
  if(!num(seat.roofYAtSeat))errs.push("VAL-12: windowed car "+id+" needs a numeric roofYAtSeat");
  else if(num(seat.seatY)&&num(seat.driverScale)){
   var _fig=figOf(seat), crownY=seat.seatY-(_fig?_fig.normH:NORM_H)*seat.driverScale;
   if(crownY<seat.roofYAtSeat)errs.push("VAL-12: "+id+" helmet crown "+crownY.toFixed(3)+" pierces roofYAtSeat "+seat.roofYAtSeat);
  }
  if(!num(seat.driverAlpha))errs.push("VAL-12: windowed car "+id+" needs driverAlpha in ["+ALPHA_MIN+".."+ALPHA_MAX+"]");
  else if(seat.driverAlpha<ALPHA_MIN||seat.driverAlpha>ALPHA_MAX)errs.push("VAL-12: "+id+" driverAlpha "+seat.driverAlpha+" outside the locked band ["+ALPHA_MIN+".."+ALPHA_MAX+"]");
 }
 return errs;
}
function validateAll(data){
 var out={};
 Object.keys(SEATS).forEach(function(id){ out[id]=validate(id,SEATS[id],data?data[id]:null); });
 return out;
}

/* ---------- shipped draw path ----------
   Same local frame as wheels.js drawCar: the sprite's box maps to the
   rect (-w/2, -h, w, h); a sprite fraction f maps through the box
   exactly as the wheel tuples do. Callers invoke this INSIDE whatever
   transform the body itself is under (parked: identity; moving: the
   chassis pitch/squat transform), so the driver rides the chassis. */
var _imgs={};
function ensureImg(key){
 key=key||"v1";
 if(_imgs[key])return _imgs[key].img;
 var fig=FIGURES[key]; if(!fig)return null;
 var rec={img:new Image(),ready:false};
 rec.img.onload=function(){rec.ready=true;};
 rec.img.onerror=function(){rec.ready=false;};
 rec.img.src=fig.src;
 _imgs[key]=rec;
 return rec.img;
}
function allReady(){
 return Object.keys(FIGURES).every(function(k){ return _imgs[k]&&_imgs[k].ready; });
}
function draw(g,car,w,h,box){
 var seat=car&&SEATS[car.id];
 if(!seat||seat.cockpitMode==="none")return false;
 var fig=figOf(seat); if(!fig)return false;
 var key=seat.figure||"v1";
 ensureImg(key);
 var rec=_imgs[key]; if(!rec||!rec.ready)return false;
 var bw=Math.max(.01,box[2]-box[0]),bh=Math.max(.01,box[3]-box[1]);
 function LX(fx){return -w/2+(fx-box[0])/bw*w;}
 function LY(fy){return -h+(fy-box[1])/bh*h;}
 var cH=seat.driverScale/bh*h;   /* canvas height in local px */
 var cW=cH*fig.aspect;           /* the canvas keeps its true aspect — the figure is never distorted */
 var dx=LX(seat.seatX)-fig.pivot[0]*cW, dy=LY(seat.seatY)-fig.pivot[1]*cH; /* the figure's pelvis pivot on the seat pin */
 g.save();
 g.beginPath();
 seat.cabinClip.forEach(function(p,i){ var x=LX(p[0]),y=LY(p[1]); if(i===0)g.moveTo(x,y); else g.lineTo(x,y); });
 g.closePath(); g.clip();
 if(seat.cockpitMode==="windowed")g.globalAlpha=seat.driverAlpha;
 /* v10000 ROUND 6 ROTATION FIELD (coordinator-approved enabling change): an OPTIONAL
    per-row seat.rotation (degrees, solver convention — the contact/H-point passes'
    own xform matrix in y-down sprite space, which is exactly Canvas rotate()) tilts
    the figure about its pelvis pivot on the seat pin. Rows without the field take
    the plain drawImage below — byte-identical behaviour to v9999. */
 if(seat.rotation){ g.translate(LX(seat.seatX),LY(seat.seatY)); g.rotate(seat.rotation*Math.PI/180); g.drawImage(rec.img,-fig.pivot[0]*cW,-fig.pivot[1]*cH,cW,cH); }
 else g.drawImage(rec.img,dx,dy,cW,cH);
 g.restore();
 if(typeof window!=="undefined")window.__driverDrawn={car:car.id,mode:seat.cockpitMode,figure:key,alpha:seat.cockpitMode==="windowed"?seat.driverAlpha:1};
 return true;
}

if(typeof window!=="undefined")window.SpoolDrivers={SEATS:SEATS,SRC:SRC,FIGURES:FIGURES,NORM_H:NORM_H,ALPHA_MIN:ALPHA_MIN,ALPHA_MAX:ALPHA_MAX,validate:validate,validateAll:validateAll,draw:draw,ensureImg:ensureImg,allReady:allReady,ready:function(){return !!(_imgs.v1&&_imgs.v1.ready);}};
if(typeof module!=="undefined"&&module.exports)module.exports={SEATS:SEATS,FIGURES:FIGURES,validate:validate,validateAll:validateAll,NORM_H:NORM_H};
})();
