const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["decimalLuck","batch1729HTML()","cy-decimalluck-copy","DECIMAL LUCK","loop v1729"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1729')&&idx.includes('cycles.js?v=1729')&&cy.includes('version:1729')&&sw.includes('cycles.js?v=1729'),'v1729 everywhere');
ok(cy.includes('batch1693HTML()+batch1705HTML()+batch1717HTML()+batch1729HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[[120,12.20],[121,12.35],[119.5,12.45],[122,12.10],[110,12.70],[108,12.85],[112,12.60],[109,12.90]].map((a,n)=>({car:'<b>Supra</b>',et:a[1],mph:a[0],win:n%3!==2,rival:['Mia','Dex','Ricky'][n%3],ts:new Date(2026,10,[3,5,9,12,18,20,24,27][n],10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("DECIMAL LUCK")&&cardEl.innerHTML.includes("MONTH HALF"),'v1729 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch\d+HTML\(\)\+batch\d+HTML/.test(cy),'declutter fold wired');
ok(cy.includes('ROLL THE DECIMAL'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
