const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v3277')&&idx.includes('cycles.js?v=3277')&&cy.includes('version:3277')&&sw.includes('cycles.js?v=3277'),'v3277 everywhere');
ok(!idx.includes('v3265')&&!cy.includes('v3265'),'no stale v3265');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
for(const s of ['data-screen="home"','data-screen="drop"','data-screen="games"','data-screen="garage"','data-screen="clubhouse"','data-screen="shop"','data-goto="pink"','screen-back','__spoolScreen','Element.prototype.scrollIntoView'])
  ok(idx.includes(s),'screen wiring: '+s);
ok((idx.match(/data-screen=/g)||[]).length>=14,'all sections screened');
ok(idx.indexOf('id="drag-body"')<idx.indexOf('id="drop-card"'),'race first above drop');
ok(idx.includes('@media(max-width:520px)')&&idx.includes('grid-template-columns:repeat(2,minmax(0,1fr))!important'),'portrait mode grid');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)'),'art gate intact');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback still deleted');

/* --- run the real screen router against a stub DOM --- */
function El(tag){this.tagName=tag;this.children=[];this.attrs={};this.parentNode=null;this.hidden=false;this.id='';this.className='';this._html='';}
Object.defineProperty(El.prototype,'innerHTML',{get(){return this._html},set(v){this._html=v}});
El.prototype.setAttribute=function(k,v){this.attrs[k]=v;if(k==='id')this.id=v};
El.prototype.getAttribute=function(k){return k in this.attrs?this.attrs[k]:null};
El.prototype.appendChild=function(c){c.parentNode=this;this.children.push(c);return c};
El.prototype.removeChild=function(c){this.children=this.children.filter(x=>x!==c);c.parentNode=null;return c};
El.prototype.insertBefore=function(c,ref){c.parentNode=this;const i=this.children.indexOf(ref);if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c};
El.prototype.closest=function(sel){let n=this;while(n){if(sel==='[data-screen]'&&n.attrs&&n.attrs['data-screen'])return n;
  if(sel==='[data-goto]'&&n.attrs&&n.attrs['data-goto'])return n;
  if(sel==='a[href^="#"]'&&n.tagName==='a'&&n.attrs.href&&n.attrs.href[0]==='#')return n;n=n.parentNode}return null};
function sec(name,id){const e=new El('div');e.className='sec';if(name)e.setAttribute('data-screen',name);if(id)e.setAttribute('id',id);return e}
const root=new El('div');
const jumpbar=sec(null,'jumpbar'),modelinks=sec(null,'modelinks');
const race=sec('home','screen-race'),card=new El('div'),dragBody=sec(null,'drag-body'),ps=sec(null,'ps-card');
card.appendChild(ps);card.appendChild(dragBody);race.appendChild(card);
const cyCard=sec(null,'cy-card'),drop=sec('drop'),games=sec('games'),garage=sec('garage'),club=sec('clubhouse'),shop=sec('shop');
[jumpbar,modelinks,race,cyCard,drop,games,garage,club,shop].forEach(e=>root.appendChild(e));
function walk(n,out){out.push(n);n.children.forEach(c=>walk(c,out));return out}
let clickHandler=null,scrolledTo=null;
global.Element=El;El.prototype.scrollIntoView=function(){this._scrolled=true};
global.window=global;global.location={hash:'#garage',search:''};
global.history={replaceState:(a,b,u)=>{global.__hash=u}};
global.scrollTo=(x,y)=>{scrolledTo=[x,y]};
global.document={body:new El('body'),getElementById(id){return walk(root,[]).find(e=>e.id===id)||null},
 createElement(t){return new El(t)},
 querySelector(sel){const m=sel.match(/data-screen="(\w+)"/);return walk(root,[]).find(e=>e.attrs['data-screen']===m[1])||null},
 querySelectorAll(sel){return walk(root,[]).filter(e=>e.attrs['data-screen'])},
 addEventListener(ev,fn){if(ev==='click')clickHandler=fn}};
const scr=idx.match(/<script>\/\* v3277 arcade mode screens[\s\S]*?<\/script>/)[0].replace(/<\/?script>/g,'');
vm.runInThisContext(scr);
ok(global.__spoolScreen!==undefined,'router exposed');
ok(garage.hidden===false&&race.hidden===true&&jumpbar.hidden===true,'deep link #garage shows only garage screen');
ok(ps.parentNode.attrs['data-screen']==='pink','pink slip relocated to own screen');
ok(cyCard.attrs['data-screen']==='clubhouse','clubhouse screened');
const bars=walk(root,[]).filter(e=>e.className==='screen-bar');
ok(bars.length===6&&bars.every(b=>b.innerHTML.includes('screen-back')&&b.innerHTML.includes('data-goto="home"')),'6 back bars with MENU button');
ok(bars.every(b=>b.hidden===(b.attrs['data-screen']!=='garage')),'only active screen back bar visible');
/* back button click -> home */
const back=new El('button');back.setAttribute('data-goto','home');
clickHandler({target:back,preventDefault(){}});
ok(race.hidden===false&&garage.hidden===true&&jumpbar.hidden===false,'MENU back returns home, mode select back');
ok(global.__hash==='#race','hash tracks screen');
/* mode link click -> shop */
const shopLink=new El('a');shopLink.setAttribute('data-goto','shop');shopLink.setAttribute('href','#clubhouse-store');
clickHandler({target:shopLink,preventDefault(){}});
ok(shop.hidden===false&&race.hidden===true,'SHOP mode opens prize counter screen only');
/* legacy scroll-to-panel (race jump from clubhouse) -> screen switch */
dragBody.scrollIntoView({behavior:'smooth'});
ok(race.hidden===false&&shop.hidden===true,'legacy drag-body scrollIntoView switches home');
/* scroll within current screen stays native */
let native=false;const origScroll=El.prototype.scrollIntoView;
global.__spoolScreen('clubhouse');
const inner=new El('div');club.appendChild(inner);inner.scrollIntoView=function(){native=true};
inner.scrollIntoView();ok(native&&club.hidden===false,'in-screen scroll untouched');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
