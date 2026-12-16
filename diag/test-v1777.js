const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["bracketBreaker","batch1777HTML()","cy-bracketbreaker-copy","BRACKET BREAKER","loop v1777"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1777')&&idx.includes('cycles.js?v=1777')&&cy.includes('version:1777')&&sw.includes('cycles.js?v=1777'),'v1777 everywhere');
ok(cy.includes('batch1741HTML()+batch1753HTML()+batch1765HTML()+batch1777HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seq=[[13.40,true],[13.20,false],[12.95,true],[13.05,true],[12.80,false],[11.98,true],[12.10,true],[11.85,false],[10.99,true]];
const seedLog=seq.map((a,n)=>({car:'<b>Supra</b>',et:a[0],mph:115,win:a[1],rival:['Mia','Dex','Ricky'][n%3],ts:new Date(2026,10,3+n,10,0).getTime()}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("BRACKET BREAKER")&&cardEl.innerHTML.includes("RUBBER MATCH"),'v1777 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1729HTML\(\)\+batch1717HTML/.test(cy),'declutter fold wired');
ok(cy.includes('CRACK THE NEXT SECOND'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
