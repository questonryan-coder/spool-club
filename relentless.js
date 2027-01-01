/* ================= RELENTLESS ONE WHEEL SYSTEM — FLEET ROLLOUT (Dec 30, 2026)
   Owner-adopted architecture (SPOOL-JANUARY-2027-OPERATING-PLAN, "ONE
   WHEEL SYSTEM" + "RELENTLESS WHEEL LINE"): the wheel is not part of the
   car's picture. Each vehicle DECLARES its axles — hub centre + tire
   radius per axle, measured once from the master side art at master
   resolution — and ONE parametric renderer draws every wheel from those
   declarations in every view. Designs are re-DRAWN from parameters at
   each size, never stretched bitmaps. Rotation is strictly omega = v/r
   per axle (the _wmDiscs slip model, unchanged): driven wheels turn at
   v*(1+slip) with the launch burst ceiling; non-driven at road speed.

   Pilot (Dec 29) proved the system on five vehicles. This rollout
   (Dec 30) extends declarations fleet-wide: every DECL below was
   measured by the census instruments (tire silhouette fit / hub-cap +
   lug-ring fit / radius-at-hub) and then proofed wheel-by-wheel on
   overlays against the master art (diag/overlay-sheet-01..16 +
   correction rounds); 72 wheels were corrected to the candidate the
   overlay proved and 9 more in two further rounds. Census record:
   diag/rollout-census.json. A car is ACTIVE by default only when its
   DECL carries v:1, which is granted per car after BOTH rollout
   verifications pass (in-race at phone width + staging close-up);
   ?relentless= / localStorage remain test overrides. With no DECL or
   no v:1, wheels.js falls through to _wmDiscs exactly as before.
   Maglev Needle is the fleet's ONE deliberate no-wheel exception
   (design 'none', owner ruling). Snowmobile is wheel-converted by
   design and carries a flagship declaration (owner ruling).
   Cars with no DECL — r34, amggt, cosmo (one hub each no instrument
   could measure inside tolerance) and lightningbolt (faired
   streamliner wheels, hubs hidden/ambiguous; legacy draws it no
   discs) — stay on the legacy path and are named in the rollout
   report for the Best-Version/Replacement track. Ack Attack declares
   only its front wheel: its rear is faired into the tail and legacy
   DATA likewise carries only the front.
   v10046 AMENDMENT (Jan 1, 2027, owner wheel fix): r34, amggt and
   cosmo now carry measured v:1 DECLs (rim-lip + tire-edge radial fit,
   overlay-verified — see the DECL entries) and draw on the canary;
   lightningbolt alone stays legacy, by its faired design.
   v10048 AMENDMENT (Jan 1, 2027, owner: "Wheels need more depth,
   they seem cartoonish, make them real."): the flatness mechanism was
   that every surface was one flat fill or a rotationally-symmetric
   radial gradient, the flagship spokes were uniform-fill trapezoids
   with no facet, no cast shadow and no brake disc behind them, and
   the tire was a static gradient disc — nothing answered to a light
   source, so the eye read paper cutouts. The renderer now models
   light, palette law unchanged (matte black mass, copper marker +
   one machined edge; the v10046 marker/echo guards stand): a fixed
   world-space dish light the wheel turns UNDER, spokes shaded by
   their live world angle (the specular sweep travels with rotation),
   split spoke facets with cast shadows, a drilled brake disc behind
   the flagship spokes (bolted to the hub — it turns with the wheel;
   the caliper does not), tire sidewall structure + tread ticks that
   rotate with the tire, and a soft contact shadow at the ground
   line. Depth is light and shadow only — no palette brightening.
   v10049 AMENDMENT (Jan 1, 2027, owner: "Why are there still wheels
   ontop of wheels?" — on the v10048 in-race proof): the v10046 echo
   caps did NOT cure the class. A capped copy is still a copy of the
   WHOLE face — disc and hardware ring are full circles, circles are
   rotationally symmetric, so 3-4 copies land exactly on each other,
   their alphas sum, and the "smear" composites into a second complete
   wheel over the true one. The copies mechanism is REMOVED, not
   re-capped: the speed read is now a structureless annular smear
   inside the spoke band (see _smear) plus the v10048 motion cues
   (tread ticks, specular sweep). One wheel per corner at any speed;
   the copper marker still exists only on the true copy (c===0).
   v10050 AMENDMENT (Jan 1, 2027, owner ruling): the flagship face on
   Love Letter (nissanz) is now AUTHORED ART, not drawn shapes — two
   registered layers cut from the owner's approved wheel master.
   His mechanics ruling, verbatim: "the break disc does not rotate
   or anything on or behind it. Only wheel and tire rotate." So the
   draw order is: the disc layer (disc + backing) drawn UNROTATED,
   the caliper fixed over it, then the wheel+tire sprite rotated by
   th, then the scene light. The sprite branch is gated to
   design==='flagship' && car.id==='nissanz' && !far (threaded via
   opts.sprite from discs()/drawParked()); every other car and the
   far side stay on the procedural renderer, which also remains the
   fallback until both sprite layers have loaded — no frame breaks. */
