/* v9741 GROUNDED ARCADE (owner Dec17): pitch/squat pivoting on the
   rear contact patch, tailpipe backfire burst, tapered tire wake +
   wet sheen, deepened motion contact shadow.
   v9453 EXTRACTION/OVERLAY RIPPED ENTIRELY (owner Dec17): untouched
   sprite ALWAYS underneath, original wheels never punched/extracted/
   replaced by FOREIGN or procedural art. That rip stands.
   v9882 MECHANICAL TRUTH PHASE 1 (owner Dec 20): the wheels
   themselves now turn — each wheel's disc is the car's OWN sprite
   pixels re-projected in place (the canopy rule, same as _drawDamage:
   derived from her own cutout, never pasted art), rotated by the
   distance the wheel has actually travelled, blurred only as much
   as its RPM earns. The v9741 FX-cover system (vortex veil, motion
   wash, plume burial) existed to hide static wheels; with the
   wheels live it is retired in the v9882 blocks below. Parked law
   UNCHANGED: at standstill the sprite ships alone.
   v9884 MECHANICAL TRUTH PHASE 2 (owner Dec 20): SUSPENSION & BODY —
   the body model (bodyFactors/bodyStep below) replaces the v9741
   canned chassis envelopes: pitch, squat and shake are integrated
   from load transfer, signed acceleration and the measured shift
   RPM drop. See the phase-2 block at bodyFactors for the full law.
   v9885 MECHANICAL TRUTH PHASE 2.5 (owner Dec 20): 4K MOTION
   FIDELITY — the blur stages are rebuilt on one 1/48 s shutter
   (WM_EXP/WM_ARC at _wmStage): stage 3 is a 150-degree shutter arc
   instead of a full-circle average (dark wheels keep their spoke
   structure), and _wmMask contains every stage inside the tire
   silhouette (disc ends at 0.92R — the ghost ring is dead). See the
   v9885 block at WM_T for the measured root causes.
   v9887 MECHANICAL TRUTH PHASE 2.6 (owner Dec 20): THE WHEEL-SMEAR
   TRUTH PASS — the v9885 band-arc running average is retired: its
   rotational average of swept/turbine spoke art IS a spiral (the
   owner's "funny wheels": a dark hypno-lollipop swirl). Stages are
   now built by TRUE ROTATIONAL GHOSTING (_wmGhost): discrete
   echoes of the car's own wheel spread across the same shutter
   arcs, composited inside the same spoke band. The fidelity probe
   guards the class permanently with SPOKE-HARMONIC RETENTION —
   see the v9887 block at WM_T. */
