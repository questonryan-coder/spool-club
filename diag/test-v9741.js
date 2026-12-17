// v9741 GROUNDED ARCADE — rear-patch pitch/squat, tailpipe backfire,
// tapered tire wake + wet sheen, deepened motion contact shadow.
// Wheel law unchanged (parked zero-overlay); gears = v9717, untouched.
const fs=require('fs'),path=require('path');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const R=path.join(__dirname,'..');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
      wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),phys=fs.readFileSync(path.join(R,'physics.js'),'utf8');
const PHYS=require(path.join(R,'physics.js'));
const {CARS,MONSTERS}=new Function(fs.readFileSync(path.join(R,'cars.js'),'utf8')+';return {CARS:CARS,MONSTERS:MONSTERS};')();

// --- static wiring ---
ok('sw v9741',sw.includes('spoolclub-v9741'));
ok('sw shell wheels 9741',sw.includes('./wheels.js?v=9741'));
ok('index wheels bust 9741',idx.includes('wheels.js?v=9741'));
ok('index feeds launchAge',idx.includes('launchAge:(_rc&&_rc.launched)?_age:9'));
ok('index feeds shiftAge from cvShiftFlame',idx.includes('shiftAge:(isYou&&cvShiftFlame>0)?Math.max(0,tsec-cvShiftFlame):9'));
ok('index feeds shiftPerfect/shiftGood',idx.includes('shiftPerfect:isYou&&!!cvShiftPerfect')&&idx.includes('shiftGrades[shiftGrades.length-1]==="GOOD"'));
ok('wheels EXH anchor table present',wh.includes('var EXH=')&&wh.includes('"rx7":[0.005,0.84]'));
ok('pitch pivots on rear contact patch',wh.includes('g.translate(piv.cx,piv.wy);g.rotate(-pitchDeg*Math.PI/180);g.translate(-piv.cx,-piv.wy+squatPx)'));
ok('pitch capped 1.5deg',wh.includes('Math.min(1.5,(pitchLaunch+pitchShift)'));
ok('dive target -0.85 on brake',wh.includes('dvTgt=st.brake?-0.85:0'));
ok('wake alpha band 0.15-0.35 formula',wh.includes('0.15+0.20*spd9741'));
ok('wake only >40mph driven',wh.includes('if(mph>40&&W0.drv)'));
ok('shadow core up to 0.90',wh.includes('0.55+0.35*_sm9741(2,60,mph)'));
ok('backfire window 0.12s',wh.includes('bfAge<0.12'));
ok('backfire palette orange/yellow only',wh.includes('rgba(255,116,22,')&&wh.includes('rgba(255,196,64,'));
ok('north-star burial block present',wh.includes('NORTH STAR burial'));
ok('OWNER LAW: every wheel hidden in motion',wh.includes('EVERY wheel hidden in motion')&&!wh.includes('WV.drv?1:0.72'));
ok('launch instant exempt from parked gate (no 1.5 MPH FX pop)',wh.includes('!(st.launchAge<0.12)&&!(st.slip>0.02)'));
ok('launch slip feeds burial band',wh.includes('(st.slip||0)*0.88'));
ok('vortex alpha formula 0.25-0.55',wh.includes('aV=0.25+0.30*sf9741'));
ok('spark fountain launch/shift gated',wh.includes('sparkEnv=lAge<0.9')&&wh.includes('st.shiftPerfect||st.shiftGood'));
ok('spark palette gold/white',wh.includes("'245,184,65'")&&wh.includes("'255,255,255'"));
ok('aero ribbons 80+',wh.includes('ribOn=mph>=80')&&wh.includes("'255,30,138'")&&wh.includes("'0,240,255'"));
ok('parked literal intact',wh.includes('parked:true,original:true,extraction:false'));
ok('no rim extraction reintroduced',!wh.includes('getImageData')&&wh.includes('extraction:false'));
ok('captures exist',fs.existsSync(path.join(R,'marketing/local-v9741-grounded-parked-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9741-grounded-launch-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9741-grounded-speed-412x915-2026-12-17.png')));

// --- functional: canvas-stub drive of the real drawCar ---
global.window={};let T=0;global.performance={now:()=>T};
eval(wh);
const SW=window.SpoolWheels;
function mkCtx(){const ops=[];const grad={addColorStop:(o,c)=>ops.push(['stop',c])};
 const g={ops,globalAlpha:1,fillStyle:'',strokeStyle:'',lineWidth:1,
  save:()=>ops.push(['save']),restore:()=>ops.push(['restore']),
  translate:(x,y)=>ops.push(['translate',x,y]),rotate:a=>ops.push(['rotate',a]),scale:(x,y)=>ops.push(['scale',x,y]),
  drawImage:()=>ops.push(['drawImage']),beginPath:()=>ops.push(['beginPath']),closePath:()=>ops.push(['closePath']),
  ellipse:()=>ops.push(['ellipse']),arc:()=>ops.push(['arc']),moveTo:()=>ops.push(['moveTo']),lineTo:()=>ops.push(['lineTo']),
  quadraticCurveTo:()=>ops.push(['quad']),rect:()=>ops.push(['rect']),
  fill:()=>ops.push(['fill',g.fillStyle]),stroke:()=>ops.push(['stroke',g.strokeStyle]),fillRect:()=>ops.push(['fillRect',g.fillStyle]),
  fillText:()=>ops.push(['fillText']),createRadialGradient:()=>grad,createLinearGradient:()=>grad};
 return g;}
