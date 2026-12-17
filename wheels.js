/* v7317 TIRE PHYSICS VISUALS (owner research Dec 17): driven wheel surface speed = ground speed x (1+slip ratio) from the Pacejka model in physics.js — peak grip at 12% slip, real spin past it; sidewall wrinkle squashes the driven tire and grows its contact patch under launch load, front unloads/lifts with weight transfer; smoke only when slip is past the grip peak. v7269 CINEMATIC CARS (owner Dec 17 02:24: video cars are much better and realistic — gameplay quality to video quality). Saleen S7 TT, Jesko V4-E, GT-R R35, Supra Mk4 regenerated photoreal cinematic 2048px side profiles, chroma-keyed, 1400px sprites (was 620px), tire-measured wheel circles eyeballed on proof. Remaining roster still 620px — same treatment owed car by car. v7221 PHONE WHEELS (owner Dec 17 00:07 RX-7/F40 at 101/122mph: black solid discs — arc average diluted spokes, gamma 1.35 crushed them). Blur = max(lighten) composite of arc rotations blended over average: bright spoke streaks survive at full brightness, gamma 0.85 lifts. v7101 PHONE WHEELS (owner phone Dec 16 23:39, Supra 99mph / Bentley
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
var DATA={"ackattack":{"d":"rwd","w":[[0.146184,0.742967,0.13567,0.26194],[0.829623,0.8162,0.106547,0.193273]]},"alpina":{"d":"rwd","w":[[0.2745,0.746048,0.069313,0.214148],[0.731,0.786466,0.060216,0.194889]]},"amggt":{"d":"rwd","w":[[0.274206,0.673275,0.069219,0.199343],[0.75701,0.692652,0.063219,0.183559]]},"apexformula":{"d":"awd","w":[[0.076894,0.718301,0.075723,0.284923],[0.76381,0.734308,0.074923,0.275333]]},"bandit1216":{"d":"rwd","w":[[0.186197,0.758601,0.13141,0.225139],[0.858797,0.755391,0.131439,0.22519]]},"bentley":{"d":"awd","w":[[0.29441,0.590589,0.056716,0.186651],[0.718994,0.571183,0.065019,0.213211]]},"biturbo":{"d":"rwd","w":[[0.25459,0.681847,0.062406,0.206274],[0.75459,0.693947,0.062316,0.198084]]},"blendzall":{"d":"rwd","w":[[0.2484,0.772285,0.078123,0.232829],[0.845403,0.810088,0.053516,0.168031]]},"callaway":{"d":"rwd","w":[[0.27729,0.573243,0.062919,0.200331],[0.721494,0.593144,0.055916,0.177724]]},"carbonwraith":{"d":"rwd","w":[[0.201301,0.739933,0.056661,0.243358],[0.726269,0.684,0.073693,0.331067]]},"chromerig":{"d":"awd","w":[[0.092697,0.8742,0.076104,0.121587],[0.226998,0.8742,0.072096,0.119087],[0.777499,0.851133,0.091507,0.151373]]},"cosmo":{"d":"rwd","w":[[0.25861,0.642377,0.064819,0.185971],[0.752294,0.642377,0.067219,0.189588]]},"crimsoncapsule":{"d":"awd","w":[[0.12541,0.602868,0.123435,0.404921],[0.86939,0.596847,0.126139,0.413788]]},"crushking":{"d":"awd","w":[[0.191444,0.704633,0.139856,0.28361],[0.833244,0.7055,0.141544,0.277003]]},"crxdrag":{"d":"awd","w":[[0.25,0.584112,0.058065,0.168224],[0.75,0.584112,0.054839,0.158879]]},"ct6v":{"d":"rwd","w":[[0.287706,0.661044,0.051813,0.166431],[0.75331,0.650541,0.053616,0.176751]]},"dawnscanner":{"d":"rwd","w":[[0.1594,0.744478,0.060916,0.195933],[0.662297,0.787467,0.067719,0.219367]]},"dbs":{"d":"rwd","w":[[0.25069,0.486431,0.059716,0.158996],[0.74541,0.480631,0.061016,0.168133]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.91851,0.851634,0.062919,0.148415]]},"f40":{"d":"rwd","w":[[0.260703,0.672297,0.044213,0.181838],[0.690397,0.645277,0.04779,0.212027]]},"f488":{"d":"rwd","w":[[0.193603,0.613691,0.075723,0.223959],[0.70441,0.639464,0.068919,0.211237]]},"f8":{"d":"rwd","w":[[0.266906,0.606203,0.041887,0.18281],[0.684694,0.606203,0.041887,0.18281]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.21891,0.562533,0.057684,0.202856],[0.737697,0.591967,0.065619,0.209356]]},"giulia":{"d":"rwd","w":[[0.27639,0.652493,0.048913,0.140768],[0.730603,0.637695,0.051313,0.151793]]},"gto288":{"d":"rwd","w":[[0.25459,0.589301,0.065119,0.208328],[0.689,0.602497,0.054416,0.17753]]},"gto3000":{"d":"awd","w":[[0.26279,0.82265,0.060716,0.134578],[0.723106,0.804202,0.063719,0.150213]]},"hassserafini":{"d":"rwd","w":[[0.081203,0.804332,0.079623,0.182513],[0.84689,0.65077,0.150445,0.3284]]},"hazardcrx":{"d":"awd","w":[[0.175697,0.807063,0.053184,0.195875],[0.75,0.817,0.0503,0.171511]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"awd","w":[[0.076894,0.719904,0.075723,0.283321],[0.76381,0.734308,0.074923,0.275333]]},"jesko":{"d":"rwd","w":[[0.234903,0.608301,0.063019,0.224368],[0.73011,0.624202,0.055197,0.206883]]},"jeskov4e":{"d":"awd","w":[[0.159445,0.678499,0.075518,0.3155],[0.723012,0.696111,0.071009,0.2946]]},"jetkart":{"d":"rwd","w":[[0.15219,0.753126,0.077623,0.234953],[0.758603,0.767325,0.072119,0.222325]]},"legacyb4":{"d":"awd","w":[[0.257003,0.806576,0.064319,0.156263],[0.741494,0.803576,0.062919,0.16]]},"lightningbolt":{"d":"rwd","w":[[0.146623,0.742133,0.136986,0.26194],[0.829623,0.818667,0.106547,0.18994]]},"lumentrail":{"d":"rwd","w":[[0.147303,0.648139,0.141439,0.352824],[0.86769,0.673841,0.132939,0.328253]]},"m4":{"d":"awd","w":[[0.25859,0.618869,0.064719,0.186563],[0.731003,0.63897,0.053016,0.152613]]},"m5g90":{"d":"awd","w":[[0.2853,0.591497,0.057616,0.182907],[0.742606,0.586098,0.057616,0.185639]]},"m720":{"d":"rwd","w":[[0.2097,0.67754,0.056084,0.20467],[0.72319,0.68496,0.059616,0.195807]]},"machneedle":{"d":"rwd","w":[[0.15199,0.874982,0.021794,0.127298],[0.196397,0.872789,0.023406,0.118526],[0.24311,0.861825,0.021794,0.122912],[0.534603,0.872395,0.023106,0.116895],[0.5884,0.859175,0.024706,0.129982],[0.642703,0.863579,0.024706,0.125596]]},"maglevneedle":{"d":"none","w":[[0.15199,0.874982,0.021794,0.127298],[0.196397,0.872789,0.023406,0.118526],[0.24311,0.864018,0.021794,0.120719],[0.534603,0.872395,0.023106,0.116895],[0.5884,0.859175,0.024706,0.129982],[0.64351,0.872377,0.023106,0.116895]]},"mc20":{"d":"rwd","w":[[0.169355,0.644172,0.054839,0.208589],[0.733871,0.644172,0.054839,0.208589]]},"mowmonster":{"d":"rwd","w":[[0.2484,0.772285,0.078123,0.232829],[0.845,0.802285,0.053516,0.171917]]},"mudking":{"d":"awd","w":[[0.188186,0.7055,0.142829,0.28042],[0.833244,0.7055,0.141959,0.27617]]},"nightforge":{"d":"rwd","w":[[0.174419,0.629139,0.069767,0.278146],[0.755814,0.629139,0.063123,0.251656]]},"nightscanner":{"d":"rwd","w":[[0.1594,0.744478,0.060916,0.195933],[0.662297,0.787467,0.067719,0.219367]]},"nissanz":{"d":"rwd","w":[[0.25561,0.647032,0.060716,0.194323],[0.709194,0.648387,0.063116,0.19829]]},"nitromonster":{"d":"rwd","w":[[0.09719,0.542912,0.090926,0.472336],[0.96489,0.749602,0.0335,0.190442],[0.964597,0.751814,0.03319,0.193168]]},"nitroqueen":{"d":"rwd","w":[[0.09719,0.547336,0.090926,0.470124],[0.96489,0.749602,0.0335,0.190442],[0.96459,0.749602,0.0335,0.190442]]},"p1":{"d":"rwd","w":[[0.169355,0.596591,0.058065,0.204545],[0.782258,0.596591,0.058065,0.204545]]},"p959":{"d":"awd","w":[[0.298303,0.705141,0.064519,0.179621],[0.70441,0.699243,0.06041,0.180602]]},"p993":{"d":"awd","w":[[0.2826,0.687674,0.061516,0.190588],[0.721006,0.671412,0.064019,0.197551]]},"p996":{"d":"awd","w":[[0.27101,0.673433,0.055916,0.167502],[0.7081,0.678343,0.058316,0.171174]]},"p997":{"d":"awd","w":[[0.26719,0.682571,0.064319,0.185133],[0.725703,0.694971,0.058916,0.169181]]},"phantom":{"d":"rwd","w":[[0.152797,0.654076,0.0677,0.219566],[0.750403,0.680535,0.056084,0.184455]]},"podroller":{"d":"awd","w":[[0.150277,0.717667,0.14349,0.283153],[0.848723,0.726833,0.142267,0.27824]]},"r32":{"d":"awd","w":[[0.257606,0.6924,0.070119,0.218778],[0.72561,0.682454,0.064519,0.20947]]},"r33":{"d":"awd","w":[[0.25879,0.668109,0.075423,0.254379],[0.74169,0.70831,0.060116,0.214207]]},"r34":{"d":"awd","w":[[0.25381,0.672464,0.064219,0.193639],[0.721006,0.676567,0.062906,0.190732]]},"r35":{"d":"awd","w":[[0.184749,0.730221,0.078816,0.2582],[0.805504,0.717671,0.080038,0.2629]]},"railneedle":{"d":"rwd","w":[[0.15199,0.874982,0.021794,0.127298],[0.196397,0.872789,0.023406,0.118526],[0.24311,0.864018,0.021794,0.120719],[0.534603,0.872395,0.023106,0.116895],[0.5884,0.859175,0.024706,0.129982],[0.642703,0.876781,0.023106,0.116895]]},"raptor":{"d":"awd","w":[[0.2616,0.782844,0.069577,0.153858],[0.75641,0.792044,0.067919,0.140203]]},"roadster2":{"d":"awd","w":[[0.20928,0.66944,0.07973,0.32222],[0.80206,0.68333,0.07595,0.30694]]},"rs6":{"d":"awd","w":[[0.217742,0.776515,0.056452,0.132576],[0.75,0.776515,0.056452,0.132576]]},"rx7":{"d":"rwd","w":[[0.254994,0.659222,0.068219,0.191043],[0.725194,0.686725,0.061016,0.177923]]},"s8":{"d":"awd","w":[[0.249494,0.531685,0.056016,0.123962],[0.74621,0.532485,0.053316,0.121369]]},"saleens7tt":{"d":"rwd","w":[[0.196333,0.686278,0.078333,0.3125],[0.807667,0.686278,0.073224,0.2926]]},"saltreins":{"d":"rwd","w":[[0.918106,0.849602,0.062919,0.150447]]},"salvanoscbx":{"d":"rwd","w":[[0.15359,0.770875,0.146042,0.21199],[0.85591,0.797125,0.136342,0.200705]]},"sf90":{"d":"awd","w":[[0.217742,0.555556,0.058065,0.190476],[0.75,0.555556,0.058065,0.190476]]},"sho":{"d":"awd","w":[[0.258065,0.555556,0.03871,0.148148],[0.733871,0.555556,0.03871,0.148148]]},"skyline2027":{"d":"rwd","w":[[0.2473,0.762067,0.057516,0.176082],[0.745006,0.756964,0.058316,0.181216]]},"sl65":{"d":"rwd","w":[[0.276606,0.625927,0.059616,0.180429],[0.711594,0.624325,0.058516,0.176859]]},"snowkart":{"d":"rwd","w":[[0.15219,0.753126,0.077623,0.234953],[0.758603,0.767325,0.072119,0.222325]]},"soarer":{"d":"rwd","w":[[0.32311,0.657336,0.04141,0.162242],[0.6603,0.647336,0.043413,0.170577]]},"sonicneedle":{"d":"rwd","w":[[0.15199,0.874982,0.021794,0.127298],[0.196397,0.872789,0.023406,0.118526],[0.24311,0.861825,0.021794,0.122912],[0.534603,0.872395,0.023106,0.116895],[0.5884,0.859175,0.024706,0.129982],[0.642703,0.863579,0.024706,0.125596]]},"sonicpursuit":{"d":"rwd","w":[[0.149583,0.791667,0.144617,0.207761],[0.858967,0.805378,0.1333,0.198955]]},"stackrig":{"d":"awd","w":[[0.092697,0.8742,0.076104,0.12242],[0.227499,0.8742,0.071595,0.119087],[0.777499,0.8528,0.091507,0.148873]]},"stagea":{"d":"awd","w":[[0.2629,0.753169,0.062316,0.200455],[0.73221,0.749471,0.065519,0.214931]]},"stoolracer":{"d":"rwd","w":[[0.2484,0.772285,0.078123,0.232829],[0.845403,0.810088,0.053516,0.168031]]},"stormarc":{"d":"rwd","w":[[0.197885,0.709073,0.062055,0.276328],[0.732146,0.726248,0.054839,0.24462]]},"superkart":{"d":"rwd","w":[[0.15219,0.753126,0.077623,0.234953],[0.758603,0.767325,0.072119,0.222325]]},"supra":{"d":"rwd","w":[[0.207927,0.739246,0.080595,0.2723],[0.813955,0.728708,0.078096,0.2627]]},"turbos992":{"d":"awd","w":[[0.310206,0.596478,0.065319,0.205152],[0.72041,0.601375,0.059416,0.194772]]},"twinfang":{"d":"rwd","w":[[0.081203,0.804332,0.079623,0.182513],[0.84689,0.651713,0.150445,0.327457]]},"vector":{"d":"rwd","w":[[0.201613,0.609756,0.051613,0.195122],[0.733871,0.609756,0.051613,0.195122]]},"venomf5":{"d":"rwd","w":[[0.22221,0.602406,0.051613,0.103242],[0.69641,0.603259,0.046813,0.099058]]},"voltkart":{"d":"rwd","w":[[0.2484,0.772285,0.078123,0.232829],[0.845403,0.825684,0.051413,0.154798]]},"wagoneer":{"d":"awd","w":[[0.26,0.561929,0.071119,0.13299],[0.74461,0.563227,0.064819,0.130058]]},"wavefang":{"d":"none","w":[]},"xj220":{"d":"rwd","w":[[0.216894,0.58709,0.057684,0.200921],[0.69989,0.595815,0.064819,0.214539]]},"z32":{"d":"rwd","w":[[0.217742,0.745455,0.054839,0.123636],[0.75,0.745455,0.054839,0.123636]]},"zr1":{"d":"rwd","w":[[0.21649,0.763475,0.060116,0.18148],[0.7292,0.735574,0.064819,0.182294]]},"zr1xv4e":{"d":"awd","w":[[0.25,0.558659,0.051613,0.178771],[0.75,0.558659,0.051613,0.178771]]}};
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
 var key=car.id+'_'+iw+'x'+ih; if(baked[key])return baked[key];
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
    if(p[o+3]<235&&r<0.97){var _dk=p[o+3]/235;p[o]=p[o]*_dk+12*(1-_dk);p[o+1]=p[o+1]*_dk+13*(1-_dk);p[o+2]=p[o+2]*_dk+16*(1-_dk);p[o+3]=255;} /* v6885 solid tire, background RGB never pale patch */
    if(r>0.975)p[o+3]*=(1-r)/0.025; /* feathered tire edge */
   }
   x.putImageData(im,0,0);
   /* v7101 ARC-average blur disc of the WHOLE tire+rim (-40..+40deg):
      360deg average = flat grey disc on phone; arc keeps spoke streaks */
   var bc=document.createElement('canvas');bc.width=bc.height=S;
   var bcx=bc.getContext('2d');
   bcx.fillStyle='#101216';bcx.beginPath();bcx.arc(S/2,S/2,S/2,0,7);bcx.fill(); /* v6885 rubber under blur: rim never see-through */
   var mc=document.createElement('canvas');mc.width=mc.height=S;var mcx=mc.getContext('2d');
   mcx.fillStyle='#101216';mcx.beginPath();mcx.arc(S/2,S/2,S/2,0,7);mcx.fill();
   for(var k=0;k<17;k++){bcx.save();bcx.globalAlpha=1/(k+1);bcx.translate(S/2,S/2); /* v6669 sequential true average */
    bcx.rotate((k*5-40)*Math.PI/180);bcx.drawImage(c,-S/2,-S/2);bcx.restore();
    mcx.save();mcx.globalCompositeOperation='lighten';mcx.translate(S/2,S/2); /* v7221 brightest spoke pass wins */
    mcx.rotate((k*5-40)*Math.PI/180);mcx.drawImage(c,-S/2,-S/2);mcx.restore();}
   var bim2=bcx.getImageData(0,0,S,S),bp2=bim2.data,mp=mcx.getImageData(0,0,S,S).data;
   for(var q=0;q<bp2.length;q+=4){for(var ch=0;ch<3;ch++){var o3=q+ch;bp2[o3]=Math.min(255,mp[o3]>150?Math.max(bp2[o3]*1.1,mp[o3]*0.72):bp2[o3]*1.1); /* bright spokes only, no silver hubcap */}}
   for(var j2=0;j2<S;j2++)for(var i2=0;i2<S;i2++){var u2=(i2-S/2)/(S/2),v2=(j2-S/2)/(S/2),r2=Math.sqrt(u2*u2+v2*v2),o2=(j2*S+i2)*4;
    if(r2>1){bp2[o2+3]=0;continue;}
    /* gamma: diluted spoke-average drops dark, symmetric lip/hub rings keep */
    bp2[o2]=255*Math.pow(bp2[o2]/255,1.0);bp2[o2+1]=255*Math.pow(bp2[o2+1]/255,1.0);bp2[o2+2]=255*Math.pow(bp2[o2+2]/255,1.0); /* v7221 lift, never crush */
    /* tire sidewall ring always dark rubber; kills averaged fender paint */
    if(r2>0.82){var t2=Math.min(1,(r2-0.82)/0.07);
     bp2[o2]=bp2[o2]*(1-t2)+13*t2;bp2[o2+1]=bp2[o2+1]*(1-t2)+14*t2;bp2[o2+2]=bp2[o2+2]*(1-t2)+17*t2;}
    if(r2>0.975)bp2[o2+3]*=(1-r2)/0.025;}
   bcx.putImageData(bim2,0,0);
   return {sharp:c,blur:bc};
  });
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
    bp[o+3]=0;
   }
  });
  bx.putImageData(bim,0,0);
  baked[key]={body:body,wheels:wheels};
  return baked[key];
 }catch(err){return null;}
}
/* Compose the car at (-w/2,-h,w,h) in the caller's transform:
   rotating whole tire+rim layers first, baked body (fender) over them.
   Returns true if composed; caller falls back to the raw sprite. */
