/* v9189 VELOCITY CUES (owner Dec17 09:30): contact-patch smoke/dust ribbons >40mph trailing backward, horizontal speed streaks rgba(255,255,255,.15) lower car/wheels 80+, soft radial-blur spoke core opacity .35-.50 + angle jitter + thin soft lip highlight, rim-tire blend (no sticker ring) — judge in full-width live race, never void sheet. v9165 SPOOL-CORE PALETTE RULES (owner Dec17 09:26): body-hue auto-match all 96 — warm/classic champagne gold #f5b841+brushed chrome lip, cool/EV/night cyan #00f0ff+gunmetal, purple/dark tuner magenta #ff1e8a or amber-gold+dark chrome; RX-7 gold (cyan clashed red); flash ring capped inside rim lip, never covers sidewall. v9141 SPOOL-CORE SIGNATURE WHEEL (owner Dec17 09:20, BOTH combined): unique static rim 0-25mph, snap above 25 to deep-dish barrel + 3-4 thick comic-ink speed crescents accent-tinted rotating + glowing brake core + Torque-Ring neon arc on rim lip (RPM), white-hot flash + shockwave on green shift/nitrous. Lumen hubless exempt variant. v8805 WHEEL GATE FLAGS (owner audit Dec 17 07:47): monster ratio split (0.42 true oversized trucks only, monster-styled supercars 0.68/hyper 0.78 + bright rim-lip radius detection), bike extraction tightened 0.45 heavy feather (fork/rotor/swingarm never in rotating crop), FWD driven-axle squash/streak/smoke generalized. v8781 EXTRACTION + v8757 CANVAS WHEEL STACK + v8733 PRO WHEEL SPEC + v8709 WHEELS (owner Dec 17 07:36: silver discs, cant publish): blur-disc method DELETED class-wide all 96 — sharp tire+rim always, dark rubber underlay, alpha spoke-streak ghosts behind at speed, visual spin capped no reverse. v7317 TIRE PHYSICS VISUALS (owner research Dec 17): driven wheel surface speed = ground speed x (1+slip ratio) from the Pacejka model in physics.js — peak grip at 12% slip, real spin past it; sidewall wrinkle squashes the driven tire and grows its contact patch under launch load, front unloads/lifts with weight transfer; smoke only when slip is past the grip peak. v7269 CINEMATIC CARS (owner Dec 17 02:24: video cars are much better and realistic — gameplay quality to video quality). Saleen S7 TT, Jesko V4-E, GT-R R35, Supra Mk4 regenerated photoreal cinematic 2048px side profiles, chroma-keyed, 1400px sprites (was 620px), tire-measured wheel circles eyeballed on proof. Remaining roster still 620px — same treatment owed car by car. v7221 PHONE WHEELS (owner Dec 17 00:07 RX-7/F40 at 101/122mph: black solid discs — arc average diluted spokes, gamma 1.35 crushed them). Blur = max(lighten) composite of arc rotations blended over average: bright spoke streaks survive at full brightness, gamma 0.85 lifts. v7101 PHONE WHEELS (owner phone Dec 16 23:39, Supra 99mph / Bentley
   113mph: flat grey discs): the 360deg angular-average blur washed silver
   spokes + dark gaps into one mid-grey disc (24 discrete rotations also
   aliased into a mandala rosette) and averaged intruding fender paint into
   a colored outer ring. Blur disc is now an ARC average (-40..+40deg, like
   a real exposure): spoke streaks survive, rim lip/hub rings stay, gamma
   1.35 drops the diluted mid-grey, outer ring r>0.88 forced dark rubber
   (tire sidewall always reads). Arc disc rotates at 0.15x wheel angle in
   drawCar so streaks move without wagon-wheel strobing. Sharp wheel,
   bake guard, exhaust untouched. v6981 INVISIBLE-CARS FIX (owner laptop itch photo Dec 16 23:04: both cars
   gone, only black discs): bake ran on a not-yet-decoded sprite whose pixels
   read transparent; v6885 solid-rubber rule turned the wheel discs opaque
   black, the body stayed invisible, and the poisoned bake was cached for the
   whole session (proven: transparent-first bake -> bright=0 forever, even
   after the real sprite decoded). Bake now VALIDATES its own pixels: a body
   with ~no opaque/lit coverage is rejected uncached, caller draws the raw
   sprite, and retries are throttled so a loading sprite never re-bakes per
   frame. v6885 WHEEL PASS: no rotating see-through wedges (fender/caliper/low-alpha pixels become solid rubber, never transparent holes), blur disc prefilled rubber + painted UNDER sharp so mid-speed crossfade stays opaque (no ghost), true CIRCLE paint bottom-aligned (ellipse data wobbled), 384px bake. v6597 ROOT CAUSE: v6549/v6573 fits were eyeballed off the rim, not the tire — centers 17-26px off, radius ~14px small, so the baked disc cropped the tire and the hub orbited. True fit = bottom-half dark-tire circle fit on 1455x360 sprite (top is fender-occluded): rear(304.5,241,r116) front(1167,246,r110.5); bottom rows y335-355 match circle width to ~2px. Dead 5th field dropped. v6453 CR-X electric wheel motors AWD all-wheel burnout; v6405 BAKED WHOLE TIRE+RIM LAYERS, NO OVERLAY: body layer = sprite with wheels removed (fender kept), wheel layer = whole original tire+rim disc rotating under fender, speed blur at high omega. v6381 blur/direction/caliper; v6357 physics: every center/radius circle-fit to the side sprite
   (diag/wheels-align.py + eyeballed contact sheets + manual overrides, audit in
   marketing/wheels-audit-2026-12-16.md). w=[[cxFx,cyFy,rFx]...] rear->front in
   sprite space; d=drivetrain rwd/fwd/awd/none. Draw maps through the exact
   sprite box + natural size: no radius fudge, no guessed center-Y. */
