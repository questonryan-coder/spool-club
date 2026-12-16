const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [["medianHTML","v362"],["lifeWinHTML","v363"],["trapCarHTML","v364"],["ownHTML","v365"],["favCarHTML","v366"],["trendHTML","v367"],["trapSpreadHTML","v368"],["weakSchoolHTML","v369"],["rtGradeHTML","v370"],["dayStreakHTML","v371"],["raceMileHTML","v372"],["batch373HTML()","v373 wired"],["winPaceHTML","v374"],["fastLossHTML","v375"],["rivalVarHTML","v376"],["garageBreadthHTML","v377"],["consGradeHTML","v378"],["streakChaseHTML","v379"],["voteTotalHTML","v380"],["doubleHTML","v381"],["logStreakHTML","v382"],["subAvgHTML","v383"],["club120HTML","v384"],["batch385HTML()","v385 wired"],["loop v385","loop"]]) ok(cy.includes(s),m);
ok(sw.includes('spoolclub-v385')&&idx.includes('cycles.js?v=385')&&cy.includes('version:385')&&sw.includes('cycles.js?v=385'),'v385 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
