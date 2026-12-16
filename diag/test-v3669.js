const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),logo=fs.readFileSync('logo.js','utf8'),brand=fs.readFileSync('brand/spool-club-logo.svg','utf8');
ok(sw.includes('spoolclub-v3669')&&idx.includes('logo.js?v=3669'),'v3669 + logo bust');
ok((idx.match(/viewBox="0 0 120 100"/g)||[]).length===4,'header+intro both O turbos x2 logos');
ok(logo.includes('volute')&&logo.includes('compressor wheel')&&logo.includes('hex hub'),'detailed turbo geometry');
ok((brand.match(/translate\(/g)||[]).length===2,'brand svg twin turbos');
ok(!logo.includes('#ff7a1a" transform="rotate'),'old flat orange blades gone');
ok(fs.readFileSync('pinkslip.js','utf8').includes('never on the line'),'pink-slip coins only');
ok(fs.existsSync('brand/turbo-o-preview.png')&&fs.statSync('icons/icon-512.png').size>1000,'icons regenerated');
let bad=0;for(const f of ['logo.js','arcade.js','cycles.js','sfx.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
