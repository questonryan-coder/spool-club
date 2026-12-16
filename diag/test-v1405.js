const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["sameRivalStreak","batch1405HTML()","cy-samerival-copy","SAME-RIVAL STREAK","loop v1405"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1405')&&idx.includes('cycles.js?v=1405')&&cy.includes('version:1405')&&sw.includes('cycles.js?v=1405'),'v1405 everywhere');
ok(cy.includes('batch1369HTML()+batch1381HTML()+batch1393HTML()+batch1405HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;
for(const [rival,count] of [['<i>Rex</i>',4],['Mia',2],['<i>Rex</i>',3],['Ana',2],['Mia',3]]) for(let h=0;h<count;h++){seedLog.push({et:12.9-n*0.01+(n%3)*0.04,mph:112+n,win:n%3!==2,car:'Supra',rival,ts:new Date(2026,11,1+n,10).getTime()});n++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("SAME-RIVAL STREAK")&&cardEl.innerHTML.includes("RIVAL VARIETY"),'v1405 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1357HTML()+batch1345HTML()'),'declutter fold wired');
ok(cy.includes('STAY ON THEM'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
