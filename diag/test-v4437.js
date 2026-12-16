const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8');
ok(sw.includes('spoolclub-v4437'),'sw v4437');
['shutdown cones shaded','split label brand neon','finish sign brand neon gradient','crowd aisle lights gradient fade','divider reflectors radial glow','twin taillight radial halo'].forEach(s=>ok(idx.includes('v4437 '+s),s));
ok(at.includes('v4437 attract tree pole vertical gradient'),'attract tree pole');
ok(!at.includes('fillRect(tx-1.5,ty,H*0.085,3)'),'no horizontal tree bar');
ok(idx.includes('attract.js?v=4437')&&sw.includes('attract.js?v=4437'),'cache bust');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