window.SpoolRelentless=(function(){
"use strict";
/* DECL: hub = [fx, fy] fractions of the master sprite; r = tire radius
   as a fraction of master sprite WIDTH (r_px = r * iw). master = [iw, ih]
   of the side art the declaration was measured on. Order follows the
   wheels.js DATA order (idx 0 = rear for rwd). drive mirrors DATA.d. */
var DECL={
/* biturbo: hub = hub-cap Hough (cap+lug agree on #1); radius = census
    ray rule at the FIXED hub (diag/relentless-hubfit2.json). The
    tire-silhouette full fit is rejected for this car: its centres sit
    27-30px above the cap centres (arch/sill latch, the f488 class). */
 biturbo:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1084],axles:[
   {hub:[0.187750,0.793542],r:0.062857},
   {hub:[0.758500,0.787269],r:0.069929}],v:1},
 gto288:{design:'flagship',drive:'rwd',track:0.10,master:[2800,938],v:1,axles:[
   {hub:[0.204786,0.765778],r:0.072171},
   {hub:[0.762996,0.739606],r:0.076014}]},
 p959:{design:'flagship',drive:'awd',track:0.10,master:[2800,926],v:1,axles:[
   {hub:[0.213582,0.685972],r:0.090375},
   {hub:[0.802082,0.695691],r:0.085668}]},
 f40:{design:'flagship',drive:'rwd',track:0.10,master:[2800,784],v:1,axles:[
   {hub:[0.196786,0.693878],r:0.078886},
   {hub:[0.774179,0.664579],r:0.082907}]},
 callaway:{design:'flagship',drive:'rwd',track:0.10,master:[2800,821],v:1,axles:[
   {hub:[0.214643,0.721072],r:0.073986},
   {hub:[0.784429,0.715713],r:0.066471}]},
 xj220:{design:'flagship',drive:'rwd',track:0.10,master:[2800,749],v:1,axles:[
   {hub:[0.203911,0.696288],r:0.074018},
   {hub:[0.786707,0.691629],r:0.073986}]},
 r32:{design:'flagship',drive:'awd',track:0.10,master:[2800,870],v:1,axles:[
   {hub:[0.209925,0.728609],r:0.081750},
   {hub:[0.798571,0.747126],r:0.074307}]},
 r33:{design:'flagship',drive:'awd',track:0.10,master:[2800,846],v:1,axles:[
   {hub:[0.207393,0.754137],r:0.071607},
   {hub:[0.812000,0.760402],r:0.073250}]},
 supra:{design:'flagship',drive:'rwd',track:0.10,master:[2800,848],v:1,axles:[
   {hub:[0.211375,0.702889],r:0.086068},
   {hub:[0.815036,0.713325],r:0.080082}]},
 rx7:{design:'flagship',drive:'rwd',track:0.10,master:[2800,808],v:1,axles:[
   {hub:[0.198357,0.771658],r:0.065500},
   {hub:[0.825907,0.712946],r:0.082904}]},
 z32:{design:'flagship',drive:'rwd',track:0.10,master:[2800,826],v:1,axles:[
   {hub:[0.213357,0.764044],r:0.074186},
   {hub:[0.791429,0.671913],r:0.083929}]},
 gto3000:{design:'flagship',drive:'awd',track:0.10,master:[2800,833],v:1,axles:[
   {hub:[0.210714,0.706363],r:0.083836},
   {hub:[0.783571,0.704682],r:0.083668}]},
 p993:{design:'flagship',drive:'awd',track:0.10,master:[2800,876],v:1,axles:[
   {hub:[0.229179,0.755114],r:0.074396},
   {hub:[0.788239,0.716473],r:0.083807}]},
 p996:{design:'flagship',drive:'awd',track:0.10,master:[2800,910],v:1,axles:[
   {hub:[0.205357,0.745385],r:0.066700},
   {hub:[0.747543,0.771846],r:0.069911}]},
 f488:{design:'flagship',drive:'rwd',track:0.10,master:[2800,776],v:1,axles:[
   {hub:[0.172500,0.700387],r:0.072357},
   {hub:[0.767954,0.640052],r:0.072643}]},
 rs6:{design:'flagship',drive:'awd',track:0.10,master:[2800,923],v:1,axles:[
   {hub:[0.205093,0.734464],r:0.083800},
   {hub:[0.833293,0.711831],r:0.086671}]},
 m4:{design:'flagship',drive:'awd',track:0.10,master:[2800,893],v:1,axles:[
   {hub:[0.203571,0.784434],r:0.074143},
   {hub:[0.827857,0.768421],r:0.076321}]},
 bentley:{design:'flagship',drive:'awd',track:0.10,master:[2800,840],v:1,axles:[
   {hub:[0.210929,0.678619],r:0.077429},
   {hub:[0.829257,0.669440],r:0.091246}]},
 r35:{design:'flagship',drive:'awd',track:0.10,master:[2800,920],v:1,axles:[
   {hub:[0.186607,0.698207],r:0.084604},
   {hub:[0.801543,0.690826],r:0.084846}]},
 turbos992:{design:'flagship',drive:'awd',track:0.10,master:[2800,886],v:1,axles:[
   {hub:[0.211821,0.737472],r:0.082025},
   {hub:[0.798164,0.696953],r:0.084464}]},
 m720:{design:'flagship',drive:'rwd',track:0.10,master:[2800,934],v:1,axles:[
   {hub:[0.165657,0.722484],r:0.089754},
   {hub:[0.761214,0.578372],r:0.074739}]},
 fordgt:{design:'flagship',drive:'rwd',track:0.10,master:[2800,720],v:1,axles:[
   {hub:[0.185689,0.721194],r:0.075768},
   {hub:[0.783893,0.686111],r:0.075132}]},
 overboost:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1000],v:1,axles:[
   {hub:[0.225179,0.742600],r:0.070643},
   {hub:[0.781086,0.758520],r:0.065596}]},
 nissanz:{design:'flagship',drive:'rwd',track:0.10,master:[2800,904],v:1,axles:[
   {hub:[0.189286,0.792810],r:0.066143},
   {hub:[0.807143,0.776438],r:0.075393}]},
 /* v10046 OWNER WHEEL FIX (Jan 1, 2027): the last three live cars still
    on the legacy art-crop path get measured DECLs and join the canary —
    hubs/radii fitted on the shipped art by rim-lip + tire-edge radial
    fit and verified on overlays (centre marker in the bore, tire circle
    hugging the art tire). r34 rear (557,778) R195.4 / front (2268,776)
    R195.6 on 2800x1010; amggt rear (541,778) R254 / front (2310,767)
    R243.6 on 2800x1033; cosmo rear (613,593) R189.2 / front (2250,590)
    R187.1 on 2800x787. lightningbolt stays legacy BY DESIGN (faired
    streamliner, hubs hidden, legacy draws it no discs). */
 r34:{design:'flagship',drive:'awd',track:0.10,master:[2800,1010],v:1,axles:[
   {hub:[0.198929,0.770297],r:0.069786},
   {hub:[0.810000,0.768317],r:0.069857}]},
 amggt:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1033],v:1,axles:[
   {hub:[0.193214,0.753147],r:0.090714},
   {hub:[0.825000,0.742498],r:0.087000}]},
 cosmo:{design:'flagship',drive:'rwd',track:0.10,master:[2800,787],v:1,axles:[
   {hub:[0.218929,0.753494],r:0.067571},
   {hub:[0.803571,0.749682],r:0.066821}]},
 raptor:{design:'beadlock',drive:'awd',track:0.10,master:[2800,998],v:1,axles:[
   {hub:[0.201107,0.728056],r:0.079389},
   {hub:[0.836071,0.688377],r:0.090357}]},
 dustverdict:{design:'beadlock',drive:'awd',track:0.10,master:[2800,1064],v:1,axles:[
   {hub:[0.248571,0.719925],r:0.085436},
   {hub:[0.785714,0.748120],r:0.080800}]},
 sf90:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,750],v:1,axles:[
   {hub:[0.178107,0.736000],r:0.062357},
   {hub:[0.770964,0.740267],r:0.062107}]},
 m5g90:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,858],v:1,axles:[
   {hub:[0.180000,0.772727],r:0.057775},
   {hub:[0.825111,0.741935],r:0.077229}]},
 p1:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,766],v:1,axles:[
   {hub:[0.170036,0.669843],r:0.070714},
   {hub:[0.781925,0.635483],r:0.086846}]},
 stagea:{design:'flagship',drive:'awd',track:0.10,master:[2800,949],v:1,axles:[
   {hub:[0.224539,0.765753],r:0.069871},
   {hub:[0.824229,0.756185],r:0.069586}]},
 legacyb4:{design:'flagship',drive:'awd',track:0.10,master:[2800,900],v:1,axles:[
   {hub:[0.220611,0.742078],r:0.069321},
   {hub:[0.796211,0.740789],r:0.070071}]},
 alpina:{design:'flagship',drive:'rwd',track:0.10,master:[2800,876],v:1,axles:[
   {hub:[0.215532,0.743721],r:0.076264},
   {hub:[0.814300,0.742055],r:0.076818}]},
 vector:{design:'flagship',drive:'rwd',track:0.10,master:[2800,738],v:1,axles:[
   {hub:[0.195668,0.662886],r:0.074000},
   {hub:[0.775411,0.729783],r:0.065629}]},
 soarer:{design:'flagship',drive:'rwd',track:0.10,master:[2800,884],v:1,axles:[
   {hub:[0.216429,0.766968],r:0.068929},
   {hub:[0.809271,0.729615],r:0.081811}]},
