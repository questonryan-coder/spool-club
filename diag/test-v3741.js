const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3741'),'v3741');
ok(arc.includes('paintCrewBoard')&&arc.includes('CREW CHAMPIONSHIP'),'crew championship board');
ok(arc.includes('showBest')&&arc.includes('Trophy shelf best'),'show trophy shelf persists');
ok(!/pink[- ]slip/i.test((idx+ps+arc).replace(/pinkslip\.js/g,'')),'no pink-slip wording user-visible');
ok(arc.includes('BEST OF 3')&&arc.includes('SET CHAMPION'),'best-of-3 retained');
ok(arc.includes('paintShow(); paintCrewBoard();'),'boards painted behind garage door');
let bad=0;for(const f of ['logo.js','arcade.js','cycles.js','pinkslip.js','racefs.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
