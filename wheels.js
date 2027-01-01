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
   see the v9887 block at WM_T.
   v9897 WHEEL SEATING PASS (owner Dec 22): the DATA disc fits were
   re-measured against the CURRENT side art — the v9876 2x sprite
   swap changed the framing and the old fits (measured on the 1400px
   art) left drawn discs offset from the baked wheels: doubled wheels
   and stray discs (owner screenshot, f488 front). All 91 wheeled
   cars re-fitted (annulus fitter + native-res grid reads); the
   bottom-cropped cars (amggt, biturbo, gto288, jesko, r34, sl65,
   venomf5) are fitted to their visible arcs — their tires honestly
   extend below the canvas. Two cars carry NO drawn wheels now:
   lightningbolt
   (both wheels faired to shallow lenses) and ackattack's rear (a
   faired lens; its front wheel is fitted) — a rotating crop of a
   lens would drag bodywork, so the baked art stands alone. */
window.SpoolWheels=(function(){
var DATA={"ackattack":{"d":"rwd","w":[[0.788929,0.73817,0.058929,0.260252]]},"alpina":{"d":"rwd","w":[[0.21929,0.75457,0.07179,0.22945],[0.8142,0.75571,0.06893,0.22032]]},"amggt":{"d":"rwd","w":[[0.194643,0.706679,0.087143,0.236205],[0.839179,0.72701,0.083214,0.225556]]},"apexformula":{"d":"rwd","w":[[0.147,0.6687,0.0746,0.3047],[0.783,0.6537,0.08,0.3265]]},"bandit1216":{"d":"rwd","w":[[0.13464,0.75837,0.12964,0.24297],[0.8714287142857142,0.7722891981258367,0.114214,0.214056]]},"bentley":{"d":"awd","w":[[0.189036675,0.7051804583333332,0.077429,0.258095],[0.82179,0.66488,0.09196,0.30655]]},"biturbo":{"d":"rwd","w":[[0.184893,0.806366,0.063214,0.163284],[0.756642,0.803506,0.063214,0.163284]]},"blendzall":{"d":"rwd","w":[[0.22816,0.74595,0.07777,0.24034],[0.79721,0.79353,0.06349,0.19622]]},"callaway":{"d":"rwd","w":[[0.218929,0.680878,0.076071,0.259439],[0.784429,0.715712,0.074286,0.25335]]},"carbonwraith":{"d":"rwd","w":[[0.1967,0.6,0.08321,0.35303],[0.78036,0.66932,0.075,0.31818]]},"chromerig":{"d":"awd","w":[[0.08415,0.86367,0.06634,0.14421],[0.21298,0.86236,0.06318,0.13735],[0.78721,0.872,0.05965,0.12967]]},"cosmo":{"d":"rwd","w":[[0.218214,0.748047,0.069821,0.254557],[0.803571,0.771484,0.069107,0.251953]]},"crimsoncapsule":{"d":"awd","w":[[0.127857,0.713953,0.111357,0.278891],[0.8825717142857143,0.7084082397137746,0.104786,0.262433]]},"crushking":{"d":"awd","w":[[0.17041,0.74635,0.12379,0.25045],[0.85409,0.75192,0.12193,0.24669]]},"crxdrag":{"d":"awd","w":[[0.23665,0.69911,0.08874,0.28626],[0.814286,0.754724,0.067821,0.218779]]},"ct6v":{"d":"rwd","w":[[0.211786,0.743791,0.071429,0.225734],[0.83304,0.67156,0.08786,0.27765]]},"dawnscanner":{"d":"rwd","w":[[0.1442857142857143,0.7290368271954675,0.063036,0.25],[0.689071,0.699008,0.076964,0.305241]]},"dbs":{"d":"rwd","w":[[0.17192842857142857,0.725120076923077,0.086607,0.291466],[0.8176782857142858,0.7284856153846153,0.07375,0.248197]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.88214,0.7272,0.11464,0.26376]]},"f40":{"d":"rwd","w":[[0.199643,0.669644,0.078214,0.279336],[0.780357,0.673469,0.077143,0.27551]]},"f488":{"d":"rwd","w":[[0.1725,0.7375,0.0775,0.2425],[0.7725,0.7325,0.0775,0.2445]]},"f8":{"d":"rwd","w":[[0.181,0.7395,0.081,0.2465],[0.774,0.7365,0.081,0.2465]]},"flatline":{"d":"rwd","w":[[0.274643,0.742317,0.067857,0.224586],[0.733571,0.737588,0.066429,0.219858]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.1825,0.727778,0.068929,0.268056],[0.7838932857142858,0.686111,0.08,0.311111]]},"giulia":{"d":"rwd","w":[[0.19679,0.76831,0.07179,0.21967],[0.83571,0.76175,0.07321,0.22404]]},"gto288":{"d":"rwd","w":[[0.20372,0.74556,0.07795,0.23269],[0.76327,0.74076,0.076,0.22687]]},"gto3000":{"d":"awd","w":[[0.215,0.750866,0.074036,0.256559],[0.788214,0.747153,0.076536,0.265223]]},"hassserafini":{"d":"rwd","w":[[0.135714,0.739225,0.117286,0.254574],[0.8845715714285715,0.7437210775193798,0.104714,0.227287]]},"hazardcrx":{"d":"awd","w":[[0.1899,0.71566,0.09055,0.26467],[0.770357,0.735909,0.078214,0.228601]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"rwd","w":[[0.1491,0.66,0.0779,0.3178],[0.783,0.6712,0.0757,0.309]]},"jesko":{"d":"rwd","w":[[0.192143,0.94686,0.089286,0.241546],[0.805357,0.961353,0.083929,0.227053]]},"jeskov4e":{"d":"awd","w":[[0.161214,0.704613,0.07375,0.307292],[0.723714,0.729018,0.064679,0.269494]]},"jetkart":{"d":"rwd","w":[[0.15429,0.67517,0.09714,0.31555],[0.770714,0.797216,0.063143,0.205104]]},"legacyb4":{"d":"awd","w":[[0.2175,0.797374,0.068393,0.218607],[0.803571,0.788242,0.069107,0.22089]]},"lightningbolt":{"d":"rwd","w":[]},"lumentrail":{"d":"rwd","w":[[0.13035685714285716,0.6664916315789473,0.127143,0.312281],[0.868714,0.675439,0.125,0.307018]]},"m4":{"d":"awd","w":[[0.203571,0.776218,0.072821,0.236543],[0.827857,0.759977,0.074964,0.243503]]},"m5g90":{"d":"awd","w":[[0.190714,0.79021,0.063929,0.208625],[0.849286,0.788811,0.063286,0.206527]]},"m720":{"d":"rwd","w":[[0.163571,0.706638,0.085714,0.256959],[0.778429,0.663812,0.070393,0.211028]]},"machneedle":{"d":"rwd","w":[[0.21585714285714286,0.711552,0.016714,0.056318],[0.260214,0.702648,0.017429,0.058725],[0.298929,0.722262,0.014929,0.050301],[0.5843932857142857,0.690613,0.015286,0.051505],[0.6289284285714285,0.695307,0.014214,0.047894],[0.6615714285714285,0.690734,0.014214,0.047894]]},"maglevneedle":{"d":"none","w":[]},"mc20":{"d":"rwd","w":[[0.15982,0.68149,0.08625,0.28648],[0.797775,0.71147,0.073929,0.245552]]},"mowmonster":{"d":"rwd","w":[[0.15559,0.75499,0.13186,0.23742,0.6],[0.9135,0.87749,0.06487,0.11681,0.74]]},"mudking":{"d":"awd","w":[[0.18994,0.68664,0.15014,0.30157],[0.82929,0.70732,0.14286,0.28694]]},"nightforge":{"d":"rwd","w":[[0.14679,0.5964,0.10036,0.36118],[0.789536,0.68535,0.071714,0.258097]]},"nightscanner":{"d":"rwd","w":[[0.16411,0.63778,0.08821,0.35085],[0.676429,0.732386,0.0705,0.280398]]},"nissanz":{"d":"rwd","w":[[0.201071,0.763295,0.074036,0.235568],[0.807143,0.770114,0.074393,0.236705]]},"nitromonster":{"d":"rwd","w":[[0.1191,0.5086,0.0871,0.4648],[0.9601,0.735,0.0329,0.1752]]},"nitroqueen":{"d":"rwd","w":[[0.093107,0.623643,0.067036,0.328722],[0.906607,0.75937,0.035714,0.175131]]},"p1":{"d":"rwd","w":[[0.17003529039285714,0.6698698821409921,0.070714,0.258486],[0.781429,0.690601,0.070357,0.25718]]},"p959":{"d":"awd","w":[[0.2133,0.70003,0.08611,0.26037],[0.7975,0.71706,0.077857,0.235421]]},"p993":{"d":"awd","w":[[0.222857,0.755251,0.074786,0.239041],[0.7890360000000002,0.7417811278538813,0.072643,0.232192]]},"p996":{"d":"awd","w":[[0.205357,0.745384,0.069893,0.215055],[0.765286,0.756372,0.069179,0.212858]]},"p997":{"d":"awd","w":[[0.21350042857142856,0.7504719433962265,0.075143,0.248113],[0.775,0.741274,0.079071,0.261085]]},"phantom":{"d":"rwd","w":[[0.199857,0.740966,0.060964,0.265888],[0.768429,0.730374,0.061571,0.268536]]},"podroller":{"d":"awd","w":[[0.14297,0.67064,0.14039,0.32326],[0.85107,0.62253,0.14464,0.33306]]},"r32":{"d":"awd","w":[[0.206786,0.77864,0.073393,0.245227],[0.8025,0.783413,0.069821,0.233294]]},"r33":{"d":"awd","w":[[0.20739242857142856,0.7541367186761229,0.071607,0.236998],[0.812,0.760402,0.072679,0.240544]]},"r34":{"d":"awd","w":[[0.180357,0.737624,0.075,0.207921],[0.811357,0.74059,0.075714,0.209901]]},"r35":{"d":"awd","w":[[0.186928,0.728261,0.079357,0.241521],[0.803357,0.697609,0.079357,0.241521]]},"railneedle":{"d":"rwd","w":[[0.20149971428571428,0.8212401729323308,0.019964,0.105075],[0.2558927142857143,0.8197366090225564,0.020679,0.108835],[0.3075,0.8282353615789474,0.021036,0.110714],[0.5420004285714286,0.8351506466165415,0.020679,0.108835],[0.596464,0.8332711428571429,0.021036,0.110714],[0.6523217142857143,0.8187972631578947,0.020679,0.108835]]},"raptor":{"d":"awd","w":[[0.20003614285714288,0.6809620020040081,0.083214,0.233467],[0.83858,0.61957,0.11001,0.30865]]},"dustverdict":{"d":"awd","w":[[0.248571,0.719925,0.170871,0.449662],[0.785714,0.74812,0.1616,0.425263]]},"roadster2":{"d":"awd","w":[[0.23814,0.69317,0.06942,0.25093],[0.823507,0.682546,0.075043,0.271274]]},"rs6":{"d":"awd","w":[[0.20536,0.76165,0.075,0.22752],[0.83679,0.75406,0.07286,0.22102]]},"rx7":{"d":"rwd","w":[[0.198357,0.771658,0.0655,0.22698],[0.844714,0.775371,0.0655,0.22698]]},"s8":{"d":"awd","w":[[0.224325,0.717171,0.071786,0.22559],[0.825643,0.7138,0.075,0.23569]]},"saleens7tt":{"d":"rwd","w":[[0.19786,0.74837,0.06464,0.23598],[0.80179,0.75359,0.06179,0.22555]]},"saltreins":{"d":"rwd","w":[[0.841429,0.816946,0.081857,0.192282]]},"salvanoscbx":{"d":"rwd","w":[[0.122857,0.729819,0.122429,0.258133],[0.8862861428571429,0.76672,0.107071,0.225753]]},"sf90":{"d":"awd","w":[[0.178118,0.73604,0.062361,0.232813],[0.770955,0.740287,0.062121,0.23192]]},"sho":{"d":"awd","w":[[0.230929,0.765783,0.072571,0.234101],[0.803429,0.765323,0.072,0.232258]]},"skyline2027":{"d":"rwd","w":[[0.210714,0.810811,0.0875,0.300983],[0.8125,0.808354,0.085714,0.29484]]},"sl65":{"d":"rwd","w":[[0.214286,0.928571,0.089286,0.238095],[0.817857,0.938095,0.083929,0.22381]]},"snowkart":{"d":"rwd","w":[[0.2068,0.7437,0.0866,0.2197],[0.7782,0.7781,0.0782,0.1984]]},"soarer":{"d":"rwd","w":[[0.21643,0.76697,0.06893,0.21833],[0.80929,0.76471,0.07071,0.22398]]},"sonicneedle":{"d":"rwd","w":[[0.147714,0.956423,0.012214,0.033794],[0.14324957142857145,0.956225,0.015071,0.0417],[0.214286,0.965218,0.012214,0.033794],[0.5035941016071429,0.954285,0.014714,0.040711],[0.533571,0.960277,0.015429,0.042688],[0.533571,0.960277,0.015429,0.042688]]},"sonicpursuit":{"d":"rwd","w":[[0.16071,0.67303,0.15643,0.27863],[0.863143,0.7557251832061069,0.121143,0.215776]]},"stackrig":{"d":"awd","w":[[0.12057,0.86415,0.06056,0.13565],[0.26149,0.79393,0.08995,0.20149],[0.7507501428571428,0.8365600000000001,0.070286,0.15744]]},"stagea":{"d":"awd","w":[[0.230714,0.769231,0.067857,0.20021],[0.807143,0.776607,0.08429,0.24868]]},"stoolracer":{"d":"rwd","w":[[0.2560718571428572,0.7198121737818383,0.138714,0.215061,0.6],[0.911453,0.917582,0.088762,0.068774,0.74]]},"stormarc":{"d":"rwd","w":[[0.194286,0.6568,0.074679,0.290418],[0.788214,0.673888,0.068143,0.265]]},"superkart":{"d":"rwd","w":[[0.15422,0.72898,0.07813,0.25797],[0.772143,0.790094,0.062857,0.207547]]},"supra":{"d":"rwd","w":[[0.207929,0.75759,0.074714,0.252048],[0.811464,0.750482,0.074321,0.250723]]},"turbos992":{"d":"awd","w":[[0.214321,0.733721,0.086429,0.281395],[0.798571,0.737209,0.083214,0.27093]]},"twinfang":{"d":"rwd","w":[[0.15786,0.67575,0.12821,0.31547],[0.900786,0.7548332653778559,0.097143,0.239016]]},"vector":{"d":"rwd","w":[[0.195714,0.719803,0.072679,0.285815],[0.780714,0.730056,0.072929,0.286798]]},"venomf5":{"d":"rwd","w":[[0.161429,0.737566,0.081071,0.240212],[0.803571,0.719577,0.080357,0.238095]]},"voltkart":{"d":"rwd","w":[[0.181429,0.739332,0.066714,0.240103],[0.745714,0.760154,0.0595,0.214139]]},"wagoneer":{"d":"awd","w":[[0.21661,0.79934,0.07964,0.18491],[0.80464,0.80058,0.07911,0.18367]]},"wavefang":{"d":"awd","w":[[0.18643,0.65773,0.09214,0.31425],[0.68821,0.71011,0.07929,0.2704]]},"xj220":{"d":"rwd","w":[[0.18643,0.68024,0.07554,0.28238],[0.791071,0.686383,0.072464,0.270894]]},"z32":{"d":"rwd","w":[[0.21335714285714286,0.7664646125907991,0.068786,0.233172],[0.80286,0.71065,0.08393,0.2845]]},"overboost":{"d":"rwd","w":[[0.22518,0.74265,0.07066,0.19784],[0.7805,0.77049,0.06072,0.17]]},"zr1xv4e":{"d":"awd","w":[[0.21232157142857144,0.7017599706744869,0.073214,0.300587],[0.7858927142857143,0.7168621906158359,0.066571,0.273314]]}};
/* v9741 exhaust tip anchors — same per-sprite data as index EXH_TIP (v4173) */
var EXH={"biturbo":[0.005,0.84],"gto288":[0.005,0.84],"p959":[0.005,0.72],"f40":[0.005,0.70],"callaway":[0.005,0.84],"xj220":[0.005,0.84],"r32":[0.005,0.84],"r33":[0.005,0.84],"r34":[0.005,0.84],"supra":[0.102,0.802],"rx7":[0.005,0.84],"z32":[0.005,0.84],"gto3000":[0.005,0.84],"p993":[0.005,0.84],"p996":[0.005,0.84],"f488":[0.005,0.84],"amggt":[0.005,0.84],"rs6":[0.005,0.84],"m4":[0.005,0.84],"bentley":[0.005,0.84],"r35":[0.105,0.731],"turbos992":[0.005,0.84],"m720":[0.005,0.84],"fordgt":[0.005,0.84],"overboost":[0.6,0.85],"nissanz":[0.005,0.84],"raptor":[0.055,0.80],"dustverdict":[0.366,0.693],"sf90":[0.005,0.84],"m5g90":[0.005,0.84],"p1":[0.005,0.84],"cosmo":[0.005,0.84],"stagea":[0.005,0.84],"legacyb4":[0.005,0.84],"alpina":[0.005,0.84],"vector":[0.005,0.84],"soarer":[0.005,0.84],"sl65":[0.005,0.84],"f8":[0.005,0.84],"mc20":[0.005,0.84],"giulia":[0.005,0.84],"dbs":[0.005,0.84],"p997":[0.005,0.84],"s8":[0.005,0.84],"jesko":[0.005,0.84],"venomf5":[0.005,0.84],"wagoneer":[0.045,0.80],"ct6v":[0.005,0.84],"sho":[0.005,0.84],"skyline2027":[0.005,0.84],"saleens7tt":[0.002,0.84],"zr1xv4e":[0.03,0.78],"jeskov4e":[0.061,0.725],"hazardcrx":[0.672,0.256],"phantom":[0.005,0.84],"crxdrag":[0.02,0.72],"stormarc":[0.005,0.84],"carbonwraith":[0.005,0.84],"nightforge":[0.005,0.84],"bandit1216":[0.54,0.88],"salvanoscbx":[0.314,0.82],"hassserafini":[0.307,0.915],"lightningbolt":[0.03,0.58],"ackattack":[0.02,0.58],"twinfang":[0.243,0.86],"podroller":[0.42,0.82],"crimsoncapsule":[0.154,0.814],"lumentrail":[0.564,0.888],"sonicpursuit":[0.082,0.32],"dunereins":[0.01,0.425],"saltreins":[0.01,0.5],"floatfang":[0.01,0.42],"driftfang":[0.01,0.35],"stackrig":[0.51,0.02],"chromerig":[0.52,0.02],"nightscanner":[0.21,0.86],"dawnscanner":[0.205,0.75],"superkart":[0.14,0.36],"blendzall":[0.015,0.46],"jetkart":[0.20,0.42],"voltkart":[0.01,0.55],"nitromonster":[0.435,0.66],"nitroqueen":[0.14,0.10],"sonicneedle":[0.01,0.52],"machneedle":[0.01,0.55],"crushking":[0.03,0.47],"mudking":[0.03,0.47],"apexformula":[0.045,0.60],"indyapex":[0.045,0.60],"hydrofang":[0.01,0.42],"wavefang":[0.139,0.073],"maglevneedle":[0.01,0.50],"railneedle":[0.01,0.52],"snowkart":[0.35,0.52],"mowmonster":[0.322,0.458],"stoolracer":[0.01,0.55],"roadster2":[0.020,0.720],"flatline":[0.735,0.285]};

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
var FAMILY={"ackattack":"streamliner","alpina":"street","amggt":"street","apexformula":"open-wheel","bandit1216":"hazard-bike","bentley":"street","biturbo":"street","blendzall":"kart","callaway":"street","carbonwraith":"street","chromerig":"rig-monster","cosmo":"street","crimsoncapsule":"hazard-bike","crushking":"rig-monster","crxdrag":"street","ct6v":"street","dawnscanner":"street","dbs":"street","driftfang":"none","dunereins":"streamliner","f40":"street","f488":"street","f8":"street","flatline":"street","floatfang":"none","fordgt":"street","giulia":"street","gto288":"street","gto3000":"street","hassserafini":"hazard-bike","hazardcrx":"street","hydrofang":"none","indyapex":"open-wheel","jesko":"street","jeskov4e":"street","jetkart":"kart","legacyb4":"street","lightningbolt":"streamliner","lumentrail":"hazard-bike","m4":"street","m5g90":"street","m720":"street","machneedle":"bogie-6","maglevneedle":"none","mc20":"street","mowmonster":"novelty","mudking":"rig-monster","nightforge":"street","nightscanner":"street","nissanz":"street","nitromonster":"drag-rail","nitroqueen":"drag-rail","p1":"street","p959":"street","p993":"street","p996":"street","p997":"street","phantom":"street","podroller":"hazard-bike","r32":"street","r33":"street","r34":"street","r35":"street","railneedle":"bogie-6","raptor":"street","dustverdict":"rig-monster","roadster2":"street","rs6":"street","rx7":"street","s8":"street","saleens7tt":"street","saltreins":"streamliner","salvanoscbx":"hazard-bike","sf90":"street","sho":"street","skyline2027":"street","sl65":"street","snowkart":"novelty","soarer":"street","sonicneedle":"bogie-6","sonicpursuit":"hazard-bike","stackrig":"rig-monster","stagea":"street","stoolracer":"novelty","stormarc":"street","superkart":"kart","supra":"street","turbos992":"street","twinfang":"hazard-bike","vector":"street","venomf5":"street","voltkart":"kart","wagoneer":"street","wavefang":"street","xj220":"street","z32":"street","overboost":"street","zr1xv4e":"street"};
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
/* AR-C2 W2 REFIT (Dec 28, 2026, analyze-&-repair perfection pass): 7 wheels on 5 cars carried
   DATA circles that overfit their own art — the fitted disc bottom ran 8-40 px BELOW the art
   tyre's contact patch and out of the sprite canvas (fordgt #0 +9.0 / #1 +15.2 exits, m5g90
   #0/#1 +7.0, nissanz #0 +8.0, hassserafini #0 +4.0, stoolracer #1 +13.6 with a +39.6 sink).
   Refit is DATA-only, no art touched: for the six canonical wheels only the centre-height
   fraction moved (cx and radius were already true — overlays ov-*.png in the pass staging
   show the refit circle hugging the tyre with its bottom on the patch, sink +2.0 in the
   master envelope +1.5..+13.3); stoolracer #1's split encoding (authored on a half-height
   canvas, never re-based) was made canonical on its measured circle — bottom-arc fit
   (1273.3, 1654.4) R 124.0, residual 1.22 px over 191 arc points, sector profile 120-127.5
   on every clean sector; its 0.74 fifth element is preserved untouched. Adjudication
   record: analyze-repair-2026-12-28/staging/w2/ (w2-measure.json, overlays). */
/* AR-C2 W1R REFIT (Dec 28, 2026, analyze-&-repair W1 remainder): the 5 source-backed cars whose
   Step-6 full-tyre re-exports failed only because their DATA was fit to the cropped arcs
   (giulia sinks +6.0/+22.5, soarer -24.0/-16.0, dunereins -22.0, saleens7tt -50.0/-39.0,
   rs6 -24.1/-16.2 on the genuine batch-2 tall art). Sprites re-exported full-tyre through the
   recovered v9876 process at q92 method 6 (rs6 as a composite: its current sprite's pixels own
   every row of the overlap - the v9987 alpha-restore postdates batch-2 - and the re-export
   supplies only the previously clipped strip; tyre-band alpha divergence in the overlap is
   0 px, so the seam is the art's own). DATA re-fit per wheel as a hand fit in the Step-4
   jesko/sl65 idiom: centre = the wheel's own hub (brake-disc/hub centre, measured on the
   tall art), R = measured patch + 2 - cy (the W2 master rule), so every refit disc bottom
   lands at sink +2.0 vs the art tyre patch on the shipped files, inside the master envelope
   -16..+13.3; alpha-silhouette / banded-component / top+patch candidates were run first and
   adjudicated against the hand fits on 3-circle overlays (staging/w1r/ov-3circle.jpg,
   ov-handfit.jpg, pf-*.jpg) - the automated fits latch the ground-shadow arc on these
   sprites (R inflated up to +63) and were discarded where they disagreed with the hub.
   jeskov4e stays owed: no genuine source exists. Adjudication record:
   analyze-repair-2026-12-28/staging/w1r/ (fits.json, fits2.json, handfit.json, proof.json). */
var WM_EXP=1/48;
var WM_ARC=[0,14,44,110]; /* v9984 WHEELS CAMPAIGN (Dec 26): stage-3 arc 150 -> 110 — the 150-degree echo train cancelled the spoke harmonics it was meant to carry (fleet phone-scale retention median 0.37 measured in marketing/wheels-campaign-2026-12-26/audit-unit.json); 110 keeps the travel, returns the spokes. */
/* Per-wheel stage-3 ghost overrides (car#idx -> [echoes, strength]).
   The global stage-3 recipe (9 echoes / 0.50 over the 150-degree arc)
   is calibrated on the audit fleet; a wheel whose parked harmonic
   profile is dominated by low-order mass instead of spoke structure
   can wash out under it. Overrides are admitted ONLY with a measured
   harmonic (probe-wheel unit leg) before and after. */
var WM_GHOST_OVR={"m4#1":[9,0.40],"crushking#0":[9,0.35],"crushking#1":[9,0.35],"mudking#0":[9,0.35],"mudking#1":[9,0.35],"dustverdict#0":[9,0.35],"dustverdict#1":[9,0.35],"stackrig#0":[9,0.35],"stackrig#1":[9,0.35],"stackrig#2":[9,0.35],"chromerig#0":[9,0.35],"chromerig#1":[9,0.35],"chromerig#2":[9,0.35]}; /* m4 front: measured sweep Dec 22 (probe-m4sweep, QA unit-leg math): (9,0.50)=0.380 FAIL, (7,0.42)=0.473, (9,0.40)=0.503 PASS — same echoes, softer strength; the thin dark spokes were being washed out by their own echo train. v10040 D14 (finish-campaign ruling, conservative): the five rig-monster cars (crushking/mudking/dustverdict/stackrig/chromerig) carry ~90-110px wheels at cruise, where the stage-3 echo train at full 0.50 strength reads as a SOLID SECOND TIRE instead of travel blur (R2/R3 verified mechanism). Strength damped to 0.35, echoes unchanged at 9 — the travel read stays, the second-tire read goes. Before/after in-motion pair measured in the campaign's L1 sweep (crushking + mudking at speed); if the pair shows the travel read harmed, these entries come back out. */
var WM_PROOF_OVR={"wavefang#0":[0,0],"wavefang#1":[0,0],"ct6v#0":[0,0],"ct6v#1":[0,0],"m4#1":[0,0],"f488#0":[0,0],"f488#1":[0,0],"apexformula#1":[-6.0,14.2],"carbonwraith#0":[-1.5,16.2],"f8#1":[-14.8,34.4],"indyapex#1":[-5.5,4.2],"machneedle#1":[3.3,12.3],"nissanz#0":[0,0],"nitromonster#1":[2.0,3.6],"raptor#0":[7.1,29.4],"stackrig#2":[0.1,11.0],"venomf5#0":[0,0],"venomf5#1":[0,0],"gto288#1":[0,0],"roadster2#0":[0,0],"roadster2#1":[0,0],"stagea#1":[0,0],"nightforge#0":[0,0],"nightforge#1":[0,0],"hazardcrx#0":[0,0],"hazardcrx#1":[0,0],"stormarc#0":[0,0],"f40#0":[0,0],"f40#1":[0,0],"sf90#0":[0,0],"sf90#1":[0,0],"callaway#0":[0,0],"r34#0":[0,0],"r34#1":[0,0],"biturbo#0":[0,0],"amggt#0":[0,0],"sl65#0":[0,0],"sl65#1":[0,0],"gto288#0":[-19.2,28.8],"s8#0":[-28.1,16.1],"p959#0":[4.3,51.6],"wagoneer#0":[-33.0,33.0],"wagoneer#1":[22.6,36.2],"mc20#0":[-13.3,31.1],"p996#1":[-34.9,3.9],"biturbo#1":[-14.2,-28.3],"amggt#1":[-41.9,4.7],"jesko#0":[0,0],"jesko#1":[0,0],"m720#0":[0,0],"skyline2027#0":[0,0],"skyline2027#1":[0,0],"flatline#0":[0,0],"flatline#1":[0,0]}; /* v9984 WHEELS CAMPAIGN (Dec 26, owner: "Wheels!!!!! Be relentless at fixing wheels once and for all"): per-wheel centre adjudication measured before/after in marketing/wheels-campaign-2026-12-26/ (tire-silhouette fits centres4 + bottom-arc fits + rim-lip coherence lipfit + verdicts3 protocol). f488#0/#1 HAND-ADJUDICATED: the proof dragged both Zero Lag discs ~0.19R off the axle (proofErr 0.206/0.199R vs DATA) while the tire fit (rms 0.002/0.012), the bottom-arc fit and the marker crops (mark3-f488-0/1) all put the axle ON the DATA centre (dataErr 0.018R both) — the shipped exhibit defect (owner phone capture, Dec 26 22:29) is this offset: the front disc climbs out of its arch at speed. DATA stands. The other nine are protocol admissions (clean tire fits, fitR <= 1.02*rS, LIP-consistent) pinning the measured axle where the proof had drifted. bentley (Clubroom) was measured the other way — its rim-ring fit sits 0.007-0.022R from the PROOF centre and 0.166-0.220R from DATA — so Clubroom keeps its proof centres; no entry. 30 contested + 53 no-opinion wheels keep their applied centres and are listed with instrument numbers in verdicts3.json as the measured residue. SR-5 ADDENDUM (same night, after the 25-car re-export integrated): on the NEW taller canvases the centre proof drags discs systematically DOWN 0.13-0.20R (ground-shadow mass in the proof crop) — adjudicated wheel-by-wheel on marker crops (markSR5-*.png, sr5-sheet1a/b.jpg in the campaign folder) against the re-export silhouette fits: 20 wheels the DATA centre sits on the hub (proof zeroed, [0,0] entries above); 10 bright-rim wheels the rim-lip coherence fit (sharp 2.1-4.9, its circle hugging the lip through 360 degrees on the crops) sits on the hub while DATA reads up to 0.07R off — those carry the LIP px offsets above. nitroqueen#2 left applied (wheel occluded by the drag rail in its own art; no instrument could see the hub). */ /* v9951 PROOF-CAPTURE PASS (Dec 25, Submission-4 capture work): the same capture convicted three more wheels — the proof's 180-degree self-overlap optimum sits OFF the axle on ct6v#0 (-0.099,+0.173)R, ct6v#1 (-0.136,-0.147)R and m4#1 (+0.104,0)R, so in motion each disc rotates about a point that is not the hub and the sprite's own rim reads as a second wheel (owner-crop class: doubled rims at speed, clean at rest — parked law never draws the disc). The DATA seatings stand: the fitted instruments (Kasa lip / hub-band / hub-centroid — geometric fits independent of the overlap criterion) cluster within 0.093R / 0.060R of DATA on ct6v#0/#1 and scatter off-axis on m4#1 (hub instruments 0.051R/0.036R), while no fitted instrument supports a centre anywhere near the proof's clamped positions; disc180 (a cousin of the proof's own criterion, so no independent acquittal) minimises spokes at DATA on ct6v#1 and hub+rim at DATA on m4#1, whose lip candidate wrecks hub (39.94 -> 51.17) and rim (29.42 -> 38.23) for its spokes gain. The deciding evidence is in-motion: doubled at the proof centre, single at the DATA centre at every angle/speed/size (spool-m4-reseat-proof). Override: for these three wheels the DATA centre stands — proof offset zeroed. Admission rule as above: measured before and after (disc180 + in-motion captures, spool-m4-reseat-proof). m4#0's proof already reads (0,0) and needs no entry. */ /* v9933 ORBFANG (owner adjudication Dec 24: "Orbfang needs work, especially on rear wheel"): the v9885 centre proof's 180-degree self-overlap criterion is captured by Orbfang's swirl-tread spheres — its optimum sits at the +-0.20R clamp, ~0.19R off the axle hub, on BOTH wheels, so the proof drags the pivot off the hub and the hub cap orbits (hub-tracked e 0.176R rear / 0.202R front on the shipped build). The v9899 DATA seating was right all along: DATA centres sit 0.008R / 0.016R from the measured hub centroids (523,540) / (1927,585) source px. The ring-fit T the v9927 sweep used for this car is a phantom (a sphere's latitude rings project off-centre); compensating DATA toward it makes the hub orbit WORSE (0.245R / 0.363R, measured). Override: for these two wheels the DATA centre stands — proof offset zeroed. Same admission rule as WM_GHOST_OVR: measured before and after (orbit-frame hub tracking + red/cyan overlay, spool-orbfang-wheel-fix-proof). */ /* v9988 ORB CONVERSION (owner Dec 27, 2026: "Were going with regular wheels, convert orb car to regular wheels" — the sphere direction is CLOSED after two rejected proofs): wavefang's spheres are replaced by regular drag wheels in her own art (wide rear slick / front runner, gunmetal multi-spoke, one copper marker spoke per wheel). The v9899/v9933 CENTRES were vindicated and stand ((522,540) / (1927,583) source px, within 5px of the v9933 hub centroids); the RADII record was stale — the registry carried the v9927 census fit (O 890/718 px) while the shipped art's own spheres measured O ~516/444 px — and the new DATA carries the measured radii of the converted wheels (R 258 rear / 222 front px), so both contact patches land on the car's existing ground line (bottoms 798/805 px) and her 0.69-degree nose-down axle line is preserved as built. FAMILY sphere -> street (regular wheels now); cls stays sphere in cars.js/physics.js — that is her performance identity (MTUNE dz:0, ks:5.954 reproduces the 9.09 card), not a wheel claim. The [0,0] overrides stand under the same measured-DATA doctrine as f488/ct6v. */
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
 /* v10052 (Jan 1, 2027, owner clean-base bar: "finished, clean and a
    solid game without double cars or wheels. Clean. Simple, stable,
    etc..."): TRUE ROTATIONAL GHOSTING IS OFF, fleet-wide. Discrete
    echoes of the car's own wheel ARE double wheels — on the legacy
    path (railneedle, wavefang — the only live cars still drawn here)
    they stacked a second wheel over the true one at speed. The crisp
    wheel still rotates as one piece; nothing is echoed, ever. */
 return src;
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
/* CALIPER STAYS (Dec 29, owner conviction on the Perfect Trailer:
   "Calipers spinning around with wheel"). A brake caliper is bolted
   to the knuckle — it must NOT rotate with the wheel. But the art
   paints it inside the wheel crop, so the rotating stage carried it
   around the hub (fleet census this date: 70 wheels across ~50 cars
   carry a localized caliper blob inside the disc annulus, and every
   one of them orbited). The fix is structural, at build time: detect
   the caliper in the crop (brake colours — bright, saturated,
   red/orange/yellow — concentrated in ONE angular window of the
   0.30R-0.82R annulus; a uniformly warm RIM fails the dominance test
   and is left alone), lift those exact pixels into a static layer,
   and fill their place in the stage source with the local rotor tone
   (per-ring median), so the ghost echoes smear rotor, never caliper.
   _wmDiscs then draws the static layer UNROTATED over the spinning
   stage. At rest (th=0) the composite is pixel-identical to the art:
   the layer redraws the art's own caliper pixels at their own
   positions over a fill they fully cover. Detection failure = null =
   today's behaviour, wheel by wheel. No art, no DATA, no physics
   touched: hubs, omega=v/r and the v10021 roll-true standard stand. */
function _wmCaliper(base,S,R){
 try{
  var bx=base.getContext('2d'); if(!bx)return null;
  var idt=bx.getImageData(0,0,S,S), px=idt.data, cx=S/2, cy=S/2;
  var NB=24, bins=new Array(NB).fill(0), test=new Uint8Array(S*S), tot=0;
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){
   var dx=x-cx, dy=y-cy, d=Math.sqrt(dx*dx+dy*dy);
   if(d<R*0.30||d>R*0.82)continue;
   var o=(y*S+x)*4, r=px[o], g=px[o+1], b=px[o+2], a=px[o+3];
   if(a<200)continue;
   var mx=Math.max(r,g,b), mn=Math.min(r,g,b);
   if(mx<110||(mx-mn)<0.42*mx)continue;
   var hue; if(mx===mn)hue=0; else if(mx===r)hue=((g-b)/(mx-mn))%6; else if(mx===g)hue=(b-r)/(mx-mn)+2; else hue=(r-g)/(mx-mn)+4;
   hue*=60; if(hue<0)hue+=360;
   if(!(hue<=52||hue>=345))continue;
   var ang=Math.atan2(dy,dx); if(ang<0)ang+=Math.PI*2;
   var bin=Math.min(NB-1,Math.floor(ang/(Math.PI*2)*NB));
   bins[bin]++; test[y*S+x]=1; tot++;
  }
  if(tot<30)return null;
  /* dominant angular window: 7 bins = 105 deg, wrapping */
  var best=-1, bestSum=0;
  for(var s0=0;s0<NB;s0++){ var sm=0; for(var k2=0;k2<7;k2++)sm+=bins[(s0+k2)%NB]; if(sm>bestSum){ bestSum=sm; best=s0; } }
  if(bestSum<30||bestSum<0.55*tot)return null;
  var inWin=new Array(NB).fill(false); for(var k3=0;k3<7;k3++)inWin[(best+k3)%NB]=true;
  /* per-ring rotor tone (median of the annulus' non-caliper pixels) */
  var NR=24, ringPx=[];
  for(var q=0;q<NR;q++)ringPx.push([]);
  for(var y2=0;y2<S;y2++)for(var x2=0;x2<S;x2++){
   var dx2=x2-cx, dy2=y2-cy, d2=Math.sqrt(dx2*dx2+dy2*dy2);
   if(d2<R*0.28||d2>R*0.86)continue;
   var o2=(y2*S+x2)*4; if(px[o2+3]<200)continue;
   var ri=Math.min(NR-1,Math.floor(d2/R*NR));
   if(!test[y2*S+x2])ringPx[ri].push(px[o2],px[o2+1],px[o2+2]);
  }
  var ringTone=[];
  for(var q2=0;q2<NR;q2++){
   var arr=ringPx[q2]; if(arr.length<12){ ringTone.push(null); continue; }
   var med=[0,0,0];
   for(var ch=0;ch<3;ch++){ var col=[]; for(var m=ch;m<arr.length;m+=3)col.push(arr[m]); col.sort(function(p,q3){return p-q3;}); med[ch]=col[col.length>>1]; }
   ringTone.push(med);
  }
  var cal=document.createElement('canvas'); cal.width=cal.height=S; var cg=cal.getContext('2d'); if(!cg)return null;
  var cId=cg.createImageData(S,S), cp=cId.data;
  var filled=document.createElement('canvas'); filled.width=filled.height=S; var fg=filled.getContext('2d'); if(!fg)return null;
  fg.drawImage(base,0,0);
  var fId=fg.getImageData(0,0,S,S), fp=fId.data;
  var lifted=0;
  for(var y3=0;y3<S;y3++)for(var x3=0;x3<S;x3++){
   var i3=y3*S+x3; if(!test[i3])continue;
   var dx3=x3-cx, dy3=y3-cy, ang3=Math.atan2(dy3,dx3); if(ang3<0)ang3+=Math.PI*2;
   var bin3=Math.min(NB-1,Math.floor(ang3/(Math.PI*2)*NB));
   if(!inWin[bin3])continue;
   var o3=i3*4;
   cp[o3]=px[o3]; cp[o3+1]=px[o3+1]; cp[o3+2]=px[o3+2]; cp[o3+3]=px[o3+3];
   var d3=Math.sqrt(dx3*dx3+dy3*dy3), ri3=Math.min(NR-1,Math.floor(d3/R*NR)), tone=ringTone[ri3];
   if(tone){ fp[o3]=tone[0]; fp[o3+1]=tone[1]; fp[o3+2]=tone[2]; }
   lifted++;
  }
  if(lifted<30)return null;
  cg.putImageData(cId,0,0); fg.putImageData(fId,0,0);
  return {cal:cal,base:filled,n:lifted};
 }catch(e){ return null; }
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
  var sSide=2*rS*1.5, sSc, sS, sR, ocx, ocy;
  var sc0=document.createElement('canvas'); var sx0;
  if(rS<=172){ /* RUTHLESS PASS D12b (Dec 22): the proof MEASURED a
     resampled copy of the art — drawImage downscaling (sSc as low as
     0.44 on big wheels) runs through the device GPU's filter, whose
     phase/rounding is hardware-dependent, so the same art could prove
     a different center on a phone GPU than on the rig and the disc
     landed displaced there (owner S26 Ultra, both wheels). When the
     wheel fits, the proof now reads a PIXEL-EXACT native crop
     (integer-aligned source origin, 1:1 scale): identical pixels on
     every GPU, so the proof can only disagree with itself if the art
     does. Larger wheels keep the scaled sample (their annulus does
     not fit a native window). */
   sSc=1; sS=Math.max(40,Math.round(sSide)); sR=rS;
   sc0.width=sc0.height=sS; sx0=sc0.getContext('2d');
   var sox=Math.round(cxS-sSide/2), soy=Math.round(cyS-sSide/2);
   sx0.drawImage(img,sox,soy,sS,sS,0,0,sS,sS);
   ocx=cxS-sox; ocy=cyS-soy;
  } else {
   sSc=Math.min(1,400/sSide); sS=Math.max(40,Math.round(sSide*sSc)); sR=rS*sSc;
   sc0.width=sc0.height=sS; sx0=sc0.getContext('2d');
   sx0.drawImage(img,cxS-sSide/2,cyS-sSide/2,sSide,sSide,0,0,sS,sS);
   ocx=sS/2; ocy=sS/2;
  }
  var idt=sx0.getImageData(0,0,sS,sS).data, ccx=ocx, ccy=ocy;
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
    /* v9908 VOID-SKIP (owner phone, Dec 23): a pair counts only when
       BOTH sides are real art (alpha>=160). The old rule scored a
       transparent side as 255 (bright), so on a bottom-cropped wheel
       — whose annulus hangs off the sprite's lower edge — the DATA
       centre's miss was dominated by dark-tire-vs-void pairs, and
       dragging the centre UP (dark pairing with dark) "won" the
       proof past the 20% margin and took up to the full +-0.20r
       clamp (measured on the owner's Longhood: dx -7.4 / dy -13.8
       draw-px at w=900, BOTH wheels, while the uncropped Heavyweight
       proved 0/0). The disc then rotated around a centre ~0.18r
       above the axle: the tire swept a fattened annulus (~1.2r,
       spilling out of the arch) and dragged fender paint around
       inside the mask — the oversized smeared rear wheel in the
       owner's 193 MPH shot. Skipping void pairs removes the bias at
       the source: the proof now measures only the tire's own
       rotational symmetry, on every car, cropped or not. */
    if(idt[o1+3]<160||idt[o2+3]<160)continue;
    var l1=(idt[o1]*299+idt[o1+1]*587+idt[o1+2]*114)/1000;
    var l2=(idt[o2]*299+idt[o2+1]*587+idt[o2+2]*114)/1000;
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
  offx=(ccx-ocx)/sSc; offy=(ccy-ocy)/sSc;
 }catch(e2){ offx=0; offy=0; }
 var _po=WM_PROOF_OVR[car.id+"#"+idx]; if(_po){ offx=_po[0]; offy=_po[1]; } /* per-wheel centre-proof override (WM_PROOF_OVR): the DATA centre stands for the listed wheels */
 cxS+=offx; cyS+=offy;
 /* RUTHLESS PASS D12a (Dec 22): the recenter offset used to be baked
    into SCREEN px (dxs/dys) from the FIRST draw's (w,h) and cached —
    any later draw of the same car at a different size (rotation,
    resize, DPR change, fold) drew the disc with the stale offset: a
    displaced duplicate rim, worst exactly on phones that change
    size. The built object now carries the offset in SOURCE px
    (ofx/ofy) and _wmDiscs converts at draw time from the CURRENT
    (w,h,box,iw,ih), so the disc is exact at every size. */
 var side=2*rS*1.14, sc=Math.min(1,300/side), S=Math.max(40,Math.round(side*sc)), R=rS*sc;
 var base=document.createElement('canvas'); base.width=base.height=S;
 var bx=base.getContext('2d'); if(!bx)return null;
 bx.drawImage(img,cxS-side/2,cyS-side/2,side,side,0,0,S,S);
 var _cal=_wmCaliper(base,S,R); if(_cal)base=_cal.base; /* Dec 29 CALIPER STAYS: when a caliper is detected, `base` is swapped for the caliper-lifted copy BEFORE the stages are built, so no stage (crisp or ghost) carries the caliper around; the static layer rides on `built.cal` and _wmDiscs draws it unrotated. No caliper detected -> base stands, behaviour unchanged. */
 var _go3=WM_GHOST_OVR[car.id+"#"+idx];
 var gst1=_wmGhost(base,S,R,WM_ARC[1],3,0.42), gst2=_wmGhost(base,S,R,WM_ARC[2],5,0.44), gst3=_wmGhost(base,S,R,WM_ARC[3],7,0.40); /* v9984 WHEELS CAMPAIGN: stage strengths/copy counts retuned on the m4#1-proven lever (9,0.50)=0.380 FAIL vs (9,0.40)=0.503 PASS, probe-m4sweep) applied fleet-wide after the phone-scale audit measured the fleet stage-3 median at 0.37 — fewer, softer echoes; the wheel stays a wheel at speed. */
 if(_go3) gst3=_wmGhost(base,S,R,WM_ARC[3],_go3[0],_go3[1]); /* per-wheel override (WM_GHOST_OVR) rebuilds stage 3 only; the fleet default above stands as written */
 var built={stages:[_wmMask(base,S,R),_wmMask(_wmStageImg(gst1,base,S,R),S,R),_wmMask(_wmStageImg(gst2,base,S,R),S,R),_wmMask(_wmStageImg(gst3,base,S,R),S,R)],S:S,R:R,ofx:offx,ofy:offy,cal:_cal?_cal.cal:null};
 per[k]=built; return built;
}
/* Integrate + draw every wheel disc for this frame. Ws is drawCar's
   own wheel geometry (screen px, circle convention); fx is the factor
   model (its rpm feeds the launch-burst surface speed). Publishes
   window.__wheelMotion for the probes: per-wheel omega/stage/vs/v/rm
   beside the car's mph, so a capture can be audited against physics. */
