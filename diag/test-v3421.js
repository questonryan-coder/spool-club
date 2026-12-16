const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3421')&&idx.includes('cycles.js?v=3421')&&cy.includes('version:3421'),'v3421 everywhere');
ok(!/3409/.test(idx+cy+sw+ps+arc),'no stale v3409');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','xbox.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style blocks balanced '+opens+'/'+closes);
ok(idx.includes('max-height:360px')&&idx.includes('--cab-btn:48px'),'very short landscape tier, 48px floor');
ok(idx.includes('min-width:600px')&&idx.includes('max-width:760px'),'foldable portrait tier');
ok(idx.includes('min-width:2200px'),'ultrawide/TV cap');
ok(idx.includes('forced-colors:active'),'forced-colors support');
ok(ps.includes('Object.assign(d,s)')&&ps.includes('bestPot')&&ps.includes('lastWager'),'bracket depth state migrates');
ok(ps.includes('best pot taken')&&ps.includes('S.entries'),'bracket record behind door');
ok(ps.includes('S.lastWager===w'),'last wager remembered');
ok(ps.includes('S.elims=(S.elims||0)+1'),'eliminations counted');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell syncs script versions');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('DOOR TO DOOR')&&arc.includes('VOICES'),'batch A retained');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
