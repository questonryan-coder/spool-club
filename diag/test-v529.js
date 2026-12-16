const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["dailyGoalHTML","etTargetHTML","sessionWLHTML","batch529HTML()","csvText","cy-csv","cy-restore","_backup","hiContrast","cy-hc","textLvl","data-goal","cy-target-set","cy_sess_wins","slice(0,30)","STATE SANITIZE","lastPaint","loop v529","aria-valuenow","batch529HTML","consistencyScoreHTML","trapConsistencyHTML","formDeltaHTML","goalPaceHTML","targetBarHTML","schoolAccuracyHTML","dayStreakHTML","grudgePriorityHTML","comboBestHTML","cy-logq","data-logsort","shiftHits","nitroHits","cy-sesscopy","rtHistoryHTML","weeklyHTML","rotationPickHTML","racePlanText","data-logfilter","cy-motion","reduceMotion","redLights","rtLog","cy_sess_start","batch529HTML","pbChaseHTML","trapClubNextHTML","lastTenHTML","revengeListHTML","variety2HTML","sessionPaceHTML","goalStreakHTML","etPercentileHTML","rtTrendHTML","coachSummaryText","cy-json","cy-coachcopy","cy-logclear","readinessHTML","weeklyHTML","carPBsHTML","carTrapHTML","nextRivalHTML","sessionBestHTML","formSplitHTML","etTrendHTML","mphTrendHTML","consistencyGradeHTML","weeklyText","batch529HTML","cy-weekcopy","cy-sessclear","RACE READINESS","WEEKLY CHALLENGE","storageHTML","keysHelpHTML","goalEtaHTML","pbAgeHTML","closestRivalHTML","winningCarHTML","themeWeekHTML","readinessText","importLogData","batch529HTML","cy-backup","cy-import","cy-readycopy","cy-keyshelp","cy-print","DOWNLOAD BACKUP","IMPORT LOG JSON","calendarHTML","bestDayHTML","activeAvgHTML","logStreakHTML","etClubsHTML","mphClubsHTML","dialAccuracyHTML","calloutRecordHTML","redLightHTML","allStatsText","batch529HTML","cy-allcopy","cy-top","LAST 7 DAYS","COPY ALL STATS"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v529')&&idx.includes('cycles.js?v=529')&&cy.includes('version:529')&&sw.includes('cycles.js?v=529'),'v529 everywhere');
ok(!cy.includes('slice(0,6); recordLife'),'pass log no longer capped at 6');
// functional: sanitize + csv logic extracted sanity via vm on pure snippets
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
ok(bad===0,'syntax clean');
// run cycles.js in stub DOM: corrupt state must not throw, card paints goal/target
const store={spoolclub_cycles_v1:JSON.stringify({passLog:[{et:'x'},{et:12.5,mph:9999,win:1,car:'<b>Supra</b>',rival:'Z',ts:1},{et:99}],rivalry:{Bad:{w:'x',l:1},Good:{w:2,l:1}},raceDays:{bad:-1},life:{races:-3}})};
let cardEl=null;
function el(){return {id:'',children:[],style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},insertBefore(){},scrollIntoView(){}}}
const dragBody=el(); dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global; global.location={search:''}; global.navigator={}; global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),
 createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1}; global.MutationObserver=class{observe(){}};
try{ vm.runInThisContext(cy); ok(true,'cycles runs on corrupt state'); }catch(e){ ok(false,'cycles runs: '+e.message); }
const st=window.__spoolCycles.state();
ok(st.passLog.length===1&&st.passLog[0].mph===400,'sanitize passLog');
ok(!st.rivalry.Bad&&st.rivalry.Good.w===2,'sanitize rivalry');
ok(cardEl&&cardEl.innerHTML.includes('COPY SESSION SUMMARY')&&cardEl.innerHTML.includes('GOAL PACE')&&cardEl.innerHTML.includes('COPY WEEKLY SUMMARY')&&cardEl.innerHTML.includes('DOWNLOAD BACKUP')&&cardEl.innerHTML.includes('IMPORT LOG JSON')&&cardEl.innerHTML.includes('COPY COACH SUMMARY'),'v529 batch painted');
ok(cardEl&&cardEl.innerHTML.includes('DAILY RACE GOAL')&&cardEl.innerHTML.includes('ET TARGET')&&cardEl.innerHTML.includes('COPY RACE PLAN'),'goal+target painted');
ok(cardEl&&!cardEl.innerHTML.includes('<b>Supra</b>'),'car name escaped');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