/* sl65 (Silk Hammer, the convicted close-up case): hub = hub-cap /
    lug-ring fit on the CURRENT sprite bytes (bisect SS7 instrument —
    tire-arc fits do not survive this sprite's bottom-cropping and
    painted-opaque wheel wells). Rear: cap (608,1005) + lug ring
    (607.2,1003.1) agree; R 250 stands (no surviving instrument
    contradicts it). Front: cap Hough (2258,1012); R 244 = halo-lane
    ray fit 243.8 + the bisect's owner-frame inference (~4% over the
    convicted DATA 235). DATA centres (600,975)/(2290,985) are rejected:
    both sit on lug bolts, 0.12-0.17R off the cap centres. */
 sl65:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1050],axles:[
   {hub:[0.217000,0.956190],r:0.089286},
   {hub:[0.806429,0.963810],r:0.087143}],v:1},
 f8:{design:'flagship',drive:'rwd',track:0.10,master:[2800,768],v:1,axles:[
   {hub:[0.181000,0.690625],r:0.074321},
   {hub:[0.774000,0.687630],r:0.074321}]},
 mc20:{design:'flagship',drive:'rwd',track:0.10,master:[2800,843],v:1,axles:[
   {hub:[0.162479,0.644460],r:0.086250},
   {hub:[0.796854,0.670664],r:0.073929}]},
 giulia:{design:'flagship',drive:'rwd',track:0.10,master:[2800,915],v:1,axles:[
   {hub:[0.197521,0.769137],r:0.073343},
   {hub:[0.835500,0.762142],r:0.076443}]},
 dbs:{design:'flagship',drive:'rwd',track:0.10,master:[2800,847],v:1,axles:[
   {hub:[0.176375,0.676033],r:0.087393},
   {hub:[0.815664,0.688111],r:0.074429}]},
 p997:{design:'flagship',drive:'awd',track:0.10,master:[2800,848],v:1,axles:[
   {hub:[0.217464,0.767099],r:0.072268},
   {hub:[0.769814,0.705106],r:0.079071}]},
 s8:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,891],v:1,axles:[
   {hub:[0.214964,0.729405],r:0.073618},
   {hub:[0.823954,0.680359],r:0.075000}]},
 jesko:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1035],v:1,axles:[
   {hub:[0.192143,0.946860],r:0.089286},
   {hub:[0.796786,0.957488],r:0.083929}]},
 venomf5:{design:'flagship',drive:'rwd',track:0.10,master:[2800,945],v:1,axles:[
   {hub:[0.161429,0.737566],r:0.081071},
   {hub:[0.803571,0.719577],r:0.080357}]},
 wagoneer:{design:'flagship',drive:'awd',track:0.10,master:[2800,1206],v:1,axles:[
   {hub:[0.214793,0.840539],r:0.085361},
   {hub:[0.819311,0.832471],r:0.078714}]},
 ct6v:{design:'flagship',drive:'rwd',track:0.10,master:[2800,886],v:1,axles:[
   {hub:[0.211786,0.743792],r:0.071429},
   {hub:[0.839936,0.696275],r:0.080393}]},
 sho:{design:'flagship',drive:'awd',track:0.10,master:[2800,868],v:1,axles:[
   {hub:[0.224596,0.797730],r:0.076236},
   {hub:[0.803429,0.765323],r:0.072000}]},
 skyline2027:{design:'flagship',drive:'rwd',track:0.10,master:[2800,814],v:1,axles:[
   {hub:[0.213093,0.833636],r:0.076575},
   {hub:[0.812500,0.808354],r:0.085714}]},
 saleens7tt:{design:'flagship',drive:'rwd',track:0.10,master:[2800,767],v:1,axles:[
   {hub:[0.197857,0.748370],r:0.064643},
   {hub:[0.801786,0.753585],r:0.061786}]},
 zr1xv4e:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,682],v:1,axles:[
   {hub:[0.215921,0.655220],r:0.080543},
   {hub:[0.784186,0.677111],r:0.072118}]},
 jeskov4e:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,672],v:1,axles:[
   {hub:[0.161400,0.690982],r:0.079950},
   {hub:[0.723714,0.729018],r:0.064679}]},
 hazardcrx:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,958],v:1,axles:[
   {hub:[0.187482,0.758100],r:0.078393},
   {hub:[0.770993,0.717390],r:0.085657}]},
 phantom:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,642],v:1,axles:[
   {hub:[0.199857,0.740966],r:0.060964},
   {hub:[0.783868,0.766542],r:0.061571}]},
 crxdrag:{design:'aerodisc',drive:'awd',track:0.10,master:[2800,868],v:1,axles:[
   {hub:[0.234143,0.731336],r:0.080236},
   {hub:[0.814271,0.700415],r:0.082843}]},
 stormarc:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,720],v:1,axles:[
   {hub:[0.201400,0.603069],r:0.074679},
   {hub:[0.787254,0.634403],r:0.080211}]},
 carbonwraith:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,660],v:1,axles:[
   {hub:[0.196714,0.600000],r:0.072861},
   {hub:[0.780157,0.663909],r:0.073982}]},
 nightforge:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,778],v:1,axles:[
   {hub:[0.162500,0.658098],r:0.099632},
   {hub:[0.789536,0.685347],r:0.071714}]},
 bandit1216:{design:'spoked',drive:'rwd',track:0.06,master:[1400,747],axles:[
   {hub:[0.134357,0.744310],r:0.131643},
   {hub:[0.873357,0.766734],r:0.122857}],v:1},
 salvanoscbx:{design:'spoked',drive:'rwd',track:0.06,master:[1400,664],v:1,axles:[
   {hub:[0.129464,0.741777],r:0.123229},
   {hub:[0.888543,0.770858],r:0.106957}]},
 hassserafini:{design:'spoked',drive:'rwd',track:0.06,master:[1400,645],v:1,axles:[
   {hub:[0.136071,0.723721],r:0.129514},
   {hub:[0.883421,0.752992],r:0.113486}]},
 twinfang:{design:'spoked',drive:'rwd',track:0.06,master:[1400,569],v:1,axles:[
   {hub:[0.170479,0.688489],r:0.122943},
   {hub:[0.899907,0.757821],r:0.096121}]},
 podroller:{design:'beadlock',drive:'awd',track:0.06,master:[1400,608],v:1,axles:[
   {hub:[0.141986,0.670296],r:0.140493},
   {hub:[0.861729,0.683602],r:0.134879}]},
 crimsoncapsule:{design:'spoked',drive:'awd',track:0.06,master:[1400,559],v:1,axles:[
   {hub:[0.130343,0.668658],r:0.111357},
   {hub:[0.879307,0.700733],r:0.104786}]},
 lumentrail:{design:'spoked',drive:'rwd',track:0.06,master:[1400,570],v:1,axles:[
   {hub:[0.139707,0.649035],r:0.139021},
   {hub:[0.866843,0.666000],r:0.130450}]},
 sonicpursuit:{design:'spoked',drive:'rwd',track:0.06,master:[1400,786],v:1,axles:[
   {hub:[0.147621,0.736908],r:0.144521},
   {hub:[0.862293,0.757430],r:0.133529}]},
 ackattack:{design:'flagship',drive:'rwd',track:0.06,master:[2800,634],v:1,axles:[
   {hub:[0.789450,0.792334],r:0.060911}]},
 stackrig:{design:'beadlock',drive:'awd',track:0.10,master:[2800,1250],v:1,axles:[
   {hub:[0.121643,0.876960],r:0.058850},
   {hub:[0.258929,0.851200],r:0.067164},
   {hub:[0.750750,0.836560],r:0.069668}]},
 chromerig:{design:'beadlock',drive:'awd',track:0.10,master:[1400,644],v:1,axles:[
   {hub:[0.078950,0.861335],r:0.063829},
   {hub:[0.212893,0.865807],r:0.061700},
   {hub:[0.787264,0.870590],r:0.059929}]},
 nightscanner:{design:'flagship',drive:'rwd',track:0.10,master:[2800,732],v:1,axles:[
   {hub:[0.149821,0.679918],r:0.089964},
   {hub:[0.675321,0.726639],r:0.068661}]},
 dawnscanner:{design:'flagship',drive:'rwd',track:0.10,master:[2800,706],v:1,axles:[
   {hub:[0.134643,0.741643],r:0.066732},
   {hub:[0.682643,0.759915],r:0.078125}]},
 superkart:{design:'kart',drive:'rwd',track:0.08,master:[1400,424],axles:[
   {hub:[0.157500,0.696462],r:0.086714},
   {hub:[0.770786,0.739387],r:0.075500}],v:1},
 blendzall:{design:'kart',drive:'rwd',track:0.08,master:[1400,453],v:1,axles:[
   {hub:[0.228550,0.743885],r:0.078564},
   {hub:[0.797221,0.792914],r:0.063657}]},
 jetkart:{design:'kart',drive:'rwd',track:0.08,master:[1400,431],v:1,axles:[
   {hub:[0.143821,0.691810],r:0.090943},
   {hub:[0.764564,0.751926],r:0.072771}]},
 voltkart:{design:'aerodisc',drive:'rwd',track:0.10,master:[1400,389],v:1,axles:[
   {hub:[0.181393,0.686787],r:0.082079},
   {hub:[0.740593,0.750771],r:0.062950}]},
 nitromonster:{design:'flagship',drive:'rwd',track:0.10,master:[2800,525],v:1,axles:[
   {hub:[0.119107,0.508952],r:0.087107},
   {hub:[0.960107,0.734667],r:0.032779}]},
 nitroqueen:{design:'flagship',drive:'rwd',track:0.10,master:[2800,571],v:1,axles:[
   {hub:[0.093107,0.623643],r:0.072196},
   {hub:[0.905718,0.754764],r:0.036596}]},
 crushking:{design:'beadlock',drive:'awd',track:0.10,master:[1400,692],axles:[
   {hub:[0.178571,0.716040],r:0.137786},
   {hub:[0.845643,0.723699],r:0.134357}],v:1},
 mudking:{design:'beadlock',drive:'awd',track:0.10,master:[1400,697],v:1,axles:[
   {hub:[0.189929,0.686657],r:0.150143},
   {hub:[0.846607,0.726370],r:0.133221}]},
 apexformula:{design:'aerodisc',drive:'rwd',track:0.10,master:[2800,686],v:1,axles:[
   {hub:[0.147000,0.668950],r:0.074643},
   {hub:[0.781004,0.663294],r:0.076918}]},
 indyapex:{design:'flagship',drive:'rwd',track:0.10,master:[2800,686],v:1,axles:[
   {hub:[0.149768,0.645889],r:0.080871},
   {hub:[0.780982,0.655685],r:0.078807}]},
 snowkart:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1104],v:1,axles:[
   {hub:[0.207693,0.742627],r:0.086896},
   {hub:[0.778214,0.778170],r:0.075904}]},
 mowmonster:{design:'beadlock',drive:'rwd',track:0.10,master:[1896,1053],v:1,axles:[
   {hub:[0.158281,0.769421],r:0.135301},
   {hub:[0.912758,0.876676],r:0.065981}]},
 stoolracer:{design:'kart',drive:'rwd',track:0.08,master:[1397,1803],v:1,axles:[
   {hub:[0.194717,0.891864],r:0.138067},
   {hub:[0.911324,0.918813],r:0.087838}]},
 dunereins:{design:'spoked',drive:'rwd',track:0.10,master:[2800,1217],v:1,axles:[
   {hub:[0.879189,0.733846],r:0.111396}]},
 saltreins:{design:'spoked',drive:'rwd',track:0.10,master:[2800,1231],v:1,axles:[
   {hub:[0.839914,0.802665],r:0.082486}]},
 sonicneedle:{design:'kart',drive:'rwd',track:0.08,master:[2800,1012],v:1,axles:[
   {hub:[0.147714,0.956423],r:0.012214},
   {hub:[0.143250,0.956225],r:0.015071},
   {hub:[0.214286,0.965218],r:0.012214},
   {hub:[0.499679,0.963143],r:0.015496},
   {hub:[0.532500,0.964229],r:0.016082},
   {hub:[0.532500,0.964229],r:0.016082}]},
 machneedle:{design:'kart',drive:'rwd',track:0.08,master:[2800,831],v:1,axles:[
   {hub:[0.220879,0.725836],r:0.016186},
   {hub:[0.261189,0.719976],r:0.017300},
   {hub:[0.298964,0.717245],r:0.016554},
   {hub:[0.584393,0.690614],r:0.015286},
   {hub:[0.628929,0.695307],r:0.014214},
   {hub:[0.661571,0.690734],r:0.014214}]},
 maglevneedle:{design:'none',drive:'none',track:0,master:[2800,528],axles:[],v:1},
 roadster2:{design:'aerodisc',drive:'awd',track:0.10,master:[2910,805],v:1,axles:[
   {hub:[0.221457,0.705143],r:0.068065},
   {hub:[0.800825,0.742236],r:0.082474}]},
 flatline:{design:'flagship',drive:'rwd',track:0.10,master:[2800,846],v:1,axles:[
   {hub:[0.274643,0.742317],r:0.067857},
   {hub:[0.733571,0.737588],r:0.066429}]}
};
var COPPER='#c47b3a', GUN='#26282c', GUN2='#3a3d42', POL='#d7dbe0', POL2='#9aa1a9', TIRE='#17181a', TIRE2='#232427';
/* ---------- v10048 depth kit: modeled light, shared by all designs ----------
   _LA = the scene light direction (canvas radians; -2.25 = upper-left).
   _lfAng(ang): light factor 0..1 for a radial element whose drawn
   direction is set by rotate(ang) — spokes/directions pointing at the
   light read lit, pointing away read dark; because ang includes the
   wheel's live rotation th, the shading sweeps as the wheel turns. */
