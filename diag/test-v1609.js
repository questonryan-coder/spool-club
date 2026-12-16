const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["consecutiveRival","batch1609HTML()","cy-consecutiverival-copy","CONSECUTIVE RIVAL","loop v1609"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1609')&&idx.includes('cycles.js?v=1609')&&cy.includes('version:1609')&&sw.includes('cycles.js?v=1609'),'v1609 everywhere');
ok(cy.includes('batch1573HTML()+batch1585HTML()+batch1597HTML()+batch1609HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const ets=[13.5,13.4,13.6,13.3,13.5,13.2,13.4,13.1,13.3,13.35,13.25,13.45,13.15,13.5];
const seedLog=ets.map((et,n)=>({et,mph:112+n,win:n%3!==2,car:(n===8?'<b>Supra</b>':['Z','GT-R','Supra'][n%3]),rival:['Mia','Mia','Dex','Dex','Ricky','Ricky','Mia','Dex','Dex','Ricky','Mia','Mia','Dex','Ricky'][n],ts:new Date(2026,11,1+(n%5),10,10+n).getTime()+n*86400000}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("CONSECUTIVE RIVAL")&&cardEl.innerHTML.includes("AFTER THE PB"),'v1609 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1561HTML()+batch1549HTML()'),'declutter fold wired');
ok(cy.includes('SAME LANE AGAIN'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
