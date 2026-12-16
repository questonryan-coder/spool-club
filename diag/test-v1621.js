const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["trapJump","batch1621HTML()","cy-trapjump-copy","TRAP JUMP","loop v1621"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1621')&&idx.includes('cycles.js?v=1621')&&cy.includes('version:1621')&&sw.includes('cycles.js?v=1621'),'v1621 everywhere');
ok(cy.includes('batch1585HTML()+batch1597HTML()+batch1609HTML()+batch1621HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[110,115,109,114,108,113,107,112,106,111,105,120,110,115].map((mph,n)=>({et:13.6-n*0.03,mph,win:n%3!==2,car:(n===11?'<b>Supra</b>':['Z','GT-R','Supra'][n%3]),rival:['Mia','Dex','Ricky'][n%3],ts:new Date(2026,11,1,10,n).getTime()+n*3600000}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("TRAP JUMP")&&cardEl.innerHTML.includes("CONSECUTIVE RIVAL"),'v1621 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch\d+HTML\(\)\+batch\d+HTML/.test(cy),'declutter fold wired');
ok(cy.includes('FEED THE TOP END'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