var _LA=-2.25;
function _lfAng(ang){ return 0.5+0.5*Math.sin(_LA-ang); }
function _mix3(a,b,t){ return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')'; }
var _DK=[15,16,19], _MD=[41,43,49], _LT=[84,88,99];
function _shade(t){ t=t<0?0:(t>1?1:t); return t<0.5?_mix3(_DK,_MD,t*2):_mix3(_MD,_LT,(t-0.5)*2); }
/* fixed world-space light clipped to a disc (rIn=0) or a ring: warm
   key from upper-left, fall to shade at the foot. Drawn in the
   UNROTATED frame — the wheel turns under the scene's light. */
function _lightClip(g,rIn,rOut,k){
 k=(k===undefined)?1:k;
 g.save(); g.beginPath(); g.arc(0,0,rOut,0,7); if(rIn>0)g.arc(0,0,rIn,0,7,true); g.clip();
 var lg=g.createLinearGradient(0,-rOut,0,rOut);
 lg.addColorStop(0,'rgba(255,246,226,'+(0.13*k).toFixed(3)+')'); lg.addColorStop(0.45,'rgba(255,255,255,0)'); lg.addColorStop(0.8,'rgba(0,0,0,'+(0.14*k).toFixed(3)+')'); lg.addColorStop(1,'rgba(0,0,0,'+(0.28*k).toFixed(3)+')');
 g.fillStyle=lg; g.fillRect(-rOut,-rOut,rOut*2,rOut*2);
 var sg=g.createRadialGradient(-rOut*0.36,-rOut*0.42,rOut*0.04,-rOut*0.36,-rOut*0.42,rOut*0.92);
 sg.addColorStop(0,'rgba(255,250,235,'+(0.12*k).toFixed(3)+')'); sg.addColorStop(1,'rgba(255,250,235,0)');
 g.fillStyle=sg; g.fillRect(-rOut,-rOut,rOut*2,rOut*2);
 g.restore();
}
/* soft contact shadow where the tire meets the ground (near wheels
   only — the far side is body-occluded and offset off the line). */
function _contact(g,r){
 g.save(); g.translate(0,r*0.985); g.scale(1,0.14);
 var cg=g.createRadialGradient(0,0,r*0.1,0,0,r*1.04);
 cg.addColorStop(0,'rgba(0,0,0,0.40)'); cg.addColorStop(0.7,'rgba(0,0,0,0.20)'); cg.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=cg; g.beginPath(); g.arc(0,0,r*1.04,0,7); g.fill(); g.restore();
}
/* ---------- v10049 speed read: the structureless smear ----------
   An annular sector INSIDE the spoke band (rIn..rOut of the wheel
   radius), trailing the rotation by spec.arc, filled with a radial
   gradient feathered to nothing at BOTH radial edges and alpha
   stepped down along the arc. It carries no outline, no disc edge,
   no bolts, no spokes and no marker, so it cannot resolve into a
   wheel silhouette — it is the spokes' own long-exposure blur, drawn
   under the one true copy. spec.dir is the sign of the wheel's
   angular travel, so the smear always trails, never leads. */
