const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["etCeiling","batch1237HTML()","cy-etceiling-copy","ET CEILING","loop v1237"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1237')&&idx.includes('cycles.js?v=1237')&&cy.includes('version:1237')&&sw.includes('cycles.js?v=1237'),'v1237 everywhere');
ok(cy.includes('batch1213HTML()+batch1225HTML()+batch1237HTML()'),'batches wired');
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
ok(cardEl&&cardEl.innerHTML.includes('ET CEILING')&&cardEl.innerHTML.includes('FRESH LEGS')&&cardEl.innerHTML.includes('Slowest winning ET'),'v1237 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping still holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1189HTML()+batch1177HTML()+batch1165HTML()'),'declutter fold wired');
ok(cy.includes('BREAK THE CEILING'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
