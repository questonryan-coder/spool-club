const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["fifthSlip","batch1933HTML()","cy-fifthslip-copy","FIFTH SLIP","loop v1933"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1933')&&idx.includes('cycles.js?v=1933')&&cy.includes('version:1933')&&sw.includes('cycles.js?v=1933'),'v1933 everywhere');
ok(cy.includes('batch1897HTML()+batch1909HTML()+batch1921HTML()+batch1933HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[];for(let d=0;d<3;d++)for(let i=0;i<5;i++)seq.push([13.5-i*0.1-d*0.05,i%2===0,i===4&&d===2?'<b>Skyline</b>':'Supra',115+i]);
const seedLog=seq.map((a,n)=>({car:a[2],et:a[0],mph:a[3],win:a[1],rival:'Mia',ts:new Date(2026,10,3+Math.floor(n/5),10,n%5).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("FIFTH SLIP")&&cardEl.innerHTML.includes("RIVAL TWIN"),'v1933 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1885HTML\(\)\+batch1873HTML/.test(cy),'declutter fold wired');
ok(cy.includes('RUN PASS FIVE'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