function _smear(g,r,th,spec,rIn,rOut){
 if(!spec||r<26)return;
 var steps=9, baseA=g.globalAlpha;
 var grad=g.createRadialGradient(0,0,r*rIn,0,0,r*rOut);
 grad.addColorStop(0,'rgba(38,40,46,0)');
 grad.addColorStop(0.30,'rgba(38,40,46,1)');
 grad.addColorStop(0.78,'rgba(38,40,46,1)');
 grad.addColorStop(1,'rgba(38,40,46,0)');
 g.fillStyle=grad;
 g.save(); g.rotate(th);
 for(var i=0;i<steps;i++){
  var t0=i/steps, t1=(i+1)/steps;
  var aA=-spec.dir*spec.arc*t1, aB=-spec.dir*spec.arc*t0;
  g.globalAlpha=baseA*spec.alpha*Math.pow(1-(t0+t1)/2,1.35);
  g.beginPath();
  g.arc(0,0,r*rOut,Math.min(aA,aB),Math.max(aA,aB));
  g.arc(0,0,r*rIn,Math.max(aA,aB),Math.min(aA,aB),true);
  g.closePath(); g.fill();
 }
 g.restore();
}
function _driven(d,idx,n){ if(d==='awd')return true; if(d==='fwd')return n>3?idx>=n-3:idx===n-1; if(d==='rwd')return n>3?idx<3:idx===0; return false; }
function canary(car){
 if(!car||!DECL[car.id])return false;
 try{
  var q=new URLSearchParams(location.search);
  if(q.has('relentless')){ var v=q.get('relentless'); if(v==='1'||v==='all')return true; return v.split(',').indexOf(car.id)>=0; }
  var ls=localStorage.getItem('spool_relentless');
  if(ls){ if(ls==='1'||ls==='all')return true; return ls.split(',').indexOf(car.id)>=0; }
 }catch(e){}
 /* ROLLOUT DEFAULT (Dec 30): with no URL/localStorage override, a car
    is active only when its DECL carries v:1 — set per car after the
    rollout verification (in-race at phone width AND staging close-up)
    passes. Unverified cars fall through to the legacy wheel path. */
 return !!DECL[car.id].v;
}
/* ---------- shared pieces ---------- */
function _tire(g,r,opts){
 var gr=g.createRadialGradient(-r*0.3,-r*0.35,r*0.2,0,0,r);
 gr.addColorStop(0,TIRE2); gr.addColorStop(0.8,TIRE); gr.addColorStop(1,'#0c0c0e');
 g.fillStyle=gr; g.beginPath(); g.arc(0,0,r,0,7); g.fill();
 g.strokeStyle='rgba(255,255,255,0.10)'; g.lineWidth=Math.max(1,r*0.02);
 g.beginPath(); g.arc(0,0,r*0.965,0,7); g.stroke();
 /* v10048: molded sidewall structure — a groove ring, its catch-light
    below it, a lit shoulder roll on the upper-left, and tread ticks
    that rotate WITH the tire (opts.th) so the tire itself shows
    rotation at sizes where the lettering is not drawn. */
 g.strokeStyle='rgba(0,0,0,0.45)'; g.lineWidth=Math.max(1,r*0.018);
 g.beginPath(); g.arc(0,0,r*0.905,0,7); g.stroke();
 g.strokeStyle='rgba(255,255,255,0.055)'; g.lineWidth=Math.max(1,r*0.012);
 g.beginPath(); g.arc(0,0,r*0.878,0,7); g.stroke();
 g.strokeStyle='rgba(255,255,255,0.10)'; g.lineWidth=Math.max(1.2,r*0.028);
 g.beginPath(); g.arc(0,0,r*0.962,Math.PI*1.02,Math.PI*1.5); g.stroke();
 if(opts.th!==undefined&&r>=26){
  g.save(); g.rotate(opts.th); g.lineWidth=Math.max(1,r*0.016); g.strokeStyle='rgba(0,0,0,0.38)';
  for(var ti=0;ti<30;ti++){ var ta=ti/30*Math.PI*2;
   g.beginPath(); g.moveTo(Math.cos(ta)*r*0.972,Math.sin(ta)*r*0.972); g.lineTo(Math.cos(ta)*r*0.998,Math.sin(ta)*r*0.998); g.stroke(); }
  g.restore();
 }
 if(opts.letterR&&r>=opts.letterR){ /* sidewall brand, rides the tire */
  g.save(); g.rotate(opts.th||0);
  g.fillStyle='rgba(230,235,240,0.28)';
  g.font='700 '+Math.max(6,r*0.085)+'px system-ui,sans-serif';
  g.textAlign='center'; g.textBaseline='middle';
  var word='RELENTLESS', arcR=r*0.90, span=Math.min(2.4,word.length*r*0.085/arcR*1.15);
  for(var i=0;i<word.length;i++){ var a=-Math.PI/2-span/2+span*(i/(word.length-1));
   g.save(); g.rotate(a); g.translate(0,-arcR); g.fillText(word[i],0,0); g.restore(); }
  g.restore();
 }
}
function _cap(g,r,far){
 g.fillStyle=far?'#1b1c1f':GUN; g.beginPath(); g.arc(0,0,r*0.15,0,7); g.fill();
 g.strokeStyle=far?'rgba(255,255,255,0.10)':POL2; g.lineWidth=Math.max(1,r*0.016);
 g.beginPath(); g.arc(0,0,r*0.15,0,7); g.stroke();
 if(!far){ g.fillStyle='rgba(255,255,255,0.28)'; g.beginPath(); g.arc(-r*0.05,-r*0.055,r*0.032,0,7); g.fill(); } /* v10048: cap specular dot */
 if(r>=26){ g.fillStyle=far?'rgba(255,255,255,0.25)':'rgba(235,238,242,0.85)';
  g.font='800 '+Math.round(r*0.15)+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText('R',0,r*0.008); }
}
function _caliper(g,r,ang){
 g.save(); g.rotate(ang);
 g.fillStyle='#7e2a22';
 g.beginPath();
 var a0=-0.32,a1=0.32,r0=r*0.34,r1=r*0.52;
 g.arc(0,0,r1,a0,a1); g.arc(0,0,r0,a1,a0,true); g.closePath(); g.fill();
 g.restore();
}
/* ---------- the three designs (+ kart variant of the flagship) ---------- */
function _flagship(g,r,th,far,echo,kart){
 _tire(g,r,{letterR:64,th:th});
 var lipIn=kart?0.66:0.60, lipOut=kart?0.88:0.865;
 /* polished deep-dish lip (static ring: the barrel does not read rotation) */
 var lg=g.createRadialGradient(0,0,r*lipIn,0,0,r*lipOut); /* v10041 MOSTLY-BLACK (owner-passed Dec 31 16:34): matte black is the main color — black spokes/barrel mass, copper markers + ONE machined edge line are the only accents; hub & brake disc stay locked to the hub, the wheel turns as one piece. */
 lg.addColorStop(0,'#101114'); lg.addColorStop(0.55,'#1d1e20'); lg.addColorStop(0.9,'#26282c'); lg.addColorStop(1,'#33363c');
 g.fillStyle=far?'#3c4046':lg; g.beginPath(); g.arc(0,0,r*lipOut,0,7); g.arc(0,0,r*lipIn,0,7,true); g.fill();
 if(!far){ g.strokeStyle=POL2; g.lineWidth=Math.max(1,r*0.016); g.beginPath(); g.arc(0,0,r*(lipOut-0.004),0,7); g.stroke(); } /* the one machined edge line */
 if(!far)_lightClip(g,r*lipIn,r*lipOut); /* v10048: the barrel is a dish — lit at the top, shadowed at the foot */
 var wg=g.createRadialGradient(0,0,r*0.08,0,0,r*lipIn);
 wg.addColorStop(0,'#08090a'); wg.addColorStop(1,'#141518');
 g.fillStyle=far?'#141518':wg; g.beginPath(); g.arc(0,0,r*lipIn,0,7); g.fill(); /* recessed face well */
 if(!kart&&r>=30)_caliper(g,r,-0.9);
 /* v10049: ONE pass — the true copy is the only copy (c is the
    true-copy index; the marker law is written as c===0 guards).
    The smear (when the speed spec is live) is drawn between the
    disc/hardware and the spokes: over the disc, under the spokes. */
 var c=0, a=th;
 g.save(); g.rotate(a);
  /* v10048: drilled brake disc behind the spokes — bolted to the hub,
     so it turns with the wheel (the caliper above does not). */
  var dR=kart?r*0.42:r*0.52;
  if(c===0&&!far){
   var dg=g.createRadialGradient(0,0,r*0.06,0,0,dR);
   dg.addColorStop(0,'#33353a'); dg.addColorStop(0.72,'#24262a'); dg.addColorStop(1,'#17181b');
   g.fillStyle=dg; g.beginPath(); g.arc(0,0,dR,0,7); g.fill();
   g.strokeStyle='rgba(255,255,255,0.05)'; g.lineWidth=Math.max(1,r*0.012);
   g.beginPath(); g.arc(0,0,dR*0.94,0,7); g.stroke();
   if(r>=26){ g.fillStyle='rgba(0,0,0,0.5)';
    for(var dI=0;dI<10;dI++){ var da=dI/10*Math.PI*2;
     g.beginPath(); g.arc(Math.cos(da)*dR*0.78,Math.sin(da)*dR*0.78,Math.max(0.7,r*0.02),0,7); g.fill(); } }
  } else { g.fillStyle=far?'#26272b':'#1a1b1e'; g.beginPath(); g.arc(0,0,dR,0,7); g.fill(); }
  /* two-piece hardware ring */
  var nb=kart?12:20;
  g.fillStyle=far?'#555a61':'#33363c';
  for(var b=0;b<nb;b++){ var ba=b/nb*Math.PI*2;
   g.beginPath(); g.arc(Math.cos(ba)*r*(lipIn+0.035),Math.sin(ba)*r*(lipIn+0.035),Math.max(0.8,r*0.017),0,7); g.fill(); }
  if(c===0&&!far){ g.fillStyle='rgba(255,255,255,0.20)';
   for(var b2=0;b2<nb;b2++){ var ba2=b2/nb*Math.PI*2;
    g.beginPath(); g.arc(Math.cos(ba2)*r*(lipIn+0.035)-r*0.007,Math.sin(ba2)*r*(lipIn+0.035)-r*0.007,Math.max(0.5,r*0.008),0,7); g.fill(); } }
 g.restore();
 if(echo)_smear(g,r,th,echo,0.15,lipIn-0.015);
 g.save(); g.rotate(a);
  /* five spokes, spoke 0 = copper marker. v10048: a cast facet, not a
     cutout — shaded by its live world angle (light sweep travels with
     rotation), split-face with a lit leading facet, and a cast shadow
     on the disc behind it. */
  for(var s=0;s<5;s++){ var sa=s/5*Math.PI*2;
   g.save(); g.rotate(sa);
   var w0=r*0.085, w1=r*0.052, rIn=r*0.13, rOut=r*(lipIn-0.015);
   if(far){
    g.fillStyle=(s===0&&c===0)?COPPER:(far?'#2c2e33':GUN2);
    g.strokeStyle='rgba(255,255,255,0.06)'; g.lineWidth=Math.max(1,r*0.014);
    g.beginPath(); g.moveTo(-w0,rIn); g.lineTo(-w1,rOut); g.lineTo(w1,rOut); g.lineTo(w0,rIn); g.closePath(); g.fill(); g.stroke();
   } else if(c===0){
    var Lf=_lfAng(a+sa), t=0.10+0.74*Lf, cop=(s===0);
    g.save(); g.translate(r*0.016,r*0.024); g.fillStyle='rgba(0,0,0,0.5)';
    g.beginPath(); g.moveTo(-w0,rIn); g.lineTo(-w1,rOut); g.lineTo(w1,rOut); g.lineTo(w0,rIn); g.closePath(); g.fill(); g.restore();
    g.fillStyle=cop?COPPER:_shade(t);
    g.strokeStyle='rgba(255,255,255,0.08)'; g.lineWidth=Math.max(1,r*0.014);
    g.beginPath(); g.moveTo(-w0,rIn); g.lineTo(-w1,rOut); g.lineTo(w1,rOut); g.lineTo(w0,rIn); g.closePath(); g.fill(); g.stroke();
    g.fillStyle=cop?'#9c5f2c':_shade(Math.min(1,t+0.16));
    g.beginPath(); g.moveTo(0,rIn); g.lineTo(-w1,rOut); g.lineTo(0,rOut); g.closePath(); g.fill();
    g.strokeStyle='rgba(255,255,255,'+(0.05+0.16*Lf).toFixed(3)+')'; g.lineWidth=Math.max(1,r*0.012);
    g.beginPath(); g.moveTo(-w0,rIn); g.lineTo(-w1,rOut); g.stroke();
   } else {
    g.fillStyle=_shade(0.10+0.74*_lfAng(a+sa));
    g.beginPath(); g.moveTo(-w0,rIn); g.lineTo(-w1,rOut); g.lineTo(w1,rOut); g.lineTo(w0,rIn); g.closePath(); g.fill();
   }
   g.restore(); }
 g.restore();
 if(!far)_lightClip(g,0,r*lipOut,0.55); /* v10048: scene light over the whole face — the wheel turns under it (kept weak: the face must stay mostly black) */
 _cap(g,r,far);
}
function _beadlock(g,r,th,far,echo){
 _tire(g,r,{letterR:76,th:th});
 /* v10049: the lugs draw ONCE, on the true wheel (c===0) — the old
    echo copies stacked ghost lug rings on the tire. Beadlock takes
    NO smear: its speed read is the ring, windows and lugs rotating
    as one piece, plus the tire's own tread ticks. */
 var c=0;
 g.save(); g.rotate(th);
  /* tread lugs; lug 0 carries the copper marker tint */
  var nl=26;
  for(var l=0;l<nl;l++){ var la=l/nl*Math.PI*2;
   g.save(); g.rotate(la); g.translate(0,-r*0.945);
   g.fillStyle=(l===0&&c===0)?'#8a5a30':(far?'#101114':'#1d1e20');
   g.fillRect(-r*0.075,-r*0.055,r*0.15,r*0.11);
   if(!far){ g.fillStyle='rgba(255,255,255,0.07)'; g.fillRect(-r*0.075,-r*0.055,r*0.15,r*0.016); } /* v10048: lug outer edge catches light */
   g.restore(); }
 g.restore();
 /* beadlock ring + bolts (rotates: it is clamped to the tire) */
 g.save(); g.rotate(th);
 var bg=g.createRadialGradient(0,0,r*0.48,0,0,r*0.62); /* v10041 MOSTLY-BLACK (owner-passed Dec 31 16:34): matte black is the main color — black spokes/barrel mass, copper markers + ONE machined edge line are the only accents; hub & brake disc stay locked to the hub, the wheel turns as one piece. */
 bg.addColorStop(0,'#17181a'); bg.addColorStop(1,'#2c2e33');
 g.fillStyle=far?'#3c4046':bg; g.beginPath(); g.arc(0,0,r*0.62,0,7); g.arc(0,0,r*0.48,0,7,true); g.fill();
 if(!far){ g.strokeStyle=POL2; g.lineWidth=Math.max(1,r*0.016); g.beginPath(); g.arc(0,0,r*0.615,0,7); g.stroke(); } /* the one machined edge line */
 if(!far)_lightClip(g,r*0.48,r*0.62); /* v10048: the clamp ring is a dish too */
 g.fillStyle=far?'#4a4e55':'#33363c';
 for(var b=0;b<24;b++){ var ba=b/24*Math.PI*2;
  g.beginPath(); g.arc(Math.cos(ba)*r*0.55,Math.sin(ba)*r*0.55,Math.max(0.8,r*0.02),0,7); g.fill(); }
 if(!far){ g.fillStyle='rgba(255,255,255,0.20)'; /* v10048: bolt-head speculars */
  for(var b3=0;b3<24;b3++){ var ba3=b3/24*Math.PI*2;
   g.beginPath(); g.arc(Math.cos(ba3)*r*0.55-r*0.008,Math.sin(ba3)*r*0.55-r*0.008,Math.max(0.5,r*0.009),0,7); g.fill(); } }
 g.restore();
 g.fillStyle=far?'#17181b':'#1e1f22'; g.beginPath(); g.arc(0,0,r*0.48,0,7); g.fill();
 g.save(); g.rotate(th);
 g.fillStyle=far?'#0e0e10':'#0a0a0c';
 for(var wn=0;wn<6;wn++){ var wa=wn/6*Math.PI*2;
  g.save(); g.rotate(wa); g.beginPath();
  g.moveTo(r*0.20,-r*0.075); g.lineTo(r*0.44,-r*0.115); g.lineTo(r*0.44,r*0.115); g.lineTo(r*0.20,r*0.075); g.closePath(); g.fill(); g.restore(); }
 g.restore();
 if(!far)_lightClip(g,0,r*0.48,0.7); /* v10048: scene light over the center plate */
 _cap(g,r,far);
}
function _spoked(g,r,th,far,echo){
 _tire(g,r,{th:th}); /* v10048: tread ticks ride the tire */
 var rg=g.createRadialGradient(0,0,r*0.72,0,0,r*0.815); /* v10041 MOSTLY-BLACK (owner-passed Dec 31 16:34): matte black is the main color — black spokes/barrel mass, copper markers + ONE machined edge line are the only accents; hub & brake disc stay locked to the hub, the wheel turns as one piece. */
 rg.addColorStop(0,'#17181a'); rg.addColorStop(1,'#2c2e33');
 g.fillStyle=far?'#3c4046':rg; g.beginPath(); g.arc(0,0,r*0.815,0,7); g.arc(0,0,r*0.72,0,7,true); g.fill();
 if(!far){ g.strokeStyle=POL2; g.lineWidth=Math.max(1,r*0.014); g.beginPath(); g.arc(0,0,r*0.81,0,7); g.stroke(); } /* the one machined edge line */
 if(r>=30)_caliper(g,r,2.4);
 /* v10049: ONE pass — disc first, then the smear, then the spokes
    over both (c is the true-copy index; marker law reads c===0). */
 var c=0, a=th;
 g.save(); g.rotate(a);
  /* drilled brake disc — v10048: turned-steel gradient + wear ring,
     not a flat disc (locked to the hub, drawn inside the rotating pass) */
  if(far){ g.fillStyle='#26272b'; g.beginPath(); g.arc(0,0,r*0.46,0,7); g.fill(); }
  else { var dg2=g.createRadialGradient(0,0,r*0.05,0,0,r*0.46);
   dg2.addColorStop(0,'#383a40'); dg2.addColorStop(0.7,'#26282c'); dg2.addColorStop(1,'#191a1d');
   g.fillStyle=dg2; g.beginPath(); g.arc(0,0,r*0.46,0,7); g.fill();
   g.strokeStyle='rgba(255,255,255,0.06)'; g.lineWidth=Math.max(1,r*0.01);
   g.beginPath(); g.arc(0,0,r*0.44,0,7); g.stroke(); }
  g.fillStyle=far?'#17181b':'#3f4247';
  for(var dI=0;dI<12;dI++){ var da=dI/12*Math.PI*2;
   g.beginPath(); g.arc(Math.cos(da)*r*0.375,Math.sin(da)*r*0.375,Math.max(0.7,r*0.02),0,7); g.fill(); }
  /* v10048: spoke cast shadows on the disc (true copy only) */
  if(c===0&&!far){ g.save(); g.translate(r*0.010,r*0.014); g.strokeStyle='rgba(0,0,0,0.45)'; g.lineWidth=Math.max(0.8,r*0.011);
   for(var s2=0;s2<36;s2++){ var sa2=s2/36*Math.PI*2, lace2=(s2%2?1:-1)*0.10;
    g.beginPath(); g.moveTo(Math.cos(sa2)*r*0.10,Math.sin(sa2)*r*0.10); g.lineTo(Math.cos(sa2+lace2)*r*0.735,Math.sin(sa2+lace2)*r*0.735); g.stroke(); }
   g.restore(); }
 g.restore();
 if(echo)_smear(g,r,th,echo,0.13,0.72);
 g.save(); g.rotate(a);
  /* 36 laced spokes; spoke 0 = copper marker */
  g.lineWidth=Math.max(0.8,r*0.011);
  for(var s=0;s<36;s++){ var sa=s/36*Math.PI*2, lace=(s%2?1:-1)*0.10;
   g.strokeStyle=(s===0&&c===0)?COPPER:(far?'rgba(200,205,212,0.35)':'#1d1e20');
   g.beginPath(); g.moveTo(Math.cos(sa)*r*0.10,Math.sin(sa)*r*0.10);
   g.lineTo(Math.cos(sa+lace)*r*0.735,Math.sin(sa+lace)*r*0.735); g.stroke(); }
  /* v10048: angle glint — each spoke catches the scene light as it
     sweeps past the top, so the wheel's rotation reads in its light */
  if(c===0&&!far){ for(var s3=0;s3<36;s3++){ var sa3=s3/36*Math.PI*2, lace3=(s3%2?1:-1)*0.10;
   g.strokeStyle='rgba(150,158,170,'+(0.08+0.45*_lfAng(a+sa3)).toFixed(3)+')';
   g.beginPath(); g.moveTo(Math.cos(sa3)*r*0.10,Math.sin(sa3)*r*0.10); g.lineTo(Math.cos(sa3+lace3)*r*0.735,Math.sin(sa3+lace3)*r*0.735); g.stroke(); } }
  g.restore();
 g.fillStyle=far?'#1b1c1f':GUN; g.beginPath(); g.arc(0,0,r*0.115,0,7); g.fill();
 if(!far){ g.strokeStyle='rgba(0,0,0,0.4)'; g.lineWidth=Math.max(1,r*0.012); g.beginPath(); g.arc(0,0,r*0.115,0,7); g.stroke(); } /* v10048: hub sits in a shadow ring */
 if(r>=26){ g.fillStyle=far?'rgba(255,255,255,0.25)':'rgba(235,238,242,0.85)';
  g.font='800 '+Math.round(r*0.11)+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText('R',0,r*0.006); }
}
/* EV aero-disc (rollout, Dec 30): a smooth covered face — no spokes
   to catch air — with a machined lip, nine vent slots and the family
   copper marker (slot 0 struck in copper, so the disc carries the
   same measurable rotation marker as every other RELENTLESS design).
   Original design, drawn from parameters like the rest of the line;
   assigned by engine string (electric / hybrid / hub-motor) per the
   rollout census. */
