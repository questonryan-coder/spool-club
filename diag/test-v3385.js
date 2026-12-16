const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8');
ok(sw.includes('spoolclub-v3385')&&idx.includes('cycles.js?v=3385')&&cy.includes('version:3385'),'v3385 everywhere');
ok(!/3373/.test(idx+cy+sw),'no stale v3373');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
ok(rf.includes('body.race-fs .sec{content-visibility:visible!important'),'popout: sec content-visibility visible (embed thin-line fix)');
ok(rf.includes('grid-template-rows:minmax(min(42dvh,320px),1fr)'),'popout scene row floor');
ok(rf.includes('min-height:min(42dvh,320px)!important; /* v3385 popout scene min-height'),'popout scene min-height floor');
ok(idx.includes('body.race-live.orbital-flyby #sky{display:block'),'sky strip flyby-only');
ok(idx.includes('toast above cabinet deck'),'toast above deck');
ok(idx.includes('body.race-live #spool-tut{display:none'),'tutorial hidden in race');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell syncs script versions');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
