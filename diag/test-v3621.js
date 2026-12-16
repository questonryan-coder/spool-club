const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v3621')&&idx.includes('cycles.js?v=3621')&&cy.includes('version:3621'),'v3621 everywhere');
ok(idx.includes('center logo deleted'),'meter els cached');
ok(fs.readFileSync('arcade.js','utf8').includes('VESPER')&&fs.readFileSync('arcade.js','utf8').includes('themeFor')&&fs.readFileSync('pinkslip.js','utf8').includes('bpm:134'),'crew themes');
ok(idx.includes('assistTier')&&idx.includes('CLUB')&&idx.includes('CLASSIC'),'assist tiers');
ok(idx.includes('verdict(rival.name,win)'),'verdict line');
ok(fs.readFileSync('arcade.js','utf8').includes('v3621 CONTINUE'),'continue screen guard');
ok(idx.includes('sw.js?v=3621'),'sw register bust');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
ok(idx.includes('DOOR TO DOOR'),'prior retained');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