function _aerodisc(g,r,th,far,echo){
 _tire(g,r,{letterR:64,th:th});
 var lg=g.createRadialGradient(0,0,r*0.80,0,0,r*0.92); /* v10041 MOSTLY-BLACK (owner-passed Dec 31 16:34): matte black is the main color — black spokes/barrel mass, copper markers + ONE machined edge line are the only accents; hub & brake disc stay locked to the hub, the wheel turns as one piece. */
 lg.addColorStop(0,'#17181a'); lg.addColorStop(0.5,'#232427'); lg.addColorStop(1,'#33363c');
 g.fillStyle=far?'#3c4046':lg; g.beginPath(); g.arc(0,0,r*0.92,0,7); g.arc(0,0,r*0.80,0,7,true); g.fill();
 if(!far){ g.strokeStyle=POL2; g.lineWidth=Math.max(1,r*0.014); g.beginPath(); g.arc(0,0,r*0.915,0,7); g.stroke(); } /* the one machined edge line */
 var fg=g.createRadialGradient(-r*0.2,-r*0.25,r*0.1,0,0,r*0.82);
 fg.addColorStop(0,far?'#26282d':'#43464c'); fg.addColorStop(0.8,far?'#17181b':'#26282c'); fg.addColorStop(1,far?'#101114':'#1a1b1e');
 g.fillStyle=fg; g.beginPath(); g.arc(0,0,r*0.815,0,7); g.fill();
 if(!far){ g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=Math.max(1,r*0.018); g.beginPath(); g.arc(0,0,r*0.802,0,7); g.stroke(); } /* v10048: the face is dished — shadow where it drops from the lip */
 /* v10049: ONE pass — the smear (vent band) under the single vent
    set; the old copies stacked ghost vent rings into a second disc. */
 if(echo)_smear(g,r,th,echo,0.56,0.78);
 var c=0, a=th;
 g.save(); g.rotate(a);
  for(var s=0;s<9;s++){ var sa=s/9*Math.PI*2;
   g.save(); g.rotate(sa);
   g.fillStyle=(s===0&&c===0)?COPPER:(far?'rgba(0,0,0,0.35)':'rgba(6,6,8,0.55)');
   g.beginPath();
   var r0=r*0.60, r1=r*0.74, wA=0.10;
   g.arc(0,0,r1,-wA,wA); g.arc(0,0,r0,wA,-wA,true); g.closePath(); g.fill();
   if(!far){ /* v10048: vent bevel — inset shadow + a lit outer lip, so the slot is a hole in metal, not a sticker */
    g.fillStyle='rgba(0,0,0,0.30)';
    g.beginPath(); g.arc(0,0,r1-r*0.016,-wA*0.8,wA*0.8); g.arc(0,0,r0+r*0.016,wA*0.8,-wA*0.8,true); g.closePath(); g.fill();
    g.strokeStyle='rgba(255,255,255,0.15)'; g.lineWidth=Math.max(1,r*0.010);
    g.beginPath(); g.arc(0,0,r1-r*0.005,-wA,wA); g.stroke(); }
   g.restore(); }
 g.restore();
 if(!far)_lightClip(g,0,r*0.815,0.8); /* v10048: scene light over the disc — the vents turn under it */
 g.strokeStyle=far?'rgba(255,255,255,0.10)':POL2; g.lineWidth=Math.max(1,r*0.014);
 g.beginPath(); g.arc(0,0,r*0.30,0,7); g.stroke();
 _cap(g,r,far);
}
var DESIGNS={flagship:function(g,r,th,far,echo){_flagship(g,r,th,far,echo,false);},
 kart:function(g,r,th,far,echo){_flagship(g,r,th,far,echo,true);},
 beadlock:_beadlock, spoked:_spoked, aerodisc:_aerodisc};
