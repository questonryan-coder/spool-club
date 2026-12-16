const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
a(h.includes('id="starman" src="art/cut/starman.webp?v=176"'),'starman flyby transparent cutout');
a(h.includes('id="roadster2" src="art/cut/roadster2.webp?v=176"'),'roadster flyby transparent cutout');
a(!h.includes('id="starman" src="art/starman.jpg"')&&!h.includes('id="roadster2" src="art/roadster2.jpg"'),'no square jpg flyby boxes');
const sky=h.slice(h.indexOf('id="sky"'),h.indexOf('id="sky"')+1600);
a(!sky.includes('border-radius:6px')&&!sky.includes('box-shadow'),'no box styling on flybys');
a(sky.includes('transform:scaleY(-1)'),'roadster upside-down scaleY nose-right');
a(!h.includes('rotate(180deg)'),'no rotate180 nose-left flip anywhere');
a(h.includes('NOSE_RIGHT={roadster2:1'),'roadster cut nose-right no mirror');
a(cars.includes('art/side/roadster2.webp?v=176'),'side art v176');
a(h.includes('?v=176')&&sw.includes('spoolclub-v176')&&!h.includes('?v=175'),'cache-bust v176');
for(const p of ['art/cut/starman.webp','art/cut/roadster2.webp','art/side/roadster2.webp']){
 const b=fs.readFileSync(p);a(b.length>10000&&b.slice(0,4).toString()==='RIFF',p+' webp present');}
console.log((n-f)+'/'+n+' v176 tests pass');process.exit(f?1:0);
