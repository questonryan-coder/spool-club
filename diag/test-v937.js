const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["restRust","batch937HTML()","cy-rest-copy","REST &amp; RUST","loop v937"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v937')&&idx.includes('cycles.js?v=937')&&cy.includes('version:937')&&sw.includes('cycles.js?v=937'),'v937 everywhere');
ok(cy.includes('batch925HTML()+batch937HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const DAY=86400000;
const store={spoolclub_cycles_v1:JSON.stringify({passLog:[{et:12.5,mph:118,win:true,car:'<b>Supra</b>',rival:'Fresh Rival',ts:Date.now()},{et:12.7,mph:117,win:true,car:'<b>Supra</b>',rival:'Old Rival',ts:Date.now()-3600000},{et:13.4,mph:125,win:false,car:'TopEnd',rival:'<i>Old Rival</i>',ts:Date.now()-2*3600000},{et:13.1,mph:112,win:true,car:'<b>Supra</b>',rival:'Fresh Rival',ts:Date.now()-7*DAY},{et:13.8,mph:110,win:false,car:'TopEnd',rival:'Fresh Rival',ts:Date.now()-7*DAY-3600000},{et:13.9,mph:109,win:false,car:'TopEnd',rival:'Fresh Rival',ts:Date.now()-8*DAY}],rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('REST &amp; RUST')&&cardEl.innerHTML.includes('days off')&&cardEl.innerHTML.includes('TRAP LADDER'),'v937 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping still holds');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
