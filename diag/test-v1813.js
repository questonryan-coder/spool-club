const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["firstBlood","batch1813HTML()","cy-firstblood-copy","FIRST BLOOD","loop v1813"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1813')&&idx.includes('cycles.js?v=1813')&&cy.includes('version:1813')&&sw.includes('cycles.js?v=1813'),'v1813 everywhere');
ok(cy.includes('batch1777HTML()+batch1789HTML()+batch1801HTML()+batch1813HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[[13.40,false,'<b>Mia</b>'],[13.10,false,'Dex'],[13.42,true,'<b>Mia</b>'],[12.90,true,'Dex'],[13.12,true,'<b>Mia</b>'],[12.70,false,'Ricky'],[12.92,true,'Ricky'],[12.50,true,'Dex'],[12.72,true,'<b>Mia</b>'],[12.30,true,'Ricky']];
const seedLog=seq.map((a,n)=>({car:'Supra',et:a[0],mph:115,win:a[1],rival:a[2],ts:new Date(2026,10,3+n,10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("FIRST BLOOD")&&cardEl.innerHTML.includes("BOOMERANG CAR"),'v1813 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Mia&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1765HTML\(\)\+batch1753HTML/.test(cy),'declutter fold wired');
ok(cy.includes('TAKE ONE BACK'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