window.SpoolWheels=(function(){
var DATA={"ackattack":{"d":"rwd","w":[[0.153571,0.681388,0.062857,0.277603],[0.8,0.700315,0.062857,0.277603]]},"alpina":{"d":"rwd","w":[[0.201429, 0.739726, 0.068571, 0.219178], [0.815714, 0.739726, 0.070000, 0.223744]]},"amggt":{"d":"rwd","w":[[0.196429,0.743405,0.069286,0.232614],[0.825,0.743405,0.069286,0.232614]]},"apexformula":{"d":"rwd","w":[[0.083571,0.670391,0.073571,0.293296],[0.762857,0.675978,0.073571,0.273743]]},"bandit1216":{"d":"rwd","w":[[0.132857,0.744311,0.125,0.23427],[0.874286,0.759036,0.120714,0.226238]]},"bentley":{"d":"awd","w":[[0.205714,0.740476,0.07,0.233333],[0.841429,0.740476,0.07,0.233333]]},"biturbo":{"d":"rwd","w":[[0.189286, 0.756098, 0.062857, 0.214634], [0.760714, 0.756098, 0.062857, 0.214634]]},"blendzall":{"d":"rwd","w":[[0.22,0.7368,0.066,0.2043],[0.8,0.743,0.058,0.1796]]},"callaway":{"d":"rwd","w":[[0.214286,0.732468,0.071429,0.25974],[0.789286,0.732468,0.071429,0.25974]]},"carbonwraith":{"d":"rwd","w":[[0.195,0.669697,0.074286,0.315152],[0.78,0.678788,0.071429,0.30303]]},"chromerig":{"d":"awd","w":[[0.0775,0.87,0.0589,0.128],[0.2175,0.87,0.0589,0.128],[0.7825,0.85,0.0554,0.120]]},"cosmo":{"d":"rwd","w":[[0.217857, 0.742188, 0.067857, 0.247396], [0.803571, 0.742188, 0.067857, 0.247396]]},"crimsoncapsule":{"d":"awd","w":[[0.112857,0.719141,0.105000,0.262970],[0.887143,0.715564,0.103571,0.259392]]},"crushking":{"d":"awd","w":[[0.158571,0.708092,0.117143,0.238439],[0.838571,0.708092,0.117143,0.238439]]},"crxdrag":{"d":"awd","w":[[0.2335,0.744,0.0885,0.242],[0.815,0.7415,0.079,0.2265]]},"ct6v":{"d":"rwd","w":[[0.202857,0.740831,0.062857,0.215159],[0.842857,0.740831,0.063571,0.217604]]},"dawnscanner":{"d":"rwd","w":[[0.145,0.6667,0.062,0.246],[0.688,0.6667,0.062,0.246]]},"dbs":{"d":"rwd","w":[[0.160714,0.721154,0.075,0.252404],[0.821429,0.721154,0.075,0.252404]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.864286,0.697279,0.110714,0.263605]]},"f40":{"d":"rwd","w":[[0.2, 0.765, 0.072, 0.28], [0.79, 0.765, 0.072, 0.28]]},"f488":{"d":"rwd","w":[[0.167, 0.76, 0.068, 0.245], [0.8, 0.76, 0.068, 0.245]]},"f8":{"d":"rwd","w":[[0.175,0.72,0.075,0.272],[0.785,0.714,0.073,0.266]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.175, 0.6944, 0.0714, 0.2778], [0.7929, 0.6944, 0.0714, 0.2778]]},"giulia":{"d":"rwd","w":[[0.192857,0.732143,0.078571,0.245536],[0.824286,0.729911,0.079286,0.247768]]},"gto288":{"d":"rwd","w":[[0.2, 0.727, 0.075, 0.2679], [0.7786, 0.727, 0.075, 0.2679]]},"gto3000":{"d":"awd","w":[[0.214286,0.742574,0.073571,0.25495],[0.789286,0.742574,0.073571,0.25495]]},"hassserafini":{"d":"rwd","w":[[0.127143,0.710078,0.117143,0.254264],[0.877143,0.751938,0.108571,0.235659]]},"hazardcrx":{"d":"awd","w":[[0.1865,0.761,0.0825,0.234],[0.7725,0.760,0.0805,0.233]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"rwd","w":[[0.085714,0.668508,0.075,0.298343],[0.77,0.676796,0.077143,0.276243]]},"jesko":{"d":"rwd","w":[[0.182143,0.698492,0.084286,0.296482],[0.790714,0.698492,0.077143,0.271357]]},"jeskov4e":{"d":"awd","w":[[0.159445,0.678499,0.075518,0.3155],[0.723012,0.696111,0.071009,0.2946]]},"jetkart":{"d":"rwd","w":[[0.138,0.7557,0.076,0.2476],[0.8,0.7752,0.068,0.2215]]},"legacyb4":{"d":"awd","w":[[0.198571, 0.739726, 0.067857, 0.216895], [0.805714, 0.739726, 0.067857, 0.216895]]},"lightningbolt":{"d":"rwd","w":[[0.198571,0.658307,0.075714,0.332288],[0.78,0.658307,0.067143,0.294671]]},"lumentrail":{"d":"rwd","w":[[0.140,0.660,0.135,0.332],[0.858,0.660,0.135,0.332]]},"m4":{"d":"awd","w":[[0.2,0.7471,0.070714,0.229698],[0.828571,0.7471,0.070714,0.229698]]},"m5g90":{"d":"awd","w":[[0.205714, 0.734266, 0.071429, 0.2331], [0.841429, 0.734266, 0.072857, 0.237762]]},"m720":{"d":"rwd","w":[[0.157857,0.712531,0.085714,0.29484],[0.796429,0.712531,0.08,0.275184]]},"machneedle":{"d":"rwd","w":[[0.214286,0.925373,0.020000,0.083582],[0.257143,0.925373,0.020000,0.083582],[0.300000,0.925373,0.020000,0.083582],[0.585714,0.925373,0.020000,0.083582],[0.625000,0.925373,0.020000,0.083582],[0.664286,0.925373,0.020000,0.083582]]},"maglevneedle":{"d":"none","w":[]},"mc20":{"d":"rwd","w":[[0.153571,0.716113,0.078571,0.28133],[0.796429,0.716113,0.078571,0.28133]]},"mowmonster":{"d":"rwd","w":[[0.242857,0.794183,0.077143,0.201342,0.60],[0.846429,0.82774,0.051429,0.138702,0.74]]},"mudking":{"d":"awd","w":[[0.161429,0.714491,0.118571,0.241033],[0.845714,0.714491,0.117143,0.241033]]},"nightforge":{"d":"rwd","w":[[0.180714,0.678873,0.076429,0.301408],[0.785,0.701408,0.07,0.276056]]},"nightscanner":{"d":"rwd","w":[[0.1375,0.695,0.0696,0.277],[0.6725,0.69,0.0671,0.267]]},"nissanz":{"d":"rwd","w":[[0.2, 0.761364, 0.073571, 0.234091], [0.807143, 0.761364, 0.073571, 0.234091]]},"nitromonster":{"d":"rwd","w":[[0.075714,0.596491,0.072857,0.357895],[0.915714,0.778947,0.030000,0.147368],[0.885714,0.649123,0.021429,0.105263]]},"nitroqueen":{"d":"rwd","w":[[0.089286,0.617761,0.065714,0.355212],[0.907143,0.752896,0.028571,0.154440],[0.878571,0.648649,0.017857,0.096525]]},"p1":{"d":"rwd","w":[[0.1607, 0.6789, 0.0714, 0.2611], [0.7857, 0.6789, 0.0714, 0.2611]]},"p959":{"d":"awd","w":[[0.209,0.75,0.064,0.21],[0.799,0.74,0.064,0.21]]},"p993":{"d":"awd","w":[[0.217857,0.757991,0.074286,0.237443],[0.787143,0.757991,0.074286,0.237443]]},"p996":{"d":"awd","w":[[0.198571, 0.742991, 0.069286, 0.226636], [0.766429, 0.742991, 0.069286, 0.226636]]},"p997":{"d":"awd","w":[[0.203571,0.733491,0.074286,0.245283],[0.785714,0.733491,0.074286,0.245283]]},"phantom":{"d":"rwd","w":[[0.182143,0.647975,0.069286,0.302181],[0.782143,0.660436,0.064286,0.280374]]},"podroller":{"d":"awd","w":[[0.135714,0.677632,0.127143,0.292763],[0.890714,0.685855,0.117857,0.271382]]},"r32":{"d":"awd","w":[[0.2,0.763723,0.067857,0.22673],[0.792857,0.763723,0.067857,0.22673]]},"r33":{"d":"awd","w":[[0.207143,0.751773,0.072857,0.241135],[0.8,0.751773,0.072857,0.241135]]},"r34":{"d":"awd","w":[[0.2, 0.768, 0.064, 0.219], [0.844, 0.768, 0.064, 0.219]]},"r35":{"d":"awd","w":[[0.184749,0.730221,0.078816,0.2582],[0.805504,0.717671,0.080038,0.2629]]},"railneedle":{"d":"rwd","w":[[0.2,0.864662,0.021429,0.105263],[0.252143,0.864662,0.021429,0.105263],[0.304286,0.864662,0.021429,0.105263],[0.535714,0.864662,0.021429,0.105263],[0.59,0.864662,0.021429,0.105263],[0.645,0.864662,0.021429,0.105263]]},"raptor":{"d":"awd","w":[[0.203571, 0.761523, 0.078571, 0.220441], [0.846429, 0.761523, 0.078571, 0.220441]]},"roadster2":{"d":"awd","w":[[0.20928,0.66944,0.07973,0.32222],[0.80206,0.68333,0.07595,0.30694]]},"rs6":{"d":"awd","w":[[0.205714, 0.75576, 0.070714, 0.228111], [0.832143, 0.75576, 0.070714, 0.228111]]},"rx7":{"d":"rwd","w":[[0.216, 0.772, 0.066, 0.228], [0.827, 0.772, 0.066, 0.228]]},"s8":{"d":"awd","w":[[0.214286,0.737101,0.071429,0.2457],[0.821429,0.734644,0.071429,0.2457]]},"saleens7tt":{"d":"rwd","w":[[0.196333,0.686278,0.078333,0.3125],[0.807667,0.686278,0.073224,0.2926]]},"saltreins":{"d":"rwd","w":[[0.853571,0.780201,0.08,0.187919]]},"salvanoscbx":{"d":"rwd","w":[[0.122857,0.725904,0.12,0.253012],[0.87,0.75,0.112857,0.237952]]},"sf90":{"d":"awd","w":[[0.168,0.72,0.073,0.272],[0.783,0.71,0.07,0.262]]},"sho":{"d":"awd","w":[[0.214286,0.760369,0.062857,0.202765],[0.817143,0.751152,0.063571,0.205069]]},"skyline2027":{"d":"rwd","w":[[0.2,0.751843,0.063571,0.218673],[0.811429,0.742015,0.064286,0.22113]]},"sl65":{"d":"rwd","w":[[0.194286, 0.729017, 0.067857, 0.227818], [0.814286, 0.729017, 0.067857, 0.227818]]},"snowkart":{"d":"rwd","w":[[0.153571,0.711009,0.084286,0.270642],[0.760714,0.711009,0.077143,0.247706]]},"soarer":{"d":"rwd","w":[[0.205714, 0.725537, 0.065714, 0.219570], [0.815714, 0.725537, 0.065714, 0.219570]]},"sonicneedle":{"d":"rwd","w":[[0.139286,0.933333,0.015714,0.058667],[0.171429,0.933333,0.015714,0.058667],[0.203571,0.933333,0.015714,0.058667],[0.482143,0.933333,0.015714,0.058667],[0.514286,0.933333,0.015714,0.058667],[0.546429,0.933333,0.015714,0.058667]]},"sonicpursuit":{"d":"rwd","w":[[0.139286,0.760814,0.125,0.222646],[0.857143,0.760814,0.122857,0.21883]]},"stackrig":{"d":"awd","w":[[0.1275,0.845,0.0629,0.1408],[0.2625,0.8475,0.0596,0.1336],[0.75,0.845,0.0629,0.1408]]},"stagea":{"d":"awd","w":[[0.221429, 0.773893, 0.065714, 0.214452], [0.814286, 0.773893, 0.065714, 0.214452]]},"stoolracer":{"d":"rwd","w":[[0.242857,0.837104,0.077143,0.162896,0.60],[0.846429,0.871041,0.051429,0.122172,0.74]]},"stormarc":{"d":"rwd","w":[[0.202143,0.680723,0.072143,0.304217],[0.79,0.689759,0.07,0.295181]]},"superkart":{"d":"rwd","w":[[0.16,0.6887,0.076,0.2517],[0.78,0.7119,0.07,0.2318]]},"supra":{"d":"rwd","w":[[0.207927,0.739246,0.080595,0.2723],[0.813955,0.728708,0.078096,0.2627]]},"turbos992":{"d":"awd","w":[[0.2036, 0.7209, 0.0857, 0.2791], [0.8, 0.7209, 0.0857, 0.2791]]},"twinfang":{"d":"rwd","w":[[0.128571,0.636204,0.121429,0.298770],[0.894286,0.685413,0.100000,0.246046]]},"vector":{"d":"rwd","w":[[0.196429,0.679775,0.075,0.294944],[0.782143,0.674157,0.072857,0.286517]]},"venomf5":{"d":"rwd","w":[[0.157857,0.662162,0.08,0.302703],[0.786429,0.67027,0.077143,0.291892]]},"voltkart":{"d":"rwd","w":[[0.185714,0.737789,0.070714,0.254499],[0.755714,0.763496,0.061429,0.22108]]},"wagoneer":{"d":"awd","w":[[0.214286,0.771429,0.08,0.213333],[0.828571,0.771429,0.08,0.213333]]},"wavefang":{"d":"awd","w":[[0.188,0.656,0.159,0.542],[0.690,0.708,0.128,0.438]]},"xj220":{"d":"rwd","w":[[0.19,0.695,0.061,0.245],[0.795,0.685,0.057,0.23]]},"z32":{"d":"rwd","w":[[0.2,0.736077,0.068571,0.232446],[0.8,0.736077,0.068571,0.232446]]},"zr1":{"d":"rwd","w":[[0.167857,0.706667,0.078571,0.293333],[0.782143,0.706667,0.078571,0.293333]]},"zr1xv4e":{"d":"awd","w":[[0.197857,0.645161,0.064286,0.26393],[0.790714,0.651026,0.06,0.246334]]}};
/* v9741 exhaust tip anchors — same per-sprite data as index EXH_TIP (v4173) */
var EXH={"biturbo":[0.005,0.84],"gto288":[0.005,0.84],"p959":[0.005,0.72],"f40":[0.005,0.70],"callaway":[0.005,0.84],"xj220":[0.005,0.84],"r32":[0.005,0.84],"r33":[0.005,0.84],"r34":[0.005,0.84],"supra":[0.102,0.802],"rx7":[0.005,0.84],"z32":[0.005,0.84],"gto3000":[0.005,0.84],"p993":[0.005,0.84],"p996":[0.005,0.84],"f488":[0.005,0.84],"amggt":[0.005,0.84],"rs6":[0.005,0.84],"m4":[0.005,0.84],"bentley":[0.005,0.84],"r35":[0.105,0.731],"turbos992":[0.005,0.84],"m720":[0.005,0.84],"fordgt":[0.005,0.84],"zr1":[0.005,0.84],"nissanz":[0.005,0.84],"raptor":[0.055,0.80],"sf90":[0.005,0.84],"m5g90":[0.005,0.84],"p1":[0.005,0.84],"cosmo":[0.005,0.84],"stagea":[0.005,0.84],"legacyb4":[0.005,0.84],"alpina":[0.005,0.84],"vector":[0.005,0.84],"soarer":[0.005,0.84],"sl65":[0.005,0.84],"f8":[0.005,0.84],"mc20":[0.005,0.84],"giulia":[0.005,0.84],"dbs":[0.005,0.84],"p997":[0.005,0.84],"s8":[0.005,0.84],"jesko":[0.005,0.84],"venomf5":[0.005,0.84],"wagoneer":[0.045,0.80],"ct6v":[0.005,0.84],"sho":[0.005,0.84],"skyline2027":[0.005,0.84],"saleens7tt":[0.002,0.84],"zr1xv4e":[0.03,0.78],"jeskov4e":[0.061,0.725],"hazardcrx":[0.672,0.256],"phantom":[0.005,0.84],"crxdrag":[0.02,0.72],"stormarc":[0.005,0.84],"carbonwraith":[0.005,0.84],"nightforge":[0.005,0.84],"bandit1216":[0.54,0.88],"salvanoscbx":[0.314,0.82],"hassserafini":[0.307,0.915],"lightningbolt":[0.03,0.58],"ackattack":[0.02,0.58],"twinfang":[0.243,0.86],"podroller":[0.42,0.82],"crimsoncapsule":[0.154,0.814],"lumentrail":[0.564,0.888],"sonicpursuit":[0.082,0.32],"dunereins":[0.01,0.425],"saltreins":[0.01,0.5],"floatfang":[0.01,0.42],"driftfang":[0.01,0.35],"stackrig":[0.51,0.02],"chromerig":[0.52,0.02],"nightscanner":[0.21,0.86],"dawnscanner":[0.205,0.75],"superkart":[0.14,0.36],"blendzall":[0.015,0.46],"jetkart":[0.20,0.42],"voltkart":[0.01,0.55],"nitromonster":[0.10,0.06],"nitroqueen":[0.14,0.10],"sonicneedle":[0.01,0.52],"machneedle":[0.01,0.55],"crushking":[0.03,0.47],"mudking":[0.03,0.47],"apexformula":[0.01,0.70],"indyapex":[0.01,0.70],"hydrofang":[0.01,0.42],"wavefang":[0.139,0.073],"maglevneedle":[0.01,0.50],"railneedle":[0.01,0.52],"snowkart":[0.01,0.45],"mowmonster":[0.01,0.55],"stoolracer":[0.01,0.55],"roadster2":[0.020,0.720]};

/* ================= v9882 MECHANICAL TRUTH PHASE 1 — WHEELS & TIRES
   (owner program adopted Dec 20 06:20; Crownfire proof approved
   06:16 "Sick!"). The wheel law, whole: a car's wheels are its OWN
   sprite pixels, re-projected in place — each wheel's disc is cropped
   from the car's own side art (the canopy rule: derived from her own
   pixels, never foreign or procedural art), pre-rendered in four
   RPM-earned blur stages, and drawn rotated by the angle the wheel
   has ACTUALLY travelled: theta += omega*dt, omega = wheel surface
   speed / wheel radius in metres (radius from physics DIMS via the
   drawn scale). Driven wheels turn at v*(1+slip) — the physics slip
   ratio's own definition — so at launch wheel speed and road speed
   honestly disagree, and the gap is exactly where the smoke comes
   from (factors().smoke, slip x heat x driven load — never a timer).
   Non-driven wheels turn at road speed. Blur is EARNED by omega:
   stage 0 spokes crisp (at 5 MPH a street wheel turns ~7 rad/s and
   reads as a wheel — the before-ghost-discs.jpg defect, wheels veiled
   in full blur at 5 MPH, dies here), stage 1 a 14-degree arc, stage 2
   a 44-degree arc, stage 3 a full-circle smear of the SPOKE BAND
   ONLY with the hub and rim lip kept photographic (the Crownfire
   proof's one flaw — full-disc averaging ringing too hard — fixed by
   construction). Stage changes carry hysteresis so a wheel hovering
   at a threshold never flickers. This supersedes the v9453/v9741
   cover system for wheels in motion: that system's job was hiding
   static wheels; the wheels move now, so the vortex veil and the
   motion wash are retired below. The PARKED LAW is untouched: at
   standstill the sprite ships alone, exactly as v9789 ruled. */
var FAMILY={"ackattack":"streamliner","alpina":"street","amggt":"street","apexformula":"open-wheel","bandit1216":"hazard-bike","bentley":"street","biturbo":"street","blendzall":"kart","callaway":"street","carbonwraith":"street","chromerig":"rig-monster","cosmo":"street","crimsoncapsule":"hazard-bike","crushking":"rig-monster","crxdrag":"street","ct6v":"street","dawnscanner":"street","dbs":"street","driftfang":"none","dunereins":"streamliner","f40":"street","f488":"street","f8":"street","floatfang":"none","fordgt":"street","giulia":"street","gto288":"street","gto3000":"street","hassserafini":"hazard-bike","hazardcrx":"street","hydrofang":"none","indyapex":"open-wheel","jesko":"street","jeskov4e":"street","jetkart":"kart","legacyb4":"street","lightningbolt":"streamliner","lumentrail":"hazard-bike","m4":"street","m5g90":"street","m720":"street","machneedle":"bogie-6","maglevneedle":"none","mc20":"street","mowmonster":"novelty","mudking":"rig-monster","nightforge":"street","nightscanner":"street","nissanz":"street","nitromonster":"drag-rail","nitroqueen":"drag-rail","p1":"street","p959":"street","p993":"street","p996":"street","p997":"street","phantom":"street","podroller":"hazard-bike","r32":"street","r33":"street","r34":"street","r35":"street","railneedle":"bogie-6","raptor":"street","roadster2":"street","rs6":"street","rx7":"street","s8":"street","saleens7tt":"street","saltreins":"streamliner","salvanoscbx":"hazard-bike","sf90":"street","sho":"street","skyline2027":"street","sl65":"street","snowkart":"novelty","soarer":"street","sonicneedle":"bogie-6","sonicpursuit":"hazard-bike","stackrig":"rig-monster","stagea":"street","stoolracer":"novelty","stormarc":"street","superkart":"kart","supra":"street","turbos992":"street","twinfang":"hazard-bike","vector":"street","venomf5":"street","voltkart":"kart","wagoneer":"street","wavefang":"sphere","xj220":"street","z32":"street","zr1":"street","zr1xv4e":"street"};
var WM_T=[8,24,64]; /* omega thresholds rad/s: stage0 <8, stage1 <24, stage2 <64, stage3 beyond */
/* v9885 MECHANICAL TRUTH PHASE 2.5 — 4K MOTION FIDELITY (owner-approved
   Dec 20 13:24; audit items 1-2 from the v9884 report land here). ONE
   SHUTTER for the whole frame: WM_EXP = 1/48 s (the classic 180-degree
   cinema shutter). Every stage's blur arc is its band's representative
   omega swept through that one exposure — arc = omega_rep x WM_EXP:
   stage 1 = 14 deg (rep 11.7 rad/s, inside 8-24), stage 2 = 44 deg
   (rep 36.9, inside 24-64), stage 3 = 150 deg (rep 125.7, past 64).
   v9882's stage 3 averaged the FULL circle (36 rotations): on dark
   wheels the spoke band's luminance range collapsed to a flat black
   disc (measured in the v9885 pre-build audit: angular-structure
   retention 0.20-0.32 on phantom/m4/nissanz/nightforge vs 0.41 on the
   light supra). A 150-degree arc keeps the spokes' streak modulation —
   the smear stretches with omega but never wraps the whole circle —
   and the band composite drops to 0.88 alpha so the wheel's own crisp
   spokes ghost through the blur the way a real exposure ghosts.
   CONTAINMENT: _wmMask now ends the disc at 0.92R (fade 0.84R ->
   0.92R), inside the sidewall. v9882's mask faded from R out to
   the crop edge at 1.14R, painting a translucent ghost ring past the
   rubber (measured: r34's out-of-silhouette ring luminance 25 parked
   -> 57.6 at speed); and the crop circle's rim catches non-wheel
   context (arch lip, bumper, shadow) that orbited the wheel as the
   stage canvas rotated — the rotating fender crescent, measured in
   this pass's audit at theta=181 deg. Nothing the blur builds may
   live outside the tire's own silhouette again, and no context
   rotates. Hub and rim lip stay photographic at every stage (the
   band clip 0.33R-0.87R is unchanged).
   v9887 SUPERSESSION (phase 2.6, the wheel-smear truth pass): the
   stage AVERAGES above are retired as the stage BUILDER. A running
   average over an arc is a boxcar filter; on swept/turbine spoke
   art its output is a spiral (owner's phone catch, Dec 20 16:50).
   The shutter law itself — WM_EXP, WM_ARC, the band clip, the
   containment mask — is unchanged and still owns the geometry;
   only the sampling changes: discrete echoes instead of a
   continuous average (_wmGhost below). The guard that separates
   the two is SPOKE-HARMONIC RETENTION in the fidelity probe:
   measured on the retired builds at 0.004-0.21 of parked, on the
   ghost builds at 0.39-0.65. */
var WM_EXP=1/48;
var WM_ARC=[0,14,44,150];
function _wmStage(om,prev){ var s=prev|0; while(s<3&&om>WM_T[s])s++; while(s>0&&om<WM_T[s-1]*0.82)s--; return s; }
var _wm={}; /* per lane|car: {th:{idx:theta}, sg:{idx:stage}, sph:{idx:smoke phase}} */
function _wmKey(st,car){ return (st.lane||'')+'|'+(car?car.id:''); }
var _wmCache=(typeof WeakMap!=='undefined')?new WeakMap():null;
/* v9887: TRUE ROTATIONAL GHOSTING replaces the running-average arc
   builds (v9882 _wmArc full/half averages, v9885 _wmBandArc). A
   running average across the shutter arc integrates the wheel's
   pattern continuously — on any spoke that is swept, curved or
   turbine-bladed, the integral of the pattern over angle is a
   SPIRAL, and at stage 3 (150 deg) the spoke harmonic is filtered
   to 0.04-0.18 of itself besides: the disc reads as a dark vortex
   with the spokes drowned in it. A real 1/48 s exposure does not
   integrate a photograph into mush either — the eye catches the
   spoke at discrete positions along its travel and holds them as
   ECHOES. _wmGhost builds exactly that: `copies` discrete rotations
   of the car's own wheel spread evenly across the stage's shutter
   arc (endpoints included), averaged into one ghost layer, then
   composited over the CRISP wheel inside the spoke band only
   (0.33R-0.87R, the v9885 clip — hub and rim lip stay photographic)
   at the stage's strength. The crisp term (1-strength) never
   leaves the frame, so the wheel's own spoke frequency survives at
   full geometry; the echo comb adds the travel. Tuned in the
   v9887 prototype against SPOKE-HARMONIC RETENTION (the fidelity
   probe's anti-swirl check): stage 1 = 3 echoes / 0.45, stage 2 =
   5 / 0.50, stage 3 = 9 / 0.50 — retention 0.83+ / 0.60+ / 0.39+
   across the audit set where the retired averages measured
   0.73-0.98 / 0.27-0.80 / 0.004-0.21. */
function _wmGhost(src,S,R,arcDeg,copies,strength){
 var G=null;
 for(var k=0;k<copies;k++){
  var a=(-arcDeg/2+arcDeg*k/(copies-1))*Math.PI/180;
  var c=document.createElement('canvas'); c.width=c.height=S; var cx=c.getContext('2d'); if(!cx)return src;
  cx.save(); cx.translate(S/2,S/2); cx.rotate(a); cx.drawImage(src,-S/2,-S/2); cx.restore();
  if(!G){ G=c; continue; }
  var gx=G.getContext('2d'); if(!gx)return src;
  gx.save(); gx.globalAlpha=1/(k+1); gx.drawImage(c,0,0); gx.restore();
 }
 if(!G)return src;
 var out=document.createElement('canvas'); out.width=out.height=S; var o=out.getContext('2d'); if(!o)return src;
 o.drawImage(src,0,0);
 o.save(); o.beginPath(); o.arc(S/2,S/2,R*0.87,0,7); o.arc(S/2,S/2,R*0.33,0,7,true); o.clip();
 o.globalAlpha=strength; o.drawImage(G,0,0); o.restore();
 return out;
}
/* Composite a rotated/blurred stage over the STATIC base outside
   0.90R-1.0R: the crop square always catches a slice of fender/arch
   above the tire, and bodywork must never rotate (the blue-crescent
   defect on the r34 high-speed capture). Inside 0.90R the stage owns
   the pixels; the ring crossfades to the un-rotated base. */
function _wmStageImg(rot,base,S,R){
 var x=rot.getContext('2d'); if(!x)return rot;
 x.globalCompositeOperation='destination-out';
 var gr=x.createRadialGradient(S/2,S/2,R*0.90,S/2,S/2,R*1.0);
 gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
 x.fillStyle=gr; x.fillRect(0,0,S,S); x.globalCompositeOperation='source-over';
 var out=document.createElement('canvas'); out.width=out.height=S; var o=out.getContext('2d');
 o.drawImage(base,0,0); o.drawImage(rot,0,0);
 return out;
}
function _wmMask(cnv,S,R){
 var x=cnv.getContext('2d'); if(!x)return cnv;
 /* v9885 CONTAINMENT + CONTEXT LAW: alpha is 1 through 0.84R and
    reaches 0 at 0.92R — the disc ends INSIDE the sidewall, and the
    sprite's own tire edge forms the silhouette. Two defects die
    here: (1) v9882 held alpha 1 out to R and faded across R ->
    1.14R, outside the rubber — the ghost ring the owner
    photographed (measured: r34's out-of-silhouette ring luminance
    25 parked -> 57.6 at speed). (2) The crop circle's rim catches
    non-wheel context (arch lip, bumper, ground shadow) wherever
    the art's arch curves inside R; the whole stage canvas rotates
    at draw time, so that context orbited the wheel — the rotating
    fender crescent, measured in this pass's audit at theta=181 deg
    on the supra (a red bumper crescent under the tire at stage 0).
    Context lives at the rim; the rim is no longer in the disc. */
 var rStop=R/(S/2);
 var gr=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);
 gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(Math.min(0.999,rStop*0.84),'rgba(0,0,0,1)'); gr.addColorStop(Math.min(0.9995,rStop*0.92),'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,0)');
 x.globalCompositeOperation='destination-in'; x.fillStyle=gr; x.fillRect(0,0,S,S); x.globalCompositeOperation='source-over';
 return cnv;
}
function _wmBuild(img,iw,ih,car,idx,box,w,h){
 if(!_wmCache||!img)return null;
 var per=_wmCache.get(img); if(!per){ per={}; try{_wmCache.set(img,per);}catch(e){ return null; } }
 var k=car.id+'#'+idx; if(per[k])return per[k];
 var e=DATA[car.id]; if(!e||!e.w[idx])return null;
 var wh=e.w[idx];
 var cxS=wh[0]*iw, cyS=wh[1]*ih+wh[3]*ih-wh[2]*iw, rS=(wh[2]*iw+wh[3]*ih)/2;
 if(!(rS>4))return null;
 /* RECENTER (v9882, earned by the r34 donut): the DATA fractions were
    measured across several art generations and a few cars drifted
    ~0.3r off the wheel the current art actually carries — invisible
    under the old soft wash, glaring under a defined disc. So the crop
    finds its own center. v9882 used an annulus darkness-centroid;
    v9885 replaces it with the CENTER PROOF below (180-degree
    rotational self-overlap, grid-searched over +-0.35r) after the
    centroid was measured dragging off the wheel on arch mass. The
    offset returns in SCREEN px so the disc is drawn on the true
    center, not the nominal one. */
 var offx=0, offy=0;
 try{
  var sSide=2*rS*1.5, sSc=Math.min(1,400/sSide), sS=Math.max(40,Math.round(sSide*sSc)), sR=rS*sSc;
  var sc0=document.createElement('canvas'); sc0.width=sc0.height=sS;
  var sx0=sc0.getContext('2d'); sx0.drawImage(img,cxS-sSide/2,cyS-sSide/2,sSide,sSide,0,0,sS,sS);
  var idt=sx0.getImageData(0,0,sS,sS).data, ccx=sS/2, ccy=sS/2;
  /* CENTER PROOF (v9885, replaces the v9882 annulus centroid): the
     centroid was dragged by arch/shadow mass — measured this pass
     against a dense grid on the audit cars, it put the supra 0.24R
     off in Y and the phantom 0.35R off in X, and a displaced disc
     orbits: at theta=181 deg the supra's disc showed a bodywork
     crescent under the tire. The proof: 180-degree rotational
     self-overlap in the tire annulus (0.55r-0.95r) — the true
     center is where the wheel best matches ITSELF turned half a
     turn, which is exactly the worst case a wrong center produces.
     This pass measured EVERY candidate criterion against overlay
     ground truth on the audit wheels (centroid, hub centroid,
     radial edge energy, outer-band overlap): each is capturable
     by some wheel's asymmetric mass (the phantom's caliper fools
     the overlap, the supra's arch fools the edge energy), so the
     proof is deliberately CONSERVATIVE — the grid winner is taken
     only when it beats the DATA center by >20% (r34-class drift
     proves at 23-30%; capturable noise tops out ~17%), the refine
     is BOUNDED to the winning coarse cell (the first cut's refine
     walked the supra 0.74R down a shallow slope), and the applied
     offset is clamped to +-0.20r. Wheels without a wide-margin
     proof keep the DATA center the overlays verified. */
  var _miss=function(qx,qy){
   var sm=0,sn=0;
   for(var py2=2;py2<sS-2;py2+=3)for(var px2=2;px2<sS-2;px2+=3){
    var ddx=px2-qx,ddy=py2-qy,dd=Math.sqrt(ddx*ddx+ddy*ddy);
    if(dd<sR*0.55||dd>sR*0.95)continue;
    var rx2=Math.round(2*qx-px2),ry2=Math.round(2*qy-py2);
    if(rx2<0||ry2<0||rx2>=sS||ry2>=sS)continue;
    var o1=(py2*sS+px2)*4,o2=(ry2*sS+rx2)*4;
    var l1=idt[o1+3]<160?255:(idt[o1]*299+idt[o1+1]*587+idt[o1+2]*114)/1000;
    var l2=idt[o2+3]<160?255:(idt[o2]*299+idt[o2+1]*587+idt[o2+2]*114)/1000;
    sm+=Math.abs(l1-l2); sn++;
   }
   return sn?sm/sn:1e9;
  };
  var mNom=_miss(ccx,ccy), bX=ccx, bY=ccy, bM=mNom, stp=sR*0.117;
  for(var gy=-3;gy<=3;gy++)for(var gx=-3;gx<=3;gx++){
   var tx=ccx+gx*stp, ty=ccy+gy*stp, tm=_miss(tx,ty);
   if(tm<bM){ bM=tm; bX=tx; bY=ty; }
  }
  var gX=bX, gY=bY; /* coarse winner — the refine may not leave its cell */
  for(var rd=0;rd<2;rd++){
   stp/=3; var imp=true;
   while(imp){ imp=false;
    for(var dy8=-1;dy8<=1;dy8++)for(var dx8=-1;dx8<=1;dx8++){
     if(!dx8&&!dy8)continue;
     var ux=bX+dx8*stp, uy=bY+dy8*stp;
     if(Math.abs(ux-gX)>sR*0.117||Math.abs(uy-gY)>sR*0.117)continue;
     var um=_miss(ux,uy);
     if(um<bM-1e-9){ bM=um; bX=ux; bY=uy; imp=true; }
    }
   }
  }
  if(bM<mNom*0.80){
   var vox=bX-ccx, voy=bY-ccy, vol=Math.sqrt(vox*vox+voy*voy), vmx=sR*0.20;
   if(vol>vmx){ vox*=vmx/vol; voy*=vmx/vol; }
   ccx+=vox; ccy+=voy;
  }
  offx=(ccx-sS/2)/sSc; offy=(ccy-sS/2)/sSc;
 }catch(e2){ offx=0; offy=0; }
 cxS+=offx; cyS+=offy;
 var bw=Math.max(0.01,(box?box[2]-box[0]:1)), bh=Math.max(0.01,(box?box[3]-box[1]:1));
 var dxs=w?offx/iw/bw*w:0, dys=h?offy/ih/bh*h:0;
 var side=2*rS*1.14, sc=Math.min(1,300/side), S=Math.max(40,Math.round(side*sc)), R=rS*sc;
 var base=document.createElement('canvas'); base.width=base.height=S;
 var bx=base.getContext('2d'); if(!bx)return null;
 bx.drawImage(img,cxS-side/2,cyS-side/2,side,side,0,0,S,S);
 var gst1=_wmGhost(base,S,R,WM_ARC[1],3,0.45), gst2=_wmGhost(base,S,R,WM_ARC[2],5,0.50), gst3=_wmGhost(base,S,R,WM_ARC[3],9,0.50);
 var built={stages:[_wmMask(base,S,R),_wmMask(_wmStageImg(gst1,base,S,R),S,R),_wmMask(_wmStageImg(gst2,base,S,R),S,R),_wmMask(_wmStageImg(gst3,base,S,R),S,R)],S:S,R:R,dxs:dxs,dys:dys};
 per[k]=built; return built;
}
/* Integrate + draw every wheel disc for this frame. Ws is drawCar's
   own wheel geometry (screen px, circle convention); fx is the factor
   model (its rpm feeds the launch-burst surface speed). Publishes
   window.__wheelMotion for the probes: per-wheel omega/stage/vs/v/rm
   beside the car's mph, so a capture can be audited against physics. */
