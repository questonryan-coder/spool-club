const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),c=fs.readFileSync('cars.js','utf8'),i=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['saleens7tt','jeskov4e','r35','supra']){
  ok(c.includes(`art/side/${id}.webp?v=7269`),id+' cinematic sprite wired');
  const buf=fs.readFileSync(`art/side/${id}.webp`);
  ok(buf.length>60000,id+' hi-res bytes '+buf.length);
}
ok(w.includes('"saleens7tt":{"d":"rwd","w":[[0.196333,0.686278'),'saleen tire-measured wheels');
ok(w.includes('"jeskov4e":{"d":"awd","w":[[0.159445,0.678499'),'jesko tire-measured wheels');
ok(i.includes('wheels.js?v=7269')&&i.includes('cars.js?v=7269'),'version bump');
ok(sw.includes('spoolclub-v7269')&&sw.includes('wheels.js?v=7269'),'sw cache+shell');
console.log(`test-v7269 ${n-f}/${n}`);process.exit(f?1:0);