/* ---------- v10050 authored flagship sprite (Love Letter only) ----------
   Two layers cut from the owner-approved wheel master (see the header
   amendment): the ROTATING layer is wheel + tire only, its spoke
   windows transparent; the FIXED layer is the brake disc and the
   backing behind it. Both are 1024x1024, registered to the same
   master canvas (alpha bboxes measured: tire 1020x1020 centred, disc
   centred on the same point), so one transform serves both. The
   sprite tire radius is 510 of the 512 half-canvas — _SPR_K restores
   the DECL radius exactly when the layer is drawn at r. */
var _SPR_WHEEL=null,_SPR_DISC=null,_SPR_K=512/510;
function _sprLoad(){
 if(_SPR_WHEEL)return;
 _SPR_WHEEL=new Image(); _SPR_WHEEL.src='art/flagship-wheel-rotating-1024.png';
 _SPR_DISC=new Image(); _SPR_DISC.src='art/flagship-disc-fixed-1024.png';
}
_sprLoad();
function _sprReady(){ return !!(_SPR_WHEEL&&_SPR_DISC&&_SPR_WHEEL.complete&&_SPR_DISC.complete&&_SPR_WHEEL.naturalWidth>0&&_SPR_DISC.naturalWidth>0); }
function _flagshipSprite(g,r,th){
 /* draw order per the owner's ruling: the disc layer first,
    UNROTATED (the disc and everything on or behind it does not
    rotate); the caliper over it, fixed as always; then the
    wheel+tire layer rotated by th — the only thing that turns;
    the scene light over the face last, in the unrotated frame. */
 g.drawImage(_SPR_DISC,-r*_SPR_K,-r*_SPR_K,r*2*_SPR_K,r*2*_SPR_K);
 if(r>=30)_caliper(g,r,-0.9);
 g.save(); g.rotate(th);
 g.drawImage(_SPR_WHEEL,-r*_SPR_K,-r*_SPR_K,r*2*_SPR_K,r*2*_SPR_K);
 g.restore();
 _lightClip(g,0,r*0.865,0.55);
}
/* draw ONE wheel at screen (cx, cy) with screen radius r.
   th = current rotation (radians, screen-clockwise positive as the
   caller frames it). opts: {far, echo:{arc, alpha, dir}} — the v10049
   smear spec (see _smear/_echoFor); there is no copies mechanism.
   opts.sprite (v10050) routes the near flagship wheel of nissanz to
   the authored sprite layers when both have loaded; otherwise the
   procedural flagship draws, so no frame ever breaks. */
