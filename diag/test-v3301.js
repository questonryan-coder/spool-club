const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),
panel=fs.readFileSync('panel.js','utf8'),attract=fs.readFileSync('attract.js','utf8');
ok(sw.includes('spoolclub-v3301')&&idx.includes('cycles.js?v=3301')&&cy.includes('version:3301'),'v3301 everywhere');
ok(!/3289/.test(idx+cy+sw),'no stale v3289');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
/* control deck */
ok(panel.includes('race-live')&&panel.includes('getElementById("drag-body")||document'),'SELECT scoped to race deck while racing');
ok(panel.includes('version:3301'),'panel version current');
ok(panel.includes('@media(max-width:520px){.cab-lab'),'phone deck labels fit');
ok((panel.match(/unit\("cab-/g)||[]).length===4&&panel.includes('"SELECT"')&&panel.includes('"UP / DOWN"')&&panel.includes('"SHIFT"')&&panel.includes('"NITROUS"'),'exactly the 4 cabinet buttons');
/* attract */
ok(attract.includes('screenBlocked')&&attract.includes('car-modal')&&attract.includes('data-arcade-screen")==="shop"'),'attract blocked by modal/shop');
ok(attract.includes('preload next matchup only')&&!attract.includes('CARD.forEach(function(m){ var a=byId'),'attract preloads next matchup only');
ok(attract.includes('TAP TO RACE'),'attract tap to race intact');
/* phone fit */
ok(idx.includes('v3301 race screen phone fit')&&idx.includes('min-height:44dvh'),'portrait strip fits first screen');
ok(idx.indexOf('id="screen-race"')<idx.indexOf('id="jumpbar"'),'race above mode deck');
/* performance: sw shell matches index script queries exactly */
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const missing=srcs.filter(s=>!sw.includes('./'+s));
ok(missing.length===0,'sw shell syncs all script versions'+(missing.length?': '+missing.join(','):''));
ok(!idx.includes('class="heroart"')&&!sw.includes('art/hero.jpg'),'no hidden hero download/precache');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)'),'art gate intact');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
