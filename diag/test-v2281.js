const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ['HALF TRAP TWIN','halfTrapTwin','SAME HALF-YEAR, SAME SPEED','batch2281HTML']) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v2281')&&idx.includes('cycles.js?v=2281')&&cy.includes('version:2281')&&sw.includes('cycles.js?v=2281'),'v2281 everywhere');
ok(cy.includes('batch2245HTML()+batch2257HTML()+batch2269HTML()+batch2281HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
// two days x19 passes: nineteenth passes are best, car needs escaping
const seedLog=[];
for(let d=0;d<2;d++)for(let n=0;n<19;n++){const nineteenth=n===18;
 seedLog.push({car:nineteenth?'<b>Skyline</b>':'Supra',et:nineteenth?12.50+d*0.01:13.40-n*0.05,mph:115+n,win:nineteenth||n%3===0,rival:'Mia',ts:new Date(2026,10,2+d,8,0).getTime()+n*1800000});}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('HALF TRAP TWIN')&&cardEl.innerHTML.includes('HALF TWIN'),'v2281 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch2233HTML\(\)/.test(cy),'declutter fold wired');
ok(cy.includes('cy-halftraptwin-race'),'race jump wired');
ok((cy.match(/id="cy-halftraptwin-copy"/g)||[]).length===1,'no dup nineteenth ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)')&&idx.includes('cvDecode(pick)'),'art decode gate at staging');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback deleted');
ok(idx.includes('silhouette, never a rectangle'),'silhouette fallback present');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
