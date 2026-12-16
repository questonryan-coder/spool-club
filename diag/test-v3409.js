const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3409')&&idx.includes('cycles.js?v=3409')&&cy.includes('version:3409'),'v3409 everywhere');
ok(!/3397/.test(idx+cy+sw+ps+arc),'no stale v3397');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','xbox.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
ok((ps.match(/taunts:\[/g)||[]).length===3&&ps.includes('function tauntFor'),'3 rivals x rotating taunts');
ok((ps.match(/winLine:/g)||[]).length===3&&(ps.match(/loseLine:/g)||[]).length===3,'win/lose lines all rivals');
ok(ps.includes('Scout —')&&ps.includes('r.weak')&&ps.includes('r.style'),'scout style+weakness on bracket card');
ok(ps.includes('esc(r.winLine)')&&ps.includes('esc(r.loseLine)'),'result lines escaped');
ok(arc.includes('VOICES')&&arc.includes('deterministic voice'),'general rival deterministic voice');
ok(idx.includes('DOOR TO DOOR')&&idx.includes('callFlags.__door')&&idx.includes('DIST*0.78'),'door-to-door once near stripe');
ok(!ps.includes('r.taunt)'),'no stale single taunt reads');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell syncs script versions');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(ps.includes('body.ps-active.ps-staging #ps-taunt'),'taunt staging-only retained');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
