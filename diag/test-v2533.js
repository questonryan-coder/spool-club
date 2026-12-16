const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ['THIRTIETH SLIP','thirtiethSlip','RUN PASS THIRTY','batch2533HTML']) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v2533')&&idx.includes('cycles.js?v=2533')&&cy.includes('version:2533')&&sw.includes('cycles.js?v=2533'),'v2533 everywhere');
ok(cy.includes('batch2497HTML()+batch2509HTML()+batch2521HTML()+batch2533HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];
for(let d=0;d<2;d++)for(let n=0;n<30;n++){const twentyfifth=n===29;
 seedLog.push({car:twentyfifth?'<b>Skyline</b>':'Supra',et:twentyfifth?12.50:13.40-n*0.05,mph:115+n,win:twentyfifth||n%3===0,rival:'Mia',ts:new Date(2026,10,2+d*7,8,0).getTime()+n*1800000});}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('THIRTIETH SLIP')&&cardEl.innerHTML.includes('SECOND TRAP TWIN'),'v2533 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch2485HTML\(\)/.test(cy),'declutter fold wired');
ok(cy.includes('cy-thirtiethslip-race'),'race jump wired');
ok((cy.match(/id="cy-twentyninthslip-copy"/g)||[]).length===1&&(cy.match(/id="cy-eighteenthslip-copy"/g)||[]).length===1&&(cy.match(/id="cy-halftwin-copy"/g)||[]).length===1,'no dup season ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)')&&idx.includes('cvDecode(pick)'),'art decode gate at staging');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback deleted');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