function _wmDiscs(g,car,w,h,Ws,st,img,box,iw,ih,fx){
 if(!Ws.length||!car)return;
 var key=_wmKey(st,car), S=_wm[key]||(_wm[key]={th:{},sg:{},sph:{}});
 var dt=Math.max(0.001,Math.min(0.05,st.dt||1/60));
 var v=Math.max(0,(st.mph||0))*0.44704;
 var leg=Math.max(0,Math.min(1,st.slip||0));
 var ts=(st.tire&&typeof st.tire.slip==='number')?st.tire.slip:0;
 var slipR=Math.min(1.6,Math.max(ts,leg*1.15));
 var D=(typeof DIMS!=='undefined'&&car)?DIMS[car.id]:null;
 var rep={car:car.id,lane:st.lane||'',mph:+((st.mph||0).toFixed(1)),discs:0,wheels:[]};
 for(var n=0;n<Ws.length;n++){ var W=Ws[n];
  var rm=D?Math.max(0.09,W.rx*D.len/w):0.33;
  var vs=v;
  if(W.drv){ vs=v*(1+slipR); var burst=leg*11*(0.35+0.65*(fx?fx.throttle:0.5)); if(burst>vs)vs=burst; } /* burst ceiling 11 m/s surface speed (~25 MPH) scaled by THROTTLE (the demand the driver is making at the hit): at the clutch drop the tire turns at engine speed through the gearing while the car barely moves, and the game tach reads gear position, not launch rpm — throttle is the honest in-sim cause. The launch envelope (st.slip) windows it; the physics term v*(1+slip) takes over as v builds */
  var om=vs/rm;
  var th=(S.th[W.idx]||0)+om*dt; S.th[W.idx]=th;
  var sg=_wmStage(om,S.sg[W.idx]||0); S.sg[W.idx]=sg;
  var b=_wmBuild(img,iw,ih,car,W.idx,box,w,h);
  if(b){ g.save(); g.translate(W.cx+(b.dxs||0),W.cy+(b.dys||0)); g.rotate(st.mirror?-th:th); var kk=W.rx/b.R; g.scale(kk,kk); g.drawImage(b.stages[sg],-b.S/2,-b.S/2); g.restore(); rep.discs++; } /* st.mirror: the caller flips the whole car context (g.scale(-1,1)) — the disc crop rides the same flip as the sprite, so only the rotation sign turns with it. b.dxs/dys: the recenter offset in screen px — the disc lands on the wheel the art actually carries */
  rep.wheels.push({i:W.idx,drv:!!W.drv,om:+om.toFixed(1),stage:sg,vs:+vs.toFixed(2),v:+v.toFixed(2),rm:+rm.toFixed(3),th:+(((th*180/Math.PI)%360+360)%360).toFixed(0),dx:+((b&&b.dxs)||0).toFixed(1),dy:+((b&&b.dys)||0).toFixed(1)}); /* v9887: dx/dy publish the disc's drawn center offset (CENTER PROOF) so probes can sample the spinning wheel around its own true center */
 }
 window.__wheelMotion=rep;
}