window.SpoolWheels=(function(){
var DATA={"ackattack":{"d":"rwd","w":[[0.153571,0.681388,0.062857,0.277603],[0.8,0.700315,0.062857,0.277603]]},"alpina":{"d":"rwd","w":[[0.201429, 0.739726, 0.068571, 0.219178], [0.815714, 0.739726, 0.070000, 0.223744]]},"amggt":{"d":"rwd","w":[[0.196429,0.743405,0.069286,0.232614],[0.825,0.743405,0.069286,0.232614]]},"apexformula":{"d":"awd","w":[[0.083571,0.670391,0.073571,0.293296],[0.762857,0.675978,0.073571,0.273743]]},"bandit1216":{"d":"rwd","w":[[0.132857,0.744311,0.125,0.23427],[0.874286,0.759036,0.120714,0.226238]]},"bentley":{"d":"awd","w":[[0.205714,0.740476,0.07,0.233333],[0.841429,0.740476,0.07,0.233333]]},"biturbo":{"d":"rwd","w":[[0.189286, 0.756098, 0.062857, 0.214634], [0.760714, 0.756098, 0.062857, 0.214634]]},"blendzall":{"d":"rwd","w":[[0.22,0.7368,0.066,0.2043],[0.8,0.743,0.058,0.1796]]},"callaway":{"d":"rwd","w":[[0.214286,0.732468,0.071429,0.25974],[0.789286,0.732468,0.071429,0.25974]]},"carbonwraith":{"d":"rwd","w":[[0.195,0.669697,0.074286,0.315152],[0.78,0.678788,0.071429,0.30303]]},"chromerig":{"d":"awd","w":[[0.0775,0.87,0.0589,0.128],[0.2175,0.87,0.0589,0.128],[0.7825,0.85,0.0554,0.120]]},"cosmo":{"d":"rwd","w":[[0.217857, 0.742188, 0.067857, 0.247396], [0.803571, 0.742188, 0.067857, 0.247396]]},"crimsoncapsule":{"d":"awd","w":[[0.112857,0.719141,0.105000,0.262970],[0.887143,0.715564,0.103571,0.259392]]},"crushking":{"d":"awd","w":[[0.158571,0.708092,0.117143,0.238439],[0.838571,0.708092,0.117143,0.238439]]},"crxdrag":{"d":"awd","w":[[0.2335,0.744,0.0885,0.242],[0.815,0.7415,0.079,0.2265]]},"ct6v":{"d":"rwd","w":[[0.202857,0.740831,0.062857,0.215159],[0.842857,0.740831,0.063571,0.217604]]},"dawnscanner":{"d":"rwd","w":[[0.145,0.6667,0.062,0.246],[0.688,0.6667,0.062,0.246]]},"dbs":{"d":"rwd","w":[[0.160714,0.721154,0.075,0.252404],[0.821429,0.721154,0.075,0.252404]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.864286,0.697279,0.110714,0.263605]]},"f40":{"d":"rwd","w":[[0.2, 0.765, 0.072, 0.28], [0.79, 0.765, 0.072, 0.28]]},"f488":{"d":"rwd","w":[[0.167, 0.76, 0.068, 0.245], [0.8, 0.76, 0.068, 0.245]]},"f8":{"d":"rwd","w":[[0.175,0.72,0.075,0.272],[0.785,0.714,0.073,0.266]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.175, 0.6944, 0.0714, 0.2778], [0.7929, 0.6944, 0.0714, 0.2778]]},"giulia":{"d":"rwd","w":[[0.192857,0.732143,0.078571,0.245536],[0.824286,0.729911,0.079286,0.247768]]},"gto288":{"d":"rwd","w":[[0.2, 0.727, 0.075, 0.2679], [0.7786, 0.727, 0.075, 0.2679]]},"gto3000":{"d":"awd","w":[[0.214286,0.742574,0.073571,0.25495],[0.789286,0.742574,0.073571,0.25495]]},"hassserafini":{"d":"rwd","w":[[0.127143,0.710078,0.117143,0.254264],[0.877143,0.751938,0.108571,0.235659]]},"hazardcrx":{"d":"awd","w":[[0.1865,0.761,0.0825,0.234],[0.7725,0.760,0.0805,0.233]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"awd","w":[[0.085714,0.668508,0.075,0.298343],[0.77,0.676796,0.077143,0.276243]]},"jesko":{"d":"rwd","w":[[0.182143,0.698492,0.084286,0.296482],[0.790714,0.698492,0.077143,0.271357]]},"jeskov4e":{"d":"awd","w":[[0.159445,0.678499,0.075518,0.3155],[0.723012,0.696111,0.071009,0.2946]]},"jetkart":{"d":"rwd","w":[[0.138,0.7557,0.076,0.2476],[0.8,0.7752,0.068,0.2215]]},"legacyb4":{"d":"awd","w":[[0.198571, 0.739726, 0.067857, 0.216895], [0.805714, 0.739726, 0.067857, 0.216895]]},"lightningbolt":{"d":"rwd","w":[[0.198571,0.658307,0.075714,0.332288],[0.78,0.658307,0.067143,0.294671]]},"lumentrail":{"d":"rwd","w":[[0.140,0.660,0.135,0.332],[0.858,0.660,0.135,0.332]]},"m4":{"d":"awd","w":[[0.2,0.7471,0.070714,0.229698],[0.828571,0.7471,0.070714,0.229698]]},"m5g90":{"d":"awd","w":[[0.205714, 0.734266, 0.071429, 0.2331], [0.841429, 0.734266, 0.072857, 0.237762]]},"m720":{"d":"rwd","w":[[0.157857,0.712531,0.085714,0.29484],[0.796429,0.712531,0.08,0.275184]]},"machneedle":{"d":"rwd","w":[[0.214286,0.925373,0.020000,0.083582],[0.257143,0.925373,0.020000,0.083582],[0.300000,0.925373,0.020000,0.083582],[0.585714,0.925373,0.020000,0.083582],[0.625000,0.925373,0.020000,0.083582],[0.664286,0.925373,0.020000,0.083582]]},"maglevneedle":{"d":"none","w":[]},"mc20":{"d":"rwd","w":[[0.153571,0.716113,0.078571,0.28133],[0.796429,0.716113,0.078571,0.28133]]},"mowmonster":{"d":"rwd","w":[[0.242857,0.794183,0.077143,0.201342,0.60],[0.846429,0.82774,0.051429,0.138702,0.74]]},"mudking":{"d":"awd","w":[[0.161429,0.714491,0.118571,0.241033],[0.845714,0.714491,0.117143,0.241033]]},"nightforge":{"d":"rwd","w":[[0.180714,0.678873,0.076429,0.301408],[0.785,0.701408,0.07,0.276056]]},"nightscanner":{"d":"rwd","w":[[0.1375,0.695,0.0696,0.277],[0.6725,0.69,0.0671,0.267]]},"nissanz":{"d":"rwd","w":[[0.2, 0.761364, 0.073571, 0.234091], [0.807143, 0.761364, 0.073571, 0.234091]]},"nitromonster":{"d":"rwd","w":[[0.075714,0.596491,0.072857,0.357895],[0.915714,0.778947,0.030000,0.147368],[0.885714,0.649123,0.021429,0.105263]]},"nitroqueen":{"d":"rwd","w":[[0.089286,0.617761,0.065714,0.355212],[0.907143,0.752896,0.028571,0.154440],[0.878571,0.648649,0.017857,0.096525]]},"p1":{"d":"rwd","w":[[0.1607, 0.6789, 0.0714, 0.2611], [0.7857, 0.6789, 0.0714, 0.2611]]},"p959":{"d":"awd","w":[[0.209,0.75,0.064,0.21],[0.799,0.74,0.064,0.21]]},"p993":{"d":"awd","w":[[0.217857,0.757991,0.074286,0.237443],[0.787143,0.757991,0.074286,0.237443]]},"p996":{"d":"awd","w":[[0.198571, 0.742991, 0.069286, 0.226636], [0.766429, 0.742991, 0.069286, 0.226636]]},"p997":{"d":"awd","w":[[0.203571,0.733491,0.074286,0.245283],[0.785714,0.733491,0.074286,0.245283]]},"phantom":{"d":"rwd","w":[[0.182143,0.647975,0.069286,0.302181],[0.782143,0.660436,0.064286,0.280374]]},"podroller":{"d":"awd","w":[[0.135714,0.677632,0.127143,0.292763],[0.890714,0.685855,0.117857,0.271382]]},"r32":{"d":"awd","w":[[0.2,0.763723,0.067857,0.22673],[0.792857,0.763723,0.067857,0.22673]]},"r33":{"d":"awd","w":[[0.207143,0.751773,0.072857,0.241135],[0.8,0.751773,0.072857,0.241135]]},"r34":{"d":"awd","w":[[0.2, 0.768, 0.064, 0.219], [0.844, 0.768, 0.064, 0.219]]},"r35":{"d":"awd","w":[[0.184749,0.730221,0.078816,0.2582],[0.805504,0.717671,0.080038,0.2629]]},"railneedle":{"d":"rwd","w":[[0.2,0.864662,0.021429,0.105263],[0.252143,0.864662,0.021429,0.105263],[0.304286,0.864662,0.021429,0.105263],[0.535714,0.864662,0.021429,0.105263],[0.59,0.864662,0.021429,0.105263],[0.645,0.864662,0.021429,0.105263]]},"raptor":{"d":"awd","w":[[0.203571, 0.761523, 0.078571, 0.220441], [0.846429, 0.761523, 0.078571, 0.220441]]},"roadster2":{"d":"awd","w":[[0.20928,0.66944,0.07973,0.32222],[0.80206,0.68333,0.07595,0.30694]]},"rs6":{"d":"awd","w":[[0.205714, 0.75576, 0.070714, 0.228111], [0.832143, 0.75576, 0.070714, 0.228111]]},"rx7":{"d":"rwd","w":[[0.216, 0.772, 0.066, 0.228], [0.827, 0.772, 0.066, 0.228]]},"s8":{"d":"awd","w":[[0.214286,0.737101,0.071429,0.2457],[0.821429,0.734644,0.071429,0.2457]]},"saleens7tt":{"d":"rwd","w":[[0.196333,0.686278,0.078333,0.3125],[0.807667,0.686278,0.073224,0.2926]]},"saltreins":{"d":"rwd","w":[[0.853571,0.780201,0.08,0.187919]]},"salvanoscbx":{"d":"rwd","w":[[0.122857,0.725904,0.12,0.253012],[0.87,0.75,0.112857,0.237952]]},"sf90":{"d":"awd","w":[[0.168,0.72,0.073,0.272],[0.783,0.71,0.07,0.262]]},"sho":{"d":"awd","w":[[0.214286,0.760369,0.062857,0.202765],[0.817143,0.751152,0.063571,0.205069]]},"skyline2027":{"d":"rwd","w":[[0.2,0.751843,0.063571,0.218673],[0.811429,0.742015,0.064286,0.22113]]},"sl65":{"d":"rwd","w":[[0.194286, 0.729017, 0.067857, 0.227818], [0.814286, 0.729017, 0.067857, 0.227818]]},"snowkart":{"d":"rwd","w":[[0.153571,0.711009,0.084286,0.270642],[0.760714,0.711009,0.077143,0.247706]]},"soarer":{"d":"rwd","w":[[0.205714, 0.725537, 0.065714, 0.219570], [0.815714, 0.725537, 0.065714, 0.219570]]},"sonicneedle":{"d":"rwd","w":[[0.139286,0.933333,0.015714,0.058667],[0.171429,0.933333,0.015714,0.058667],[0.203571,0.933333,0.015714,0.058667],[0.482143,0.933333,0.015714,0.058667],[0.514286,0.933333,0.015714,0.058667],[0.546429,0.933333,0.015714,0.058667]]},"sonicpursuit":{"d":"rwd","w":[[0.139286,0.760814,0.125,0.222646],[0.857143,0.760814,0.122857,0.21883]]},"stackrig":{"d":"awd","w":[[0.1275,0.845,0.0629,0.1408],[0.2625,0.8475,0.0596,0.1336],[0.75,0.845,0.0629,0.1408]]},"stagea":{"d":"awd","w":[[0.221429, 0.773893, 0.065714, 0.214452], [0.814286, 0.773893, 0.065714, 0.214452]]},"stoolracer":{"d":"rwd","w":[[0.242857,0.837104,0.077143,0.162896,0.60],[0.846429,0.871041,0.051429,0.122172,0.74]]},"stormarc":{"d":"rwd","w":[[0.202143,0.680723,0.072143,0.304217],[0.79,0.689759,0.07,0.295181]]},"superkart":{"d":"rwd","w":[[0.16,0.6887,0.076,0.2517],[0.78,0.7119,0.07,0.2318]]},"supra":{"d":"rwd","w":[[0.207927,0.739246,0.080595,0.2723],[0.813955,0.728708,0.078096,0.2627]]},"turbos992":{"d":"awd","w":[[0.2036, 0.7209, 0.0857, 0.2791], [0.8, 0.7209, 0.0857, 0.2791]]},"twinfang":{"d":"rwd","w":[[0.128571,0.636204,0.121429,0.298770],[0.894286,0.685413,0.100000,0.246046]]},"vector":{"d":"rwd","w":[[0.196429,0.679775,0.075,0.294944],[0.782143,0.674157,0.072857,0.286517]]},"venomf5":{"d":"rwd","w":[[0.157857,0.662162,0.08,0.302703],[0.786429,0.67027,0.077143,0.291892]]},"voltkart":{"d":"rwd","w":[[0.185714,0.737789,0.070714,0.254499],[0.755714,0.763496,0.061429,0.22108]]},"wagoneer":{"d":"awd","w":[[0.214286,0.771429,0.08,0.213333],[0.828571,0.771429,0.08,0.213333]]},"wavefang":{"d":"none","w":[]},"xj220":{"d":"rwd","w":[[0.19,0.695,0.061,0.245],[0.795,0.685,0.057,0.23]]},"z32":{"d":"rwd","w":[[0.2,0.736077,0.068571,0.232446],[0.8,0.736077,0.068571,0.232446]]},"zr1":{"d":"rwd","w":[[0.167857,0.706667,0.078571,0.293333],[0.782143,0.706667,0.078571,0.293333]]},"zr1xv4e":{"d":"awd","w":[[0.197857,0.645161,0.064286,0.26393],[0.790714,0.651026,0.06,0.246334]]}};
var ang={},baked={},heat={},smoke={},bakeFailAt={};
function driven(d,idx,n){
 if(d==='awd')return true;
 if(d==='fwd')return n>3?idx>=n-3:idx===n-1;
 if(d==='rwd')return n>3?idx<3:idx===0;
 return false;
}
/* v6405 BAKED LAYERS, NO OVERLAY. The car is composed, not painted over:
   body layer = original sprite with each wheel disc removed (fender/body
   paint over the arch preserved); wheel layer = the WHOLE original
   tire+rim disc (r<=1.0, tread included) baked once per vehicle, drawn
   UNDER the body and rotated as one piece. Nothing is drawn on top of a
   static wheel — the rotating layer IS the wheel. High speed crossfades
   to an angular-average blur disc of that same whole tire+rim. */
function bake(car,e,img,iw,ih){
 var key=car.id+'_'+iw+'x'+ih+'_'+((img&&img._paintKey)||(img&&img.src)||''); if(baked[key])return baked[key]; /* v8877 paint variants bake separately, never stale-color body */
 if(bakeFailAt[key]&&Date.now()-bakeFailAt[key]<600)return null; /* v6981 throttled retry while sprite decodes */
 if(!img||!(img.naturalWidth||img.width))return null;
 try{
  var bw=Math.min(1100,iw),bh=Math.max(1,Math.round(bw*ih/iw));
  var body=document.createElement('canvas');body.width=bw;body.height=bh;
  var bx=body.getContext('2d');bx.drawImage(img,0,0,bw,bh);
  var bim=bx.getImageData(0,0,bw,bh),bp=bim.data;
  /* v6981 bake self-validation: a real car sprite has substantial opaque,
     lit body coverage. Transparent/black readback = sprite not decoded yet
     (or GPU texture incomplete): reject WITHOUT caching so the caller draws
     the raw sprite and a later frame bakes the real car. Never cache poison. */
  var _op=0,_lit=0,_n=0;
  for(var _o=0;_o<bp.length;_o+=16){_n++;if(bp[_o+3]>200){_op++;if(Math.max(bp[_o],bp[_o+1],bp[_o+2])>40)_lit++;}}
  if(_op<_n*0.03||_lit<_n*0.003){bakeFailAt[key]=Date.now();return null;}
  /* v8805 ratio split: 0.42 ONLY true oversized-tire trucks/rigs; lifted
     monster-styled supercars (Jesko V4-E, Hazard, ZR1X...) keep alloy
     0.68, hyper 0.78. Bikes 0.45 tight hub/spoke ring. */
  var TRUE_TRUCK=['crushking','mudking','stackrig','chromerig','podroller','nitromonster','nitroqueen'];
  var ratio=car.bike?0.45:(TRUE_TRUCK.indexOf(car.id)>=0?0.42:((car.hyper||['f40','f488','f8','p1','mc20','jesko','venomf5','saleens7tt','fordgt','dbs','m720','sf90','gto288','vector','xj220'].indexOf(car.id)>=0)?0.78:0.68));
  var wheels=e.w.map(function(wh){
   var S=384,c=document.createElement('canvas');c.width=c.height=S;
   var x=c.getContext('2d');
   x.translate(S/2,S/2);
   x.scale((S/2)/(wh[2]*iw),(S/2)/((wh[3]||wh[2])*ih));
   x.drawImage(img,-wh[0]*iw,-wh[1]*ih);
   var im=x.getImageData(0,0,S,S),p=im.data;
   for(var j=0;j<S;j++)for(var i=0;i<S;i++){
    var u=(i-S/2)/(S/2),v=(j-S/2)/(S/2),r=Math.sqrt(u*u+v*v),o=(j*S+i)*4;
    if(r>1){p[o+3]=0;continue;}
    var R=p[o],G=p[o+1],B=p[o+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),sat=mx-mn;
    /* fender/body paint intruding into the disc (bright or saturated,
       upper arc) is NOT tire: make it transparent so the body layer's
       fender shows and never rotates */
    if(r>0.72&&v<-0.18&&(mx>118||sat>78)){p[o]=14;p[o+1]=15;p[o+2]=18;p[o+3]=255;continue;} /* v6885 solid rubber, never a rotating hole; body fender covers top */
    /* brake caliper is fixed to the car, not the wheel: desaturate */
    if(sat>70&&mx>70&&r>0.25&&r<0.82){p[o]=26;p[o+1]=28;p[o+2]=34;} /* v6885 caliper gone, dark hub metal */
    /* outer ring is tire tread/sidewall: stray bright paint/shadow
       becomes rubber, tread texture already dark stays untouched */
    if(r>0.86&&(mx>105||sat>55)){var t=Math.min(1,(r-0.86)/0.12);
     p[o]=R*(1-t)+(16+22*(1-r))*t;p[o+1]=G*(1-t)+(17+23*(1-r))*t;p[o+2]=B*(1-t)+(20+26*(1-r))*t;}
    if(p[o+3]<235&&r<0.97&&car.id!=='lumentrail'){var _dk=p[o+3]/235;p[o]=p[o]*_dk+12*(1-_dk);p[o+1]=p[o+1]*_dk+13*(1-_dk);p[o+2]=p[o+2]*_dk+16*(1-_dk);p[o+3]=255;} /* v6885 solid tire, background RGB never pale patch */
    if(r>0.975)p[o+3]*=(1-r)/0.025; /* feathered tire edge */
   }
   x.putImageData(im,0,0);
   /* v8805 bright rim-lip radius detection: radial luminance-variance
      profile; outermost ring still carrying spoke variance = rim edge.
      Corrects class ratio when alloy clearly extends past it (or tall
      sidewall clearly ends inside it). Bikes stay tight 0.45. */
   var ratioUsed=(wh[4]||ratio); if(car.id==='lumentrail')ratioUsed=0.82; /* v9069 hubless ring near tire bead */ /* v8925 per-wheel rim ratio (Stool/Mow: rear thick-tire 0.60, front thin-spoke 0.74 — single ratio + lip detection streaked over rear sidewall) */
   if(!car.bike&&!wh[4]){var prof=[];
    for(var pr=0.34;pr<=0.90;pr+=0.04){var vals=[];
     for(var pa=0;pa<72;pa++){var th2=pa/72*Math.PI*2;
      var px2=Math.round(S/2+Math.cos(th2)*S*pr/2),py2=Math.round(S/2+Math.sin(th2)*S*pr/2);
      var oo=(py2*S+px2)*4;vals.push((p[oo]+p[oo+1]+p[oo+2])/3);}
     var mn2=vals.reduce(function(a,b){return a+b;},0)/72;
     prof.push([pr,vals.reduce(function(a,b){return a+(b-mn2)*(b-mn2);},0)/72]);}
    var peak=Math.max.apply(null,prof.map(function(q){return q[1];}));
    var edge=0;prof.forEach(function(q){if(q[1]>Math.max(220,peak*0.16))edge=q[0];});
    /* detection only rescues monster-styled cars stuck at 0.68 (tread
       lugs/sidewall lettering fake variance on true trucks + street
       cars already gate-passed: never override those) */
    if(car.monster&&TRUE_TRUCK.indexOf(car.id)<0&&edge>ratio+0.06)ratioUsed=Math.min(0.78,edge);
   }
   window.__wheelRatios=window.__wheelRatios||[];
   window.__wheelRatios.push({id:car.id,base:ratio,used:+ratioUsed.toFixed(2)});
   /* v8709 BLUR DISC DELETED (owner Dec 17 07:36 RX-7/F40: silver hubcap discs at speed). Arc-average+lighten filled spoke gaps with brightest spoke = solid disc. No averaged disc anywhere: sharp wheel + alpha streak ghosts over dark rubber, gaps stay dark. */
   /* v8757 pre-baked rim streak at bake/selection: 7 micro-steps over 30deg,
      contrast threshold snaps mid greys to bright spokes / dark gaps */
   var rc=document.createElement('canvas');rc.width=rc.height=S;var rcx=rc.getContext('2d');
   /* v8973 ARCADE-GRADE WHEEL (owner spec Dec17 08:20): 75deg/19-step
      muddy smear DELETED. Deep black cavity #07080a + 3-4 razor-sharp
      high-contrast curved speed-arc strokes in the rim's own sampled
      metallic/specular color, uneven angular spacing/length so rotation
      snaps frame-to-frame like hand-drawn smear. No grey wash, no disc. */
   /* v9069 2027 METALLIC WHEEL REWRITE (owner Dec17 09:00): black cavity
      #07080a + static white C-arcs DELETED (bullseye steelies on bright
      rims, arcs frozen 10/4 o'clock at 92/107/118). Rim keeps its TRUE
      sampled metallic base (silver/gold/gunmetal) as radial gradient +
      6 asymmetric uneven highlight/shadow wedges; whole layer rotates by
      wheelAngle every frame. Lumen hubless exempt: hollow center, cyan
      plasma arc rotates on the neon ring. */
   var _hubless=(car.id==='lumentrail');
   var _base=[154,164,178],_met=[205,215,228],_spec=[245,248,252],_shadow=[71,85,105],_bs=[];
   for(var _my=0;_my<S;_my+=2)for(var _mx=0;_mx<S;_mx+=2){
    var _mu=(_mx-S/2)/(S/2),_mv=(_my-S/2)/(S/2),_mr=Math.sqrt(_mu*_mu+_mv*_mv);
    if(_mr<ratioUsed*0.25||_mr>ratioUsed*0.97)continue;
    var _mo=(_my*S+_mx)*4;if(p[_mo+3]<200)continue;
    var _ml=(p[_mo]+p[_mo+1]+p[_mo+2])/3;
    if(_ml>58)_bs.push([_ml,p[_mo],p[_mo+1],p[_mo+2]]);}
   if(_bs.length>24){_bs.sort(function(a,b){return a[0]-b[0];});
    var _pick=function(f){var q=_bs[Math.min(_bs.length-1,Math.floor(_bs.length*f))];return [q[1],q[2],q[3]];};
    _base=_pick(0.42);_met=_pick(0.66);_spec=_pick(0.96);
    var _bl=(_base[0]+_base[1]+_base[2])/3;
    if(_bl<82){var _lift=82/Math.max(20,_bl);_base=_base.map(function(c){return Math.min(255,c*_lift);});} /* gunmetal stays visible vs tire */
    _shadow=_base.map(function(c){return c*0.42;});}
   function _rgba(c,al){return 'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+al+')';}
   var _R=S*ratioUsed/2;
   rcx.save();rcx.beginPath();rcx.arc(S/2,S/2,_R,0,7);rcx.clip();
   if(_hubless){
    rcx.strokeStyle='rgba(60,220,255,0.55)';rcx.lineWidth=S*0.022;
    rcx.beginPath();rcx.arc(S/2,S/2,_R*0.93,0,7);rcx.stroke();
    rcx.strokeStyle='rgba(225,252,255,1)';rcx.lineWidth=S*0.045;rcx.lineCap='round';
    rcx.beginPath();rcx.arc(S/2,S/2,_R*0.93,0.4,1.55);rcx.stroke(); /* plasma hot-spot, rotates with layer */
    rcx.strokeStyle='rgba(60,220,255,0.35)';rcx.lineWidth=S*0.014;
    rcx.beginPath();rcx.arc(S/2,S/2,_R*0.80,3.4,4.6);rcx.stroke();
   }else{
    var _bg=rcx.createRadialGradient(S/2,S/2,_R*0.08,S/2,S/2,_R);
    _bg.addColorStop(0,_rgba(_base,0.94));_bg.addColorStop(0.55,_rgba(_shadow,0.90));
    _bg.addColorStop(0.88,_rgba(_shadow,0.92));_bg.addColorStop(1,_rgba(_met,0.96));
    rcx.fillStyle=_bg;rcx.beginPath();rcx.arc(S/2,S/2,_R,0,7);rcx.fill();
    /* 6 uneven wedges: [start,width,highlight?] asymmetric spacing */
    var _wedges=[[0.10,0.66,1],[0.94,0.40,0],[1.52,0.88,1],[2.62,0.46,0],[3.30,0.72,1],[4.24,0.54,0],[5.02,0.80,1]];
    _wedges.forEach(function(wd){
     rcx.fillStyle=wd[2]?_rgba(_met,0.72):_rgba(_shadow,0.78);
     rcx.beginPath();
     rcx.arc(S/2,S/2,_R*0.96,wd[0],wd[0]+wd[1]);
     rcx.arc(S/2,S/2,_R*0.20,wd[0]+wd[1],wd[0],true);
     rcx.closePath();rcx.fill();});
    /* metallic hub, never black void */
    rcx.fillStyle=_rgba(_base,0.98);rcx.beginPath();rcx.arc(S/2,S/2,_R*0.24,0,7);rcx.fill();
    rcx.strokeStyle=_rgba(_spec,0.9);rcx.lineWidth=Math.max(1.5,S*0.008);
    rcx.beginPath();rcx.arc(S/2,S/2,_R*0.24,0,7);rcx.stroke();
   }
   rcx.restore();
   /* radial alpha-feather mask ~2px anti-aliased rim edge */
   rcx.globalCompositeOperation='destination-in';
   var feather=car.bike?14:3; /* v8805 bike heavy feather */
   var fg=rcx.createRadialGradient(S/2,S/2,Math.max(4,S*ratioUsed/2-feather),S/2,S/2,S*ratioUsed/2);
   fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(1,'rgba(0,0,0,0)');
   rcx.fillStyle=fg;rcx.beginPath();rcx.arc(S/2,S/2,S*ratioUsed/2,0,7);rcx.fill();
   rcx.globalCompositeOperation='source-over';
   /* extraction health: perimeter occlusion + mid-spoke luminance variance */
   (function(){var per=[],mid=[];
    for(var ha=0;ha<64;ha++){var th=ha/64*Math.PI*2;
     var px=Math.round(S/2+Math.cos(th)*S*0.47),py=Math.round(S/2+Math.sin(th)*S*0.47);
     var o=(py*S+px)*4;per.push([p[o],p[o+1],p[o+2]]);
     var mx2=Math.round(S/2+Math.cos(th)*S*ratioUsed*0.25),my2=Math.round(S/2+Math.sin(th)*S*ratioUsed*0.25);
     var o2=(my2*S+mx2)*4;mid.push((p[o2]+p[o2+1]+p[o2+2])/3);}
    var bright=per.filter(function(c){return Math.max(c[0],c[1],c[2])>140;}).length/64;
    var mean=mid.reduce(function(a,b){return a+b;},0)/64;
    var variance=mid.reduce(function(a,b){return a+(b-mean)*(b-mean);},0)/64;
    if(bright>0.35||variance<180){window.__wheelHealth=window.__wheelHealth||[];
     window.__wheelHealth.push({id:car.id,ratio:ratio,perimeterBright:+bright.toFixed(2),midVariance:Math.round(variance)});}})();
   return {sharp:c,rimStreak:rc,ratio:ratioUsed,base:_base,met:_met,spec:_spec,shadow:_shadow,hubless:_hubless};
  });
  /* v9165 body-hue palette: dominant saturated hue of the sprite body
     (paint variants re-sample per bake key, so repaints re-match) */
  var _pal=(function(){
   if(car.id==='lumentrail')return {name:'cool',accent:'#00f0ff',lip:'#3a4452',hue:187};
   if(car.id==='hazardcrx')return {name:'amber',accent:'#f5a623',lip:'#232830',hue:38};
   var bins=new Array(36).fill(0),satW=0,opN=0,valSum=0;
   for(var o=0;o<bp.length;o+=16){if(bp[o+3]<200)continue;opN++;
    var R=bp[o]/255,G=bp[o+1]/255,B=bp[o+2]/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B),d=mx-mn;
    valSum+=mx;if(d<0.14||mx<0.10)continue;
    var h=mx===R?((G-B)/d)%6:mx===G?(B-R)/d+2:(R-G)/d+4;h*=60;if(h<0)h+=360;
    var wt=d*mx;bins[Math.floor(h/10)%36]+=wt;satW+=wt;}
   var meanVal=opN?valSum/opN:0;
   if(satW<opN*0.012){ /* neutral body: silver/white cool, black night-cool */
    return {name:'cool',accent:'#00f0ff',lip:'#3a4452',hue:-1};}
   var bi=0;for(var i=1;i<36;i++)if(bins[i]>bins[bi])bi=i;
   var hue=bi*10+5;
   if(hue>=345||hue<70)return {name:'warm',accent:'#f5b841',lip:'#dfe6ee',hue:hue};
   if(hue>=260&&hue<345)return {name:'tuner',accent:'#ff1e8a',lip:'#232830',hue:hue};
   return {name:'cool',accent:'#00f0ff',lip:'#3a4452',hue:hue};
  })();
  /* punch wheel discs out of the body, preserving fender/body paint */
  e.w.forEach(function(wh){
   var cx=wh[0]*bw,cy=wh[1]*bh,rx=wh[2]*bw,ry=(wh[3]||wh[2])*bh;
   var x0=Math.max(0,Math.floor(cx-rx)),x1=Math.min(bw-1,Math.ceil(cx+rx));
   var y0=Math.max(0,Math.floor(cy-ry)),y1=Math.min(bh-1,Math.ceil(cy+ry));
   for(var j=y0;j<=y1;j++)for(var i=x0;i<=x1;i++){
    var u=(i-cx)/rx,v=(j-cy)/ry,r=Math.sqrt(u*u+v*v);
    if(r>0.995)continue;
    var o=(j*bw+i)*4,R=bp[o],G=bp[o+1],B=bp[o+2];
    var mx=Math.max(R,G,B),mn=Math.min(R,G,B),sat=mx-mn;
    if(r>0.72&&v<-0.18&&(mx>118||sat>78))continue; /* fender stays */
    if(r>0.86){bp[o]=11;bp[o+1]=12;bp[o+2]=14;bp[o+3]=255;}else bp[o+3]=0; /* v8781 arch backfill ring #0b0c0e, center open for wheel (full fill hid wheels) */
   }
  });
  bx.putImageData(bim,0,0);
  baked[key]={body:body,wheels:wheels,palette:_pal};
  return baked[key];
 }catch(err){return null;}
}
/* Compose the car at (-w/2,-h,w,h) in the caller's transform:
   rotating whole tire+rim layers first, baked body (fender) over them.
   Returns true if composed; caller falls back to the raw sprite. */
