const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["raceNightHTML","planDial","planWeakSchool","planRevenge","planCar","raceNightText","batch589HTML()","cy-plan-arm","cy-plan-race","loop v589"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v589')&&idx.includes('cycles.js?v=589')&&cy.includes('version:589')&&sw.includes('cycles.js?v=589'),'v589 everywhere');
ok(cy.includes('batch577HTML()+batch589HTML()'),'planner+readiness wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const store={spoolclub_cycles_v1:JSON.stringify({passLog:[{et:12.5,mph:118,win:true,car:'Supra',rival:'Z',ts:Date.now()},{et:12.9,mph:115,win:false,car:'Supra',rival:'Z',ts:Date.now()},{et:13.1,mph:112,win:false,car:'Supra',rival:'Z',ts:Date.now()}],rivalry:{Z:{w:1,l:2}},shiftPlays:4,shiftHits:1})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('CONSISTENCY COACH')&&cardEl.innerHTML.includes('COPY SCOUT REPORT')&&cardEl.innerHTML.includes('Rival scout'),'v589 painted');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
