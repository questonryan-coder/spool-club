const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [['REACTION LAB','v290'],['WIN RATE','v291'],['RIVAL SCOUT','v292'],['ET SPREAD','v293'],['TRAP TREND','v294'],['GARAGE ROTATION','v295'],['NIGHT OWL','v296'],['COMEBACKS','v297'],['BEST LOGGED PASS','v298'],['CLUB PLEDGE','v299'],['THREE HUNDRED','v300'],['loop v301','v301']]) ok(cy.includes(s),m+' '+s);
ok(cy.includes('esc(top)')&&cy.includes('esc(b.car)'),'scout/best escaped');
ok(cy.includes('loop v289'),'prior kept');
ok(sw.includes('spoolclub-v301')&&idx.includes('cycles.js?v=301')&&cy.includes('version:301'),'v301 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
