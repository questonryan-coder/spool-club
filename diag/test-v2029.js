const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["ninthSlip","batch2029HTML()","cy-ninthslip-copy","NINTH SLIP","loop v2029"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v2029')&&idx.includes('cycles.js?v=2029')&&cy.includes('version:2029')&&sw.includes('cycles.js?v=2029'),'v2029 everywhere');
ok(cy.includes('batch1993HTML()+batch2005HTML()+batch2017HTML()+batch2029HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[];for(let d=0;d<2;d++)for(let i=0;i<9;i++)seq.push([i===8?(d?12.60:12.50):13.40-i*0.05,115+i,i%2===0,i===8?'<b>Skyline</b>':'Supra','Mia',d,i]);
const seedLog=seq.map(a=>({car:a[3],et:a[0],mph:a[1],win:a[2],rival:a[4],ts:new Date(2026,10,3+a[5],10+a[6],0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("NINTH SLIP")&&cardEl.innerHTML.includes("DAY TWIN"),'v2029 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1981HTML\(\)\+batch1969HTML/.test(cy),'declutter fold wired');
ok(cy.includes('RUN PASS NINE'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
