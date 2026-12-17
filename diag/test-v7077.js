const fs=require('fs');let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),sc=fs.readFileSync('screens.js','utf8');
ok(idx.includes('screens.js?v=7077'),'screens.js wired');
ok(sw.includes('spoolclub-v7077')&&sw.includes('screens.js?v=7077'),'sw v7077 + shell');
ok(sc.includes('overflow:hidden!important'),'no page scroll');
ok(sc.includes('height:100dvh'),'sections fill screen');
ok(sc.includes('▲ UP')&&sc.includes('▼ DOWN'),'UP/DOWN pager');
ok(idx.includes('GOOD-PARTS LOCK: exhaust pops'),'locked exhaust kept');
ok(idx.includes('wheels.js?v=6981'),'locked wheels kept');
ok(idx.includes('art/logo-primary-alpha.webp'),'locked logo kept');

/* Fake-DOM run: paging math, flip, race transform clear. */
class El{
 constructor(tag){this.tagName=(tag||'div').toUpperCase();this.children=[];this.style={};this.attrs={};this.className='';this.hidden=false;this.clientHeight=0;this.scrollHeight=0;this.scrollTop=0;this.parentNode=null;
  this.classList={_s:new Set(),contains(c){return this._s.has(c)},add(c){this._s.add(c)},remove(c){this._s.delete(c)}};}
 setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]||null}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;this.children.push(c);return c}
 insertBefore(c,ref){c.parentNode=this;const i=this.children.indexOf(ref);this.children.splice(i<0?this.children.length:i,0,c);return c}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 querySelectorAll(sel){
  const out=[];const walk=e=>{e.children.forEach(c=>{out.push(c);walk(c)})};walk(this);
  if(sel==='[data-screen]')return out.filter(e=>e.attrs['data-screen']);
  if(sel===':scope > [data-screen]')return this.children.filter(e=>e.attrs['data-screen']);
  if(sel.startsWith('#'))return out.filter(e=>e.id===sel.slice(1));
  return out.filter(e=>e.className===sel.slice(1));
 }
 contains(el){let e=el;while(e){if(e===this)return true;e=e.parentNode}return false}
 closest(sel){let e=this;while(e){if(sel==='[data-screen]'&&e.attrs&&e.attrs['data-screen'])return e;e=e.parentNode}return null}
 addEventListener(){}
 getBoundingClientRect(){return{top:0}}
 set innerHTML(v){this._html=v;
  if(v.includes('page-up')){const u=new El('button');u.id='page-up';const c=new El('div');c.id='page-count';const d=new El('button');d.id='page-down';this.appendChild(u);this.appendChild(c);this.appendChild(d);}}
 get innerHTML(){return this._html||''}
}
const wrap=new El('div');wrap.className='wrap';
const mk=(name,h)=>{const e=new El('div');e.setAttribute('data-screen',name);e.scrollHeight=h;wrap.appendChild(e);return e};
mk('home',700);mk('home',200);mk('garage',2400);mk('shop',900);
const body=new El('body');body.setAttribute('data-arcade-screen','home');body.appendChild(wrap);
const document={body,head:new El('head'),createElement:t=>new El(t),
 querySelector:s=>s==='.wrap'?wrap:null,getElementById:()=>null,addEventListener(){}};
const window={scrollTo(){},__spoolScreen(){}};
global.document=document;global.window=window;global.Element=El;
global.MutationObserver=class{observe(){}};
global.addEventListener=()=>{};global.requestAnimationFrame=fn=>fn();
global.setTimeout=()=>0;
eval(sc);
/* stage height: find stage, set 800, re-apply */
const stage=wrap.children.find(c=>c.id==='screen-stage');
ok(!!stage,'stage built');
stage.clientHeight=800;
const garagePage=stage.children.find(c=>c.attrs['data-page-screen']==='garage');
garagePage.children[0].scrollHeight=2400;
const homePage=stage.children.find(c=>c.attrs['data-page-screen']==='home');
homePage.children[0].scrollHeight=900;
window.__spoolPages.apply();
let st=window.__spoolPages.state();
ok(st.screen==='home'&&st.pages===2,'home 900px = 2 screens, got '+JSON.stringify(st));
window.__spoolPages.flip(1);
st=window.__spoolPages.state();
ok(st.page===2,'UP/DOWN flip to page 2');
ok(homePage.children[0].style.transform==='translateY(-800px)','track flips whole screen');
window.__spoolPages.flip(1);
ok(window.__spoolPages.state().page===2,'clamped at last page, nothing unreachable');
body.classList.add('race-live');window.__spoolPages.apply();
ok(homePage.children[0].style.transform==='none','race clears transform (fixed race-card safe)');
body.classList.remove('race-live');
body.setAttribute('data-arcade-screen','garage');window.__spoolPages.apply();
st=window.__spoolPages.state();
ok(st.pages===3,'garage 2400px = 3 screens, got '+JSON.stringify(st));
ok(garagePage.hidden===false&&homePage.hidden===true,'one door visible at a time');
console.log(p+'/'+(p+f));process.exit(f?1:0);
