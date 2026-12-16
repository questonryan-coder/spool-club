const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v204')&&h.includes('racefs.js?v=204')&&!h.includes('?v=203'),'v204 cache');
// plate values freeze at the stripe, identical source to the timeslip (doneET + spM[fin])
a(h.includes('v204 plate ET/MPH freeze at the stripe'),'freeze comment');
a(h.includes('function _plateET(_rc){ return (_rc&&_rc.doneET>0)?_rc.doneET:'),'ET freezes at doneET');
a(h.includes('function _plateMPH(_rc,_live){ return (_rc&&_rc.doneET>0&&_rc.spM&&_rc.spM[_fin]!==undefined)?_rc.spM[_fin]:_live; }'),'MPH freezes at trap spM[fin]');
a(h.includes('_plate(6,false,"LANE 1",pick,_plateET(P),_plateMPH(P,mph)'),'lane 1 plate uses frozen values');
a(h.includes('_plate(W-_pw-6,true,"LANE 2",rival,_plateET(R),_plateMPH(R,'),'lane 2 plate uses frozen values');
a(!h.includes('_plate(6,false,"LANE 1",pick,Math.max(0,simT'),'old live-clock lane 1 plate gone');
a(!h.includes('_plate(W-_pw-6,true,"LANE 2",rival,Math.max(0,simT'),'old live-clock lane 2 plate gone');
// behavior: replicate the freeze logic against the itch v203 observed defect
const SPLITS=[[201.17,'1/8'],[402.34,'1/4']];let simT=15.25;
const _fin=SPLITS[SPLITS.length-1][1];
const _plateET=_rc=>(_rc&&_rc.doneET>0)?_rc.doneET:Math.max(0,simT-((_rc&&_rc.react)||0));
const _plateMPH=(_rc,_live)=>(_rc&&_rc.doneET>0&&_rc.spM&&_rc.spM[_fin]!==undefined)?_rc.spM[_fin]:_live;
// v203 race: player slip 13.07 @117 (mph var 0 on result), rival slip 13.26 @115.1
const P={react:2.134,doneET:13.07,spM:{'1/4':117}},R={react:0.407,doneET:13.26,spM:{'1/4':115.1}};
a(_plateET(P)===13.07&&_plateMPH(P,0)===117,'result screen lane 1 = slip 13.07 @117, not live clock / 0.0');
a(_plateET(R)===13.26&&_plateMPH(R,115.1)===115.1,'result screen lane 2 = slip 13.26 @115.1, ET stops at stripe');
// mid-race still live
simT=5;const P2={react:0.25,doneET:-1,spM:{}},R2={react:0.4,doneET:-1,spM:{}};
a(Math.abs(_plateET(P2)-4.75)<1e-9&&_plateMPH(P2,88)===88,'mid-race lane 1 live ET/MPH');
a(Math.abs(_plateET(R2)-4.6)<1e-9&&_plateMPH(R2,90)===90,'mid-race lane 2 live ET/MPH');
// staging: no racers yet / not launched
simT=0;a(_plateET(null)===0&&_plateMPH(null,0)===0,'staging plates 0.000 / 0.0');
console.log(`test-v204 ${n-f}/${n}`);process.exit(f?1:0);
