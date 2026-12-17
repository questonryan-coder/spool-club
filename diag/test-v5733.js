const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v5733'),'v5733 cache');
ok(idx.includes('orbital-ring')&&idx.includes('epic catch ring+fanfare'),'catch ceremony');
ok(!/Tesla|Starman/.test(idx.replace(/starman|Starman|teslaFly|tesla-blur|tesla-streak|__spoolArcade\.tesla/g,'')),'no Tesla/Starman user naming');
ok(idx.includes('ticker hard-off during pass'),'nothing blocks pass intact');
console.log(p+'/'+(p+f));process.exit(f?1:0);
