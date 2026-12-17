/* v9453 EXTRACTION/OVERLAY RIPPED ENTIRELY (owner Dec17): untouched
   sprite ALWAYS underneath, original wheels never punched/extracted/
   replaced. FX cover ONLY burnout/motion: 0-15 parked/staging clean,
   burnout smoke bury, 15-75 opaque comic plumes/ribbons, 75+ manga
   speed bands/underglow/shockwave. RWD rear wall+sparks/front wind,
   AWD twin vortex, FWD front wake. No procedural wheel exists. */
window.SpoolWheels=(function(){
var DATA={"ackattack":{"d":"rwd","w":[[0.153571,0.681388,0.062857,0.277603],[0.8,0.700315,0.062857,0.277603]]},"alpina":{"d":"rwd","w":[[0.201429, 0.739726, 0.068571, 0.219178], [0.815714, 0.739726, 0.070000, 0.223744]]},"amggt":{"d":"rwd","w":[[0.196429,0.743405,0.069286,0.232614],[0.825,0.743405,0.069286,0.232614]]},"apexformula":{"d":"awd","w":[[0.083571,0.670391,0.073571,0.293296],[0.762857,0.675978,0.073571,0.273743]]},"bandit1216":{"d":"rwd","w":[[0.132857,0.744311,0.125,0.23427],[0.874286,0.759036,0.120714,0.226238]]},"bentley":{"d":"awd","w":[[0.205714,0.740476,0.07,0.233333],[0.841429,0.740476,0.07,0.233333]]},"biturbo":{"d":"rwd","w":[[0.189286, 0.756098, 0.062857, 0.214634], [0.760714, 0.756098, 0.062857, 0.214634]]},"blendzall":{"d":"rwd","w":[[0.22,0.7368,0.066,0.2043],[0.8,0.743,0.058,0.1796]]},"callaway":{"d":"rwd","w":[[0.214286,0.732468,0.071429,0.25974],[0.789286,0.732468,0.071429,0.25974]]},"carbonwraith":{"d":"rwd","w":[[0.195,0.669697,0.074286,0.315152],[0.78,0.678788,0.071429,0.30303]]},"chromerig":{"d":"awd","w":[[0.0775,0.87,0.0589,0.128],[0.2175,0.87,0.0589,0.128],[0.7825,0.85,0.0554,0.120]]},"cosmo":{"d":"rwd","w":[[0.217857, 0.742188, 0.067857, 0.247396], [0.803571, 0.742188, 0.067857, 0.247396]]},"crimsoncapsule":{"d":"awd","w":[[0.112857,0.719141,0.105000,0.262970],[0.887143,0.715564,0.103571,0.259392]]},"crushking":{"d":"awd","w":[[0.158571,0.708092,0.117143,0.238439],[0.838571,0.708092,0.117143,0.238439]]},"crxdrag":{"d":"awd","w":[[0.2335,0.744,0.0885,0.242],[0.815,0.7415,0.079,0.2265]]},"ct6v":{"d":"rwd","w":[[0.202857,0.740831,0.062857,0.215159],[0.842857,0.740831,0.063571,0.217604]]},"dawnscanner":{"d":"rwd","w":[[0.145,0.6667,0.062,0.246],[0.688,0.6667,0.062,0.246]]},"dbs":{"d":"rwd","w":[[0.160714,0.721154,0.075,0.252404],[0.821429,0.721154,0.075,0.252404]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.864286,0.697279,0.110714,0.263605]]},"f40":{"d":"rwd","w":[[0.2, 0.765, 0.072, 0.28], [0.79, 0.765, 0.072, 0.28]]},"f488":{"d":"rwd","w":[[0.167, 0.76, 0.068, 0.245], [0.8, 0.76, 0.068, 0.245]]},"f8":{"d":"rwd","w":[[0.175,0.72,0.075,0.272],[0.785,0.714,0.073,0.266]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.175, 0.6944, 0.0714, 0.2778], [0.7929, 0.6944, 0.0714, 0.2778]]},"giulia":{"d":"rwd","w":[[0.192857,0.732143,0.078571,0.245536],[0.824286,0.729911,0.079286,0.247768]]},"gto288":{"d":"rwd","w":[[0.2, 0.727, 0.075, 0.2679], [0.7786, 0.727, 0.075, 0.2679]]},"gto3000":{"d":"awd","w":[[0.214286,0.742574,0.073571,0.25495],[0.789286,0.742574,0.073571,0.25495]]},"hassserafini":{"d":"rwd","w":[[0.127143,0.710078,0.117143,0.254264],[0.877143,0.751938,0.108571,0.235659]]},"hazardcrx":{"d":"awd","w":[[0.1865,0.761,0.0825,0.234],[0.7725,0.760,0.0805,0.233]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"awd","w":[[0.085714,0.668508,0.075,0.298343],[0.77,0.676796,0.077143,0.276243]]},"jesko":{"d":"rwd","w":[[0.182143,0.698492,0.084286,0.296482],[0.790714,0.698492,0.077143,0.271357]]},"jeskov4e":{"d":"awd","w":[[0.159445,0.678499,0.075518,0.3155],[0.723012,0.696111,0.071009,0.2946]]},"jetkart":{"d":"rwd","w":[[0.138,0.7557,0.076,0.2476],[0.8,0.7752,0.068,0.2215]]},"legacyb4":{"d":"awd","w":[[0.198571, 0.739726, 0.067857, 0.216895], [0.805714, 0.739726, 0.067857, 0.216895]]},"lightningbolt":{"d":"rwd","w":[[0.198571,0.658307,0.075714,0.332288],[0.78,0.658307,0.067143,0.294671]]},"lumentrail":{"d":"rwd","w":[[0.140,0.660,0.135,0.332],[0.858,0.660,0.135,0.332]]},"m4":{"d":"awd","w":[[0.2,0.7471,0.070714,0.229698],[0.828571,0.7471,0.070714,0.229698]]},"m5g90":{"d":"awd","w":[[0.205714, 0.734266, 0.071429, 0.2331], [0.841429, 0.734266, 0.072857, 0.237762]]},"m720":{"d":"rwd","w":[[0.157857,0.712531,0.085714,0.29484],[0.796429,0.712531,0.08,0.275184]]},"machneedle":{"d":"rwd","w":[[0.214286,0.925373,0.020000,0.083582],[0.257143,0.925373,0.020000,0.083582],[0.300000,0.925373,0.020000,0.083582],[0.585714,0.925373,0.020000,0.083582],[0.625000,0.925373,0.020000,0.083582],[0.664286,0.925373,0.020000,0.083582]]},"maglevneedle":{"d":"none","w":[]},"mc20":{"d":"rwd","w":[[0.153571,0.716113,0.078571,0.28133],[0.796429,0.716113,0.078571,0.28133]]},"mowmonster":{"d":"rwd","w":[[0.242857,0.794183,0.077143,0.201342,0.60],[0.846429,0.82774,0.051429,0.138702,0.74]]},"mudking":{"d":"awd","w":[[0.161429,0.714491,0.118571,0.241033],[0.845714,0.714491,0.117143,0.241033]]},"nightforge":{"d":"rwd","w":[[0.180714,0.678873,0.076429,0.301408],[0.785,0.701408,0.07,0.276056]]},"nightscanner":{"d":"rwd","w":[[0.1375,0.695,0.0696,0.277],[0.6725,0.69,0.0671,0.267]]},"nissanz":{"d":"rwd","w":[[0.2, 0.761364, 0.073571, 0.234091], [0.807143, 0.761364, 0.073571, 0.234091]]},"nitromonster":{"d":"rwd","w":[[0.075714,0.596491,0.072857,0.357895],[0.915714,0.778947,0.030000,0.147368],[0.885714,0.649123,0.021429,0.105263]]},"nitroqueen":{"d":"rwd","w":[[0.089286,0.617761,0.065714,0.355212],[0.907143,0.752896,0.028571,0.154440],[0.878571,0.648649,0.017857,0.096525]]},"p1":{"d":"rwd","w":[[0.1607, 0.6789, 0.0714, 0.2611], [0.7857, 0.6789, 0.0714, 0.2611]]},"p959":{"d":"awd","w":[[0.209,0.75,0.064,0.21],[0.799,0.74,0.064,0.21]]},"p993":{"d":"awd","w":[[0.217857,0.757991,0.074286,0.237443],[0.787143,0.757991,0.074286,0.237443]]},"p996":{"d":"awd","w":[[0.198571, 0.742991, 0.069286, 0.226636], [0.766429, 0.742991, 0.069286, 0.226636]]},"p997":{"d":"awd","w":[[0.203571,0.733491,0.074286,0.245283],[0.785714,0.733491,0.074286,0.245283]]},"phantom":{"d":"rwd","w":[[0.182143,0.647975,0.069286,0.302181],[0.782143,0.660436,0.064286,0.280374]]},"podroller":{"d":"awd","w":[[0.135714,0.677632,0.127143,0.292763],[0.890714,0.685855,0.117857,0.271382]]},"r32":{"d":"awd","w":[[0.2,0.763723,0.067857,0.22673],[0.792857,0.763723,0.067857,0.22673]]},"r33":{"d":"awd","w":[[0.207143,0.751773,0.072857,0.241135],[0.8,0.751773,0.072857,0.241135]]},"r34":{"d":"awd","w":[[0.2, 0.768, 0.064, 0.219], [0.844, 0.768, 0.064, 0.219]]},"r35":{"d":"awd","w":[[0.184749,0.730221,0.078816,0.2582],[0.805504,0.717671,0.080038,0.2629]]},"railneedle":{"d":"rwd","w":[[0.2,0.864662,0.021429,0.105263],[0.252143,0.864662,0.021429,0.105263],[0.304286,0.864662,0.021429,0.105263],[0.535714,0.864662,0.021429,0.105263],[0.59,0.864662,0.021429,0.105263],[0.645,0.864662,0.021429,0.105263]]},"raptor":{"d":"awd","w":[[0.203571, 0.761523, 0.078571, 0.220441], [0.846429, 0.761523, 0.078571, 0.220441]]},"roadster2":{"d":"awd","w":[[0.20928,0.66944,0.07973,0.32222],[0.80206,0.68333,0.07595,0.30694]]},"rs6":{"d":"awd","w":[[0.205714, 0.75576, 0.070714, 0.228111], [0.832143, 0.75576, 0.070714, 0.228111]]},"rx7":{"d":"rwd","w":[[0.216, 0.772, 0.066, 0.228], [0.827, 0.772, 0.066, 0.228]]},"s8":{"d":"awd","w":[[0.214286,0.737101,0.071429,0.2457],[0.821429,0.734644,0.071429,0.2457]]},"saleens7tt":{"d":"rwd","w":[[0.196333,0.686278,0.078333,0.3125],[0.807667,0.686278,0.073224,0.2926]]},"saltreins":{"d":"rwd","w":[[0.853571,0.780201,0.08,0.187919]]},"salvanoscbx":{"d":"rwd","w":[[0.122857,0.725904,0.12,0.253012],[0.87,0.75,0.112857,0.237952]]},"sf90":{"d":"awd","w":[[0.168,0.72,0.073,0.272],[0.783,0.71,0.07,0.262]]},"sho":{"d":"awd","w":[[0.214286,0.760369,0.062857,0.202765],[0.817143,0.751152,0.063571,0.205069]]},"skyline2027":{"d":"rwd","w":[[0.2,0.751843,0.063571,0.218673],[0.811429,0.742015,0.064286,0.22113]]},"sl65":{"d":"rwd","w":[[0.194286, 0.729017, 0.067857, 0.227818], [0.814286, 0.729017, 0.067857, 0.227818]]},"snowkart":{"d":"rwd","w":[[0.153571,0.711009,0.084286,0.270642],[0.760714,0.711009,0.077143,0.247706]]},"soarer":{"d":"rwd","w":[[0.205714, 0.725537, 0.065714, 0.219570], [0.815714, 0.725537, 0.065714, 0.219570]]},"sonicneedle":{"d":"rwd","w":[[0.139286,0.933333,0.015714,0.058667],[0.171429,0.933333,0.015714,0.058667],[0.203571,0.933333,0.015714,0.058667],[0.482143,0.933333,0.015714,0.058667],[0.514286,0.933333,0.015714,0.058667],[0.546429,0.933333,0.015714,0.058667]]},"sonicpursuit":{"d":"rwd","w":[[0.139286,0.760814,0.125,0.222646],[0.857143,0.760814,0.122857,0.21883]]},"stackrig":{"d":"awd","w":[[0.1275,0.845,0.0629,0.1408],[0.2625,0.8475,0.0596,0.1336],[0.75,0.845,0.0629,0.1408]]},"stagea":{"d":"awd","w":[[0.221429, 0.773893, 0.065714, 0.214452], [0.814286, 0.773893, 0.065714, 0.214452]]},"stoolracer":{"d":"rwd","w":[[0.242857,0.837104,0.077143,0.162896,0.60],[0.846429,0.871041,0.051429,0.122172,0.74]]},"stormarc":{"d":"rwd","w":[[0.202143,0.680723,0.072143,0.304217],[0.79,0.689759,0.07,0.295181]]},"superkart":{"d":"rwd","w":[[0.16,0.6887,0.076,0.2517],[0.78,0.7119,0.07,0.2318]]},"supra":{"d":"rwd","w":[[0.207927,0.739246,0.080595,0.2723],[0.813955,0.728708,0.078096,0.2627]]},"turbos992":{"d":"awd","w":[[0.2036, 0.7209, 0.0857, 0.2791], [0.8, 0.7209, 0.0857, 0.2791]]},"twinfang":{"d":"rwd","w":[[0.128571,0.636204,0.121429,0.298770],[0.894286,0.685413,0.100000,0.246046]]},"vector":{"d":"rwd","w":[[0.196429,0.679775,0.075,0.294944],[0.782143,0.674157,0.072857,0.286517]]},"venomf5":{"d":"rwd","w":[[0.157857,0.662162,0.08,0.302703],[0.786429,0.67027,0.077143,0.291892]]},"voltkart":{"d":"rwd","w":[[0.185714,0.737789,0.070714,0.254499],[0.755714,0.763496,0.061429,0.22108]]},"wagoneer":{"d":"awd","w":[[0.214286,0.771429,0.08,0.213333],[0.828571,0.771429,0.08,0.213333]]},"wavefang":{"d":"none","w":[]},"xj220":{"d":"rwd","w":[[0.19,0.695,0.061,0.245],[0.795,0.685,0.057,0.23]]},"z32":{"d":"rwd","w":[[0.2,0.736077,0.068571,0.232446],[0.8,0.736077,0.068571,0.232446]]},"zr1":{"d":"rwd","w":[[0.167857,0.706667,0.078571,0.293333],[0.782143,0.706667,0.078571,0.293333]]},"zr1xv4e":{"d":"awd","w":[[0.197857,0.645161,0.064286,0.26393],[0.790714,0.651026,0.06,0.246334]]}};
function driven(d,idx,n){
 if(d==='awd')return true;
 if(d==='fwd')return n>3?idx>=n-3:idx===n-1;
 if(d==='rwd')return n>3?idx<3:idx===0;
 return false;
}
function drawCar(g,car,w,h,box,st,iw,ih,img){
 if(!img||!(img.naturalWidth||img.width))return false;
 st=st||{};iw=iw||img.naturalWidth||img.width;ih=ih||img.naturalHeight||img.height;
 var mph=Math.max(0,st.mph||0),burn=!!st.burnout;
 var bw=Math.max(.01,box[2]-box[0]),bh=Math.max(.01,box[3]-box[1]);
 /* UNTOUCHED SPRITE, always, exactly as authored */
 g.drawImage(img,box[0]*iw,box[1]*ih,bw*iw,bh*ih,-w/2,-h,w,h);
 if(mph<1.5&&!burn){window.__comicCover={mph:0,parked:true,original:true,extraction:false};return true;}
 var e=car&&DATA[car.id];if(!e||!e.w.length)return true;
 if(st.drivetrain)e={d:st.drivetrain,w:e.w};
 var now=performance.now()*0.001,red=st.reduced?0.45:1;
 function sm(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
 var mid=sm(2,10,mph)*(1-sm(72,88,mph)),hi=sm(70,88,mph);
 function puff(x,y,r,al,ink){var pg=g.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);
  pg.addColorStop(0,'rgba(245,249,255,'+al+')');pg.addColorStop(.55,'rgba(203,216,232,'+(al*.92)+')');
  pg.addColorStop(.85,'rgba(148,166,190,'+(al*.75)+')');pg.addColorStop(1,'rgba(148,166,190,0)');
  g.fillStyle=pg;g.beginPath();g.ellipse(x,y,r*1.25,r*.78,0,0,7);g.fill();
  if(ink){g.strokeStyle='rgba(10,14,22,'+(al*.35)+')';g.lineWidth=Math.max(1.2,r*.045);
   g.beginPath();g.ellipse(x,y,r*1.18,r*.72,0,Math.PI*.15,Math.PI*1.05);g.stroke();}}
 function plume(W,al,scale){
  for(var i=0;i<9;i++){var t=i/8,ph=Math.sin(now*7+i*2.4+W.idx*5)*W.ry*.07;
   puff(W.cx-W.rx*(0.05+t*2.0*scale),W.cy+W.ry*(0.72-t*0.95)+ph,W.rx*(0.70-t*0.22),al*(1-t*.30),i%2===0);}
  for(var i2=0;i2<6;i2++)puff(W.cx+W.rx*(0.55-i2*.28),W.cy+W.ry*(0.68-i2*.26),W.rx*.58,al*.95,i2%2===1);
  puff(W.cx,W.cy-W.ry*.15,W.rx*.66,al,true);puff(W.cx-W.rx*.35,W.cy+W.ry*.25,W.rx*.72,al,false);
  g.save();g.lineCap='round';
  for(var rI=0;rI<4;rI++){var y0=W.cy+W.ry*(0.15+rI*.24),len=W.rx*(2.4+rI*.5);
   var lg=g.createLinearGradient(W.cx-len,0,W.cx+W.rx*.6,0);
   lg.addColorStop(0,'rgba(190,215,240,0)');lg.addColorStop(.6,'rgba(225,238,252,'+(al*.55)+')');lg.addColorStop(1,'rgba(255,255,255,'+(al*.8)+')');
   g.strokeStyle=lg;g.lineWidth=Math.max(2,W.rx*(.16-rI*.025));
   g.beginPath();g.moveTo(W.cx-len,y0+Math.sin(now*9+rI*2)*3);
   g.quadraticCurveTo(W.cx-len*.4,y0-4,W.cx+W.rx*.55,y0);g.stroke();}
  g.restore();}
 function wind(W,al){g.save();g.lineCap='round';
  for(var i=0;i<6;i++){var y0=W.cy-W.ry*.55+i*W.ry*.22,len=W.rx*(2.2+((i*37)%3)*.7);
   var lg=g.createLinearGradient(W.cx-len,0,W.cx+W.rx,0);
   lg.addColorStop(0,'rgba(0,240,255,0)');lg.addColorStop(.7,'rgba(160,240,255,'+(al*.5)+')');lg.addColorStop(1,'rgba(255,255,255,'+(al*.75)+')');
   g.strokeStyle=lg;g.lineWidth=Math.max(1.4,W.rx*.045);
   g.beginPath();g.moveTo(W.cx-len,y0);g.lineTo(W.cx+W.rx*.9,y0-2);g.stroke();}
  g.restore();}
 function sparks(W,al){g.save();g.lineCap='round';
  for(var i=0;i<14;i++){var sd=Math.sin(i*127.1+Math.floor(now*14)*39.7+W.idx*17)*.5+.5;
   var x0=W.cx-W.rx*(.4+sd*1.8),y0=W.cy+W.ry*(.75-sd*.5);
   g.strokeStyle=i%3?'rgba(255,190,60,'+(al*.9)+')':'rgba(255,240,180,'+al+')';
   g.lineWidth=Math.max(1.2,W.rx*.03);g.beginPath();g.moveTo(x0,y0);g.lineTo(x0-W.rx*.35,y0+W.ry*.08);g.stroke();}
  g.restore();}
 function vortex(W,al){g.save();g.lineCap='round';
  for(var i=0;i<3;i++){g.strokeStyle='rgba(210,235,255,'+(al*(.65-i*.15))+')';
   g.lineWidth=Math.max(2,W.rx*(.13-i*.03));
   g.beginPath();g.arc(W.cx,W.cy,W.rx*(.95-i*.18),now*9+i*2.1,now*9+i*2.1+3.6);g.stroke();}
  g.restore();}

 /* v9549 Mach/Sonic Needle rocket FX: staging vapor, shock-diamond
    plume, 250+ chevron veil, trap flash + chute. Sprite untouched. */
 function needleFX(){
  var rearX=-w/2,nozY=-h*0.49,red2=st.reduced?0.45:1,nozYs=[-h*0.62,-h*0.36];
  if(burn&&mph<1.5){ /* staging vapor venting */
   nozYs.forEach(function(ny){for(var i=0;i<8;i++){var t=(now*0.55+i/8)%1;
    puff(rearX+w*0.03-t*w*0.15,ny+t*h*0.14+Math.sin(now*3+i*2.1)*3,h*(0.04+t*0.10),0.5*(1-t)*red2,false);}});
   window.__needleFX={stage:'vapor',mph:0};return;}
  if(mph>=1.5){
   nozYs.forEach(function(ny){
   var plumeLen=w*(0.35+Math.min(1,mph/220)*0.85),flick=0.92+0.08*Math.sin(now*47);
   var pg=g.createLinearGradient(rearX-plumeLen,0,rearX,0);
   pg.addColorStop(0,'rgba(0,240,255,0)');pg.addColorStop(.45,'rgba(120,220,255,'+(0.35*red2)+')');
   pg.addColorStop(.8,'rgba(255,190,80,'+(0.75*red2)+')');pg.addColorStop(1,'rgba(255,255,255,'+(0.95*red2)+')');
   g.fillStyle=pg;g.beginPath();
   g.moveTo(rearX-plumeLen*flick,ny);
   g.quadraticCurveTo(rearX-plumeLen*0.45,ny-h*0.11,rearX,ny-h*0.04);
   g.lineTo(rearX,ny+h*0.04);
   g.quadraticCurveTo(rearX-plumeLen*0.45,ny+h*0.11,rearX-plumeLen*flick,ny);
   g.fill();
   /* shock diamonds */
   for(var d=0;d<6;d++){var dx=rearX-plumeLen*(0.10+d*0.14),ds=h*(0.055-d*0.006)*flick;
    g.fillStyle='rgba(255,255,255,'+((0.9-d*0.12)*red2)+')';g.beginPath();
    g.moveTo(dx-ds*1.7,ny);g.lineTo(dx,ny-ds);g.lineTo(dx+ds*1.7,ny);g.lineTo(dx,ny+ds);g.closePath();g.fill();}
   });
   if(mph>=250){ /* chevron veil */
    g.save();g.lineCap='round';g.lineJoin='round';
    var cols=['0,240,255','255,255,255','255,210,63','255,46,166'];
    for(var cI=0;cI<9;cI++){var cx2=-w/2+((now*(0.55+mph/900)+cI/9)%1)*w*1.15;
     var cy2=-h*(0.12+((cI*37)%5)*0.17),cs=h*0.13;
     g.strokeStyle='rgba('+cols[cI%4]+','+(0.75*red2)+')';g.lineWidth=Math.max(2,h*0.022);
     g.beginPath();g.moveTo(cx2-cs,cy2-cs);g.lineTo(cx2,cy2);g.lineTo(cx2-cs,cy2+cs);g.stroke();}
    g.restore();}
   if(st.brake||st.chute){ /* trap flash + parachute */
    var fl=0.55+0.45*Math.sin(now*22);
    var fg=g.createRadialGradient(rearX,nozY,0,rearX,nozY,w*0.30);
    fg.addColorStop(0,'rgba(255,255,255,'+(0.55*fl*red2)+')');fg.addColorStop(1,'rgba(255,210,63,0)');
    g.fillStyle=fg;g.beginPath();g.ellipse(rearX,nozY,w*0.16,h*0.42,0,0,7);g.fill();
    var chX=rearX-w*0.34,chY=nozY-h*0.30,bill=1+0.05*Math.sin(now*6);
    g.save();g.strokeStyle='rgba(240,248,255,'+(0.9*red2)+')';g.lineWidth=Math.max(1.2,h*0.012);
    g.beginPath();g.moveTo(rearX,nozY);g.lineTo(chX+w*0.05,chY);g.moveTo(rearX,nozY+h*0.04);g.lineTo(chX+w*0.05,chY+h*0.16);g.stroke();
    var cg=g.createLinearGradient(0,chY-h*0.16,0,chY+h*0.32);
    cg.addColorStop(0,'#ff1e8a');cg.addColorStop(.5,'#f5b841');cg.addColorStop(1,'#00f0ff');
    g.fillStyle=cg;g.beginPath();
    g.ellipse(chX,chY+h*0.08,w*0.085*bill,h*0.24,0,Math.PI*0.5,Math.PI*1.5);g.closePath();g.fill();
    g.strokeStyle='rgba(10,14,22,.55)';g.lineWidth=Math.max(1.2,h*0.014);g.stroke();g.restore();}
   window.__needleFX={stage:st.brake||st.chute?'chute':(mph>=250?'chevrons':'plume'),mph:Math.round(mph)};}
 }
 if(car&&(car.id==='machneedle'||car.id==='sonicneedle')){needleFX();window.__comicCover={mph:Math.round(mph),needle:true,extraction:false};return true;}
 e.w.forEach(function(wh,idx){
  var cx=-w/2+((wh[0]-box[0])/bw)*w,cy=-h+((wh[1]-box[1])/bh)*h;
  var rx=wh[2]*w/bw,ry0=wh[3]?wh[3]*h/bh:rx,ry=rx;cy=cy+ry0-rx;
  if(rx<3)return;
  var W={cx:cx,cy:cy,rx:rx,ry:ry,idx:idx,drv:driven(e.d,idx,e.w.length)};
  /* motion wash: original spokes difficult to see under FX, sprite untouched */
  var wash=Math.max(mid*.62,hi*.78,burn&&W.drv?.5:0);
  if(wash>0.02){var wg=g.createRadialGradient(W.cx,W.cy,W.rx*.1,W.cx,W.cy,W.rx*1.02);
   wg.addColorStop(0,'rgba(8,11,17,'+wash+')');wg.addColorStop(.8,'rgba(8,11,17,'+(wash*.85)+')');wg.addColorStop(1,'rgba(8,11,17,0)');
   g.fillStyle=wg;g.beginPath();g.ellipse(W.cx,W.cy,W.rx*1.02,W.ry*1.02,0,0,7);g.fill();}
  if(burn&&W.drv)plume(W,0.96*red,0.8);
  if(mid>0.02){var al=mid*red;
   if(e.d==='awd'){plume(W,al*.92,1);vortex(W,al);}
   else if(W.drv){plume(W,al,1.15);if(e.d==='rwd')sparks(W,al);}
   else wind(W,al);}
  if(hi>0.02){var al2=hi*red;
   var ug=g.createRadialGradient(W.cx,W.cy+W.ry*.85,0,W.cx,W.cy+W.ry*.85,W.rx*1.9);
   ug.addColorStop(0,'rgba(0,240,255,'+(al2*.5)+')');ug.addColorStop(.55,'rgba(255,46,166,'+(al2*.28)+')');ug.addColorStop(1,'rgba(255,46,166,0)');
   g.fillStyle=ug;g.beginPath();g.ellipse(W.cx,W.cy+W.ry*.85,W.rx*1.9,W.ry*.42,0,0,7);g.fill();
   if(W.drv||e.d==='awd')plume(W,al2*.75,1.3);else wind(W,al2);
   g.save();var cols=['255,255,255','0,240,255','255,46,166','255,210,63'];
   for(var bi=0;bi<7;bi++){var by=W.cy-W.ry*.85+bi*W.ry*.28+Math.sin(now*16+bi*2.7+W.idx)*2;
    var bl=W.rx*(3.2+((bi*53)%4)*.8),bx=W.cx+W.rx*1.05;
    var bg2=g.createLinearGradient(bx-bl,0,bx,0),c=cols[bi%4];
    bg2.addColorStop(0,'rgba('+c+',0)');bg2.addColorStop(.55,'rgba('+c+','+(al2*.55)+')');bg2.addColorStop(1,'rgba('+c+','+(al2*.95)+')');
    g.fillStyle=bg2;g.beginPath();g.moveTo(bx-bl,by);g.lineTo(bx,by-W.ry*.055);g.lineTo(bx,by+W.ry*.055);g.closePath();g.fill();}
   g.restore();
   var sw=((now*1.6+W.idx*.5)%1);
   g.save();g.strokeStyle='rgba(255,255,255,'+(al2*(1-sw)*.8)+')';
   g.lineWidth=Math.max(1.5,W.rx*.06*(1-sw)+1);
   g.beginPath();g.ellipse(W.cx,W.cy,W.rx*(.7+sw*1.5),W.ry*(.7+sw*1.1),0,Math.PI*.65,Math.PI*1.75);g.stroke();g.restore();
  }
 });
 window.__comicCover={mph:Math.round(mph),mid:+mid.toFixed(2),hi:+hi.toFixed(2),drv:e.d,burn:burn,extraction:false};
 return true;
}
function draw(g,car,w,h,box,st,iw,ih,img){return drawCar(g,car,w,h,box,st,iw,ih,img);}
return {DATA:DATA,draw:draw,drawCar:drawCar,driven:driven};
})();
