const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["fourthSlip","batch1909HTML()","cy-fourthslip-copy","FOURTH SLIP","loop v1909"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1909')&&idx.includes('cycles.js?v=1909')&&cy.includes('version:1909')&&sw.includes('cycles.js?v=1909'),'v1909 everywhere');
ok(cy.includes('batch1873HTML()+batch1885HTML()+batch1897HTML()+batch1909HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[[13.40,true,'Supra',115.0],[13.10,false,'Nissan Z',118.0],[13.42,true,'Supra',115.3],[12.50,true,'<b>Skyline</b>',124.0],[13.12,true,'Nissan Z',115.1],[12.90,false,'Supra',121.0],[12.92,true,'Supra',115.2],[12.52,true,'<b>Skyline</b>',115.5],[12.72,false,'Nissan Z',121.2],[12.30,false,'Supra',130.0],[13.00,true,'Nissan Z',119.0],[12.60,true,'Supra',122.0]];
const seedLog=seq.map((a,n)=>({car:a[2],et:a[0],mph:a[3],win:a[1],rival:['Mia','Dex','Mia','Ricky'][n%4],ts:new Date(2026,10,3+Math.floor(n/4),10+(n%4),0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("FOURTH SLIP")&&cardEl.innerHTML.includes("ET TWIN"),'v1909 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1861HTML\(\)\+batch1849HTML/.test(cy),'declutter fold wired');
ok(cy.includes('RUN PASS FOUR'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
