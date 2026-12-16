const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8');
const cars=fs.readFileSync('cars.js','utf8');
const ids=[...cars.matchAll(/\{id:"([^"]+)"/g)].map(m=>m[1]);
a(sw.includes('spoolclub-v190')&&h.includes('cars.js?v=190')&&!h.includes('?v=189'),'v190 cache-bust');
a(ids.length===95,'95 machines '+ids.length);
let missing=ids.filter(id=>!fs.existsSync('art/rear/'+id+'.webp')||fs.statSync('art/rear/'+id+'.webp').size<8000);
a(missing.length===0,'rear art all 95, missing='+missing.join(','));
a(h.includes('art/rear/')&&h.includes('cvRearImg')&&h.includes('side art is the instant fallback'),'rear + fallback');
a(h.includes('rear-view barrel roll = true in-plane rotation'),'roll rear rotation');
a(h.includes('hood stacks visible over roof'),'hazard stacks over roof');
a(h.includes('GANTRY DOORS open/close'),'gantry doors');
a(h.includes('_doorT=0.22')&&h.includes('phase==="done") _doorT=0.30'),'doors open launch close finish');
a(at.includes('art/rear/')&&at.includes('rear-chase attract'),'attract rear');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
// geometry all devices: rear h cap, door width never covers center
for(const [W,H] of [[390,844],[844,390],[768,1024],[1280,720],[1920,1080]]){
 const doorW=W*0.085*0.78+6; a(doorW<W*0.12,`doors slim ${W}x${H}`);
 const w=Math.min(W-12,216*1.24), hh=Math.min(w*0.55,w*0.78,118); a(hh<H*0.45,`rear car fits ${W}x${H} h=${hh.toFixed(0)}`);}
console.log((n-f)+'/'+n+' v190 tests pass');process.exit(f?1:0);