/* ================= v9884 MECHANICAL TRUTH PHASE 2 — SUSPENSION & BODY
   (owner program, marketing/mechanical-truth/PROGRAM.md phase 2).
   The body reads the same state the wheels already obey: load
   transfer (physics.tireState — a*hcg/(g*wheelbase) off the machine's
   REAL dims), signed acceleration (the sim's realized dv/dt —
   penalties, boost, bottoming scrub and failure coast included), and
   the measured RPM drop at each shift (fed as st.shiftDrop by
   index.html: needle fraction lost across the gear change). Plus
   slip, from the same tireState. bodyFactors is the PURE model
   (same inputs, same outputs — diag-asserted, like factors());
   bodyStep integrates it per lane|car on the game's own pitch spring
   (k=90, c=11 — the spring _drawSide has ridden since v7317).
   - LAUNCH SQUAT / NOSE LIFT: pitch target = transfer x 9.0 deg x
     compliance, compliance a per-class suspension property (formula
     stiff, fuel cars and rigs soft). The rendered pitch composes the
     _drawSide spring (full target) with this layer's 0.35 share, so
     the calibration is set for the COMPOSED total: the strongest
     wheelie car in the game rears ~9-10 deg at the hit, a mild sedan
     ~1 deg — the spread is the physics, the ceiling is the house
     style. Squat — the body's vertical
     settle — is transfer read as a fraction of body height.
     Wheelie-prone machines (machineProfile.wheelie, fed as
     st.wheelie) earn EXTRA lift only past transfer 0.24: a mild car
     cannot borrow a fuel car's stance.
   - SHIFT LURCH: at a gear change the torque cuts — the nose dips
     by the measured drop thrown into the spring as an impulse, so
     the dip AND the recovery overshoot are the spring's own. A
     close-ratio top-gear change blips; the 1->2 drop slams.
   - TIRE SHAKE: past the Pacejka peak (slip 0.12) the driven tire
     wraps and unwraps — shake amplitude follows the slip band
     (opens at 0.14, full ~0.32, gone by ~1.2 where the tire is
     simply spinning and smoking), and its phase advances on the
     driven wheel's own omega (third harmonic — the wrap frequency
     of the tire itself). Zero slip = zero shake, exactly.
   - SHUTDOWN SETTLE: signed accel goes negative past the stripe;
     the same model reads it as brake dive (nose down ∝ decel x
     compliance), and as the car rolls to a stop every term dies to
     zero — the spring settles the body to rest stance on its own.
     At staging the parked path hard-resets the state (bodyReset):
     no residual squat crosses from one race into the next.
   - MAGLEV: levitation is its law — bodyFactors returns exact zeros
     for the Maglev Needle whatever the inputs (probe-sentinel).
   SUPERSESSION: the v9741 canned chassis envelopes in drawCar
   (fixed 1.5-degree launch envelope for every car, the perfect/good-
   only 1.3-degree shift sine, the fixed -0.85-degree finish dive and
   its _dive integrator) are retired here — motion in open
   disagreement with the machine's state is the defect class this
   program exists to kill (the ghost discs were its wheel form). */
var BODY_COMP={car:1.0,bike:1.15,kart:0.7,topfuel:1.25,rocket:0.8,chariot:0.9,hover:0.5,rig:1.2,legend:1.1,truck:1.15,formula:0.55,boat:0.9,train:0.35,absurd:1.0};
function _bc01(x){return Math.max(0,Math.min(1,x||0));}
function bodyFactors(st){
 st=st||{};
 if(st.carId==='maglevneedle')return {transfer:0,slip:0,comp:0,sus:0,trDeg:0,dive:0,tgt:0,squatFrac:0,shakeAmp:0,lurch:0,drop:0,accel:0,maglev:true};
 var tire=st.tire||null;
 var transfer=tire?Math.max(0,Math.min(0.45,+tire.transfer||0)):0;
 var slip=tire?Math.max(0,Math.min(1.6,+tire.slip||0)):0;
 var comp=BODY_COMP[st.cls||'car']||1;
 var wheelie=Math.max(0.2,Math.min(2,(typeof st.wheelie==='number')?st.wheelie:1));
 var a=(typeof st.accel==='number'&&isFinite(st.accel))?st.accel:0;
 var trDeg=transfer*9.0*comp;
 var wlExtra=Math.min(2.2,Math.max(0,wheelie-1.05)*Math.max(0,transfer-0.24)*16);
 var sus=trDeg+wlExtra;
 var dive=a<0?Math.max(-3.6,a*0.55)*comp:0;
 var squatFrac=transfer*0.085*comp+(a<0?Math.min(0.022,-a*0.0045):0);
 var mph=Math.max(0,st.mph||0);
 var band=_bc01((slip-0.14)/0.18)*(1-_bc01((slip-0.85)/0.35));
 var shakeAmp=band*(0.35+0.65*_bc01(mph/25));
 if(window.PHYS&&PHYS.shakeBand){ /* v9888: the band law is single-sourced in physics (the drivetrain state's own shake) — same formula, one implementation, so body and state can never disagree */
  shakeAmp=PHYS.shakeBand(slip,mph); band=shakeAmp/(0.35+0.65*_bc01(mph/25)); }
 var drop=_bc01(st.shiftDrop||0);
 var lurch=Math.min(3.1,drop*3.1*comp);
 return {transfer:+transfer.toFixed(3),slip:+slip.toFixed(3),comp:comp,sus:+sus.toFixed(3),trDeg:+trDeg.toFixed(3),dive:+dive.toFixed(3),tgt:+(sus+dive).toFixed(3),squatFrac:+squatFrac.toFixed(4),shakeAmp:+shakeAmp.toFixed(3),lurch:+lurch.toFixed(3),drop:+drop.toFixed(3),accel:+a.toFixed(2),maglev:false};
}
var _body={};
function _bodyKey(st,car){ return (st.lane||'')+'|'+(car?car.id:''); }
function bodyReset(car,st){
 var key=_bodyKey(st,car), S=_body[key]||(_body[key]={pitch:0,pv:0,aF:0,prevMph:0,shakePh:0,prevSAge:9});
 S.pitch=0;S.pv=0;S.aF=0;S.prevMph=Math.max(0,st.mph||0);S.prevSAge=9;
 var rep={car:car?car.id:'',lane:st.lane||'',pitch:0,squatPx:0,shakeAmp:0,shakeY:0,accel:0,transfer:0,tgt:0,lurch:0,drop:0,slip:0,rest:true};
 window.__bodyState=rep; (window.__bodyByKey=window.__bodyByKey||{})[key]=rep;
 return rep;
}
function bodyStep(car,st,dt,Ws,w,h){
 var key=_bodyKey(st,car), S=_body[key]||(_body[key]={pitch:0,pv:0,aF:0,prevMph:0,shakePh:0,prevSAge:9});
 var mph=Math.max(0,st.mph||0);
 var aRaw=(typeof st.accel==='number'&&isFinite(st.accel))?st.accel:(dt>0?((mph-S.prevMph)*0.44704)/dt:0);
 S.prevMph=mph;
 S.aF+=(aRaw-S.aF)*Math.min(1,dt*20);
 var stB={}; for(var k in st)stB[k]=st[k]; stB.accel=S.aF; stB.carId=car?car.id:'';
 var bf=bodyFactors(stB);
 /* shift event: shiftAge falls back toward 0 only at a gear change —
    throw the lurch into the spring as an impulse (peak dip ~ lurch x
    share); the recovery overshoot is the spring's own */
 var sAge=(typeof st.shiftAge==='number')?st.shiftAge:9;
 if(sAge<S.prevSAge-0.02&&sAge<0.06&&bf.lurch>0)S.pv-=bf.lurch*9.0*0.35;
 S.prevSAge=sAge;
 /* the inner layer rides a 0.35 share of the model: _drawSide's own
    spring carries the main pitch from the same factors and the two
    compose — the split keeps the total in the band the owner's eye
    approved while every degree of it is state-derived */
 var tgt=bf.tgt*0.35;
 S.pv+=((tgt-S.pitch)*90-S.pv*11)*dt; S.pitch+=S.pv*dt;
 /* shake phase advances on the driven wheel's own rotation */
 var omD=0;
 if(Ws&&Ws.length){ var D=(typeof DIMS!=='undefined'&&car)?DIMS[car.id]:null;
  for(var n=0;n<Ws.length;n++){ if(Ws[n].drv){ var rm=D?Math.max(0.09,Ws[n].rx*D.len/w):0.33; omD=(mph*0.44704*(1+bf.slip))/rm; break; } } }
 S.shakePh+=Math.min(omD*3,140)*dt;
 var shakeY=bf.shakeAmp*Math.sin(S.shakePh)*Math.min(2.2,h*0.02);
 var shakePitch=bf.shakeAmp*Math.sin(S.shakePh+1.3)*0.30;
 var squatPx=bf.squatFrac*h;
 var rep={car:car?car.id:'',lane:st.lane||'',pitch:+S.pitch.toFixed(3),squatPx:+squatPx.toFixed(2),shakeAmp:+bf.shakeAmp.toFixed(3),shakeY:+shakeY.toFixed(2),accel:+S.aF.toFixed(2),transfer:bf.transfer,tgt:bf.tgt,lurch:bf.lurch,drop:bf.drop,slip:bf.slip,rest:false};
 window.__bodyState=rep; (window.__bodyByKey=window.__bodyByKey||{})[key]=rep;
 return {pitch:S.pitch,squatPx:squatPx,shakeY:shakeY,shakePitch:shakePitch,bf:bf};
}
function driven(d,idx,n){
 if(d==='awd')return true;
 if(d==='fwd')return n>3?idx>=n-3:idx===n-1;
 if(d==='rwd')return n>3?idx<3:idx===0;
 return false;
}
/* v9857 EFFECTS LAW (owner Dec 19 02:18): no effect is a fixed
   decoration — every visual effect is computed from the factors that
   would cause it. This pure model is the single source for the wheel/
   tire/exhaust renderers: inputs are the machine's live state (speed,
   RPM fraction, throttle/load, tire slip+heat+driven load from
   physics.tireState, launch/shift event ages, nitrous flow, surface
   wetness, scene darkness) and outputs are the effect intensities the
   draw code consumes. PURE: same inputs, same outputs — diag-asserted.
   SPARK LAW inside the model: sparks exist ONLY under a genuine cause
   — a missed/ground gear (shiftSeverity>0, inside its 0.18s window) or
   bottoming (st.bottoming). Launch, clean shifts and speed alone
   produce backfire FLAME and smoke, never sparks. */
