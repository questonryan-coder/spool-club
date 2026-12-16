const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8'),cs=fs.readFileSync('cloudsave.js','utf8'),xb=fs.readFileSync('xbox.js','utf8');
ok(sw.includes('spoolclub-v3397')&&idx.includes('cycles.js?v=3397')&&cy.includes('version:3397'),'v3397 everywhere');
ok(!/3385/.test(idx+cy+sw),'no stale v3385');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','xbox.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
ok(rf.includes('content-visibility:visible!important')&&rf.includes('minmax(min(42dvh,320px),1fr)'),'popout sizing fix retained');
ok(!idx.includes('g.filter="grayscale'),'no per-frame canvas filter in race draw');
ok((idx.match(/barn dim via alpha/g)||[]).length===2,'barn alpha dim side+rear');
ok(cs.includes('no snapshot/JSON churn mid-race'),'cloud sync pauses in race');
ok(xb.includes('achievement sweep pauses mid-race'),'xbox sweep pauses in race');
ok(idx.includes('cloudsave.js?v=3397')&&sw.includes("endsWith('/cloudsave.js')"),'cloudsave versioned + network-first');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell syncs script versions');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('body.race-live.orbital-flyby #sky'),'sky flyby-only retained');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
