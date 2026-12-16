const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["sandwichRival","batch1837HTML()","cy-sandwichrival-copy","SANDWICH RIVAL","loop v1837"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1837')&&idx.includes('cycles.js?v=1837')&&cy.includes('version:1837')&&sw.includes('cycles.js?v=1837'),'v1837 everywhere');
ok(cy.includes('batch1801HTML()+batch1813HTML()+batch1825HTML()+batch1837HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[[13.40,true,'Supra',115.0],[13.10,false,'Nissan Z',118.0],[13.42,true,'<b>Skyline</b>',115.3],[12.90,false,'Supra',121.0],[13.12,true,'Nissan Z',115.1],[12.70,false,'<b>Skyline</b>',124.0],[12.92,true,'Supra',118.2],[12.50,false,'Nissan Z',127.0],[12.72,true,'<b>Skyline</b>',121.2],[12.30,false,'Supra',130.0]];
const seedLog=seq.map((a,n)=>({car:a[2],et:a[0],mph:a[3],win:a[1],rival:['Mia','Dex','Mia','Ricky','Mia','Dex','Ricky','Mia','Dex','Mia'][n],ts:new Date(2026,10,3+n,10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("SANDWICH RIVAL")&&cardEl.innerHTML.includes("FIRST BLOOD"),'v1837 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1789HTML\(\)\+batch1777HTML/.test(cy),'declutter fold wired');
ok(cy.includes('BACK FOR SECONDS'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
