const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["matchupTwin","batch1969HTML()","cy-matchuptwin-copy","MATCHUP TWIN","loop v1969"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1969')&&idx.includes('cycles.js?v=1969')&&cy.includes('version:1969')&&sw.includes('cycles.js?v=1969'),'v1969 everywhere');
ok(cy.includes('batch1933HTML()+batch1945HTML()+batch1957HTML()+batch1969HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[[13.40,true,'Supra','Mia'],[13.10,false,'Nissan Z','Dex'],[13.42,true,'Supra','Mia'],[12.90,false,'Supra','Ricky'],[13.12,true,'Nissan Z','Dex'],[12.50,true,'<b>Skyline</b>','Dex'],[12.92,true,'Supra','Ricky'],[12.52,true,'<b>Skyline</b>','Dex'],[12.72,false,'Nissan Z','Mia'],[12.30,false,'Supra','Mia']];
const seedLog=seq.map((a,n)=>({car:a[2],et:a[0],mph:115+n,win:a[1],rival:a[3],ts:new Date(2026,10,3+n,10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("MATCHUP TWIN")&&cardEl.innerHTML.includes("SIXTH SLIP"),'v1969 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1921HTML\(\)\+batch1909HTML/.test(cy),'declutter fold wired');
ok(cy.includes('SAME MATCHUP, SAME NUMBER'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
