const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
a(sw.includes('spoolclub-v182'),'SW v182');
a(!h.includes('?v=181')&&h.includes('cars.js?v=182'),'cache-bust');
// roll triggers only on clean thruster fire
a(h.includes('if(pick.thruster) cvRollStart=simT;'),'clean fire starts roll');
const clean=h.indexOf('if(pct>=z[0]&&pct<=z[1])'), trig=h.indexOf('cvRollStart=simT'), mis=h.indexOf('cvRollStart=-9; /* v182 misfire');
a(clean>0&&trig>clean&&trig<mis,'roll trigger inside clean branch, before misfire branch');
a(mis>0&&h.includes('P.dragF=pick.thruster?0.68:0.85'),'misfire penalty unchanged, no roll');
// physics untouched: boost numbers identical to v181
a(h.includes('P.boostF=(pick.thruster?1.58:'),'thruster boost factor unchanged');
a(h.includes('P.boostTill=simT+(0.9-nt*0.09)'),'boost duration unchanged');
// roll rendering: flip + lift, ghost/reduced-motion excluded
a(h.includes('rollFlip=Math.cos(_re*Math.PI*2)'),'full 360 roll');
a(h.includes('rollLift=Math.sin(_rp*Math.PI)'),'lift arc');
a(h.includes('isYou&&!isGhost&&car.thruster&&!REDUCED'),'ghost + reduced-motion excluded');
a(h.includes('drawCar(pick,gx,youBaseY-5,youW,0.30,true,true)'),'ghost flagged');
a(h.includes('cvSkid=0; cvRollStart=-9;'),'roll reset at staging');
a(h.includes('BARREL ROLL!')&&h.includes('no time lost'),'pop + copy');
a(cars.includes('barrel-rolls the car, pure show with zero time lost'),'story copy');
a(cars.includes('zero:0.59')&&cars.includes('hp:1341'),'Rocket specs intact');
// roll math sanity: starts/ends upright, inverted at midpoint
const flip=p=>{const e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;return Math.cos(e*Math.PI*2)};
a(Math.abs(flip(0)-1)<1e-9&&Math.abs(flip(1)-1)<1e-9&&Math.abs(flip(0.5)+1)<1e-9,'roll upright->inverted->upright');
console.log((n-f)+'/'+n+' v182 tests pass');process.exit(f?1:0);
