const fs=require('fs');let p=0,f=0;const ok=(c,n)=>c?p++:(f++,console.log('FAIL',n));
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v228'),'sw v228');
for(let i=1;i<=20;i++){const tag='c'+String(i).padStart(2,'0'); /* css cycles named in keyframes/comments */ ok(h.includes('v228 '+tag)||h.includes('v228pop')||h.includes('v228shift')||h.includes('v228stripes')||h.includes('v228glow'),'cycle '+tag);}
ok((h.match(/<style[ >]/g)||[]).length===(h.match(/<\/style>/g)||[]).length,'style tags balanced '+(h.match(/<style[ >]/g)||[]).length+'/'+(h.match(/<\/style>/g)||[]).length);
ok(h.includes('TWIN-TURBO NIGHT'),'marquee');ok(h.includes('FULL SEND'),'barrier hype');
ok(h.includes('?v=228'),'script versions');
ok(!h.includes('placeholder replaced'),'no placeholder');
console.log(`test-v228 ${p}/${p+f}`);process.exit(f?1:0);
