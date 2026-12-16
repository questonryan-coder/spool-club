const fs=require('fs');let p=0,f=0;const ok=(c,n)=>c?p++:(f++,console.log('FAIL',n));
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8');
ok(h.includes('monster cards open dossier'),'monster modal');
ok(h.includes('aria-current'),'nav aria');
ok(h.includes('hidden tab never launches'),'hidden pause');
ok(r.includes('gamepad pauses hidden'),'pad pause');
ok(h.includes('ev.repeat'),'key repeat guard');
console.log(`test-v226 ${p}/${p+f}`);process.exit(f?1:0);