function _wmDiscs(g,car,w,h,Ws,st,img,box,iw,ih,fx){
 if(window.SpoolRelentless&&SpoolRelentless.canary(car))return SpoolRelentless.discs(g,car,w,h,Ws,st,img,box,iw,ih,fx); /* RELENTLESS ONE WHEEL SYSTEM (pilot Dec 29, 2026; fleet rollout Dec 30, 2026): cars with a verified axle declaration (v:1 in relentless.js) draw from it; every other car falls through to the disc path below, untouched */
 if(!Ws.length||!car)return;
 var key=_wmKey(st,car), S=_wm[key]||(_wm[key]={th:{},sg:{},sph:{}});
 var dt=Math.max(0.001,Math.min(0.05,st.dt||1/60));
 var v=Math.max(0,(st.mph||0))*0.44704;
 var leg=Math.max(0,Math.min(1,st.slip||0));
 var ts=(st.tire&&typeof st.tire.slip==='number')?st.tire.slip:0;
 var slipR=Math.min(1.6,Math.max(ts,leg*1.15));
 var D=(typeof __spoolPhys!=='undefined'&&__spoolPhys.DIMS&&car)?__spoolPhys.DIMS[car.id]:null; /* v9918 D1 FIX: DIMS is declared inside physics.js's IIFE — the old bare-global lookup never resolved in-page, so D was always null and the 0.33 m fallback fired fleet-wide (kart wheels turning at 0.34-0.38x their true rate, the monster truck at 1.8x). physics.js now exports DIMS on __spoolPhys; the fallback below survives only for contexts with no physics loaded. */
 var rep={car:car.id,lane:st.lane||'',mph:+((st.mph||0).toFixed(1)),discs:0,wheels:[]};
 for(var n=0;n<Ws.length;n++){ var W=Ws[n];
  var rm=D?Math.max(0.09,W.rx*D.len/w):0.33;
  var vs=v;
  if(W.drv){ vs=v*(1+slipR); var burst=leg*11*(0.35+0.65*(fx?fx.throttle:0.5)); if(burst>vs)vs=burst; } /* burst ceiling 11 m/s surface speed (~25 MPH) scaled by THROTTLE (the demand the driver is making at the hit): at the clutch drop the tire turns at engine speed through the gearing while the car barely moves, and the game tach reads gear position, not launch rpm — throttle is the honest in-sim cause. The launch envelope (st.slip) windows it; the physics term v*(1+slip) takes over as v builds */
  var om=vs/rm;
  var th=(S.th[W.idx]||0)+om*dt; S.th[W.idx]=th;
  var sg=_wmStage(om,S.sg[W.idx]||0); S.sg[W.idx]=sg;
  var b=_wmBuild(img,iw,ih,car,W.idx,box,w,h);
  var dxs=0, dys=0;
  if(b){ var bw2=Math.max(0.01,(box?box[2]-box[0]:1)), bh2=Math.max(0.01,(box?box[3]-box[1]:1)); dxs=(b.ofx||0)/iw/bw2*w; dys=(b.ofy||0)/ih/bh2*h; b.dxs=dxs; b.dys=dys; g.save(); g.translate(W.cx+dxs,W.cy+dys); g.rotate(st.mirror?-th:th); var kk=W.rx/b.R; g.scale(kk,kk); g.drawImage(b.stages[sg],-b.S/2,-b.S/2); g.restore(); if(b.cal){ g.save(); g.translate(W.cx+dxs,W.cy+dys); g.scale(kk,kk); g.drawImage(b.cal,-b.S/2,-b.S/2); g.restore(); } rep.discs++; } /* st.mirror: the caller flips the whole car context (g.scale(-1,1)) — the disc crop rides the same flip as the sprite, so only the rotation sign turns with it. dxs/dys: the recenter offset converted from SOURCE px at THIS draw's size — the disc lands on the wheel the art actually carries, at any size. b.dxs/b.dys mirror THIS draw's offset onto the built object so the telemetry below publishes the drawn offset from the build, as the v9887 probes expect. CALIPER STAYS (Dec 29): when the build lifted a caliper, it is drawn here UNROTATED at the same centre/scale — inside the caller's mirror flip, so it lands on the same side as the art — while the stage spins beneath it. */
  rep.wheels.push({i:W.idx,drv:!!W.drv,om:+om.toFixed(1),stage:sg,vs:+vs.toFixed(2),v:+v.toFixed(2),rm:+rm.toFixed(3),th:+(((th*180/Math.PI)%360+360)%360).toFixed(0),dx:+((b&&b.dxs)||0).toFixed(1),dy:+((b&&b.dys)||0).toFixed(1),cal:(b&&b.cal)?1:0}); /* v9887: dx/dy publish the disc's drawn center offset (CENTER PROOF) so probes can sample the spinning wheel around its own true center. cal: 1 when the CALIPER STAYS layer is live on this wheel */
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
 if(Ws&&Ws.length){ var D=(typeof __spoolPhys!=='undefined'&&__spoolPhys.DIMS&&car)?__spoolPhys.DIMS[car.id]:null; /* v9918 D1 FIX: same __spoolPhys.DIMS feed as _wmDiscs — the body-shake omega rides the driven wheel's TRUE radius too */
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
 /* v9902 CRUISE FLOOR (owner board verdict, executed in the finish pass):
    under power at speed the exhaust factor never falls below a small
    floor that rises with the top-end band — between events the raw sum
    could sag toward ~0.33 and the renderer's flicker then caught empty
    instants at cruise (the single-speed Queen at 172 mph, the Monster
    at 156; measured live in the finish pass: the Queen's rpm factor is
    0 for the whole run — a one-gear car has no band to sweep — so her
    cruise rested on throttle + top-end alone, 0.33-0.49 across the run).
    The floor (0.36 rising to 0.46 at the top band) sits far under the
    launch/nitrous values and everything above it is still the factor
    sum. Parked law is untouched: below 60 mph there is no floor at all,
    and _flameK's staging gate still returns 0 at the line. A car on the
    brakes (st.brake — the coast) gets no floor either: the floor is a
    cruise value, never a constant loop. */
 if(mph>=60&&!st.brake) exhaust=Math.max(exhaust,0.36+0.10*topEnd);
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
/* v9981 SCENE LIGHT (owner Dec 26 18:49, Lane 1 synthesis ruling: "the
   photoreal body is the truth AND the strip's neon style must survive —
   the neon lives in the SCENE's light, never in repainting the car").
   Every drawCar surface is a night meet (all three venues are night
   meets since v9935), so the car is lit BY the scene here: a cool night
   grade settled over the silhouette, a floodlight rim crescent along the
   top edges, and the venue's glow pooling under the chassis. The
   sprite's own pixels are never modified — both passes are cached
   silhouette composites of the untouched sprite, the same class as the
   v3421 monster underglow. This is scene light, not car FX: the PARKED
   LAW is untouched (zero exhaust FX, zero motion state at standstill —
   a parked car under floodlights is still lit by them). Showroom/studio
   surfaces never call drawCar (DOM plates), so plate light stays clean
   there by construction. */
var _litCache=new Map();
function _litGlowRGB(){ try{ var vi=window.VENUE_INFO,v=window.VENUE; if(vi&&v&&vi[v]&&vi[v].glow)return vi[v].glow; }catch(e){} return "96,140,255"; }
function _litCanvases(img,iw,ih){
 var hit=_litCache.get(img); if(hit){ _litCache.delete(img); _litCache.set(img,hit); return hit; }
 var out=null;
 try{
  var sh=document.createElement('canvas'); sh.width=iw; sh.height=ih;
  var sg=sh.getContext('2d'); sg.drawImage(img,0,0,iw,ih);
  sg.globalCompositeOperation='source-in';
  var gr=sg.createLinearGradient(0,0,0,ih);
  gr.addColorStop(0,'rgba(14,20,46,0.42)'); gr.addColorStop(0.45,'rgba(10,14,34,0.21)'); gr.addColorStop(1,'rgba(5,7,18,0.33)');
  sg.fillStyle=gr; sg.fillRect(0,0,iw,ih);
  var rm=document.createElement('canvas'); rm.width=iw; rm.height=ih;
  var rg=rm.getContext('2d'); rg.drawImage(img,0,0,iw,ih);
  rg.globalCompositeOperation='source-in';
  var gr2=rg.createLinearGradient(0,0,0,ih*0.55);
  gr2.addColorStop(0,'rgba(168,216,255,0.95)'); gr2.addColorStop(1,'rgba(168,216,255,0.25)');
  rg.fillStyle=gr2; rg.fillRect(0,0,iw,ih);
  rg.globalCompositeOperation='destination-out';
  rg.drawImage(img,0,Math.max(3,Math.round(ih*0.009)),iw,ih); /* erase the interior: what survives is a true rim band along the top contour (roof, hood, spoiler), not a wash */
  out={shade:sh,rim:rm};
 }catch(e){ out=null; }
 if(out){ _litCache.set(img,out); while(_litCache.size>10){ _litCache.delete(_litCache.keys().next().value); } }
 return out;
}
function _litPass(g,w,h,box,bw,bh,iw,ih,img,st){
 if(st&&st.noLight)return;
 var L=_litCanvases(img,iw,ih); if(!L)return;
 var sx=box[0]*iw, sy=box[1]*ih, sw2=bw*iw, sh2=bh*ih;
 if(!(st&&st.reduced)){
  g.save(); g.globalCompositeOperation='screen'; g.globalAlpha=0.85;
  g.drawImage(L.rim,sx,sy,sw2,sh2,-w/2,-h-Math.max(1,h*0.002),w,h); g.restore();
 }
 g.save(); if(st&&st.reduced)g.globalAlpha=0.7;
 g.drawImage(L.shade,sx,sy,sw2,sh2,-w/2,-h,w,h); g.restore();
}
function _litGlow(g,cx,cy,rx,ry,alpha){
 var rgb=_litGlowRGB();
 g.save(); g.globalCompositeOperation='lighter';
 var gr=g.createRadialGradient(cx,cy,0,cx,cy,rx);
 gr.addColorStop(0,'rgba('+rgb+','+alpha.toFixed(3)+')'); gr.addColorStop(1,'rgba('+rgb+',0)');
 g.fillStyle=gr; g.translate(cx,cy); g.scale(1,ry/rx); g.translate(-cx,-cy);
 g.beginPath(); g.arc(cx,cy,rx,0,7); g.fill(); g.restore();
}
function drawCar(g,car,w,h,box,st,iw,ih,img){
 if(!img||!(img.naturalWidth||img.width))return false;
 st=st||{};iw=iw||img.naturalWidth||img.width;ih=ih||img.naturalHeight||img.height;
 var mph=Math.max(0,st.mph||0),burn=!!st.burnout;
 var bw=Math.max(.01,box[2]-box[0]),bh=Math.max(.01,box[3]-box[1]);
 if(mph<1.5&&!(st.launchAge<0.12)&&!(st.slip>0.02)){ /* PARKED LAW: untouched sprite, zero overlay — but a car inside the launch instant (burst window / slip) is LAUNCHING, not parked: full FX path so backfire+pitch+vortex engage from frame one instead of popping in at 1.5 MPH. v9789 (owner Dec17): the old !burn exception is RETIRED — the burnout phase is still 0 MPH in staging, and the owner's staging capture showed its smoke/plume pouring off a parked car. At standstill EVERY staging phase (idle, burnout, tree, greenwait) is parked: sprite + static shadow only. Burnout feedback lives in the meter/popups/sound, not in FX on the car. */
  _litGlow(g,0,1.5,w*0.44,Math.max(3,h*0.08),(st&&st.reduced)?0.12:0.24); /* v9981 scene light: the venue's glow pools under a staged car too (light, not FX) */
  if(window.SpoolRelentless&&SpoolRelentless.canary(car))SpoolRelentless.drawFar(g,car,w,h,box,st); /* RELENTLESS: far-side declared wheels, behind the body */
  g.drawImage(img,box[0]*iw,box[1]*ih,bw*iw,bh*ih,-w/2,-h,w,h);
  if(st.dmg)_drawDamage(g,car,w,h,st); /* v9864: parked law keeps the sprite itself untouched — her damage overlay is part of the car, drawn from her own pixels' geometry */
  if(window.SpoolDrivers)SpoolDrivers.draw(g,car,w,h,box); /* v9947 DRIVER PILOT: the seated driver is part of the car (authored into the drivers.js register, clipped to the cabin) — a staged car has its driver in the seat, like the real thing on the line. Pilot set only; cockpitMode none never draws. */
  _litPass(g,w,h,box,bw,bh,iw,ih,img,st); /* v9981 scene light over body + driver (silhouette passes only — the sprite itself stays untouched) */
  if(window.SpoolRelentless&&SpoolRelentless.canary(car))SpoolRelentless.drawParked(g,car,w,h,box,st,iw,ih); /* RELENTLESS: declared wheels on the staged car — the staging close-up is the surface this system was convicted on */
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
 if(Ws.length){ var _gx0=Ws[0].cx-Ws[0].rx*0.4, _gx1=Ws[Ws.length-1].cx+Ws[Ws.length-1].rx*0.4; _litGlow(g,(_gx0+_gx1)/2,Ws[0].wy+1.5,Math.max(10,(_gx1-_gx0)/2),Math.max(3,h*0.08),(st&&st.reduced)?0.11:0.22); } /* v9981 scene light: venue glow pooling under the chassis, drawn with the ground plane so the body sits IN the pool */
 /* UNTOUCHED SPRITE under a rear-contact-patch pivot pitch (body only) */
 var piv=Ws.length?Ws[0]:{cx:-w*0.30,cy:0,ry:0,wy:0,rx:w*0.09}; /* v9867: the wheel-less fallback pivot carried no rx — the aero-ribbon block reads piv.rx, so a wheel-less car at 80+ mph built a NaN gradient and threw (the attract drawCarAt page error in the v9867 capture log). rx now defaults to a plausible wheel radius. */
 for(var _pi2=1;_pi2<Ws.length;_pi2++)if(Ws[_pi2].cx<piv.cx)piv=Ws[_pi2];
 /* aero wake ribbons off the rear, 80+ — v9983: drawn HERE, before the
    sprite, so the wake trails from behind the car (see the note at the
    old post-body position). Same geometry, same envelope. */
 if(mph>=80){
  var rNow=performance.now()*0.001;
  var rEnv=_sm9741(80,120,mph), rCols=['0,240,255','255,30,138','10,12,18','0,240,255','255,30,138'];
  var spX=piv.cx-piv.rx*0.85, spY=-h*0.78;
  g.save();g.lineCap='round';
  for(var _ri=0;_ri<5;_ri++){
   var ry2=spY+_ri*h*0.085, rLen=w*0.10+w*(0.34+_ri*0.055)*rEnv;
   var wav=Math.sin(rNow*13+_ri*1.9)*h*0.02, cc=rCols[_ri];
   var rg3=g.createLinearGradient(spX-rLen,0,spX,0);
   rg3.addColorStop(0,'rgba('+cc+',0)');rg3.addColorStop(.6,'rgba('+cc+','+(0.30*rEnv).toFixed(3)+')');rg3.addColorStop(1,'rgba('+cc+','+(0.62*rEnv).toFixed(3)+')');
   g.strokeStyle=rg3;g.lineWidth=Math.max(1.6,h*(0.030-_ri*0.003));
   g.beginPath();g.moveTo(spX-rLen,ry2+wav*1.6);
   g.quadraticCurveTo(spX-rLen*0.45,ry2-wav,spX,ry2+Math.sin(rNow*17+_ri)*2);g.stroke();}
  g.restore();
 }
 var fx=factors(st); /* v9882: the factor model is computed before the sprite (it is a pure function of st — order changes nothing it returns) so the wheel discs read the SAME fx object the FX section below consumes: its throttle feeds the launch-burst surface speed */
 g.save();
 g.translate(piv.cx,piv.wy);g.rotate(-(pitchDeg+shakeP)*Math.PI/180);g.translate(-piv.cx,-piv.wy+squatPx+shakeY);
 if(window.SpoolRelentless&&SpoolRelentless.canary(car))SpoolRelentless.drawFar(g,car,w,h,box,st); /* RELENTLESS: far-side declared wheels, behind the body, inside the pitch transform */
 g.drawImage(img,box[0]*iw,box[1]*ih,bw*iw,bh*ih,-w/2,-h,w,h);
 if(window.SpoolDrivers)SpoolDrivers.draw(g,car,w,h,box); /* v9947 DRIVER PILOT: drawn inside the same chassis pitch/squat transform as the body, so the driver rides the launch with the car, clipped to the cabin opening */
 /* v9882: her own wheels, turning at their true rate, drawn inside
    the same pitch transform so they stay glued to the sprite */
 _litPass(g,w,h,box,bw,bh,iw,ih,img,st); /* v9983: scene light over body + driver, inside the pitch transform (registered to the body it shades), BEFORE the discs so the shade never veils a wheel */
 if(Ws.length)_wmDiscs(g,car,w,h,Ws,st,img,box,iw,ih,fx);
 g.restore();
 /* v9984 WHEELS CAMPAIGN: the scene-light pass moved INSIDE the pitch transform, before the wheel discs (see below) — the v9981 position veiled the discs under the shade gradient (bottom stop 0.33 alpha over the whole silhouette), crushing dark wheels (Clubroom) to featureless discs at speed. Body + driver keep the light; the wheels keep their spokes. */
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
  /* v9937 SMOKE FORM (owner photo defect Dec 24, VERDICT-1): the chain's
     spread scaled with (0.30+0.70*vK), so at the launch instant (vK~0)
     all 7 puffs compressed into ~0.7 radii of the patch and their
     0.52-1.57 radii stacked into a pale ball ON the wheel face, against
     this effect's own v9882 law. The factor model is untouched; the
     GEOMETRY now obeys it: puffs are born small at the contact patch,
     the backward spread has a floor (wheelspin throws smoke back even
     at zero road speed - drift follows slip, not just mph), and the
     rise is quadratic in age, so young puffs stay on the ground line
     behind the tire and climb only as they travel. At vK=1 the chain
     keeps the same plume endpoints as before. */
  var sK=0.55+0.45*vK;
  for(var i=0;i<7;i++){ var tt=((ph*0.5+i/7)%1+1)%1;
   var a=amt*0.34*Math.sin(Math.PI*Math.min(1,tt*1.12))*(dust?0.7:1);
   if(a<0.01)continue;
   puff(W.cx-W.rx*(0.30+tt*2.05)*sK, W.wy-W.ry*(0.04+tt*tt*(0.85-0.45*vK)), W.rx*(0.16+tt*1.15), a, dust&&i%2===0);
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
 /* v9984 WHEELS CAMPAIGN: the aero ribbons moved BEFORE the sprite
    (see the ground-plane section below) — drawn here, after the body,
    their anchored segment crossed the rear bodywork and read as speed
    streaks through the car (owner exhibit, Dec 26 22:29). A wake belongs
    behind the car; now the body covers the anchored segment and only
    the trail beyond the silhouette shows. var ribOn is still set here
    for the telemetry read below. */
 var ribOn=mph>=80;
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