function drawCar(g,car,w,h,box,st,iw,ih,img){
 var e=car&&DATA[car.id]; if(!e||!e.w.length||!img||!(img.naturalWidth||img.width))return false;
 iw=iw||img.naturalWidth||img.width; ih=ih||img.naturalHeight||img.height;
 var bk=bake(car,e,img,iw,ih); if(!bk)return false;
 st=st||{};
 var mph=Math.max(0,st.mph||0),burn=!!st.burnout,dt=Math.min(.05,st.dt||.016);
 var key=st.lane||'you'; if(!ang[key])ang[key]={}; if(!heat[key])heat[key]={};
 if(!smoke[key])smoke[key]=[];
 var bw2=Math.max(.01,box[2]-box[0]),bh2=Math.max(.01,box[3]-box[1]);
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
  if(moving&&!st.reduced)ang[key][k]=(ang[key][k]||0)+om*dt;
  var a=ang[key][k]||0;
  heat[key][k]=Math.max(0,Math.min(1,(heat[key][k]||0)+(((burn&&drv)||slipRatio>.35||st.brake)?dt*.55:-dt*.22)));
  var ht=heat[key][k];
  /* v7317 weight transfer: driven/rear tire squashes + wrinkles, front
     unloads (taller, lighter patch). idx 0 = rear in DATA order. */
  var isRear=idx===0, transfer=tire?tire.transfer:0, wrinkle=tire?tire.wrinkle:0;
  var load=Math.min(1,(burn?0.8:0)+Math.min(1,slipRatio)*0.5+mph/260+(isRear?transfer*1.4:-transfer*0.9));
  var sq=1-0.045*Math.max(0,load)-(drv?0.05*wrinkle:0);
  if(!isRear&&transfer>0.05)sq=Math.min(1.03,sq+transfer*0.06); /* front lift */
  sq=Math.max(0.90,sq);
  /* contact patch shadow under the tire */
  g.save();g.fillStyle='rgba(0,0,0,.62)';
  g.beginPath();g.ellipse(cx,cy+ry*sq-1,rx*(0.72+0.30*Math.max(0,load)+(drv?0.22*wrinkle:0)),Math.max(2,ry*0.10),0,0,7);g.fill(); /* v7317 wrinkle grows contact patch */
  if(ht>0.08){var gr=g.createRadialGradient(cx,cy,rx*.1,cx,cy,rx*.85);
   gr.addColorStop(0,'rgba(255,120,30,'+(0.5*ht)+')');gr.addColorStop(1,'rgba(255,60,10,0)');
   g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,rx*.85,ry*.85,0,0,7);g.fill();}
  g.restore();
  /* whole tire+rim, one rotating piece; blur disc crossfade at speed
     (sharp <~12mph, dissolved >~45mph, no wagon-wheel reverse) */
  var blurK=Math.max(0,Math.min(1,(om-18)/52));blurK=blurK*blurK*(3-2*blurK);
  function paint(src,alpha,ang){if(alpha<=0.01)return;g.save();g.globalAlpha=alpha;
   g.translate(cx,cy+ry*(1-sq));g.scale(1,sq);g.rotate(dir*ang);
   g.drawImage(src,-rx,-ry,rx*2,ry*2);g.restore();}
  paint(bk.wheels[idx].blur,1,a*0.15); /* v6885 opaque base; v7101 arc streaks rotate slow, no strobe/reverse */
  paint(bk.wheels[idx].sharp,1-blurK,a);
  if(drv&&(burn||slipRatio>.28)&&smoke[key].length<46 /* v7317 smoke past mu peak */&&Math.random()<.75)
   smoke[key].push({x:cx-rx*.5,y:cy+ry*.55,vx:-26-Math.random()*30,vy:-14-Math.random()*22,r:rx*.34,life:1});
 });
 /* baked body over the wheels: fender arch covers tire top, as built */
 var sx=box[0]*bk.body.width,sy=box[1]*bk.body.height;
 g.drawImage(bk.body,sx,sy,bw2*bk.body.width,bh2*bk.body.height,-w/2,-h,w,h);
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
