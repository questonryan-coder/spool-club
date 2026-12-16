const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["closingKick","batch1153HTML()","cy-closing-copy","CLOSING KICK","loop v1153"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1153')&&idx.includes('cycles.js?v=1153')&&cy.includes('version:1153')&&sw.includes('cycles.js?v=1153'),'v1153 everywhere');
ok(cy.includes('batch1141HTML()+batch1153HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const DAY=86400000;
const seedDays=[[5,2],[4,4],[3,1],[2,5]];let pi=0;const seedLog=[];for(const [d,n] of seedDays)for(let i=0;i<n;i++){seedLog.push({et:12.4+pi*0.04,mph:112+pi,win:pi%2===0,car:pi%3!==0?'<b>Supra</b>':'Z',rival:pi%2?'Rival':'Other',ts:Date.now()-d*DAY+i*3600000});pi++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('CLOSING KICK')&&cardEl.innerHTML.includes('SECOND-CAR EDGE')&&cardEl.innerHTML.includes('Above your median trap'),'v1153 painted');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1093HTML()+batch1105HTML()+batch1069HTML()'),'declutter fold wired');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping still holds');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
