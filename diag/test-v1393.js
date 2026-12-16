const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["rivalVariety","batch1393HTML()","cy-rivalvariety-copy","RIVAL VARIETY","loop v1393"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1393')&&idx.includes('cycles.js?v=1393')&&cy.includes('version:1393')&&sw.includes('cycles.js?v=1393'),'v1393 everywhere');
ok(cy.includes('batch1357HTML()+batch1369HTML()+batch1381HTML()+batch1393HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;
for(const d of [1,2,4,5,7,8,10,11]) for(let h=0;h<3;h++){seedLog.push({et:12.9-n*0.01+(n%3)*0.04,mph:112+n,win:n%3!==2,car:'<b>Supra</b>',rival:(d%2?['Mia','<i>Rex</i>','Ana'][h]:'<i>Rex</i>'),ts:new Date(2026,11,d,10+h).getTime()});n++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("RIVAL VARIETY")&&cardEl.innerHTML.includes("LAYOFF RETURN"),'v1393 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping still holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1345HTML()+batch1333HTML()'),'declutter fold wired');
ok(cy.includes('WORK THE FIELD'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
