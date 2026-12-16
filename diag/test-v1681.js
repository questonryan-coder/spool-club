const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["weekendSplit","batch1681HTML()","cy-weekendsplit-copy","WEEKEND SPLIT","loop v1681"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1681')&&idx.includes('cycles.js?v=1681')&&cy.includes('version:1681')&&sw.includes('cycles.js?v=1681'),'v1681 everywhere');
ok(cy.includes('batch1645HTML()+batch1657HTML()+batch1669HTML()+batch1681HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[[115,13.1],[115.5,13.2],[114.5,13.0],[115.2,12.9],[110,13.6],[120,12.8],[108,13.8],[122,12.7]].map((a,n)=>({car:'<b>Supra</b>',et:a[1],mph:a[0],win:n%3!==2,rival:['Mia','Dex','Ricky'][n%3],ts:new Date(2026,10,[7,8,14,15,9,10,11,12][n],10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("WEEKEND SPLIT")&&cardEl.innerHTML.includes("QUICK TURN"),'v1681 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch\d+HTML\(\)\+batch\d+HTML/.test(cy),'declutter fold wired');
ok(cy.includes('RACE THE WEEKEND'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
