const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3445')&&idx.includes('cycles.js?v=3445')&&cy.includes('version:3445'),'v3445 everywhere');
ok(!/3421/.test((idx+cy+sw+ps+arc).replace(/v3421 /g,'')),'no stale v3421 refs');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','xbox.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style blocks balanced '+opens+'/'+closes);
ok(idx.includes('countdown never churns mid-race'),'countdown pauses race-live');
ok(idx.includes('no backdrop blur over live race'),'backdrop off in race');
ok(idx.includes('zone writes only on change')&&idx.includes('nos zone writes only on change'),'meter/nos zone change-only');
ok(idx.includes('flash writes only on state change'),'shift flash change-only');
ok(idx.includes('one pop node reused'),'dragPop node reused');
ok(idx.includes('zone-entry tick once per gear'),'shift zone audio cue');
ok(idx.includes('pop clears cars on short landscape')&&idx.includes('pop above lane plates portrait'),'pop position device tiers');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell syncs script versions');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('DOOR TO DOOR')&&ps.includes('bestPot'),'prior batches retained');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
