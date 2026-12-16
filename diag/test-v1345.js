const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["singleCarDay","batch1345HTML()","cy-singlecarday-copy","SINGLE-CAR DAY","loop v1345"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1345')&&idx.includes('cycles.js?v=1345')&&cy.includes('version:1345')&&sw.includes('cycles.js?v=1345'),'v1345 everywhere');
ok(cy.includes('batch1309HTML()+batch1321HTML()+batch1333HTML()+batch1345HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;const seq=[['<b>Supra</b>',1],['Z',1],['GT-R',0],['<b>Supra</b>',1]];
for(let d=1;d<=4;d++)seq.forEach(([car,win],h)=>{seedLog.push({et:12.9-n*0.01+(n%3)*0.04,mph:112+n,win:!!win,car:(d%2?'<b>Supra</b>':car),rival:n%2?'<i>Rex</i>':'Mia',ts:new Date(2026,11,d,10+h).getTime()});n++;});
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("SINGLE-CAR DAY")&&cardEl.innerHTML.includes("CAR DEBUT")&&cardEl.innerHTML.includes('Single-car days:'),'v1345 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping still holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1297HTML()+batch1285HTML()+batch1273HTML()'),'declutter fold wired');
ok(cy.includes('PICK ONE AND RUN IT'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
