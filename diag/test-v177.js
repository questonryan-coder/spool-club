const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
a(h.includes('id="roadster2" src="art/cut/roadster2.webp?v=177"'),'roadster flyby v177 cutout');
a(h.includes('transform:scaleY(-1)'),'upside-down scaleY nose-right');
a(!h.includes('?v=176'),'no stale v176 cache-bust');
a(sw.includes('spoolclub-v177'),'SW v177');
a(cars.includes('art/side/roadster2.webp?v=177'),'side art v177');
a(cars.includes('zero:0.81')&&cars.includes('hp:1341')&&cars.includes('top:230'),'claimed stats 0.81/1341hp/230');
a(cars.includes('Ano White')&&cars.includes('gold-glazed')&&cars.includes('barrel-roll'),'2026 design in story');
a(cars.includes('none independently verified'),'honest claimed label');
a(h.includes('0.81s (Tesla demo claim, Oct 2026)'),'trophy honest claim');
a(!cars.includes('claimed since 2017')&&!h.includes('vaporware-class'),'old 2017 claims gone');
for(const p of ['art/cut/roadster2.webp','art/side/roadster2.webp','art/roadster2.jpg']){
 const b=fs.readFileSync(p);a(b.length>10000,p+' present');}
console.log((n-f)+'/'+n+' v177 tests pass');process.exit(f?1:0);
