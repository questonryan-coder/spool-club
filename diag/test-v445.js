const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["sessionHTML","winStreakLogHTML","recoveryHTML","batch445HTML()","cy_sess_races","document.hidden","fold_deep","cy-fold","medianTrapHTML","etIqrHTML","trapEffHTML","lastVsAvgHTML","bestWinHTML","toughestHTML","mostCarHTML","clubAgeHTML","monthHTML","toFiftyHTML","etTrend2HTML","trapTrend2HTML","subClub2HTML","trapClubsHTML","themeShareHTML","trainerRatioHTML","clubPointsHTML","dialRecord2HTML","sincePassHTML","varietyHTML","nextMileHTML","batch445HTML()","loop v445","dialTries","ts:Date.now()"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v445')&&idx.includes('cycles.js?v=445')&&cy.includes('version:445')&&sw.includes('cycles.js?v=445'),'v445 everywhere');
ok((cy.match(/details\.cy-fold/g)||[]).length>=3,'fold css+listener');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
