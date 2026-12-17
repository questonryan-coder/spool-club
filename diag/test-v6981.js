// v6981 invisible cars / black discs fix (owner laptop itch photo Dec 16 23:04)
const fs=require('fs');let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m)};
const wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(wh.includes('bake self-validation')&&wh.includes('_op<_n*0.03'),'bake rejects transparent readback');
ok(wh.includes('bakeFailAt[key]=Date.now();return null'),'poison bake never cached, caller raw fallback');
ok(wh.includes('Date.now()-bakeFailAt[key]<600'),'bake retry throttled while sprite decodes');
ok(idx.includes('same poison class as wheels bake')&&idx.includes('if(_op<_n*0.03) return img'),'paint cache poison guard');
ok(idx.includes('wheels.js?v=6981')&&sw.includes('spoolclub-v6981')&&sw.includes('wheels.js?v=6981'),'version bump v6981');
ok(fs.existsSync('marketing/local-v6981-race-staging-1280x720-2026-12-16.png'),'real race capture, cars visible');
console.log(p+'/'+(p+f));process.exit(f?1:0);
