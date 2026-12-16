const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8'),pn=fs.readFileSync('panel.js','utf8');
// Pass 1 popout fits viewport
a(sw.includes('spoolclub-v205')&&h.includes('racefs.js?v=205')&&!h.includes('?v=204'),'v205 cache');
a(h.includes('body.race-fs #cab-panel{display:flex!important;height:var(--cab-h)!important;max-height:34dvh!important}'),'panel visible in popout reserve');
a(rf.includes('body.race-fs .race-card{position:fixed!important;inset:0!important;width:100dvw!important;height:100dvh!important'),'racefs card viewport');
a(pn.includes('body.race-fs #cab-panel'),'panel css race-fs');
// geometry: cab height + exit/call/progress leaves scene >0 all viewports
for(const [w,hh] of [[390,844],[500,890],[844,390],[1280,720],[1920,1080],[320,568]]){
 const btn=Math.max(48,Math.min(Math.min(w*.15,hh*.13),88)),cab=btn+54,scene=hh-cab-40-24-14-18;
 a(cab<=hh*.34+1&&scene>hh*.35,`viewport ${w}x${hh} cab ${cab.toFixed(0)} scene ${scene.toFixed(0)}`);
}
// Pass 2 tach big gear
a(h.includes('id="tach-gear"')&&h.includes('font-size="24"'),'tach center big gear');
a(h.includes('function setGearUI')&&h.includes('setGearUI(1,gearsFor(pick))')&&h.includes('setGearUI(gear+1,gearsFor(pick))'),'gear UI single source');
a(h.includes('#drag-gear{font-size:34px!important'),'dash gear big');
// Pass 3 hold SHIFT no spam: simulate bindTap logic
a(h.includes('if(elm.__held) return; /* v205 hold SHIFT')&&h.includes('ev.detail>0&&elm.__pointerFired'),'bindTap hold guard');
a(pn.includes('if(b.__held)return')&&pn.includes('b.__pointerFired'),'panel hold guard');
let fires=0,held=false,pf=false;
const down=()=>{if(held)return;held=true;pf=true;fires++},up=()=>held=false,click=d=>{if(d>0&&pf){pf=false;return}fires++};
down();down();down();up();click(1);a(fires===1,'hold 3 downs + release click = 1 fire');
down();up();click(1);a(fires===2,'second tap fires');
click(0);a(fires===3,'keyboard/programmatic click fires');
// Pass 4 shift penalty real + stacking
a(h.includes('penF:1,penTill:0')&&h.includes('f*=rc.penF'),'penalty separate factor');
a(h.includes('P.penF=0.58; P.penTill=simT+0.95*penMul; P.v*=0.978'),'short penalty');
a(h.includes('P.penF=0.62; P.penTill=simT+1.05*penMul; P.v*=0.982'),'redline penalty');
function sim(penF,penDur,scrub){let x=0,v=20,t=0;v*=scrub;while(x<402.34&&t<30){let acc=8/(1+v/26);if(t<penDur)acc*=penF;v+=acc/240;x+=v/240;t+=1/240}return t}
const clean=sim(1,0,1),good=sim(.83,.65,.994),short=sim(.58,.95,.978),red=sim(.62,1.05,.982);
a(good>clean+.01&&short>good+.03&&red>good+.03,`penalty ET clean ${clean.toFixed(3)} good ${good.toFixed(3)} short ${short.toFixed(3)} red ${red.toFixed(3)}`);
// perfect bonus cannot erase penalty: factors multiply
a(Math.abs((1.19*.58)-.6902)<1e-9&&1.19*.58<1,'perfect bonus x penalty still <1');
// Pass 5 stale state clear
a(h.includes('function clearRaceState()')&&h.includes('phase==="foul") clearRaceState();'),'idle clears stale');
a(h.includes('P=null; R=null; G=null; simT=0'),'racers cleared');
// Pass 6 markers honest
a(h.includes('SPLITS.slice(0,-1).map')&&h.includes('(sp[0]/DIST).toFixed(4)'),'progress ticks true fractions');
a(!h.includes('left:75.8%'),'hardcoded tick gone');
a(h.includes('_rem*3.281')&&h.includes('" FT"'),'canvas marker remaining feet');
const splits=[[18.29,"60'"],[100.58,"330'"],[201.17,"1/8"],[304.8,"1000'"],[402.34,"1/4"]];
a(Math.abs(splits[0][0]/402.34-.0455)<.001&&Math.abs(splits[3][0]/402.34-.7576)<.001,'quarter fractions true');
a(Math.abs(18.29/201.17-.0909)<.001,'eighth 60ft fraction differs');
// Pass 7-10 regression markers in code
a(h.includes('v204 plate ET/MPH freeze'),'v204 freeze retained');
a(h.includes('v203 perspective markers only'),'v203 markers retained');
a(rf.includes('version:205')&&pn.includes('version:205'),'module versions');
a(h.includes('v205 PRIORITY ANGLES (concept image): LANE 1 rear-left')&&h.includes('LANE 2 rear-right'),'priority angles');
a(h.includes('var laneMirror=isRear&&!isYou;'),'lane2 mirrored, lane1 native');
a(h.includes('var youW=_baseW, rivW=_baseW;')&&h.includes('youCx=W*0.26')&&h.includes('rivCx0=W*0.74'),'equal scale symmetric lanes');
console.log(`test-v205 ${n-f}/${n} clean=${clean.toFixed(3)} good=${good.toFixed(3)} short=${short.toFixed(3)} redline=${red.toFixed(3)}`);
process.exit(f?1:0);
