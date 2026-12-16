const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["dustyKeys","batch1633HTML()","cy-dustykeys-copy","DUSTY KEYS","loop v1633"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1633')&&idx.includes('cycles.js?v=1633')&&cy.includes('version:1633')&&sw.includes('cycles.js?v=1633'),'v1633 everywhere');
ok(cy.includes('batch1597HTML()+batch1609HTML()+batch1621HTML()+batch1633HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[['<b>Supra</b>',0,13.5],['Z',0,13.4],['<b>Supra</b>',1,13.45],['Z',1,13.35],['<b>Supra</b>',5,13.1],['Z',2,13.3],['Z',6,13.2],['<b>Supra</b>',6,13.25],['Z',7,13.15],['<b>Supra</b>',10,13.05],['Z',11,13.0],['<b>Supra</b>',11,13.12],['Z',12,12.95],['<b>Supra</b>',15,12.9]].map((a,n)=>({car:a[0],et:a[2],mph:112+n,win:n%3!==2,rival:['Mia','Dex','Ricky'][n%3],ts:new Date(2026,10,1,10,0).getTime()+a[1]*86400000+n*3600000}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("DUSTY KEYS")&&cardEl.innerHTML.includes("TRAP JUMP"),'v1633 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch\d+HTML\(\)\+batch\d+HTML/.test(cy),'declutter fold wired');
ok(cy.includes('TURN THE KEY'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
