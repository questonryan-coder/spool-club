const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes('CLUBHOUSE')&&cy.includes('data-jump')&&cy.includes('S.compact'),'v254 compact nav');
ok(cy.includes('NITROUS SCHOOL')&&cy.includes('nsHit')&&cy.includes('nitroBest'),'v255 nitrous school');
ok(cy.includes('RACE WEEK')&&cy.includes('raceDays'),'v256 race week');
ok(cy.includes('REMATCH RITUAL')&&cy.includes('cy-rematch'),'v257 rematch');
ok(cy.includes('PREDICTOR')&&cy.includes('predictHTML'),'v258 predictor');
ok(cy.includes('navigator.share')&&cy.includes('cy-share'),'v259 native share');
ok(cy.includes('PINK-SLIP')||cy.includes('THEME GARAGE'),'prior kept');
ok(sw.includes('spoolclub-v259')&&idx.includes('cycles.js?v=259')&&!idx.includes('?v=253'),'v259 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
