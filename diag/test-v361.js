const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [["carWinHTML","v350"],["evenHTML","v351"],["bandHTML","v352"],["powerHTML","v353"],["raceDaysHTML","v354"],["avgDayHTML","v355"],["themeTryHTML","v356"],["pledge2HTML","v357"],["loudHTML","v358"],["barrierHTML","v359"],["circleHTML","v360"],["loop v361","v361"],["batch361HTML()","wired"]]) ok(cy.includes(s),m);
ok(sw.includes('spoolclub-v361')&&idx.includes('cycles.js?v=361')&&cy.includes('version:361')&&sw.includes('cycles.js?v=361'),'v361 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
