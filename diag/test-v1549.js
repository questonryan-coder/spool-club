const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["photoFinish","batch1549HTML()","cy-photofinish-copy","TIGHT BAND","loop v1549"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1549')&&idx.includes('cycles.js?v=1549')&&cy.includes('version:1549')&&sw.includes('cycles.js?v=1549'),'v1549 everywhere');
ok(cy.includes('batch1513HTML()+batch1525HTML()+batch1537HTML()+batch1549HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;
const ets=[12.86,12.88,12.90,12.91,12.93,12.89,12.40,13.40,12.30,13.60,12.50,13.30];
for(const et of ets){seedLog.push({et:et,mph:112+n,win:n%3!==2,car:(et===12.86?'<b>Supra</b>':['Z','GT-R','Supra'][n%3]),rival:'Mia',ts:new Date(2026,11,1+(n%4),9+n,15).getTime()});n++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("TIGHT BAND")&&cardEl.innerHTML.includes("STAIRCASE DAY"),'v1549 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1501HTML()+batch1489HTML()'),'declutter fold wired');
ok(cy.includes('WIN THE FRAME'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
