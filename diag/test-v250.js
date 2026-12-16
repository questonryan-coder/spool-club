const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes("COACH")&&cy.includes('coachHTML'),'v248 coach');
ok(cy.includes('CALLOUT BOARD')&&cy.includes('calloutsWon')&&cy.includes('__cyCallHooked'),'v249 callout');
ok(cy.includes('SEASON LADDER')&&cy.includes('TURBO KING'),'v250 ladder');
ok(cy.includes('PASS LOG')&&cy.includes('GARAGE GOALS')&&cy.includes('THEME GARAGE'),'prior kept');
ok(sw.includes('spoolclub-v250')&&idx.includes('cycles.js?v=250')&&!idx.includes('?v=247'),'v250 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
