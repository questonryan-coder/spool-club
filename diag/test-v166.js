const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))};
// ship-blocker guards
ok(!index.includes('desynchronized:true'),'plain canvas context, no desynchronized blank risk');
ok(!index.includes('scene repaint fallback'),'error path never paints blank gradient over scene');
ok(index.includes('cv._ctx=null'),'context reset after repeated draw errors');
ok(index.includes('body.race-live #drag-canvas{display:block!important;visibility:visible!important;opacity:1!important;z-index:1!important}'),'canvas explicit visible above scene gradient');
ok(index.includes('requestAnimationFrame(function(){ startCanvas(); })'),'staging repaints after race-live layout settles');
ok(index.includes('slept on the tree (auto-launch)'),'slip LAUNCH slept truthful');
ok(index.includes('reaction was not'),'slept+decent reconciled in launch note');
ok(index.includes('lengths vs best'),'vs-best carries lengths unit');
ok(panel.includes('version:9')&&index.includes('panel.js?v=166')&&sw.includes('spoolclub-v166'),'cache-bust v166');
ok(!index.includes('?v=165')&&!sw.includes('v165'),'no stale v165 refs');
// geometry sim: run real drawScene across phases at portrait size
function extract(name){const i=index.indexOf('function '+name+'(');let d=0,j=index.indexOf('{',i);for(let k=j;k<index.length;k++){if(index[k]=='{')d++;if(index[k]=='}'){d--;if(!d)return index.slice(i,k+1);}}throw name;}
let phase='idle',P=null,R=null,G=null,simT=0,camAnchor=-1,trauma=0,pitchYou=0,pitchYouV=0,pitchRiv=0,pitchRivV=0,cvParts=[],cvSkid=0,cvWinParty=0,cvShiftFlame=0,cvShiftPerfect=false,launchSmokeAmt=.5,REDUCED=false,p2Mode='';
let pick={id:'r34',name:'R34',sideArt:1},rival={id:'supra',name:'Supra',sideArt:1};
let dragState={},DIST=402,SPLITS=[[18.288,"60'"],[100,"330'"],[201,"1/8"],[402,"1/4"]];
let CARW_YOU=216,CARW_RIV=184,NOSE_RIGHT={};
global.window={devicePixelRatio:2};
let PHYS={scaleOf:()=>({disp:1,tall:false})};
let clsOf=()=>'car';
let grad={addColorStop(){}};
let calls={fillRect:0,drawImage:0,fillText:0};
let ctx=new Proxy({},{get:(t,p)=>{if(p=='createLinearGradient'||p=='createRadialGradient')return()=>grad;if(p=='measureText')return s=>({width:s.length*6});return(...a)=>{if(calls[p]!=null)calls[p]++;};},set:()=>true});
for(const [W0,H0,label] of [[520,430,'portrait'],[760,360,'landscape'],[1180,520,'tv']]){
 let scene={clientWidth:W0,clientHeight:H0};
 let plates={'plate-you':{style:{},offsetWidth:180,offsetHeight:22},'plate-riv':{style:{},offsetWidth:160,offsetHeight:22}};
 let el=id=>id=='drag-scene'?scene:plates[id]||null;
 let img={complete:true,naturalWidth:800,naturalHeight:300,src:'art/side/x.webp'};
 let cvCarImg=()=>img,cvYouImg=()=>img,cvCrowdPattern=()=>({}),cvSpawn=(x,y,vx,vy,life,size,color,grow)=>cvParts.push({x,y,vx,vy,life,t:0,size,color,grow});
 eval(extract('drawScene'));
 let cv={width:0,height:0,getContext:()=>ctx};
 for(const ph of ['idle','burnout','tree1','tree2','tree3','greenwait','racing','done']){
  phase=ph;calls={fillRect:0,drawImage:0,fillText:0};
  if(ph=='racing'||ph=='done'){P={x:100,v:40,launched:true,boostTill:0};R={x:95,v:39,launched:true,react:.3};G={x:98};simT=5;}
  else{P=null;R=null;G=null;simT=0;}
  let threw=null;try{drawScene(cv,0.016,100);}catch(e){threw=e;}
  const py=parseFloat(plates['plate-you'].style.left),pr=parseFloat(plates['plate-riv'].style.left);
  ok(!threw&&calls.fillRect>20&&calls.drawImage>=4&&py>=0&&py<=W0&&pr>=0&&pr<=W0,`${label} ${ph} scene paints cars+pills in frame${threw?' THREW '+threw.message:''}`);
 }
}
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
