const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["staleRows","staleText","staleHTML","batch745HTML()","cy-stale-copy","cy-stale-race","STALE GRUDGES","loop v745"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v745')&&idx.includes('cycles.js?v=745')&&cy.includes('version:745')&&sw.includes('cycles.js?v=745'),'v745 everywhere');
ok(cy.includes('batch721HTML()+batch733HTML()+batch745HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const DAY=86400000;
const store={spoolclub_cycles_v1:JSON.stringify({passLog:[{et:12.5,mph:118,win:true,car:'<b>Supra</b>',rival:'Fresh Rival',ts:Date.now()},{et:12.9,mph:115,win:false,car:'Supra',rival:'<i>Old Rival</i>',ts:Date.now()-9*DAY},{et:13.1,mph:112,win:true,car:'<b>Supra</b>',rival:'<i>Old Rival</i>',ts:Date.now()-12*DAY}],rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('STALE GRUDGES')&&cardEl.innerHTML.includes('Coldest grudge')&&cardEl.innerHTML.includes('9 days')&&cardEl.innerHTML.includes('&lt;i&gt;Old Rival&lt;/i&gt;'),'v745 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping still holds');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
