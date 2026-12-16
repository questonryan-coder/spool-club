const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ['THIRTY-EIGHT SLIP','thirtyEightSlip','RUN THE THIRTY-EIGHT','batch3133HTML']) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v3133')&&idx.includes('cycles.js?v=3133')&&cy.includes('version:3133')&&sw.includes('cycles.js?v=3133'),'v3133 everywhere');
ok(cy.includes('batch3097HTML()+batch3109HTML()+batch3121HTML()+batch3133HTML()+'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[],HIT=[38];
for(let d=0;d<2;d++)for(let j=0;j<39;j++){const p=j+1,hit=HIT.includes(p);seedLog.push({car:(d===0&&p===HIT[0])?'<b>Skyline</b>':'Supra',et:(d===0&&p===HIT[0])?11.50:(hit?12.2:13.9-((j+d)%5)*0.2),mph:110+j,win:hit?true:(j%3===0),rival:'Mia',ts:new Date(2026,11,1+d,8,0).getTime()+j*1800000});}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('THIRTY-EIGHT SLIP')&&cardEl.innerHTML.includes('THIRTY-TWO SLIP'),'v3133 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch3085HTML\(\)/.test(cy),'declutter fold wired');
ok(cy.includes('cy-thirtyeightslip-race')&&cy.includes('var txt=thirtyEightSlipText()')&&cy.includes('var txt=thirtySevenSlipText()'),'race+copy wired');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)')&&idx.includes('cvDecode(pick)'),'art decode gate at staging');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback deleted');
ok((cy.match(/slice\(0,120\)/g)||[]).length===3&&!cy.includes('last 60')&&cy.includes('last 120'),'pass log deepened to 120');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