function drawCar(g,car,w,h,box,st,iw,ih,img){
 var e=car&&DATA[car.id]; if(!e||!e.w.length||!img||!(img.naturalWidth||img.width))return false;
 if(st&&st.drivetrain)e={d:st.drivetrain,w:e.w}; /* v8805 test-harness drivetrain override only, roster DATA untouched */
 iw=iw||img.naturalWidth||img.width; ih=ih||img.naturalHeight||img.height;
 var bk=bake(car,e,img,iw,ih); if(!bk)return false;
 st=st||{};
 var mph=Math.max(0,st.mph||0),burn=!!st.burnout,dt=Math.min(.05,st.dt||.016);
 var key=st.lane||'you'; if(!ang[key])ang[key]={}; if(!heat[key])heat[key]={};
 if(!smoke[key])smoke[key]=[];
 var bw2=Math.max(.01,box[2]-box[0]),bh2=Math.max(.01,box[3]-box[1]);
 var _velWheels=[]; /* v9189 contact patches for ribbons/streaks */
 var v=mph*0.44704,dir=st.mirror?-1:1;
 var moving=mph>=1.5||burn||st.brake;
 e.w.forEach(function(wh,idx){
  var drv=driven(e.d,idx,e.w.length);
  var cx=-w/2+((wh[0]-box[0])/bw2)*w;
  var cy=-h+((wh[1]-box[1])/bh2)*h;
  var rx=wh[2]*w/bw2,ry0=wh[3]?wh[3]*h/bh2:rx,ry=rx; cy=cy+ry0-rx; /* v6885 true circle, contact patch unchanged */
  if(rx<3)return;
  var rM=Math.max(.18,rx/w*4.6);
  /* v7317 real slip ratio from tire model; legacy st.slip (0..1 launch
     age) maps to a spin ratio only when no tire state is supplied */
  var tire=st.tire||null;
  var slipRatio=drv?(tire?tire.slip:((st.slip||0)*0.85+(st.nitro?0.07:0))):0;
  var slip=slipRatio;
  var om=burn?(drv?52:0):v*(1+slipRatio)/rM;
  if(st.brake)om*=0.55;
  var k=car.id+idx;
  var omVis=Math.min(16.5,om<=13?om:13+3.5*Math.log(1+(om-13)/13)); /* v8877 alias-free: 24rad/s=23deg/frame matched 5-spoke symmetry and read FROZEN live (owner Dec17 07:58); 16.5 cap = 16deg/frame, rotation always visible, no wagon-wheel */ /* v8709 visual spin capped ~31rad/s: direction true, no wagon-wheel reverse/alias strobe */
  /* v8949 reduced-motion no longer FREEZES wheel angle (frozen spokes on a
     racing car reads broken, owner Dec17 08:14): rotation is core gameplay
     motion like the car itself; reduced caps it slower, never zero. */
  if(moving)ang[key][k]=(ang[key][k]||0)+(st.reduced?Math.min(8,omVis):omVis)*dt;
  var a=ang[key][k]||0;
  heat[key][k]=Math.max(0,Math.min(1,(heat[key][k]||0)+(((burn&&drv)||slipRatio>.35||st.brake)?dt*.55:-dt*.22)));
  var ht=heat[key][k];
  /* v7317 weight transfer: driven/rear tire squashes + wrinkles, front
     unloads (taller, lighter patch). idx 0 = rear in DATA order. */
  var isRear=idx===0, transfer=tire?tire.transfer:0, wrinkle=tire?tire.wrinkle:0;
  /* v8805 driven-axle load: RWD rear squats/front lifts; FWD front
     squats/rear lifts; AWD both bite. transfer = load onto driven axle. */
  var axleLoad=e.d==='awd'?transfer*0.8:(drv?transfer*1.4:-transfer*0.9);
  var load=Math.min(1,(burn&&drv?0.8:0)+Math.min(1,slipRatio)*0.5+mph/260+axleLoad);
  var sq=1-0.10*Math.max(0,load)-(drv?0.13*wrinkle:0); /* v8877 squash visible live, was 0.045 invisible */
  if(!drv&&e.d!=='awd'&&transfer>0.05)sq=Math.min(1.03,sq+transfer*0.06); /* non-driven lift */
  sq=Math.max(0.84,sq);
  /* contact patch shadow under the tire */
  g.save();g.fillStyle='rgba(0,0,0,.80)';
  g.beginPath();g.ellipse(cx,cy+ry*sq-1,rx*(1.02+0.45*Math.max(0,load)+(drv?0.30*wrinkle:0))*(1+Math.max(0,1-sq)*1.6),Math.max(2.5,ry*0.13),0,0,7);g.fill(); /* v8877 contact patch reads live */ /* v7317 wrinkle grows contact patch */
  if(ht>0.08){var gr=g.createRadialGradient(cx,cy,rx*.1,cx,cy,rx*.85);
   gr.addColorStop(0,'rgba(255,120,30,'+(0.5*ht)+')');gr.addColorStop(1,'rgba(255,60,10,0)');
   g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,rx*.85,ry*.85,0,0,7);g.fill();}
  g.restore();
  /* whole tire+rim, one rotating piece; blur disc crossfade at speed
     (sharp <~12mph, dissolved >~45mph, no wagon-wheel reverse) */
  function paint(src,alpha,ang){if(alpha<=0.01)return;g.save();g.globalAlpha=alpha;
   g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);g.rotate(dir*ang);
   g.drawImage(src,-rx,-ry,rx*2,ry*2);g.restore();}
  /* v8733 PRO WHEEL SPEC (owner Dec 17 07:39): tire and rim SEPARATE.
     Tire: static dark radial-gradient sidewall, never blurred/rotated,
     non-rotating specular on upper shoulder, bottom pinned to road,
     horizontal bulge under squash. Rim: procedural polar streak —
     sharp wheel clipped to rim radius, alpha ghosts capped ~30deg arc
     regardless RPM, framed by sharp outer lip + hub/lug anchors. */
  /* v8973 axle micro-chatter 80+mph: 0.5-1px wheel-only jitter,
     independent of chassis/body (body drawn after, unmoved) */
  var chat=Math.max(0,Math.min(1,(mph-80)/35));
  if(chat>0){cx+=Math.sin(a*37.7+idx*2.3)*0.85*chat;cy+=Math.cos(a*43.3+idx*1.7)*0.65*chat;}
  var bulge=1+Math.max(0,1-sq)*0.85;
  g.save();g.translate(cx,cy+ry*(1-sq));g.scale(bulge,sq);
  var tg=g.createRadialGradient(0,0,rx*0.55,0,0,rx);
  tg.addColorStop(0,'#14161a');tg.addColorStop(0.72,'#1d2026');tg.addColorStop(0.90,'#262930');tg.addColorStop(1,'#0b0c0f'); /* v9069 charcoal shoulder -> obsidian bead */
  if(car.id==='lumentrail'){g.strokeStyle='#262930';g.lineWidth=rx*0.16;g.beginPath();g.arc(0,0,rx*0.92,0,7);g.stroke();}else{g.fillStyle=tg;g.beginPath();g.arc(0,0,rx*0.995,0,7);g.fill();} /* v9069 hubless hollow center */
  g.strokeStyle='rgba(210,220,235,0.20)';g.lineWidth=Math.max(1,rx*0.035);
  g.beginPath();g.arc(0,0,rx*0.90,-2.45,-1.15);g.stroke(); /* static shoulder specular */
  g.strokeStyle='rgba(0,0,0,0.55)';g.lineWidth=Math.max(1,rx*0.05);
  g.beginPath();g.arc(0,0,rx*0.80,0,7);g.stroke(); /* sidewall/rim separation groove */
  g.restore();
  /* v8757 non-rotating deformed tire: 14 horizontal scanline strips from
     baked wheel, bottom locked to ground, bottom 30% widened by bulge,
     wrinkle X-offset on lower slices. Rubber NEVER rotates. */
  (function(){var src=bk.wheels[idx].sharp,groundY=Math.round(cy+ry*sq),topY=groundY-ry*2*sq,NS=14;
   for(var si=0;si<NS;si++){var p0=si/NS,p1=(si+1)/NS;
    var sy0=p0*384,sh=384/NS,dy=topY+p0*ry*2*sq,dh=ry*2*sq/NS+0.6;
    var widen=p0>0.7?1+Math.max(0,1-sq)*1.6*Math.sin((p0-0.7)/0.3*Math.PI/2):1;
    var xoff=(drv&&wrinkle>0.25&&p0>0.55)?Math.sin(p0*22+a*4)*rx*0.035*wrinkle:0;
    g.save();g.beginPath();g.rect(cx-rx*1.25,dy,rx*2.5,dh);g.clip();
    g.drawImage(src,0,sy0,384,sh,cx-rx*widen+xoff,dy,rx*2*widen,dh);g.restore();}})();
  /* wrinkle ripple: driven tire under launch torque, sinusoidal sidewall */
  if(drv&&wrinkle>0.25&&mph<45){g.save();g.translate(cx,cy+ry*(1-sq));g.scale(bulge,sq);
   g.strokeStyle='rgba(190,200,215,'+(0.28*wrinkle)+')';g.lineWidth=Math.max(1,rx*0.03);
   for(var wi=0;wi<5;wi++){var wa=0.55+wi*0.34;g.beginPath();
    g.arc(0,0,rx*(0.84+0.05*Math.sin(wi*2.1+a*3)),wa,wa+0.20);g.stroke();}
   g.restore();}
  /* rubber mark only from squashed driven patch */
  if(drv&&(burn||slipRatio>0.28)&&sq<0.97){g.save();
   g.fillStyle='rgba(5,5,6,0.55)';g.beginPath();
   g.ellipse(cx-rx*0.9,cy+ry*sq-1,rx*0.85,Math.max(1.5,ry*0.045),0,0,7);g.fill();g.restore();}
  /* v8949 rim crossfade crisp<->pre-baked streak driven by CAR SPEED /
     angular velocity, NEVER slip: full streak by 35mph and sustained to
     top speed even when tires are hooked up and slip ~0 in top gear
     (owner audit hypothesis Dec17 08:14 — audited: old formula keyed om
     which includes slip but stays huge at speed; speed keying removes
     any doubt and any small-wheel/large-radius edge case). Burnout
     driven wheels streak full while stationary. */
  var rimR=rx*(bk.wheels[idx].ratio||0.68);
  function _rc2(c,al){return 'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+al+')';}
  var streak=(burn&&drv)?1:Math.max(0,Math.min(1,(mph-8)/27));
  streak=streak*streak*(3-2*streak);
  window.__wheelStreak={id:car.id,idx:idx,mph:Math.round(mph),streak:+streak.toFixed(3),angle:+a.toFixed(3),om:Math.round(om)};
  /* v9069 stationary brake rotor/caliper behind spinning wedges (never
     rotates with wheel) + rotating sidewall sheen tick on the rubber */
  var _wk=bk.wheels[idx];
  if(streak>0.02&&!_wk.hubless){g.save();g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);
   g.strokeStyle='rgba(150,92,70,'+(0.38*streak)+')';g.lineWidth=rimR*0.30;
   g.beginPath();g.arc(0,0,rimR*0.60,0,7);g.stroke();
   g.strokeStyle='rgba(225,86,32,'+(0.60*streak)+')';g.lineWidth=rimR*0.17;g.lineCap='round';
   g.beginPath();g.arc(0,0,rimR*0.62,2.45,3.05);g.stroke();g.restore();}
  if(streak>0.02){g.save();g.translate(cx,cy+ry*(1-sq));g.scale(bulge,sq);
   g.strokeStyle=_wk.hubless?'rgba(120,240,255,'+(0.5*streak)+')':'rgba(205,218,235,'+(0.34*streak)+')';
   g.lineWidth=Math.max(1.2,rx*0.04);g.lineCap='round';
   g.beginPath();g.arc(0,0,rx*0.905,dir*a,dir*a+0.38);g.stroke();g.restore();}
  /* v9141 SPOOL-CORE: 0-25 unique rim (sharp, rotating); >25 snap to
     signature core. Accent by class/set/id-hash: cyan EV/tuner, magma
     boost/truck, gold/crimson exotic, magenta monster. */
  var _pal=bk.palette||{name:'cool',accent:'#00f0ff',lip:'#3a4452',hue:-1};
  var _acc=_pal.accent;
  var _core=mph>25;
  var _flashAge=9;try{var _wf=window.__spoolWheelFlash;if(_wf)_flashAge=(performance.now()-_wf.t)/1000;}catch(e){}
  if(st.flash)_flashAge=0.08;
  var _flash=_flashAge<0.38?1-_flashAge/0.38:0;
  var _vel=st.reduced?0.35:1;
  var _rib=mph>40?Math.min(1,(mph-40)/45)*_vel:0; /* v9189 ribbons >40 */
  var _strk=mph>80?Math.min(1,(mph-80)/38)*_vel:0; /* v9189 streaks 80+ */
  function _hx(hex,al){var n=parseInt(hex.slice(1),16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+al+')';}
  window.__spoolCore={id:car.id,mph:Math.round(mph),core:_core,accent:_acc,palette:_pal.name,lip:_pal.lip,hue:_pal.hue,angle:+a.toFixed(3),flash:+_flash.toFixed(2),ribbon:+_rib.toFixed(2),streak:+_strk.toFixed(2)};
  if(!_core){
   g.save();g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);
   g.beginPath();g.arc(0,0,rimR,0,7);g.clip();g.translate(-cx,-(cy+ry*(1-sq)));
   paint(bk.wheels[idx].sharp,1,a);
   g.restore();
  }else{
   g.save();g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);g.lineCap='round';
   if(_wk.hubless){
    /* Lumen exempt: hollow center, crescents ride the neon ring only */
    var _lc=[[0,1.25],[1.72,0.9],[3.25,1.1],[4.85,0.75]];
    _lc.forEach(function(c,i){var st0=dir*a+c[0];
     g.strokeStyle='rgba(0,0,0,0.45)';g.lineWidth=rimR*0.20;
     g.beginPath();g.arc(0,0,rimR*0.92,st0,st0+c[1]);g.stroke();
     g.strokeStyle=i%2?'rgba(191,251,255,0.55)':_hx(_acc,0.50);g.lineWidth=rimR*0.13;
     g.beginPath();g.arc(0,0,rimR*0.92,st0,st0+c[1]);g.stroke();});
   }else{
    /* deep-dish barrel: dark graphic cavity, sampled-metal lip */
    var _dg=g.createRadialGradient(0,0,rimR*0.1,0,0,rimR);
    _dg.addColorStop(0,'#05070a');_dg.addColorStop(0.62,'#0a0e14');_dg.addColorStop(0.88,'#161c26');_dg.addColorStop(1,'#232b38');
    g.fillStyle=_dg;g.beginPath();g.arc(0,0,rimR,0,7);g.fill();
    g.strokeStyle=_hx(_pal.lip,0.72);g.lineWidth=Math.max(1.2,rimR*0.06); /* v9189 thin soft lip, no sticker ring */
    g.beginPath();g.arc(0,0,rimR*0.95,0,7);g.stroke();
    var _bl=g.createRadialGradient(0,0,rimR*0.90,0,0,rx*0.94); /* v9189 rim->sidewall blend annulus */
    _bl.addColorStop(0,'rgba(8,9,12,0)');_bl.addColorStop(0.55,'rgba(8,9,12,0.42)');_bl.addColorStop(1,'rgba(8,9,12,0)');
    g.fillStyle=_bl;g.beginPath();g.arc(0,0,rx*0.94,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,0.34)';g.lineWidth=Math.max(0.8,rimR*0.018);
    g.beginPath();g.arc(0,0,rimR*0.99,Math.PI*1.05,Math.PI*1.75);g.stroke(); /* brushed lip highlight */
    g.strokeStyle='rgba(0,0,0,0.38)';g.lineWidth=Math.max(1,rimR*0.04);
    g.beginPath();g.arc(0,0,rimR*0.86,0,7);g.stroke();
    /* glowing brake core, stationary behind crescents */
    var _bg2=g.createRadialGradient(0,0,0,0,0,rimR*0.46);
    _bg2.addColorStop(0,'rgba(255,190,90,0.95)');_bg2.addColorStop(0.45,'rgba(255,96,26,0.85)');_bg2.addColorStop(1,'rgba(120,20,8,0.25)');
    g.fillStyle=_bg2;g.beginPath();g.arc(0,0,rimR*0.44,0,7);g.fill();
    g.strokeStyle='rgba(255,220,170,0.8)';g.lineWidth=Math.max(1,rimR*0.035);
    g.beginPath();g.arc(0,0,rimR*0.44,0,7);g.stroke();
    g.fillStyle='rgba(20,8,4,0.85)';
    for(var _bd=0;_bd<8;_bd++){var _ba=_bd*Math.PI/4+0.2;
     g.beginPath();g.arc(Math.cos(_ba)*rimR*0.33,Math.sin(_ba)*rimR*0.33,Math.max(1,rimR*0.035),0,7);g.fill();}
    g.strokeStyle=_acc;g.lineWidth=rimR*0.16;
    g.beginPath();g.arc(0,0,rimR*0.47,2.5,3.15);g.stroke(); /* stationary caliper */
    /* v9189 soft radial-blur spoke core: low-opacity metallic disc +
       crescents at .35-.50 with angular ghost copies (exposure blur)
       and frame angle jitter — never sharp vector spokes under glass */
    var _md=g.createRadialGradient(0,0,rimR*0.15,0,0,rimR*0.88);
    _md.addColorStop(0,_hx(_acc,0.10));_md.addColorStop(0.7,_hx(_acc,0.20));_md.addColorStop(1,_hx(_acc,0));
    g.fillStyle=_md;g.beginPath();g.arc(0,0,rimR*0.88,0,7);g.fill();
    var _jit=Math.sin(a*13.7+idx*2.9)*0.035; /* v9189 angle jitter */
    var _cr=[[0,1.18],[1.66,0.84],[3.08,1.02],[4.68,0.70]];
    _cr.forEach(function(c,i){var st0=dir*a+_jit+c[0];
     [-0.16,-0.08,0.08,0.16].forEach(function(off){ /* radial blur ghosts */
      g.strokeStyle=_hx(_acc,0.16);g.lineWidth=rimR*0.30;
      g.beginPath();g.arc(0,0,rimR*0.66,st0+off,st0+off+c[1]);g.stroke();});
     g.strokeStyle='rgba(0,0,0,0.42)';g.lineWidth=rimR*0.34;
     g.beginPath();g.arc(0,0,rimR*0.66,st0,st0+c[1]);g.stroke();
     g.strokeStyle=_hx(_acc,0.48);g.lineWidth=rimR*0.25; /* core opacity .35-.50 */
     g.beginPath();g.arc(0,0,rimR*0.66,st0,st0+c[1]);g.stroke();
     g.strokeStyle='rgba(255,255,255,0.50)';g.lineWidth=rimR*0.06;
     g.beginPath();g.arc(0,0,rimR*0.66,st0+0.06,st0+c[1]*0.62);g.stroke();});
    /* spool hub cap + rotating marker */
    g.fillStyle='#0b0f16';g.beginPath();g.arc(0,0,rimR*0.20,0,7);g.fill();
    g.strokeStyle=_acc;g.lineWidth=Math.max(1.4,rimR*0.055);
    g.beginPath();g.arc(0,0,rimR*0.20,0,7);g.stroke();
    g.fillStyle='#fff';g.beginPath();
    g.arc(Math.cos(dir*a)*rimR*0.12,Math.sin(dir*a)*rimR*0.12,Math.max(1.4,rimR*0.05),0,7);g.fill();
   }
   g.restore();
  }
  /* v9141 TORQUE-RING telemetry: neon arc wraps rim lip with RPM proxy
     (staging crisp tick, climbs with speed, full on nitrous); green
     shift/nitrous = white-hot flash + expanding shockwave ring. */
  (function(){g.save();g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);g.lineCap='round';
   var rpm=st.nitro?1:Math.max(0.12,Math.min(0.92,0.12+mph/150));
   g.strokeStyle='rgba(0,0,0,0.34)';g.lineWidth=Math.max(1.6,rimR*0.09); /* v9189 blend, no hard ring */
   g.beginPath();g.arc(0,0,rimR*1.01,0,7);g.stroke();
   g.shadowColor=_flash>0?'#fff':_acc;g.shadowBlur=_flash>0?10:9;
   g.strokeStyle=_flash>0.25?'rgba(255,255,255,0.85)':_hx(_acc,0.78);g.lineWidth=Math.max(1.4,rimR*0.06);
   g.beginPath();g.arc(0,0,rimR*1.01,-Math.PI/2,-Math.PI/2+rpm*Math.PI*2);g.stroke();
   g.shadowBlur=0;
   if(_flash>0){g.strokeStyle='rgba(255,255,255,'+(0.55*_flash)+')';
    g.lineWidth=Math.max(1.2,rimR*0.045*_flash+0.4);
    g.beginPath();g.arc(0,0,rimR*(0.92+(1-_flash)*0.10),0,7);g.stroke();} /* v9165 capped <=1.02 rimR: inside lip, sidewall never covered */
   g.restore();})();
  /* v9069 anchors tinted from sampled rim metal (never white ring +
     black hub bullseye); Lumen hubless gets cyan ring only, no hub */
  g.save();g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);
  function _rc(c,al){return 'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+al+')';}
  if(_core&&!_wk.hubless){/* spool-core hub/ring already drawn */}else if(_wk.hubless){
   g.strokeStyle='rgba(110,235,255,0.9)';g.lineWidth=Math.max(1.4,rx*0.035);
   g.beginPath();g.arc(0,0,rimR*0.97,0,7);g.stroke();
  }else{
   g.strokeStyle=_rc(_wk.spec,0.55);g.lineWidth=Math.max(1,rx*0.028);
   g.beginPath();g.arc(0,0,rimR,0,7);g.stroke();
   g.strokeStyle=_rc(_wk.shadow,0.9);g.lineWidth=Math.max(1,rx*0.028);
   g.beginPath();g.arc(0,0,rimR*0.93,0,7);g.stroke();
   g.fillStyle=_rc(_wk.base,0.98);g.beginPath();g.arc(0,0,rx*0.17,0,7);g.fill();
   g.strokeStyle=_rc(_wk.spec,0.85);g.lineWidth=Math.max(1,rx*0.025);
   g.beginPath();g.arc(0,0,rx*0.17,0,7);g.stroke();
   g.fillStyle=_rc(_wk.spec,0.98);
   for(var li=0;li<5;li++){var la=dir*a+li*Math.PI*2/5;
    g.beginPath();g.arc(Math.cos(la)*rx*0.105,Math.sin(la)*rx*0.105,Math.max(1.3,rx*0.038),0,7);g.fill();}
   g.strokeStyle=_rc(_wk.spec,0.95-streak*0.3);g.lineWidth=Math.max(1.4,rx*0.045);
   g.beginPath();g.arc(0,0,rimR*0.86,dir*a-0.10,dir*a+0.10);g.stroke();
  }
  g.restore();
  /* v9069 fixed top-right/bottom-left glint C-arcs DELETED: they sat frozen 10/4 o'clock at every speed (owner bullseye audit) */
  /* v8973 faint air/dust streaks streaming off tire bottoms 80+mph */
  if(chat>0){g.save();g.lineCap='round';
   for(var di=0;di<3;di++){
    var dy2=cy+ry*sq-2-di*Math.max(2,ry*0.07);
    var dl=rx*(0.9+0.45*Math.sin(a*5+di*2.1+idx));
    g.strokeStyle='rgba(205,215,228,'+(chat*(0.16-di*0.04))+')';
    g.lineWidth=Math.max(1,rx*0.028);
    g.beginPath();g.moveTo(cx-rx*0.35,dy2);g.lineTo(cx-rx*0.35-dl,dy2+di*1.5);g.stroke();}
   g.restore();}
  _velWheels.push({cx:cx,cy:cy,rx:rx,ry:ry,sq:sq,a:a,idx:idx});
  if(drv&&(burn||slipRatio>.28)&&smoke[key].length<46 /* v7317 smoke past mu peak */&&Math.random()<.75)
   smoke[key].push({x:cx-rx*.5,y:cy+ry*.55,vx:-26-Math.random()*30,vy:-14-Math.random()*22,r:rx*.34,life:1});
 });
 /* baked body over the wheels: fender arch covers tire top, as built */
 var sx=box[0]*bk.body.width,sy=box[1]*bk.body.height;
 g.drawImage(bk.body,sx,sy,bw2*bk.body.width,bh2*bk.body.height,-w/2,-h,w,h);
 /* v9189 VELOCITY CUES over wet strip, under nothing that matters:
    contact-patch smoke/dust ribbons >40mph trailing backward break the
    hard circle silhouette; horizontal speed streaks 80+ skim lower
    car/wheels at rgba(255,255,255,.15) max. Reduced-motion = 0.35x. */
 (function(){var _v=st.reduced?0.35:1;
  var rib=mph>40?Math.min(1,(mph-40)/45)*_v:0;
  var strk=mph>80?Math.min(1,(mph-80)/38)*_v:0;
  if(rib>0.02){g.save();g.lineCap='round';
   _velWheels.forEach(function(W){
    var gy=W.cy+W.ry*W.sq-1, len=W.rx*(2.2+3.4*rib);
    for(var rI=0;rI<5;rI++){
     var ph=W.a*2.2+rI*1.7+W.idx*3.1;
     var y0=gy-rI*Math.max(1.6,W.ry*0.055);
     var grd=g.createLinearGradient(W.cx-W.rx*0.3,0,W.cx-W.rx*0.3-len,0);
     grd.addColorStop(0,'rgba(216,226,238,'+(0.32*rib)+')');
     grd.addColorStop(0.45,'rgba(196,208,224,'+(0.18*rib)+')');
     grd.addColorStop(1,'rgba(196,208,224,0)');
     g.strokeStyle=grd;g.lineWidth=Math.max(1.8,W.rx*(0.22-rI*0.03));
     g.beginPath();g.moveTo(W.cx-W.rx*0.25,y0);
     g.quadraticCurveTo(W.cx-W.rx*0.25-len*0.5,y0+Math.sin(ph)*W.ry*0.07-2,
                        W.cx-W.rx*0.25-len,y0+Math.cos(ph*0.8)*W.ry*0.10-4-rI*1.2);
     g.stroke();}
    /* dust puffs riding the ribbon */
    for(var dI=0;dI<4;dI++){var t=(dI+0.5)/4,px2=W.cx-W.rx*0.3-len*t,
      py2=gy-2-t*W.ry*0.16+Math.sin(W.a*3+dI*2.4+W.idx)*2,pr=W.rx*(0.20+t*0.30);
     var pg2=g.createRadialGradient(px2,py2,0,px2,py2,pr);
     pg2.addColorStop(0,'rgba(214,224,236,'+(0.20*rib*(1-t*0.6))+')');
     pg2.addColorStop(1,'rgba(214,224,236,0)');
     g.fillStyle=pg2;g.beginPath();g.ellipse(px2,py2,pr*1.7,pr*0.55,0,0,7);g.fill();}
   });g.restore();}
  if(strk>0.02){g.save();g.lineCap='round';
   var baseA=0.15*strk; /* spec rgba(255,255,255,0.15) at full */
   for(var sI=0;sI<9;sI++){
    var fy=0.62+ (sI%5)*0.085; /* lower half of car */
    var yy=-h+fy*h;
    var seed=Math.sin(sI*127.1+Math.floor((st._t||0)*0)+ (mph*0.37))*0.5+0.5;
    var x0=-w/2+ ((sI*0.173+ (performance.now()*0.00035*(0.6+sI*0.07)))%1.15)*w;
    var ln=w*(0.16+0.20*seed)*(0.5+strk*0.7);
    var lg=g.createLinearGradient(x0-ln,0,x0,0);
    lg.addColorStop(0,'rgba(255,255,255,0)');
    lg.addColorStop(0.7,'rgba(255,255,255,'+baseA+')');
    lg.addColorStop(1,'rgba(255,255,255,0)');
    g.strokeStyle=lg;g.lineWidth=sI%3===0?2:1.2;
    g.beginPath();g.moveTo(x0-ln,yy);g.lineTo(x0,yy);g.stroke();}
   /* wheel-height streaks through both contact patches */
   _velWheels.forEach(function(W){
    for(var wI=0;wI<3;wI++){var wy=W.cy+W.ry*(0.25+wI*0.30);
     var wl=W.rx*(2.6+wI*0.9)*strk+W.rx;
     var wg=g.createLinearGradient(W.cx-wl,0,W.cx+W.rx*1.2,0);
     wg.addColorStop(0,'rgba(255,255,255,0)');
     wg.addColorStop(0.75,'rgba(255,255,255,'+baseA+')');
     wg.addColorStop(1,'rgba(255,255,255,0)');
     g.strokeStyle=wg;g.lineWidth=1.3;
     g.beginPath();g.moveTo(W.cx-wl,wy);g.lineTo(W.cx+W.rx*1.2,wy);g.stroke();}});
   g.restore();}
 })();
 var sm=smoke[key];
 for(var i=sm.length-1;i>=0;i--){var p=sm[i];p.life-=dt*1.15;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*17;
  if(p.life<=0){sm.splice(i,1);continue;}
  /* v6669 smoke = soft radial puff, never flat hard-edged ghost disc */
  g.save();g.translate(p.x,p.y);g.scale(1,.72);
  var pg=g.createRadialGradient(0,0,0,0,0,p.r);
  pg.addColorStop(0,'rgba(222,232,242,'+(0.17*p.life)+')');
  pg.addColorStop(.55,'rgba(222,232,242,'+(0.08*p.life)+')');
  pg.addColorStop(1,'rgba(222,232,242,0)');
  g.fillStyle=pg;g.beginPath();g.arc(0,0,p.r,0,7);g.fill();g.restore();}
 return true;
}
/* legacy entry: compose only (no overlay paint on a static wheel) */
function draw(g,car,w,h,box,st,iw,ih,img){return drawCar(g,car,w,h,box,st,iw,ih,img);}
return {DATA:DATA,draw:draw,drawCar:drawCar,driven:driven};
})();
