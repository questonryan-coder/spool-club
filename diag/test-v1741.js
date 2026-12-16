const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["nemesisTax","batch1741HTML()","cy-nemesistax-copy","NEMESIS TAX","loop v1741"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1741')&&idx.includes('cycles.js?v=1741')&&cy.includes('version:1741')&&sw.includes('cycles.js?v=1741'),'v1741 everywhere');
ok(cy.includes('batch1705HTML()+batch1717HTML()+batch1729HTML()+batch1741HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[['<b>Mia</b>',12.90,false],['<b>Mia</b>',12.85,false],['<b>Mia</b>',12.70,true],['<b>Mia</b>',12.95,false],['Dex',12.20,true],['Dex',12.35,true],['Dex',12.60,false],['Ricky',12.10,true],['Ricky',12.45,true],['Ricky',12.80,false]].map((a,n)=>({car:'Supra',et:a[1],mph:115,win:a[2],rival:a[0],ts:new Date(2026,10,3+n,10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("NEMESIS TAX")&&cardEl.innerHTML.includes("DECIMAL LUCK"),'v1741 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Mia&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1693HTML\(\)\+batch1681HTML/.test(cy),'declutter fold wired');
ok(cy.includes('FACE THE NEMESIS'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
