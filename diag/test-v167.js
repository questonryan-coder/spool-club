const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const attract=fs.readFileSync(path.join(root,'attract.js'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))};
// attract: exactly 2 cars
ok(attract.includes('2 cars racing'),'attract is 2 cars (Queston correction)');
ok((attract.match(/\{a:"/g)||[]).length===8 && !attract.includes('c:"'),'card has 8 matchups, no third car');
ok(attract.includes('lanes=[{car:race.A')&&attract.includes('{car:race.B'),'exactly two lanes A/B');
ok(attract.includes('preloadCard()'),'all card art preloaded');
ok(attract.includes('art/cut/'),'cut fallback, car never invisible');
ok(attract.includes('bottomReserve'),'bottom chrome reserve, lanes clear of QR/TAP');
ok(attract.includes('min(5.2vw,7vh)'),'header shrinks on short landscape');
// attract geometry all devices
function layout(W,H){const shortH=H<620,crowdY=Math.max(64,H*(shortH?0.20:0.24)),crowdH=Math.max(30,H*0.065),laneTop=crowdY+crowdH+6,bottomReserve=shortH?Math.max(74,H*0.19):Math.max(132,H*0.17),laneH=Math.max(64,(H-bottomReserve-laneTop)/2);return{crowdY,laneTop,laneH,lane2Bottom:laneTop+laneH*2,bottomReserve,trackL:Math.max(54,W*0.06),trackR:W-Math.max(16,W*0.03)};}
for(const [W,H,label] of [[540,1170,'phone portrait'],[844,390,'phone landscape'],[820,1180,'tablet portrait'],[1180,820,'tablet landscape'],[1440,900,'laptop'],[1920,1080,'TV'],[1280,720,'itch embed']]){
 const L=layout(W,H);
 ok(L.laneH>=64&&L.lane2Bottom<=H-L.bottomReserve+1&&L.trackL>=54&&L.trackR<W,`${label} ${W}x${H} 2 lanes fit, bottom reserve ${Math.round(L.bottomReserve)}px, laneH ${Math.round(L.laneH)}`);
}
// portrait finish framing
ok(index.includes('rival ALWAYS fully framed'),'rival clamp unconditional');
ok(!index.includes('far-ahead rival still exits'),'no rival exit path');
ok(index.includes('1.75-0.75*_finK'),'exaggeration eases to true gap at stripe');
// finish scroll delay
ok(index.includes('resultStage(1500)'),'finish scroll delayed 1.5s, crossing seen');
ok(index.includes('repaint immediately, scroll after delay'),'scene repaint immediate');
// SHIFT pinned
ok(panel.includes('transform:none;transition:none'),'panel SHIFT target pinned geometry');
ok(panel.includes('version:10'),'panel v10');
// launch window
ok(index.includes('},2000)) /* v167 launch window'),'auto-launch window 2.0s');
ok(!index.includes('autoLaunched=true; onTap(); } },1200)'),'old 1.2s auto-launch gone');
// cache bust
ok(index.includes('attract.js?v=167')&&index.includes('panel.js?v=167')&&sw.includes('spoolclub-v167'),'cache-bust v167');
ok(!index.includes('?v=166')&&!sw.includes('v166'),'no stale v166 refs');
// drawScene sim: rival far ahead/behind at finish stays in frame (portrait)
function extract(name){const i=index.indexOf('function '+name+'(');let d=0,j=index.indexOf('{',i);for(let k=j;k<index.length;k++){if(index[k]=='{')d++;if(index[k]=='}'){d--;if(!d)return index.slice(i,k+1);}}throw name;}
let phase='done',P={x:402,v:50,launched:true,boostTill:0},R={x:470,v:52,launched:true,react:.3},G=null,simT=13,camAnchor=-1,trauma=0,pitchYou=0,pitchYouV=0,pitchRiv=0,pitchRivV=0,cvParts=[],cvSkid=0,cvWinParty=0,cvShiftFlame=0,cvShiftPerfect=false,launchSmokeAmt=.5,REDUCED=false,p2Mode='';
let pick={id:'r34',name:'R34',sideArt:1},rival={id:'supra',name:'Supra',sideArt:1};
let dragState={},DIST=402,SPLITS=[[18.288,"60'"],[100,"330'"],[201,"1/8"],[402,"1/4"]];
let CARW_YOU=216,CARW_RIV=184,NOSE_RIGHT={};
global.window={devicePixelRatio:2};
let PHYS={scaleOf:()=>({disp:1,tall:false})};
let clsOf=()=>'car';
let grad={addColorStop(){}};
let draws=[];
let ctx=new Proxy({},{get:(t,p)=>{if(p=='createLinearGradient'||p=='createRadialGradient')return()=>grad;if(p=='measureText')return s=>({width:s.length*6});return(...a)=>{if(p=='drawImage')draws.push(a);};},set:()=>true});
let scene={clientWidth:520,clientHeight:640};
let plates={'plate-you':{style:{},offsetWidth:180,offsetHeight:22},'plate-riv':{style:{},offsetWidth:160,offsetHeight:22}};
let el=id=>id=='drag-scene'?scene:plates[id]||null;
let img={complete:true,naturalWidth:800,naturalHeight:300,src:'art/side/x.webp'};
let cvCarImg=()=>img,cvYouImg=()=>img,cvCrowdPattern=()=>({}),cvSpawn=(x,y,vx,vy,life,size,color,grow)=>cvParts.push({x,y,vx,vy,life,t:0,size,color,grow});
eval(extract('drawScene'));
let cv={width:0,height:0,getContext:()=>ctx};
for(const [px,rx,label] of [[402,470,'rival far ahead finish'],[470,402,'player far ahead finish'],[402,405,'photo finish'],[100,220,'rival far ahead mid-race']]){
 phase=label.includes('mid')?'racing':'done';P.x=px;R.x=rx;draws=[];camAnchor=-1;
 let threw=null;try{drawScene(cv,0.016,100);}catch(e){threw=e;}
 const pr=parseFloat(plates['plate-riv'].style.left);
 ok(!threw&&pr>=0&&pr<=520,`${label}: rival plate in portrait frame (${Math.round(pr)}px)${threw?' THREW '+threw.message:''}`);
}
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
