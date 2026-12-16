const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [["lifeStreakHTML","v338 streak"],["carBoardHTML","v339 car PB"],["nemesisHTML","v340 nemesis"],["avgTrapHTML","v341 avg trap"],["formCheckHTML","v342 form"],["weekVolHTML","v343 week"],["busyHTML","v344 busiest"],["racedLookHTML","v345 raced look"],["schoolHTML","v346 school"],["dialSugHTML","v347 dial"],["winMileHTML","v348 wins"],["loop v349","v349 footer"],["batch349HTML()","wired"],["S.life.curStreak","streak tracked"]]) ok(cy.includes(s),m);
ok(sw.includes('spoolclub-v349')&&idx.includes('cycles.js?v=349')&&cy.includes('version:349')&&sw.includes('cycles.js?v=349'),'v349 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
