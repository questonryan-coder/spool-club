const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes('PERSONAL BESTS')&&cy.includes('pbHTML'),'v251 pb');
ok(cy.includes('FIGHT CARD')&&cy.includes('tonightHTML'),'v252 tonight');
ok(cy.includes('BRAG SLIP')&&cy.includes('bragText'),'v253 brag');
ok(cy.includes('PASS LOG')&&cy.includes('GARAGE GOALS')&&cy.includes('THEME GARAGE'),'prior kept');
ok(sw.includes('spoolclub-v253')&&idx.includes('cycles.js?v=253')&&!idx.includes('?v=247'),'v253 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
