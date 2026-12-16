const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["paybackLedger","batch1249HTML()","cy-payback-copy","PAYBACK LEDGER","loop v1249"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1249')&&idx.includes('cycles.js?v=1249')&&cy.includes('version:1249')&&sw.includes('cycles.js?v=1249'),'v1249 everywhere');
ok(cy.includes('batch1225HTML()+batch1237HTML()+batch1249HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];const rivals=['<i>Rex</i>','<i>Rex</i>','Mia','Mia','<i>Rex</i>','<i>Rex</i>','Mia','Mia','<i>Rex</i>','<i>Rex</i>','Mia','Mia','<i>Rex</i>','<i>Rex</i>'];
rivals.forEach((r,i)=>seedLog.push({et:12.4+i*0.04,mph:112+i,win:i%2===0,car:Math.floor(i/4)%2===0?'<b>Supra</b>':'Z',rival:r,ts:new Date(2026,11,12+Math.floor(i/4),12).getTime()+(i%4)*3600000}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('PAYBACK LEDGER')&&cardEl.innerHTML.includes('FRESH LEGS')&&cardEl.innerHTML.includes('Payback chance'),'v1249 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping still holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1201HTML()+batch1189HTML()+batch1177HTML()'),'declutter fold wired');
ok(cy.includes('COLLECT THE PAYBACK'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