function drawWheel(g,cx,cy,r,th,design,opts){
 opts=opts||{};
 var fn=DESIGNS[design]||DESIGNS.flagship;
 g.save(); g.translate(cx,cy);
 if(opts.far){ g.globalAlpha*=0.55; }
 if(!opts.far)_contact(g,r); /* v10048: ground the tire */
 if(opts.sprite&&design==='flagship'&&!opts.far&&_sprReady())_flagshipSprite(g,r,th);
 else fn(g,r,th,!!opts.far,opts.echo||null);
 if(opts.far){ g.fillStyle='rgba(4,6,10,0.38)'; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); }
 g.restore();
}
/* ---------- vehicle integration (drawCar frame convention) ---------- */
function _geom(car,w,h,box){
 var D=DECL[car.id]; if(!D)return null;
 var bw=Math.max(0.01,box[2]-box[0]), bh=Math.max(0.01,box[3]-box[1]);
 return D.axles.map(function(ax,i){
  return {idx:i,
   cx:-w/2+((ax.hub[0]-box[0])/bw)*w,
   cy:-h+((ax.hub[1]-box[1])/bh)*h,
   r:ax.r*w/bw,
   drv:_driven(D.drive,i,D.axles.length)};
 });
}
var _state={};
function _key(st,car){ return (st.lane||'')+'|'+car.id; }
function _echoFor(om,dir){
 /* v10046 OWNER WHEEL FIX (Jan 1, 2027): the stage-3 echo (7 copies over
    110 deg at 0.40, EVERY copy painting its marker in full copper) read
    at speed as a many-spoke COPPER FAN WHEEL — the owner's phone
    conviction on live v10045 (Love Letter vs Clubroom at 152 MPH).
    v10046 capped the copies (3/3/4 over 10/24/38 deg) and put the
    copper marker ONLY on the true copy (c===0) — one marker per wheel
    at any speed.
    v10049 OWNER WHEEL FIX (Jan 1, 2027 ~13:19): the caps did not cure
    the class. On the v10048 in-race proof the owner asked: "Why are
    there still wheels ontop of wheels?" Because a capped copy is
    still a copy of the WHOLE face: the disc and the hardware ring
    are full circles, circles stack exactly on circles, alphas sum,
    and the composite is a second complete wheel over the true one.
    The copies mechanism is REMOVED, not re-capped. This function now
    returns a SMEAR spec {arc, alpha, dir} for _smear — a
    structureless annular blur inside the spoke band that cannot
    resolve into a wheel. There is no copies field anywhere in the
    renderer; every design draws its face exactly once. */
 if(om<8)return null;
 if(om<24)return {arc:14*Math.PI/180,alpha:0.16,dir:dir||1};
 if(om<64)return {arc:30*Math.PI/180,alpha:0.20,dir:dir||1};
 return {arc:48*Math.PI/180,alpha:0.24,dir:dir||1};
}
/* far side: behind the body — call BEFORE the sprite is drawn. */
function drawFar(g,car,w,h,box,st){
 var D=DECL[car.id]; if(!D)return;
 var G=_geom(car,w,h,box); if(!G)return;
 var S=_state[_key(st||{},car)]||{th:{}};
 for(var i=0;i<G.length;i++){ var W=G[i];
  drawWheel(g,W.cx-W.r*D.track*0.55,W.cy-W.r*D.track*0.38,W.r*0.96,(S.th[W.idx]||0),D.design,{far:true});
 }
}
/* parked / staging: static wheels over the sprite (canary surface for
   the staging close-up — the pilot's convicted condition). */
function drawParked(g,car,w,h,box,st,iw,ih){
 var D=DECL[car.id]; if(!D)return;
 var G=_geom(car,w,h,box); if(!G)return;
 var S=_state[_key(st||{},car)]||{th:{}};
 for(var i=0;i<G.length;i++){ var W=G[i];
  drawWheel(g,W.cx,W.cy,W.r,(S.th[W.idx]||0),D.design,{sprite:(D.design==='flagship'&&car.id==='nissanz')});
 }
 window.__relentless={car:car.id,parked:true,wheels:G.map(function(W){return {i:W.idx,cx:+W.cx.toFixed(2),cy:+W.cy.toFixed(2),r:+W.r.toFixed(2),th:+(((S.th[W.idx]||0)*180/Math.PI)%360).toFixed(1)};})};
}
/* moving: drop-in replacement for _wmDiscs under the canary. Same slip
   model, same telemetry shape (window.__wheelMotion mirrored). */
function discs(g,car,w,h,Ws,st,img,box,iw,ih,fx){
 var D=DECL[car.id]; if(!D)return;
 var G=_geom(car,w,h,box);
 if(!G||!G.length){ /* the 'none' exception (Maglev Needle): publish
    zero-disc telemetry so consumers never read a stale frame. */
  var mph0=+(((st&&st.mph)||0).toFixed(1));
  window.__wheelMotion={car:car.id,lane:(st&&st.lane)||'',mph:mph0,discs:0,wheels:[]};
  window.__relentless={car:car.id,lane:(st&&st.lane)||'',mph:mph0,design:D.design,wheels:[]};
  return;
 }
 var key=_key(st,car), S=_state[key]||(_state[key]={th:{}});
 var dt=Math.max(0.001,Math.min(0.05,st.dt||1/60));
 var v=Math.max(0,(st.mph||0))*0.44704;
 var leg=Math.max(0,Math.min(1,st.slip||0));
 var ts=(st.tire&&typeof st.tire.slip==='number')?st.tire.slip:0;
 var slipR=Math.min(1.6,Math.max(ts,leg*1.15));
 var DP=(typeof __spoolPhys!=='undefined'&&__spoolPhys.DIMS&&car)?__spoolPhys.DIMS[car.id]:null;
 var rep={car:car.id,lane:st.lane||'',mph:+((st.mph||0).toFixed(1)),discs:0,wheels:[]};
 var rl={car:car.id,lane:st.lane||'',mph:rep.mph,design:D.design,wheels:[]};
 for(var n=0;n<G.length;n++){ var W=G[n];
  var rm=DP?Math.max(0.09,W.r*DP.len/w):0.33;
  var vs=v;
  if(W.drv){ vs=v*(1+slipR); var burst=leg*11*(0.35+0.65*(fx?fx.throttle:0.5)); if(burst>vs)vs=burst; }
  var om=vs/rm;
  var th=(S.th[W.idx]||0)+om*dt; S.th[W.idx]=th;
  var sgn=st.mirror?-1:1;
  drawWheel(g,W.cx,W.cy,W.r,sgn*th,D.design,{echo:_echoFor(om,sgn),sprite:(D.design==='flagship'&&car.id==='nissanz')});
  rep.discs++;
  rep.wheels.push({i:W.idx,drv:!!W.drv,om:+om.toFixed(1),stage:om<8?0:(om<24?1:(om<64?2:3)),vs:+vs.toFixed(2),v:+v.toFixed(2),rm:+rm.toFixed(3),th:+(((th*180/Math.PI)%360+360)%360).toFixed(0),dx:0,dy:0,cal:0});
  rl.wheels.push({i:W.idx,cx:+W.cx.toFixed(2),cy:+W.cy.toFixed(2),r:+W.r.toFixed(2),om:+om.toFixed(2),th:+(((th*180/Math.PI)%360+360)%360).toFixed(1),thr:+th.toFixed(3)});
 }
 window.__wheelMotion=rep;
 window.__relentless=rl;
}
return {DECL:DECL,DESIGNS:DESIGNS,canary:canary,drawWheel:drawWheel,drawFar:drawFar,drawParked:drawParked,discs:discs,_state:_state};
})();
