// v238 dial-in
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes('SHIFT SCHOOL')&&cy.includes('PERFECT SHIFT'),'shift school');
ok(cy.includes('CREW GARAGE'),'crew kept');
ok(cy.includes('DIAL-IN CHALLENGE'),'dial-in kept');
ok(cy.includes('diff<=0.05')&&cy.includes('diff<=0.15'),'grading bands');
ok(cy.includes('!STORE&&window.__spoolCoins'),'store no coin bonus');
ok(cy.includes('__cyHooked'),'finish wrapped once');
ok(cy.includes('TREE TRAINER'),'v235 kept');
ok(sw.includes('spoolclub-v238')&&idx.includes('cycles.js?v=238')&&!idx.includes('?v=235'),'v238 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){ if(/ld\+json/.test(m[1]))continue; try{new vm.Script(m[2])}catch(e){bad++} }
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){ try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++} }
ok(bad===0,'syntax clean');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