function _c01(x){return Math.max(0,Math.min(1,x||0));}
function _sm01(a,b,x){var t=_c01((x-a)/(b-a));return t*t*(3-2*t);}
function factors(st){
 st=st||{};
 var mph=Math.max(0,st.mph||0);
 var rpm=(st.rpmPct==null?null:(st.rpmPct>1?st.rpmPct/100:st.rpmPct));
 var tire=st.tire||null;
 var slipRatio=(tire&&typeof tire.slip==='number')?tire.slip:Math.max(0,st.tireSlip||0);
 var legacySlip=Math.max(0,Math.min(1,st.slip||0)); /* attract/launch envelope 0..1 */
 var spinExcess=Math.max(_c01((slipRatio-0.12)/0.55),legacySlip*legacySlip);
 var load=(tire&&typeof tire.drivenLoad==='number')?tire.drivenLoad:0.55;
 var wrinkle=(tire&&typeof tire.wrinkle==='number')?tire.wrinkle:0;
 var heat01=(st.heat01==null?0.74:_c01(st.heat01));
 var heatSmoke=heat01<0.65?(0.35+0.65*(heat01/0.65)):(heat01<=0.88?1:1+0.45*((heat01-0.88)/0.22));
 var throttle=(st.throttle==null?_c01(0.30+0.70*(rpm==null?0.4:rpm)): _c01(st.throttle));
 if(rpm==null)rpm=_c01(0.25+0.55*throttle+0.20*_sm01(30,160,mph));
 var lAge=(typeof st.launchAge==='number')?st.launchAge:9;
 var launchPulse=lAge<1.1?Math.max(0,1-lAge/1.1):0;
 var sAge=(typeof st.shiftAge==='number')?st.shiftAge:9;
 var sev=Math.max(0,Math.min(1,st.shiftSeverity||0));
 var cleanShift=(sAge<0.30&&(st.shiftPerfect||st.shiftGood))?(1-sAge/0.30):0;
 var missShift=(sev>0&&sAge<0.30)?(1-sAge/0.30):0;
 var nos=(st.nosFlow==null?(st.nitro?0.8:0):_c01(st.nosFlow));
 var topEnd=_sm01(70,190,mph);
 var exhaust=0.16+0.34*rpm+0.18*throttle+1.30*launchPulse+0.50*cleanShift+0.85*missShift*sev+1.25*nos+0.30*topEnd;
 var smoke=Math.min(1.6,(spinExcess*(0.35+0.75*load)+wrinkle*0.35+legacySlip*0.30)*heatSmoke*(0.45+0.55*Math.max(launchPulse,Math.min(1,mph/60))));
 var dry=1-(st.surfaceWet==null?0.72:_c01(st.surfaceWet));
 var dust=Math.min(1,_sm01(25,150,mph)*(0.25+0.75*spinExcess)*dry+legacySlip*0.25*dry);
 /* v9867: OFF-LINE DUST — a car running wide of the groove (the v9864
    lateral wander, fed in as st.offLine 0..1 by index.html _fxFor)
    works the loose surface at the lane's edge: dust grows with the
    off-line amount on a dry strip from low speed (8->60 mph knee —
    dirt leaves a tire long before the top-end smoke band). No
    offLine input (every pre-v9867 caller) reads identical numbers. */
 dust=Math.min(1,dust+_c01(st.offLine||0)*0.38*dry*_sm01(8,60,mph));
 var sparkCause=st.bottoming?'bottoming':((sev>0&&sAge<0.18)?'missed-shift':'');
 var spark=sparkCause==='bottoming'?0.9:(sparkCause==='missed-shift'?sev*(1-sAge/0.18):0);
 var dark=(st.darkness==null?1:_c01(st.darkness));
 var beam=dark*(0.55+0.45*Math.max(smoke,dust));
 return {exhaust:+exhaust.toFixed(3),smoke:+smoke.toFixed(3),dust:+dust.toFixed(3),
  spark:+spark.toFixed(3),sparkCause:sparkCause,nitro:+nos.toFixed(3),
  beam:+beam.toFixed(3),rpm:+rpm.toFixed(3),throttle:+throttle.toFixed(3),
  spin:+spinExcess.toFixed(3),heatSmoke:+heatSmoke.toFixed(3),topEnd:+topEnd.toFixed(3)};
}
/* v9864 CONSEQUENCES — damage art derived from the car's OWN cutout
   (the canopy rule: never pasted clip art). The overlay is drawn in
   sprite space over the car's own pixels: scrape streaks run along
   the flank that met the wall (near wall = the panel we see, mid-body
   band; far wall = the roofline band), seeded by a hash of the car id
   so HER scars are always the same scars. BENT adds crumple shading
   + a folded nose corner + hanging trim at the sill. Failure FX are
   factor-spawned: steam/smoke from the hood on an engine failure,
   smoke + flapping rubber at the driven wheel on a blowout. */