const img={naturalWidth:1400,naturalHeight:600,width:1400,height:600};
const rx7={id:'rx7'},box=[0,0,1,1];
function run(st){const g=mkCtx();T+=16;SW.drawCar(g,rx7,600,257,box,st,1400,600,img);return g;}
let g=run({mph:0,lane:'d-park'});
g=run({mph:0.8,launchAge:0.05,slip:0.95,lane:'d-launch-low'});
ok('sub-1.5mph launch frame: full FX path, backfire live',window.__groundFX.parked===false&&window.__groundFX.backfire===true);
g=run({mph:0,launchAge:9,lane:'d-stage'});
ok('staging (launchAge 9) still parked zero-overlay',window.__groundFX.parked===true);

ok('parked: exactly one draw op (the sprite)',g.ops.length===1&&g.ops[0][0]==='drawImage');
ok('parked: state parked/zero pitch',window.__comicCover.parked===true&&window.__groundFX.pitch===0&&window.__groundFX.wake===0);
g=run({mph:12,launchAge:0.30,slip:0.72,lane:'d-launch'});
ok('launch: pitch 0.9-1.5deg nose-up',window.__groundFX.pitch>=0.9&&window.__groundFX.pitch<=1.5);
ok('launch: squat >0',window.__groundFX.squat>0);
g=run({mph:12,launchAge:0.06,slip:0.94,lane:'d-launch-bf'});
ok('launch: backfire on inside 0.12s window',window.__groundFX.backfire===true);
g=run({mph:12,launchAge:0.30,slip:0.72,lane:'d-launch'});
ok('launch: rotate matches pitch',Math.abs(g.ops.find(o=>o[0]==='rotate')[1]+window.__groundFX.pitch*Math.PI/180)<0.002);
g=run({mph:60,shiftAge:0.05,shiftPerfect:true,lane:'d-shift'});
ok('PERFECT shift: backfire + pitch kick',window.__groundFX.backfire===true&&window.__groundFX.pitch>0.3);
g=run({mph:60,shiftAge:0.05,shiftPerfect:false,shiftGood:false,lane:'d-short'});
ok('SHORT shift: no backfire',window.__groundFX.backfire===false);
g=run({mph:95,lane:'d-speed'});
ok('95mph: wake alpha in 0.15-0.35',window.__groundFX.wake>=0.15&&window.__groundFX.wake<=0.35);
ok('95mph: shadow core >=0.85',window.__groundFX.shadow>=0.85);
ok('95mph: no spurious pitch/backfire',window.__groundFX.pitch===0&&window.__groundFX.backfire===false);
ok('95mph: vortex at full burial 0.50-0.55',window.__groundFX.vortex>=0.50&&window.__groundFX.vortex<=0.55);
ok('95mph: WEAKEST wheel also buried (vortexMin>=0.50)',window.__groundFX.vortexMin>=0.50);
g=run({mph:60,drivetrain:'fwd',lane:'d-fwd'});
ok('FWD 60mph: every wheel buried (vortexMin>=0.50)',window.__groundFX.vortexMin>=0.50);
g=run({mph:95,lane:'d-speed'});
ok('95mph: aero ribbons on',window.__groundFX.ribbons===true);
g=run({mph:12,launchAge:0.30,slip:0.72,lane:'d-spark'});
ok('launch: spark fountain on',window.__groundFX.sparks===true);
g=run({mph:60,lane:'d-norib'});
ok('60mph: ribbons off, sparks off',window.__groundFX.ribbons===false&&window.__groundFX.sparks===false);
for(let i=0;i<30;i++)g=run({mph:40,brake:true,dt:1/60,lane:'d-dive'});
ok('finish decel: dive settles -0.70..-0.90',window.__groundFX.pitch<=-0.70&&window.__groundFX.pitch>=-0.90);
const full=run({mph:12,launchAge:0.30,reduced:false,lane:'d-red-a'});const fullP=window.__groundFX.pitch;
g=run({mph:12,launchAge:0.30,reduced:true,lane:'d-red-b'});
ok('reduced-motion: pitch halved',Math.abs(window.__groundFX.pitch-fullP*0.5)<0.06);

// --- gear regression (v9717 law, physics.js untouched) ---
ok('physics still exports gear law',typeof PHYS.gearCeilings==='function'&&PHYS.GEAR_EXP===0.7);
const rx=CARS.find(c=>c.id==='rx7'),trapRx=PHYS.quarterTrap(Math.max(2.6,rx.zero),rx.top,rx),ceilRx=PHYS.gearCeilings(trapRx,rx.top,5);
ok('RX-7 TOP END entry ~106mph ('+(ceilRx[3]*0.85).toFixed(0)+')',ceilRx[3]*0.85>98&&ceilRx[3]*0.85<112);
ok('RPM floor still in index',idx.includes('TOO EARLY')&&idx.includes('Math.min(55,shiftZone(pick,gear)[0])'));
console.log(p+'/'+(p+f));process.exit(f?1:0);
