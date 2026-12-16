// v235 tree trainer
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),
 sw=fs.readFileSync('sw.js','utf8'),cs=fs.readFileSync('cloudsave.js','utf8');
ok(cy.includes('TREE TRAINER')&&cy.includes('RED LIGHT'),'tree trainer + red light');
ok(cy.includes('bestRT')&&cy.includes('PRO TREE'),'best RT kept');
ok(cy.includes('cy-bulb')&&cy.includes('GREEN! GO'),'bulbs + green');
ok(cs.includes('spoolclub_cycles_v1'),'cloud save key');
ok(sw.includes('spoolclub-v235')&&idx.includes('cycles.js?v=235')&&!idx.includes('?v=234'),'v235 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){ if(/ld\+json/.test(m[1]))continue; try{new vm.Script(m[2])}catch(e){bad++} }
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js','cloudsave.js']){ try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)} }
ok(bad===0,'syntax clean');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