function _dmgHash(str){var h=2166136261;str=String(str);for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=(h*16777619)>>>0;}return h;}
function _dmgRng(seed){var a=seed>>>0;return function(){a|=0;a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function _drawDamage(g,car,w,h,st){
 var lvl=st.dmg|0; if(lvl<1)return;
 var side=st.dmgSide||-1, noseDir=st.noseDir||1;
 var rnd=_dmgRng(_dmgHash(car.id+"|scars"));
 var band = side<0 ? [0.18,0.58] : [0.52,0.80]; /* height-above-ground band the wall wrote on */
 var n = lvl===1?6:9;
 g.save(); g.lineCap='round';
 for(var i=0;i<n;i++){
  var fx0=0.10+rnd()*0.72, len=(0.08+rnd()*0.16)*(lvl===2?1.35:1), u=band[0]+rnd()*(band[1]-band[0]);
  var x0=(fx0-0.5)*w, x1=x0+len*w*(0.7+0.3*rnd()), y0=-h*u, sag=(rnd()-0.5)*h*0.03;
  /* broken segments, not pinstripes: a scrape skips, digs and skips —
     2-3 dashes per streak with jittered ends, bright metal over dark */
  var segs=2+Math.floor(rnd()*2), dashA=0.55+0.30*rnd();
  for(var sg=0;sg<segs;sg++){
   var sx0=x0+(x1-x0)*(sg/segs), sx1=x0+(x1-x0)*((sg+dashA)/segs), sy0=y0+(rnd()-0.5)*h*0.012, sy1=y0+(rnd()-0.5)*h*0.012;
   g.strokeStyle='rgba(8,9,13,'+(0.45+0.20*rnd())+')'; g.lineWidth=Math.max(1.3,h*0.020);
   g.beginPath(); g.moveTo(sx0,sy0+1.2); g.quadraticCurveTo((sx0+sx1)/2,(sy0+sy1)/2+sag+1.2,sx1,sy1+1.2); g.stroke();
   g.strokeStyle='rgba(228,234,244,'+(0.50+0.28*rnd())+')'; g.lineWidth=Math.max(0.8,h*0.011);
   g.beginPath(); g.moveTo(sx0,sy0); g.quadraticCurveTo((sx0+sx1)/2,(sy0+sy1)/2+sag,sx1,sy1); g.stroke();
  }
  if(i%3===2){ /* a cross-scratch where the wall bit and turned */
   var cxx=(fx0+len*0.5-0.5)*w, cyy=y0;
   g.strokeStyle='rgba(228,234,244,0.55)'; g.lineWidth=Math.max(0.8,h*0.010);
   g.beginPath(); g.moveTo(cxx-w*0.012,cyy-h*0.028); g.lineTo(cxx+w*0.014,cyy+h*0.030); g.stroke();
   g.strokeStyle='rgba(8,9,13,0.45)';
   g.beginPath(); g.moveTo(cxx-w*0.012,cyy-h*0.028+1.2); g.lineTo(cxx+w*0.014,cyy+h*0.030+1.2); g.stroke();
  }
 }
 /* paint chips: bare-metal dots along the same band */
 for(var c2=0;c2<(lvl===1?3:6);c2++){
  var cx=(0.12+rnd()*0.74-0.5)*w, cy=-h*(band[0]+rnd()*(band[1]-band[0])), cr=h*(0.008+rnd()*0.010);
  g.fillStyle='rgba(196,204,216,0.55)'; g.beginPath(); g.arc(cx,cy,cr,0,7); g.fill();
  g.fillStyle='rgba(20,20,26,0.5)'; g.beginPath(); g.arc(cx+cr*0.4,cy+cr*0.4,cr*0.55,0,7); g.fill();
 }
 if(lvl>=2){
  /* crumple: dark dent wedge + crease lines converging at the nose corner */
  var nx=noseDir*w*0.5, ny=-h*0.30;
  var dent=g.createLinearGradient(nx-noseDir*w*0.20,0,nx,0);
  dent.addColorStop(0,'rgba(5,5,9,0)'); dent.addColorStop(1,'rgba(5,5,9,0.42)');
  g.fillStyle=dent; g.beginPath();
  g.moveTo(nx-noseDir*w*0.20,-h*0.06); g.lineTo(nx,-h*0.04); g.lineTo(nx,-h*0.52); g.lineTo(nx-noseDir*w*0.13,-h*0.44); g.closePath(); g.fill();
  for(var k2=0;k2<4;k2++){
   var cy2=-h*(0.12+k2*0.10), bend=(rnd()-0.5)*h*0.05;
   g.strokeStyle='rgba(6,6,10,'+(0.40-0.05*k2)+')'; g.lineWidth=Math.max(1,h*0.013);
   g.beginPath(); g.moveTo(nx-noseDir*w*(0.05+k2*0.045),cy2); g.lineTo(nx-noseDir*w*0.012,cy2+bend); g.stroke();
   g.strokeStyle='rgba(220,226,238,0.30)'; g.lineWidth=Math.max(0.6,h*0.007);
   g.beginPath(); g.moveTo(nx-noseDir*w*(0.05+k2*0.045),cy2-1.2); g.lineTo(nx-noseDir*w*0.012,cy2+bend-1.2); g.stroke();
  }
  /* folded corner: a small dark flap tucked under the nose */
  g.fillStyle='rgba(12,12,18,0.85)';
  g.beginPath(); g.moveTo(nx-noseDir*w*0.055,-h*0.05); g.lineTo(nx-noseDir*w*0.005,-h*0.015); g.lineTo(nx-noseDir*w*0.045,-h*0.005); g.closePath(); g.fill();
  /* hanging trim: a strip torn from the sill, drooping at the rear-mid */
  var tx0=(0.30+rnd()*0.14-0.5)*w, tlen=w*(0.13+rnd()*0.06), droop=h*(0.05+rnd()*0.03);
  g.strokeStyle='rgba(16,16,22,0.9)'; g.lineWidth=Math.max(1.6,h*0.020);
  g.beginPath(); g.moveTo(tx0,-h*0.10); g.quadraticCurveTo(tx0+tlen*0.5,-h*0.10+droop,tx0+tlen,-h*0.10+droop*0.55); g.stroke();
  g.strokeStyle='rgba(200,208,220,0.5)'; g.lineWidth=Math.max(0.7,h*0.008);
  g.beginPath(); g.moveTo(tx0,-h*0.10-1.4); g.quadraticCurveTo(tx0+tlen*0.5,-h*0.10+droop-1.4,tx0+tlen,-h*0.10+droop*0.55-1.4); g.stroke();
 }
 g.restore();
}
var _failSpin={}; /* v9864: flap angle is the wheel's own rotation, accumulated from speed: omega = v / r (r = 0.33 m, a typical driven tyre) */
function _failFX(g,car,w,h,box,st,iw,ih){
 /* v9864: drawn IMMEDIATELY in this file's own idiom (the plume code's
    way — soft radial puffs as a pure function of failAge, no particle
    pool exists in wheels.js and none is invented here). Each puff's
    phase is frac(age x rate + i/N): the column rises, grows and thins
    as the failure ages; the burst envelope decays burst -> trail. */
 var age=st.failAge||0;
 function puff2(x,y,r,al,dark){
  var pg=g.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);
  if(dark){ pg.addColorStop(0,'rgba(96,102,114,'+al+')'); pg.addColorStop(.55,'rgba(70,76,88,'+(al*.8)+')'); pg.addColorStop(1,'rgba(50,55,66,0)'); }
  else{ pg.addColorStop(0,'rgba(245,249,255,'+al+')'); pg.addColorStop(.55,'rgba(203,216,232,'+(al*.92)+')'); pg.addColorStop(1,'rgba(148,166,190,0)'); }
  g.fillStyle=pg; g.beginPath(); g.ellipse(x,y,r*1.25,r*.78,0,0,7); g.fill();
 }
 if(st.fail==='engine'){
  /* steam + smoke from the hood (nose at +x in this draw space) */
  var hx=w*0.24, hy=-h*0.60, env=age<0.5?1:(age<1.6?0.72:0.45), N=8;
  for(var i=0;i<N;i++){
   var p=((age*0.55+i/N)%1+1)%1;
   puff2(hx-p*w*0.07+Math.sin(age*3.1+i*2.2)*w*0.012, hy-p*h*0.52, h*(0.09+p*0.24), 0.40*(1-p*0.55)*env, i%3===2);
  }
 } else if(st.fail==='tire'){
  /* smoke at a driven wheel + two rubber flaps still turning with it.
     Wheel geometry comes from DATA[car.id].w mapped through the same
     box math drawCar uses — there is no wheelGeom helper in this file. */
  var e=car&&DATA[car.id]; if(!e||!e.w||!e.w.length) return;
  var bw=Math.max(.01,box[2]-box[0]), bh=Math.max(.01,box[3]-box[1]), ri=-1;
  for(var j=0;j<e.w.length;j++){ if(driven(car.id,j,e.w.length)){ ri=j; break; } }
  if(ri<0)ri=0;
  var wh=e.w[ri], wrx=wh[2]*w/bw, wry0=wh[3]?wh[3]*h/bh:wrx;
  var wcx=-w/2+((wh[0]-box[0])/bw)*w, wcy=-h+((wh[1]-box[1])/bh)*h+wry0-wrx;
  var env2=age<0.4?1:0.75, N2=6;
  for(var i2=0;i2<N2;i2++){
   var p2=((age*0.8+i2/N2)%1+1)%1;
   puff2(wcx-p2*w*0.10, wcy-wrx*0.4-p2*h*0.20, wrx*(0.55+p2*0.8), 0.34*(1-p2*0.5)*env2, true);
  }
  var _sk='f'+(st.lane||''); _failSpin[_sk]=((_failSpin[_sk]||0)+((st.mph||0)*0.44704/0.33)*Math.max(0.001,Math.min(0.05,st.dt||1/60)))%(Math.PI*2);
  g.save(); g.strokeStyle='rgba(10,10,12,0.9)'; g.lineCap='round';
  for(var f2=0;f2<2;f2++){
   var a2=_failSpin[_sk]+f2*2.4, fx2=wcx+Math.cos(a2)*wrx*0.92, fy2=wcy+Math.sin(a2)*wrx*0.92;
   g.lineWidth=Math.max(1.6,wrx*0.16);
   g.beginPath(); g.moveTo(fx2,fy2); g.lineTo(fx2+Math.cos(a2)*wrx*0.55,fy2+Math.sin(a2)*wrx*0.55); g.stroke();
  }
  g.restore();
 }
}
function drawCar(g,car,w,h,box,st,iw,ih,img){
 if(!img||!(img.naturalWidth||img.width))return false;
 st=st||{};iw=iw||img.naturalWidth||img.width;ih=ih||img.naturalHeight||img.height;
 var mph=Math.max(0,st.mph||0),burn=!!st.burnout;
 var bw=Math.max(.01,box[2]-box[0]),bh=Math.max(.01,box[3]-box[1]);
 if(mph<1.5&&!(st.launchAge<0.12)&&!(st.slip>0.02)){ /* PARKED LAW: untouched sprite, zero overlay — but a car inside the launch instant (burst window / slip) is LAUNCHING, not parked: full FX path so backfire+pitch+vortex engage from frame one instead of popping in at 1.5 MPH. v9789 (owner Dec17): the old !burn exception is RETIRED — the burnout phase is still 0 MPH in staging, and the owner's staging capture showed its smoke/plume pouring off a parked car. At standstill EVERY staging phase (idle, burnout, tree, greenwait) is parked: sprite + static shadow only. Burnout feedback lives in the meter/popups/sound, not in FX on the car. */
  g.drawImage(img,box[0]*iw,box[1]*ih,bw*iw,bh*ih,-w/2,-h,w,h);
  if(st.dmg)_drawDamage(g,car,w,h,st); /* v9864: parked law keeps the sprite itself untouched — her damage overlay is part of the car, drawn from her own pixels' geometry */
  window.__comicCover={mph:0,parked:true,original:true,extraction:false};
  window.__wheelMotion={parked:true,discs:0,wheels:[],car:car?car.id:'',lane:st.lane||''};
  /* WARM-UP: staging lasts seconds — spend them building this car's
     disc stages one wheel per parked frame, so the launch frame never
     pays the build cost (on a throttled CPU four cold builds inside
     the first moving frame can eat the whole launch window). */
  if(img&&iw>0&&_wmCache){ var _we=DATA[car.id]; if(_we&&_we.w.length){ var _per=_wmCache.get(img); for(var _wi=0;_wi<_we.w.length;_wi++){ if(!_per||!_per[car.id+'#'+_wi]){ _wmBuild(img,iw,ih,car,_wi,box,w,h); break; } } } }
  bodyReset(car,st); /* v9884 STAGING STANCE LAW: the body state hard-resets at standstill — pitch, squat, shake and the accel filter read exact rest, so no residual squat from the previous race can cross into this staging */
  window.__groundFX={parked:true,pitch:0,squat:0,wake:0,shadow:0,backfire:false};return true;}
 var e=car&&DATA[car.id];
 /* v9741 wheel screen geometry up front (same math as the FX loop) */
 var Ws=[];
 if(e&&e.w.length){var _ed=e;if(st.drivetrain)_ed={d:st.drivetrain,w:e.w};
  e.w.forEach(function(wh,idx){
   var cx=-w/2+((wh[0]-box[0])/bw)*w,cy=-h+((wh[1]-box[1])/bh)*h;
   var rx=wh[2]*w/bw,ry0=wh[3]?wh[3]*h/bh:rx,ry=rx;cy=cy+ry0-rx;
   if(rx>=3)Ws.push({cx:cx,cy:cy,rx:rx,ry:ry,idx:idx,drv:driven(_ed.d,idx,e.w.length),wy:cy+ry});});}
 function _sm9741(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
 var red9741=st.reduced?0.5:1, dt9741=Math.max(0.001,Math.min(0.05,st.dt||1/60));
 /* --- v9884 chassis dynamics: the body model (see bodyFactors) ---
    pitch/squat/shake integrated from transfer, signed accel, the
    measured shift drop and slip. The v9741 canned envelopes that
    lived here (fixed 1.5-degree launch envelope for every car, the
    perfect/good-only shift sine, the fixed -0.85 finish dive + the
    _dive integrator) are SUPERSEDED — every car wore the same motion
    whatever her state, the ghost-disc defect in body form. */
 var lAge=(typeof st.launchAge==='number')?st.launchAge:9;
 var sAge=(typeof st.shiftAge==='number')?st.shiftAge:9;
 var _body9884=bodyStep(car,st,dt9741,Ws,w,h);
 var pitchDeg=_body9884.pitch*red9741, squatPx=_body9884.squatPx*red9741, shakeY=_body9884.shakeY, shakeP=_body9884.shakePitch*red9741;
 /* --- v9741 ground plane (unrotated, drawn under the sprite) --- */
 var spd9741=_sm9741(40,120,mph);
 var wakeA=Ws.length?(0.15+0.20*spd9741):0; /* alpha 0.15-0.35 band */
 var shA=0.55+0.35*_sm9741(2,60,mph); /* motion contact core, up to 0.90 */
 if(Ws.length){
  for(var _wi=0;_wi<Ws.length;_wi++){var W0=Ws[_wi];
   if(mph>40&&W0.drv){ /* tapered translucent tire wake + wet sheen */
    var wkLen=W0.rx*(2.2+3.4*spd9741), wkH=Math.max(4,W0.ry*0.52), wkA=wakeA*(st.reduced?0.7:1);
    var wg2=g.createLinearGradient(W0.cx-wkLen,0,W0.cx,0);
    wg2.addColorStop(0,'rgba(168,188,214,0)');wg2.addColorStop(.55,'rgba(168,188,214,'+(wkA*0.55).toFixed(3)+')');wg2.addColorStop(1,'rgba(178,198,220,'+wkA.toFixed(3)+')');
    g.fillStyle=wg2;g.beginPath();
    g.moveTo(W0.cx-wkLen,W0.wy-wkH*0.30);g.lineTo(W0.cx,W0.wy-wkH);
    g.lineTo(W0.cx,W0.wy-0.5);g.lineTo(W0.cx-wkLen,W0.wy-0.5);g.closePath();g.fill();
    var sg2=g.createLinearGradient(W0.cx-wkLen,0,W0.cx,0);
    sg2.addColorStop(0,'rgba(140,170,205,0)');sg2.addColorStop(1,'rgba(150,180,215,'+(wkA*0.45).toFixed(3)+')');
    g.fillStyle=sg2;g.beginPath();
    g.moveTo(W0.cx-wkLen,W0.wy+1);g.lineTo(W0.cx,W0.wy+1);
    g.lineTo(W0.cx,W0.wy+1+wkH*0.38);g.lineTo(W0.cx-wkLen,W0.wy+1+wkH*0.16);g.closePath();g.fill();}
   /* deepened contact shadow core under the tire */
   var shg=g.createRadialGradient(W0.cx,W0.wy+1.5,0,W0.cx,W0.wy+1.5,W0.rx*1.3);
   shg.addColorStop(0,'rgba(0,0,0,'+shA.toFixed(3)+')');shg.addColorStop(.7,'rgba(0,0,0,'+(shA*0.55).toFixed(3)+')');shg.addColorStop(1,'rgba(0,0,0,0)');
   g.save();g.translate(W0.cx,W0.wy+1.5);g.scale(1,Math.max(2.5,W0.ry*0.15)/(W0.rx*1.3));g.translate(-W0.cx,-(W0.wy+1.5));
   g.fillStyle=shg;g.beginPath();g.arc(W0.cx,W0.wy+1.5,W0.rx*1.3,0,7);g.fill();g.restore();}
  if(Ws.length>1){ /* bottom-edge occlusion band on the ground line only */
   var _x0=Ws[0].cx-Ws[0].rx*0.9,_x1=Ws[Ws.length-1].cx+Ws[Ws.length-1].rx*0.9,_wyB=Ws[0].wy;
   var obg=g.createLinearGradient(0,_wyB-0.5,0,_wyB+5);
   obg.addColorStop(0,'rgba(0,0,0,'+(0.34*_sm9741(2,40,mph)).toFixed(3)+')');obg.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=obg;g.fillRect(Math.min(_x0,_x1),_wyB-0.5,Math.abs(_x1-_x0),5.5);}}
 /* UNTOUCHED SPRITE under a rear-contact-patch pivot pitch (body only) */
 var piv=Ws.length?Ws[0]:{cx:-w*0.30,cy:0,ry:0,wy:0,rx:w*0.09}; /* v9867: the wheel-less fallback pivot carried no rx — the aero-ribbon block reads piv.rx, so a wheel-less car at 80+ mph built a NaN gradient and threw (the attract drawCarAt page error in the v9867 capture log). rx now defaults to a plausible wheel radius. */
 for(var _pi2=1;_pi2<Ws.length;_pi2++)if(Ws[_pi2].cx<piv.cx)piv=Ws[_pi2];
 var fx=factors(st); /* v9882: the factor model is computed before the sprite (it is a pure function of st — order changes nothing it returns) so the wheel discs read the SAME fx object the FX section below consumes: its throttle feeds the launch-burst surface speed */
 g.save();
 g.translate(piv.cx,piv.wy);g.rotate(-(pitchDeg+shakeP)*Math.PI/180);g.translate(-piv.cx,-piv.wy+squatPx+shakeY);
 g.drawImage(img,box[0]*iw,box[1]*ih,bw*iw,bh*ih,-w/2,-h,w,h);
 /* v9882: her own wheels, turning at their true rate, drawn inside
    the same pitch transform so they stay glued to the sprite */
 if(Ws.length)_wmDiscs(g,car,w,h,Ws,st,img,box,iw,ih,fx);
 g.restore();
 /* --- v9741 tailpipe backfire burst: launch + PERFECT/GOOD shifts --- */
 var bfAge=9;
 if(lAge<bfAge)bfAge=lAge;
 if(sAge<bfAge&&(st.shiftPerfect||st.shiftGood))bfAge=sAge;
 var bfOn=bfAge<0.12&&!!e;

 window.__groundFX={parked:false,pitch:+pitchDeg.toFixed(2),squat:+squatPx.toFixed(1),shake:+_body9884.bf.shakeAmp.toFixed(2),wake:+(mph>40?wakeA:0).toFixed(2),shadow:+shA.toFixed(2),backfire:bfOn,lane:st.lane||''};
 if(!e||!e.w.length)return true;
 if(st.drivetrain)e={d:st.drivetrain,w:e.w};
 var now=performance.now()*0.001,red=st.reduced?0.45:1;
 function sm(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
 var mid=Math.max(sm(2,10,mph)*(1-sm(72,88,mph)),(st.slip||0)*0.88),hi=sm(70,88,mph); /* v9741 launch slip buries driven wheels from frame one */
 function puff(x,y,r,al,ink,tint){var pg=g.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);
  if(tint){pg.addColorStop(0,'rgba(0,240,255,'+al+')');pg.addColorStop(.55,'rgba(0,240,255,'+(al*.55)+')');
  pg.addColorStop(.85,'rgba(11,14,23,'+(al*.65)+')');pg.addColorStop(1,'rgba(11,14,23,0)');}
  else{pg.addColorStop(0,'rgba(245,249,255,'+al+')');pg.addColorStop(.55,'rgba(203,216,232,'+(al*.92)+')');
  pg.addColorStop(.85,'rgba(148,166,190,'+(al*.75)+')');pg.addColorStop(1,'rgba(148,166,190,0)');}
  g.fillStyle=pg;g.beginPath();g.ellipse(x,y,r*1.25,r*.78,0,0,7);g.fill();
  if(ink){g.strokeStyle='rgba(10,14,22,'+(al*.35)+')';g.lineWidth=Math.max(1.2,r*.045);
   g.beginPath();g.ellipse(x,y,r*1.18,r*.72,0,Math.PI*.15,Math.PI*1.05);g.stroke();}}
 function sparks(W,al){g.save();g.lineCap='round';
  for(var i=0;i<14;i++){var sd=Math.sin(i*127.1+Math.floor(now*14)*39.7+W.idx*17)*.5+.5;
   var x0=W.cx-W.rx*(.4+sd*1.8),y0=W.cy+W.ry*(.75-sd*.5);
   g.strokeStyle=i%3?'rgba(255,190,60,'+(al*.9)+')':'rgba(255,240,180,'+al+')';
   g.lineWidth=Math.max(1.2,W.rx*.03);g.beginPath();g.moveTo(x0,y0);g.lineTo(x0-W.rx*.35,y0+W.ry*.08);g.stroke();}
  g.restore();}

 /* v9573 Mach/Sonic Needle rocket FX polish: staging vapor,
    tapered additive shock-diamond plume cones fading to smoke,
    ground ribbon burying bogie wheels >100, nose shock-cone
    (chevrons deleted), comic-inked ribbed flutter chute.
    Sprite untouched; parked 0 MPH zero overlay. */
 function needleFX(){
  var rearX=-w/2,nozY=-h*0.49,red2=st.reduced?0.45:1,nozYs=[-h*0.62,-h*0.36];
  if(burn&&mph<1.5){ /* staging vapor venting */
   nozYs.forEach(function(ny){for(var i=0;i<8;i++){var t=(now*0.55+i/8)%1;
    puff(rearX+w*0.03-t*w*0.15,ny+t*h*0.14+Math.sin(now*3+i*2.1)*3,h*(0.04+t*0.10),0.5*(1-t)*red2,false,true);}});
   window.__needleFX={stage:'vapor',mph:0};return;}
  if(mph<1.5)return;
  /* --- tapered additive plume cones, fade into smoke --- */
  g.save();g.globalCompositeOperation='lighter';
  nozYs.forEach(function(ny,ni){
   var plumeLen=w*(0.24+Math.min(1,mph/220)*0.32),flick=0.94+0.06*Math.sin(now*47+ni*2.3);
   var tipX=rearX-plumeLen*flick;
   /* outer cone: pointed tip, alpha dies to zero — no hard cutoff */
   var pg=g.createLinearGradient(tipX,0,rearX,0);
   pg.addColorStop(0,'rgba(0,240,255,0)');pg.addColorStop(.35,'rgba(0,240,255,'+(0.20*red2)+')');
   pg.addColorStop(.68,'rgba(245,184,65,'+(0.48*red2)+')');pg.addColorStop(.92,'rgba(245,184,65,'+(0.80*red2)+')');
   pg.addColorStop(1,'rgba(255,255,255,'+(0.95*red2)+')');
   g.fillStyle=pg;g.beginPath();
   g.moveTo(tipX,ny);
   g.quadraticCurveTo(rearX-plumeLen*0.22,ny-h*0.14,rearX,ny-h*0.038);
   g.lineTo(rearX,ny+h*0.038);
   g.quadraticCurveTo(rearX-plumeLen*0.22,ny+h*0.14,tipX,ny);
   g.fill();
   /* white-hot core, narrower + shorter, pointed */
   var coreLen=plumeLen*0.62,coreTip=rearX-coreLen*flick;
   var cg2=g.createLinearGradient(coreTip,0,rearX,0);
   cg2.addColorStop(0,'rgba(0,240,255,0)');cg2.addColorStop(.5,'rgba(245,184,65,'+(0.55*red2)+')');
   cg2.addColorStop(1,'rgba(255,255,255,'+(0.98*red2)+')');
   g.fillStyle=cg2;g.beginPath();
   g.moveTo(coreTip,ny);
   g.quadraticCurveTo(rearX-coreLen*0.4,ny-h*0.045,rearX,ny-h*0.018);
   g.lineTo(rearX,ny+h*0.018);
   g.quadraticCurveTo(rearX-coreLen*0.4,ny+h*0.045,coreTip,ny);
   g.fill();
   /* glowing shock diamonds, shrinking + fading down-plume */
   for(var d=0;d<6;d++){var t2=d/5,dx=rearX-plumeLen*(0.08+t2*0.72);
    var ds=h*(0.052*(1-t2*0.55))*flick,da=(0.95-t2*0.75)*red2;
    var dg=g.createRadialGradient(dx,ny,0,dx,ny,ds*2.1);
    var dc=d%2?'0,240,255':'245,184,65';
    dg.addColorStop(0,'rgba(255,255,255,'+da+')');
    dg.addColorStop(.35,'rgba('+dc+','+(da*.75)+')');
    dg.addColorStop(1,'rgba('+dc+',0)');
    g.fillStyle=dg;g.beginPath();
    g.moveTo(dx-ds*2.0,ny);g.lineTo(dx,ny-ds);g.lineTo(dx+ds*2.0,ny);g.lineTo(dx,ny+ds);g.closePath();g.fill();}
  });
  g.restore();
  /* turbulent smoke where plume dies */
  nozYs.forEach(function(ny,ni){
   var plumeLen=w*(0.24+Math.min(1,mph/220)*0.32);
   for(var i=0;i<7;i++){var t3=i/6;
    puff(rearX-plumeLen*(0.55+t3*0.55),ny+Math.sin(now*6+i*2.6+ni*3)*h*0.05-t3*h*0.06,
     h*(0.07+t3*0.13),0.34*(1-t3*0.7)*red2,i%3===0,true);}});
  /* --- ground ribbon >100: bury the bogie wheels --- */
  var gnd=sm(100,185,mph);
  if(gnd>0.02){
   var bandH=Math.max(12,h*0.115)*gnd,gy=0;
   var rg=g.createLinearGradient(0,gy-bandH*1.6,0,gy);
   rg.addColorStop(0,'rgba(0,240,255,0)');
   rg.addColorStop(.55,'rgba(0,240,255,'+(0.30*gnd*red2)+')');
   rg.addColorStop(1,'rgba(0,240,255,'+(0.62*gnd*red2)+')');
   g.fillStyle=rg;g.beginPath();
   g.moveTo(-w*0.95,gy);
   for(var gx=-w*0.95;gx<=w*0.52;gx+=w*0.08)
    g.lineTo(gx,gy-bandH*(0.75+0.25*Math.sin(now*18+gx*0.05)));
   g.lineTo(w*0.52,gy);g.closePath();g.fill();
   /* dust/vapor puffs rolling along the rail */
   for(var pi=0;pi<14;pi++){var px=-w*0.85+((pi/14+now*0.9)%1)*w*1.4;
    puff(px,gy-bandH*0.45,h*(0.05+((pi*37)%3)*0.02),0.30*gnd*red2,pi%4===0,true);}
   /* horizontal speed streaks in the band */
   g.save();g.lineCap='round';
   for(var si=0;si<8;si++){var sy=gy-bandH*(0.15+si*0.11),slen=w*(0.35+((si*53)%4)*0.16);
    var sx=w*0.5-((now*(1.4+mph/300)+si*0.37)%1)*w*1.5;
    var sg=g.createLinearGradient(sx-slen,0,sx,0);
    var sc=si%3===0?'0,240,255':(si%3===1?'255,255,255':'245,184,65');
    sg.addColorStop(0,'rgba('+sc+',0)');sg.addColorStop(1,'rgba('+sc+','+(0.85*gnd*red2)+')');
    g.strokeStyle=sg;g.lineWidth=Math.max(1.6,h*0.016);
    g.beginPath();g.moveTo(sx-slen,sy);g.lineTo(sx,sy);g.stroke();}
   g.restore();}
  /* --- nose shock-cone >=250 (floating chevrons deleted) --- */
  if(mph>=250){
   var apexX=w*0.48,apexY=-h*0.40,cone=sm(250,340,mph);
   g.save();g.globalCompositeOperation='lighter';
   for(var ci=0;ci<2;ci++){
    var back=w*(0.72-ci*0.24),spread=h*(0.44-ci*0.15),ca=(0.14-ci*0.05)*cone*red2;
    var ng=g.createLinearGradient(apexX-back,0,apexX,0);
    ng.addColorStop(0,'rgba(0,240,255,0)');
    ng.addColorStop(.7,'rgba(0,240,255,'+(ca*.7)+')');
    ng.addColorStop(1,'rgba(255,255,255,'+ca+')');
    g.fillStyle=ng;g.beginPath();
    g.moveTo(apexX,apexY);
    g.quadraticCurveTo(apexX-back*0.55,apexY-spread*0.55,apexX-back,apexY-spread);
    g.quadraticCurveTo(apexX-back*0.72,apexY,apexX-back,apexY+spread);
    g.quadraticCurveTo(apexX-back*0.55,apexY+spread*0.55,apexX,apexY);
    g.fill();
    /* crisp cone edge lines */
    g.strokeStyle='rgba(0,240,255,'+((0.75-ci*0.25)*cone*red2)+')';
    g.lineWidth=Math.max(1.6,h*0.018);g.lineCap='round';
    g.beginPath();g.moveTo(apexX,apexY);
    g.quadraticCurveTo(apexX-back*0.55,apexY-spread*0.55,apexX-back,apexY-spread);g.stroke();
    g.beginPath();g.moveTo(apexX,apexY);
    g.quadraticCurveTo(apexX-back*0.55,apexY+spread*0.55,apexX-back,apexY+spread);g.stroke();}
   g.restore();
   /* horizontal streaks off the nose */
   g.save();g.lineCap='round';
   for(var hi2=0;hi2<7;hi2++){var hy=-h*(0.08+hi2*0.13),hlen=w*(0.5+((hi2*41)%3)*0.25);
    var hx=w*0.55-((now*(1.8+mph/260)+hi2*0.29)%1)*w*1.6;
    var hg=g.createLinearGradient(hx-hlen,0,hx,0);
    hg.addColorStop(0,'rgba(255,255,255,0)');
    hg.addColorStop(1,'rgba(255,255,255,'+(0.8*cone*red2)+')');
    g.strokeStyle=hg;g.lineWidth=Math.max(1.4,h*0.013);
    g.beginPath();g.moveTo(hx-hlen,hy);g.lineTo(hx,hy);g.stroke();}
   g.restore();}
  if(st.brake||st.chute){ /* trap flash + comic chute */
   var fl=0.55+0.45*Math.sin(now*22);
   var fg=g.createRadialGradient(rearX,nozY,0,rearX,nozY,w*0.30);
   fg.addColorStop(0,'rgba(245,184,65,'+(0.35*fl*red2)+')');fg.addColorStop(1,'rgba(245,184,65,0)');
   g.fillStyle=fg;g.beginPath();g.ellipse(rearX,nozY,w*0.16,h*0.42,0,0,7);g.fill();
   var bill=1+0.045*Math.sin(now*7),flut=Math.sin(now*11)*0.03;
   var chX=rearX-w*0.27,chY=nozY-h*0.28,chW=w*0.078*bill,chH=h*0.26;
   g.save();
   g.translate(chX,chY);g.rotate(flut);
   /* shroud lines to the tail */
   g.strokeStyle='rgba(0,240,255,'+(0.92*red2)+')';g.lineWidth=Math.max(1.2,h*0.012);
   g.beginPath();
   g.moveTo(rearX-chX,nozY-chY);g.lineTo(chW*0.55,-chH*0.75);
   g.moveTo(rearX-chX,nozY-chY+h*0.05);g.lineTo(chW*0.55,chH*0.75);
   g.moveTo(rearX-chX,nozY-chY+h*0.02);g.lineTo(chW*0.55,0);g.stroke();
   /* dome silhouette, clipped panel stripes + dark ribs */
   g.beginPath();g.ellipse(0,0,chW,chH,0,Math.PI*0.5,Math.PI*1.5);g.closePath();
   g.save();g.clip();
   var panels=['#0b0e17','#f5b841','#0b0e17','#ff1e8a','#0b0e17'];
   for(var qi=0;qi<5;qi++){g.fillStyle=panels[qi];
    g.fillRect(-chW,-chH+qi*(chH*2/5),chW*1.05,chH*2/5+1);}
   var shade=g.createLinearGradient(-chW,0,chW*0.2,0);
   shade.addColorStop(0,'rgba(255,255,255,.38)');shade.addColorStop(.55,'rgba(255,255,255,0)');
   shade.addColorStop(1,'rgba(5,8,16,.45)');
   g.fillStyle=shade;g.fillRect(-chW,-chH,chW*1.1,chH*2);
   g.restore();
   /* ribs + ink outline */
   g.strokeStyle='rgba(11,14,23,.85)';g.lineWidth=Math.max(1.6,h*0.02);
   g.beginPath();g.ellipse(0,0,chW,chH,0,Math.PI*0.5,Math.PI*1.5);g.closePath();g.stroke();
   g.lineWidth=Math.max(1.2,h*0.014);
   for(var ri=1;ri<5;ri++){var ry=-chH+ri*(chH*2/5);
    var rx2=chW*Math.sqrt(Math.max(0,1-(ry/chH)*(ry/chH)));
    g.beginPath();g.moveTo(-rx2,ry);
    g.quadraticCurveTo(-chW*0.25,ry+Math.sin(now*13+ri*2)*h*0.012,0,ry);g.stroke();}
   g.restore();
   /* 435 TRAP comic burst — exact palette, navy ink */
   if(mph>=380||st.trap){
    var bx2=-w*0.02,by2=-h*1.32,br=Math.min(w*0.34,h*1.05),pulse=1+0.04*Math.sin(now*16);
    g.save();g.translate(bx2,by2);g.rotate(-0.045);g.scale(pulse,pulse);
    g.beginPath();
    for(var sp=0;sp<24;sp++){var sang=sp/24*Math.PI*2,srad=sp%2?br*0.78:br;
     var sx2=Math.cos(sang)*srad,sy2=Math.sin(sang)*srad*0.52;
     if(sp===0)g.moveTo(sx2,sy2);else g.lineTo(sx2,sy2);}
    g.closePath();
    /* v9645 navy core, cyan/magenta double border (SHIFT SNAP match) */
    var bg=g.createRadialGradient(0,0,br*0.1,0,0,br);
    bg.addColorStop(0,'#16203a');bg.addColorStop(.65,'#0b0e17');bg.addColorStop(1,'#0b0e17');
    g.fillStyle=bg;g.fill();
    g.strokeStyle='#00f0ff';g.lineWidth=Math.max(3.5,h*0.04);g.lineJoin='round';g.stroke();
    g.beginPath();
    for(var sp2=0;sp2<24;sp2++){var sang2=sp2/24*Math.PI*2,srad2=(sp2%2?br*0.78:br)*0.88;
     var sx3=Math.cos(sang2)*srad2,sy3=Math.sin(sang2)*srad2*0.52;
     if(sp2===0)g.moveTo(sx3,sy3);else g.lineTo(sx3,sy3);}
    g.closePath();g.strokeStyle='#ff1e8a';g.lineWidth=Math.max(2.5,h*0.026);g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    g.font='italic 900 '+Math.round(h*0.30)+'px Arial, sans-serif';
    g.fillStyle='#00f0ff';g.fillText('435 MPH',h*0.035,h*0.035-h*0.17);
    g.fillStyle='#f5b841';g.fillText('435 MPH',0,-h*0.17);
    g.font='italic 900 '+Math.round(h*0.34)+'px Arial, sans-serif';
    g.fillStyle='#ff1e8a';g.fillText('TRAP!',h*0.04,h*0.04+h*0.20);
    g.fillStyle='#ffffff';g.fillText('TRAP!',0,h*0.20);
    g.restore();}
  }
  window.__needleFX={stage:(st.brake||st.chute)&&(mph>=380||st.trap)?'trap-burst':(st.brake||st.chute?'chute':(mph>=250?'shock-cone':(mph>100?'ground-ribbon':'plume'))),mph:Math.round(mph),ground:+gnd.toFixed(2)};
 }
 if(car&&(car.id==='machneedle'||car.id==='sonicneedle')){needleFX();window.__comicCover={mph:Math.round(mph),needle:true,extraction:false};return true;}
 /* v9857: every wheel/tire effect below reads its intensity from the factor model (fx, computed before the sprite since v9882), never a band constant */
 /* v9882 TIRE SMOKE — the plume burial is retired with the veil: smoke
    is now ONLY what the factor model says the tire is making (slip x
    heat x driven load, plus off-line/speed dust), and it leaves from
    the contact patch and trails BEHIND the wheel — it never covers
    the wheel's face. The puff phase advances with the smoke amount
    itself, so no factor = no motion (Effects Law). */
 function tireSmoke(W,amt,dust){
  var key=_wmKey(st,car), S=_wm[key]||(_wm[key]={th:{},sg:{},sph:{}});
  var ph=S.sph[W.idx]||0; ph+=dt9741*(0.35+0.85*amt); S.sph[W.idx]=ph;
  var vK=Math.min(1,mph/26);
  for(var i=0;i<7;i++){ var tt=((ph*0.5+i/7)%1+1)%1;
   var a=amt*0.34*Math.sin(Math.PI*Math.min(1,tt*1.12))*(dust?0.7:1);
   if(a<0.01)continue;
   puff(W.cx-W.rx*(0.30+tt*2.05)*(0.30+0.70*vK), W.wy-W.ry*(0.05+tt*(0.95-0.55*vK)), W.rx*(0.52+tt*1.05), a, dust&&i%2===0);
  }
 }
 e.w.forEach(function(wh,idx){
  var cx=-w/2+((wh[0]-box[0])/bw)*w,cy=-h+((wh[1]-box[1])/bh)*h;
  var rx=wh[2]*w/bw,ry0=wh[3]?wh[3]*h/bh:rx,ry=rx;cy=cy+ry0-rx;
  if(rx<3)return;
  var W={cx:cx,cy:cy,rx:rx,ry:ry,wy:cy+ry,idx:idx,drv:driven(e.d,idx,e.w.length)};
  if(fx.spark>0.02&&W.drv)sparks(W,fx.spark*red); /* v9857 SPARK LAW: factor-gated only — missed/ground gear or bottoming, never speed or a clean shift */
  if(W.drv&&fx.smoke>0.03)tireSmoke(W,Math.min(1.15,fx.smoke),false);
  if(fx.dust>0.05&&mph>25)tireSmoke(W,fx.dust*0.5,true);
 });
 /* --- v9882: the v9741 NORTH STAR vortex veil is RETIRED. Its law
    ("every wheel hidden in motion") belonged to the cover system that
    hid static sprite wheels; Mechanical Truth phase 1 turns the
    car's own wheels at their true rate, so there is nothing left to
    hide — the veil, the motion wash and the plume burial are gone,
    and what remains around the wheels is only what the factors cause:
    tire smoke/dust from the patch (above), factor-gated sparks, the
    bottoming fountain and the aero ribbons (below). --- */
 var vortexA=0, vortexMin=1; /* telemetry names kept at 0 — the veil is gone, not quiet */
 /* spark fountain: v9857 SPARK LAW — driven patches spark ONLY under
    the factor model's genuine causes (missed/ground gear inside its
    window, or bottoming). The old launch + PERFECT/GOOD-shift fountain
    is retired: a clean shift makes backfire flame, not sparks. */
 var sparkEnv=fx.spark;
 var sparkOn=sparkEnv>0.02&&Ws.some(function(W){return W.drv;});
 if(sparkOn){
  var emitters=Ws.filter(function(W){return W.drv;});
  var prim=emitters[0];
  emitters.forEach(function(W){if(e.d==='fwd'?W.cx>prim.cx:W.cx<prim.cx)prim=W;});
  emitters.forEach(function(W){
   var inten=(W===prim?1:0.5)*sparkEnv*red; if(inten<=0.02)return;
   g.save();g.lineCap='round';
   for(var _si=0;_si<16;_si++){
    var sd=Math.sin(_si*131.7+Math.floor(now*16)*47.3+W.idx*23)*.5+.5;
    var sd2=Math.sin(_si*57.9+Math.floor(now*16)*31.1)*.5+.5;
    var sx0=W.cx-W.rx*0.55, sy0=W.wy-1, sl2=W.rx*(0.7+sd*1.9)*Math.min(1,sparkEnv+0.3);
    var col=_si%4===0?'255,255,255':(_si%3===0?'245,184,65':'255,150,50');
    g.strokeStyle='rgba('+col+','+(inten*(0.55+sd*0.45)).toFixed(3)+')';
    g.lineWidth=Math.max(1,W.rx*0.028);
    g.beginPath();g.moveTo(sx0,sy0);g.lineTo(sx0-sl2,sy0-sd2*W.ry*0.16+(sd-0.5)*2);g.stroke();}
   var hg2=g.createRadialGradient(W.cx-W.rx*0.4,W.wy-1,0,W.cx-W.rx*0.4,W.wy-1,W.rx*0.8);
   hg2.addColorStop(0,'rgba(255,230,170,'+(0.5*inten).toFixed(3)+')');
   hg2.addColorStop(.5,'rgba(245,184,65,'+(0.30*inten).toFixed(3)+')');
   hg2.addColorStop(1,'rgba(245,184,65,0)');
   g.fillStyle=hg2;g.beginPath();g.ellipse(W.cx-W.rx*0.4,W.wy-1,W.rx*0.8,W.ry*0.22,0,0,7);g.fill();
   g.restore();});
 }
 /* v9867 UNDERBODY FOUNTAIN: a bottoming strike (factors sparkCause
    'bottoming' — the producer in index.html banks the 0.45 s window)
    throws its sparks from UNDER the chassis, not the contact
    patches: 14 flat streaks raking backward along the ground from
    the strike point (w*0.28, -1) + the ground glow, in the car's
    own spark palette. Factor-gated like every spark here: the
    window is the only door — no strike, no fountain. */
 if(fx.sparkCause==='bottoming'&&fx.spark>0.02){
  var bEnv=fx.spark*red, bx=w*0.28, by=-1;
  g.save();g.lineCap='round';
  for(var _bi=0;_bi<14;_bi++){
   var bsd=Math.sin(_bi*149.3+Math.floor(now*18)*53.7)*.5+.5;
   var bsd2=Math.sin(_bi*71.7+Math.floor(now*18)*29.3)*.5+.5;
   var bl=w*(0.10+bsd*0.30)*Math.min(1,bEnv+0.3);
   var bcol=_bi%4===0?'255,255,255':(_bi%3===0?'245,184,65':'255,150,50');
   g.strokeStyle='rgba('+bcol+','+(bEnv*(0.5+bsd*0.5)).toFixed(3)+')';
   g.lineWidth=Math.max(1,w*0.006);
   g.beginPath();g.moveTo(bx,by);g.lineTo(bx-bl,by-bsd2*2.2);g.stroke();}
  var bg2=g.createRadialGradient(bx,by,0,bx,by,w*0.16);
  bg2.addColorStop(0,'rgba(255,230,170,'+(0.45*bEnv).toFixed(3)+')');
  bg2.addColorStop(1,'rgba(245,184,65,0)');
  g.fillStyle=bg2;g.beginPath();g.ellipse(bx,by,w*0.16,Math.max(0.6,w*0.035),0,0,7);g.fill();
  g.restore();
 }
 /* aero wake ribbons off the rear, 80+ */
 var ribOn=mph>=80;
 if(ribOn){
  var rEnv=_sm9741(80,120,mph), rCols=['0,240,255','255,30,138','10,12,18','0,240,255','255,30,138'];
  var spX=piv.cx-piv.rx*0.85, spY=-h*0.78;
  g.save();g.lineCap='round';
  for(var _ri=0;_ri<5;_ri++){
   var ry2=spY+_ri*h*0.085, rLen=w*0.10+w*(0.34+_ri*0.055)*rEnv;
   var wav=Math.sin(now*13+_ri*1.9)*h*0.02, cc=rCols[_ri];
   var rg3=g.createLinearGradient(spX-rLen,0,spX,0);
   rg3.addColorStop(0,'rgba('+cc+',0)');rg3.addColorStop(.6,'rgba('+cc+','+(0.30*rEnv).toFixed(3)+')');rg3.addColorStop(1,'rgba('+cc+','+(0.62*rEnv).toFixed(3)+')');
   g.strokeStyle=rg3;g.lineWidth=Math.max(1.6,h*(0.030-_ri*0.003));
   g.beginPath();g.moveTo(spX-rLen,ry2+wav*1.6);
   g.quadraticCurveTo(spX-rLen*0.45,ry2-wav,spX,ry2+Math.sin(now*17+_ri)*2);g.stroke();}
  g.restore();
 }
 /* v9741 backfire burst drawn LAST — on top of smoke/vortex, never buried */
 if(bfOn&&car){
  var tip=(car&&EXH[car.id])||[0.102,0.802];
  var tx=-w/2+((tip[0]-box[0])/bw)*w+w*0.012, ty=-h+((tip[1]-box[1])/bh)*h;
  var bEnv=Math.pow(Math.max(0,1-bfAge/0.12),0.6)*red9741, bR=h*0.30*(0.55+0.45*bEnv);
  tx-=bR*1.15; ty-=bR*0.30;
  var bgh=g.createRadialGradient(tx,ty,0,tx,ty,bR*1.7);
  bgh.addColorStop(0,'rgba(8,8,16,'+(0.42*bEnv).toFixed(3)+')');
  bgh.addColorStop(1,'rgba(8,8,16,0)');
  g.fillStyle=bgh;g.beginPath();g.arc(tx,ty,bR*1.7,0,7);g.fill();
  var bgx=g.createRadialGradient(tx,ty,0,tx,ty,bR*1.5);
  bgx.addColorStop(0,'rgba(255,248,225,'+(0.98*bEnv).toFixed(3)+')');
  bgx.addColorStop(.35,'rgba(255,196,64,'+(0.97*bEnv).toFixed(3)+')');
  bgx.addColorStop(.7,'rgba(255,116,22,'+(0.88*bEnv).toFixed(3)+')');
  bgx.addColorStop(1,'rgba(255,90,30,0)');
  g.fillStyle=bgx;g.beginPath();g.arc(tx,ty,bR*1.5,0,7);g.fill();
  g.save();g.lineCap='round';
  for(var _sp=0;_sp<7;_sp++){var _sa2=(_sp-3)*0.34, _sl=bR*(1.30+((_sp*37)%3)*0.26)*bEnv;
   g.strokeStyle='rgba(10,10,18,'+(0.55*bEnv).toFixed(3)+')';g.lineWidth=Math.max(2.6,bR*0.16);
   g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-Math.cos(_sa2)*_sl,ty+Math.sin(_sa2)*_sl);g.stroke();
   g.strokeStyle=_sp%2?'rgba(255,196,64,'+(0.97*bEnv).toFixed(3)+')':'rgba(255,116,22,'+(0.97*bEnv).toFixed(3)+')';
   g.lineWidth=Math.max(1.4,bR*0.09);
   g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-Math.cos(_sa2)*_sl,ty+Math.sin(_sa2)*_sl);g.stroke();}
  g.restore();
  g.fillStyle='rgba(255,255,255,'+(0.95*bEnv).toFixed(3)+')';
  g.beginPath();g.arc(tx,ty,Math.max(1.6,bR*0.20),0,7);g.fill();}
 if(st.dmg)_drawDamage(g,car,w,h,st); /* v9864 CONSEQUENCES overlay, over her own pixels */
 if(st.fail)_failFX(g,car,w,h,box,st,iw,ih); /* v9864 failure FX, spawned from the failure's own factors */
 if(window.__groundFX){window.__groundFX.vortex=+vortexA.toFixed(2);window.__groundFX.vortexMin=+(vortexMin===1?0:vortexMin).toFixed(2);window.__groundFX.sparks=!!sparkOn;window.__groundFX.ribbons=!!ribOn;window.__groundFX.fx=fx;window.__groundFX.wheels=window.__wheelMotion?window.__wheelMotion.discs:0;}
 window.__comicCover={mph:Math.round(mph),mid:+mid.toFixed(2),hi:+hi.toFixed(2),drv:e.d,burn:burn,extraction:false,wheelArt:'own-sprite-live',wheels:window.__wheelMotion?window.__wheelMotion.discs:0,pitch:window.__groundFX?window.__groundFX.pitch:0,wake:window.__groundFX?window.__groundFX.wake:0,shadow:window.__groundFX?window.__groundFX.shadow:0,backfire:!!(window.__groundFX&&window.__groundFX.backfire),vortex:0,sparks:!!sparkOn,ribbons:!!ribOn,fxExhaust:fx.exhaust,fxSmoke:fx.smoke,fxSpark:fx.spark,fxSparkCause:fx.sparkCause,nosFlow:fx.nitro};
 return true;
}
function draw(g,car,w,h,box,st,iw,ih,img){return drawCar(g,car,w,h,box,st,iw,ih,img);}
return {DATA:DATA,draw:draw,drawCar:drawCar,driven:driven,factors:factors,FAMILY:FAMILY,wheelStage:_wmStage,WM_T:WM_T,WM_EXP:WM_EXP,WM_ARC:WM_ARC,bodyFactors:bodyFactors,bodyStep:bodyStep,bodyReset:bodyReset,BODY_COMP:BODY_COMP};
})();
