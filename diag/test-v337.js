const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [["function dayKey","v314 local dates"],["recordLife","v315 lifetime record"],["S.life.byCar","v316 lifetime PBs"],["lifeBest","v317 lifetime best"],["bestTrap","v318 lifetime trap"],["Math.max((S.life&&S.life.races)","v319 lifetime milestones"],["LIFETIME:","v320 lifetime board"],["loop v337","v337 footer"],["Spool Club Clubhouse","v322 aria"],["lifetime \"","v323 export"],["seedLifetime(); var best=lifeBest()","v324 brag lifetime"]]) ok(cy.includes(s),m);
ok(!cy.includes('toISOString().slice(0,10)'),'no UTC day keys');
ok(!cy.includes('+loopHTML()+loop2HTML()'),'old loop clutter removed');
ok(sw.includes('spoolclub-v337')&&idx.includes('cycles.js?v=337')&&cy.includes('version:337'),'v337 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
