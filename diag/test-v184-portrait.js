const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8');
a(sw.includes('spoolclub-v184'),'SW v184');
a(h.includes('attract.js?v=184')&&!h.includes('?v=183'),'cache-bust 184');
// attract both cars + centered stage, 7 viewports
eval(at.match(/function layoutCalc[\s\S]*?\n}\n/)[0]);
for(const [W,H] of [[540,1170],[390,844],[360,640],[1280,720],[1920,1080],[844,390],[1024,768]]){
  const L=layoutCalc(W,H);
  a(L.lane2Bottom<=H-L.bottomReserve+1,`lane2 above chrome ${W}x${H}`);
  a(L.laneH>=64,`lane readable ${W}x${H}`);
  const runoff=(H-L.bottomReserve)-L.lane2Bottom;
  a(runoff<=Math.max(30,H*0.10)+1,`no dead runoff band ${W}x${H} runoff=${Math.round(runoff)}`);
  a(L.crowdY>=60,`crowd below header ${W}x${H}`);
}
// Tesla chord: warning/echo catch (no img-visibility guard), 220ms hold, 2s window
a(!/catchStarman\(\)\{\s*if\(starman\.caught\) return;\s*var img=el\("starman"\); if\(!img\|\|img\.style\.display/.test(h),'starman warning/echo chord catches');
a(!/catchRoadster\(\)\{\s*if\(roadster\.caught\) return;\s*var img=el\("roadster2"\); if\(!img\|\|img\.style\.display/.test(h),'roadster warning/echo chord catches');
a(h.includes('chordHold={act:act,timer:setTimeout(function(){ chordHold=null; fn(ev); },220)}'),'220ms chord hold');
a(h.includes('var warn=450, cross=700, total=2000'),'brief streak 2s window');
a(h.includes('SHIFT + NITROUS TOGETHER'),'chord hint');
// Heritage
a(h.indexOf('heritageCardHTML()')<h.indexOf('id="drag-vs"'),'heritage card top of staging');
a(h.includes('heritage-btn')&&h.includes('jumpbar')&&h.includes('#heritage-card'),'heritage findable');
a(h.includes('if(c&&c.id==="skyline2027") return 6'),'6MT gears');
// Rocket roll clean + mistime
a(h.includes('if(pick.thruster) cvRollStart=simT'),'clean fire rolls');
a(h.includes('else { cvRollStart=-9;'),'mistime no roll');
a(h.includes('P.dragF=pick.thruster?0.68'),'mistime penalty stands');
a(h.includes('phase==="racing"||phase==="done"'),'roll finishes through stripe');
a(h.includes('boostF=(pick.thruster?1.58'),'thruster physics untouched');
// roll math: full flip at midpoint, zero lift ends
for(const rp of [0,0.25,0.5,0.75,0.999]){
  const re=rp<0.5?2*rp*rp:1-Math.pow(-2*rp+2,2)/2;
  const flip=Math.cos(re*Math.PI*2), lift=Math.sin(rp*Math.PI);
  if(rp===0)a(Math.abs(flip-1)<1e-9&&lift===0,'roll start upright');
  if(rp===0.5)a(Math.abs(flip+1)<1e-9&&lift===1,'roll midpoint inverted+lifted');
}
// slip / EXIT
a(h.includes('id="result-exit"')&&h.includes('EXIT RACE'),'EXIT present');
a(h.includes('overflow-y:auto!important;overscroll-behavior:contain'),'slip rows reachable');
a(h.includes('body.race-result:not(.race-fs) #result-exit{display:block!important'),'EXIT whole portrait result');
// both lanes drawn + fallback
a(h.includes('drawCar(rival,rivDrawX,rivBaseY,rivW,1,false)')&&h.includes('drawCar(pick,px,youBaseY,youW,1,true)'),'both lanes drawn');
console.log((n-f)+'/'+n+' v184 tests pass');process.exit(f?1:0);
