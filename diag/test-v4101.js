const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v4101'),'sw v4101');
ok(idx.indexOf('_exhaust(_youGeom')<idx.indexOf('var _rivPos=_drawSide'),'exhaust drawn behind sprite');
ok(idx.includes('gradient-alpha base'),'gradient alpha base');
ok(idx.includes('_ch*.20')&&idx.includes('_ch*.13'),'tailpipe raised lane width');
ok(idx.includes('cx-w*.36,_ty'),'anchor inside body');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
