const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ['THREE-QUARTER SLIP','threeQuarterSlip','CLOSE THE LAST QUARTER','batch2617HTML']) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v2617')&&idx.includes('cycles.js?v=2617')&&cy.includes('version:2617')&&sw.includes('cycles.js?v=2617'),'v2617 everywhere');
ok(cy.includes('batch2581HTML()+batch2593HTML()+batch2605HTML()+batch2617HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[
 {car:'Supra',et:13.50,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,1,8,0).getTime()},
 {car:'Supra',et:13.60,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,1,9,0).getTime()},
 {car:'<b>Skyline</b>',et:12.49,mph:118,win:true,rival:'Mia',ts:new Date(2026,11,1,10,0).getTime()},
 {car:'Supra',et:13.80,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,1,11,0).getTime()},
 {car:'Supra',et:13.50,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,2,8,0).getTime()},
 {car:'Supra',et:13.60,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,2,9,0).getTime()},
 {car:'Supra',et:12.60,mph:118,win:true,rival:'Mia',ts:new Date(2026,11,2,10,0).getTime()},
 {car:'Supra',et:13.80,mph:110,win:false,rival:'Mia',ts:new Date(2026,11,2,11,0).getTime()},];
for(let n=0;n<6;n++)seedLog.push({car:'Supra',et:13.90-n*0.11,mph:100+n*3,win:n%3===0,rival:'Mia',ts:new Date(2026,11,5+n,9,0).getTime()});
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('THREE-QUARTER SLIP')&&cardEl.innerHTML.includes('QUARTER SLIP'),'v2617 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch2569HTML\(\)/.test(cy),'declutter fold wired');
ok(cy.includes('cy-threequarterslip-race'),'race jump wired');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)')&&idx.includes('cvDecode(pick)'),'art decode gate at staging');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback deleted');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
