const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["etRangeHTML","trapAvgHTML","winCarHTML","lossStreakHTML","pbGapHTML","rivalCountHTML","themeFavRaceHTML","schoolTotalHTML","dialGapHTML","bestDayHTML","weekendHTML","subClubHTML","trap150HTML","winLossEtHTML","beatenBestHTML","slowestWinHTML","voteMarginHTML","lifeStreakBestHTML","curStreakHTML","trainerGradesHTML","racePaceWeekHTML","pbTrapGapHTML","calloutRecordHTML","batch409HTML()","loop v409"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v409')&&idx.includes('cycles.js?v=409')&&cy.includes('version:409')&&sw.includes('cycles.js?v=409'),'v409 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
