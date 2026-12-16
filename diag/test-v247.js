const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes('PASS LOG')&&cy.includes('slice(0,6)')&&cy.includes('BRACKET MACHINE'),'v245 pass log consistency');
ok(cy.includes('RIVALRY METER')&&cy.includes('S.rivalry')&&cy.includes('dead even'),'v246 rivalry');
ok(cy.includes('GARAGE GOALS')&&cy.includes('TURBO KING STATUS')&&cy.includes('goals.length'),'v247 goals');
ok(cy.includes('__cyLogHooked')&&cy.includes('run.counts&&run.et>0'),'finish hook guarded');
ok(cy.includes('CHALLENGE OF THE DAY')&&cy.includes('PINK-SLIP NEON')&&cy.includes('TREE TRAINER'),'prior cycles kept');
ok(sw.includes('spoolclub-v247')&&idx.includes('cycles.js?v=247')&&!idx.includes('?v=244'),'v247 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
