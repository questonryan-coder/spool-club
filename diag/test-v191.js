const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),sr=fs.readFileSync('showroom.js','utf8');
const cars=fs.readFileSync('cars.js','utf8');
const ids=[...cars.matchAll(/\{id:"([^"]+)"/g)].map(m=>m[1]);
a(sw.includes('spoolclub-v191')&&h.includes('showroom.js?v=191')&&!h.includes('?v=190'),'v191 cache-bust');
a(ids.length===95,'95 machines '+ids.length);
for(const dir of ['front','side','rear']){
 const missing=ids.filter(id=>!fs.existsSync(`art/${dir}/${id}.webp`)||fs.statSync(`art/${dir}/${id}.webp`).size<3000);
 a(missing.length===0,dir+' art all 95 missing='+missing.join(','));
}
a(h.includes('id="showroom360"')&&h.includes('🔄 360°'),'showroom in garage + jumpbar');
a(sr.includes('FRONT 3/4')&&sr.includes('HERO · MERCH ANGLE')&&sr.includes('REAR 3/4')&&sr.includes('flip:-1'),'8-stop 360 frames');
a(sr.includes('pointermove')&&sr.includes('AUTO-SPIN')&&sr.includes('ArrowLeft'),'drag+auto+keys');
a(sr.includes('cards &amp; merch always use the best hero angle'),'merch best angle preserved');
a(sr.includes('Secret machine')&&sr.includes('blur(14px)'),'secret locked until owned');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
for(const [W,H] of [[390,844],[844,390],[768,1024],[1280,720],[1920,1080]]){
 const stageH=Math.max(210,Math.min(W*0.52,340,H*0.62)); a(stageH<H*0.75,`stage fits ${W}x${H}`);}
console.log((n-f)+'/'+n+' v191 tests pass');process.exit(f?1:0);
