const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["clockRows","clockText","clockHTML","batch733HTML()","cy-clock-copy","cy-clock-race","CLOCK SPLITS","loop v733"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v733')&&idx.includes('cycles.js?v=733')&&cy.includes('version:733')&&sw.includes('cycles.js?v=733'),'v733 everywhere');
ok(cy.includes('batch709HTML()+batch721HTML()+batch733HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
function at(h){const d=new Date();d.setHours(h,30,0,0);return d.getTime()}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:[{et:12.5,mph:118,win:true,car:'<b>Supra</b>',rival:'Z',ts:at(19)},{et:12.9,mph:115,win:true,car:'Supra',rival:'Z',ts:at(20)},{et:13.1,mph:112,win:false,car:'<b>Supra</b>',rival:'Z',ts:at(8)}],rivalry:{Z:{w:2,l:1}}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('CLOCK SPLITS')&&cardEl.innerHTML.includes('Prime time')&&cardEl.innerHTML.includes('EVENING')&&cardEl.innerHTML.includes('100%'),'v733 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping still holds');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
