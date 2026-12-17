const fs=require('fs');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
ok('sw v9645',fs.readFileSync('sw.js','utf8').includes('spoolclub-v9645'));
ok('showroom front 9645',fs.readFileSync('showroom.js','utf8').includes('art/front/"+c.id+".webp?v=9645'));
for(const n of ['chromerig','sonicneedle','apexformula','indyapex']){
 const b=fs.readFileSync('art/front/'+n+'.webp');
 // webp VP8X width-1 at bytes 24-26
 const w=1+(b[24]|b[25]<<8|b[26]<<16);
 ok(n+' front 1280',w===1280);
}
ok('capture exists',fs.existsSync('marketing/local-v9645-monster4-identity-2026-12-17.png'));
ok('parked untouched',fs.readFileSync('wheels.js','utf8').includes('parked:true,original:true,extraction:false'));
console.log(p+'/'+(p+f));process.exit(f?1:0);
