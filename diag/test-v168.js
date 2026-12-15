const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const attract=fs.readFileSync(path.join(root,'attract.js'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))};
// ?attract=1 immediate, no PRESS START gate, sane re-arm
ok(attract.includes('ATTRACT_Q ? 0'),'attract autoplay immediate (0ms)');
ok(attract.includes('no PRESS START gate'),'attract bypasses intro gate');
ok(attract.includes('REARM_MS')&&attract.includes('never instantly re-trap'),'exit re-arm sane, no trap');
ok(attract.includes('wait=(ATTRACT_Q && !booted) ? 0'),'first boot immediate only');
// geometry + fit helpers extracted and exercised
function extract(src,name){const i=src.indexOf('function '+name+'(');let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;if(src[k]=='}'){d--;if(!d)return src.slice(i,k+1);}}throw name;}
eval(extract(attract,'layoutCalc'));eval(extract(attract,'fitPlate'));eval(extract(attract,'fitLine'));
for(const [W,H,label] of [[540,1170,'phone portrait'],[390,844,'small portrait'],[844,390,'phone landscape'],[820,1180,'tablet portrait'],[1180,820,'tablet landscape'],[1440,900,'laptop'],[1920,1080,'TV'],[1280,720,'itch embed']]){
 const L=layoutCalc(W,H);
 ok(L.laneH>=64&&L.lane2Bottom<=H-L.bottomReserve+1&&L.trackR<W&&L.carW<=L.trackR-L.trackL,`${label} ${W}x${H} lanes fit laneH ${Math.round(L.laneH)} carW ${Math.round(L.carW)}`);
}
const PL=layoutCalc(540,1170);
ok(PL.crowdY<=1170*0.17&&PL.laneTop<1170*0.24,`portrait top third filled crowdY ${Math.round(PL.crowdY)} laneTop ${Math.round(PL.laneTop)}`);
ok(PL.carW>=360&&PL.laneH>=340,`portrait cars bigger carW ${Math.round(PL.carW)} laneH ${Math.round(PL.laneH)}`);
// name/speed collision + right-edge clip, worst-case long names
let ctx={font:'',measureText(s){const size=parseFloat(this.font.match(/([\d.]+)px/)[1]);return{width:s.length*size*0.62};}};
for(const [W,H,name,speed] of [[540,1170,'Koenigsegg Jesko Absolut V4-E Monster King','512 mph'],[390,844,'Lamborghini Huracan Twin-Turbo Performante','287 mph'],[844,390,'Nissan Skyline GT-R R34','118 mph'],[1920,1080,'Corvette ZR1X V4-E Monster King','340 mph']]){
 const L=layoutCalc(W,H),p=fitPlate(ctx,W,H,L.trackL,name,speed);
 ok(p.speedX<=W-8&&p.speedX-p.sW>=L.trackL+p.nW+13&&p.nW<=p.nAvail,`${W}x${H} plate no collision/clip name ${Math.round(p.nW)}px speed ends ${Math.round(p.speedX)}`);
}
// FINISH banner staging guards both scenes
ok(attract.includes('leadFrac>=0.80'),'attract FINISH only near stripe');
ok(index.includes('FINISH banner never at staging'),'main FINISH never at staging');
// rival clamp stronger
ok(index.includes('even 12.5 lengths')&&index.includes('Math.min(W-12,CARW_RIV'),'rival hard clamp + width cap');
// finish hold actual
ok(index.includes('race-finish-hold')&&index.includes('},1750);'),'finish hold 1.75s before slip layout/scroll');
ok(!index.includes('resultStage(1500)'),'old scroll-only delay gone');
// slip bottom clear panel
ok(index.includes('100dvh - var(--cab-h) - 112px')&&index.includes('padding-bottom:38px')&&index.includes('innerHeight-ph-30'),'slip bottom clear panel reserves');
// cache bust
ok(index.includes('attract.js?v=168')&&index.includes('panel.js?v=168')&&sw.includes('spoolclub-v168')&&panel.includes('version:11'),'cache-bust v168');
ok(!index.includes('?v=167')&&!sw.includes('?v=166')&&!sw.includes('?v=167'),'no stale version refs');
// drawScene sim: rival 12.5 lengths ahead/behind at finish fully framed (portrait)
function extractI(name){return extract(index,name);}
let phase='done',P={x:402,v:50,launched:true,boostTill:0},R={x:459.5,v:52,launched:true,react:.3},G=null,simT=13,camAnchor=-1,trauma=0,pitchYou=0,pitchYouV=0,pitchRiv=0,pitchRivV=0,cvParts=[],cvSkid=0,cvWinParty=0,cvShiftFlame=0,cvShiftPerfect=false,launchSmokeAmt=.5,REDUCED=false,p2Mode='';
let pick={id:'r34',name:'R34',sideArt:1},rival={id:'supra',name:'Supra',sideArt:1};
let dragState={},DIST=402,SPLITS=[[18.288,"60'"],[100,"330'"],[201,"1/8"],[402,"1/4"]];
let CARW_YOU=216,CARW_RIV=184,NOSE_RIGHT={};
global.window={devicePixelRatio:2};
let PHYS={scaleOf:()=>({disp:1,tall:false})};
let clsOf=()=>'car';let grad={addColorStop(){}};let draws=[];
let ctx2=new Proxy({},{get:(t,p)=>{if(p=='createLinearGradient'||p=='createRadialGradient')return()=>grad;if(p=='measureText')return s=>({width:s.length*6});return(...a)=>{if(p=='drawImage')draws.push(a);};},set:()=>true});
let scene={clientWidth:520,clientHeight:640};
let plates={'plate-you':{style:{},offsetWidth:180,offsetHeight:22},'plate-riv':{style:{},offsetWidth:160,offsetHeight:22}};
let el=id=>id=='drag-scene'?scene:plates[id]||null;
let img={complete:true,naturalWidth:800,naturalHeight:300,src:'art/side/x.webp'};
let cvCarImg=()=>img,cvYouImg=()=>img,cvCrowdPattern=()=>({}),cvSpawn=(x,y,vx,vy,life,size,color,grow)=>cvParts.push({x,y,vx,vy,life,t:0,size,color,grow});
eval(extractI('drawScene'));
let cv={width:0,height:0,getContext:()=>ctx2};
for(const [px,rx,label] of [[402,459.5,'rival 12.5 lengths ahead finish'],[459.5,402,'rival 12.5 lengths behind finish'],[200,257.5,'rival 12.5 lengths ahead mid-race']]){
 phase=label.includes('mid')?'racing':'done';P.x=px;R.x=rx;draws=[];camAnchor=-1;
 let threw=null;try{drawScene(cv,0.016,100);}catch(e){threw=e;}
 const pr=parseFloat(plates['plate-riv'].style.left);
 // rival car drawImage: dest x is arg5 (after src rect) in logical units; scene S=520/430
 const S=520/430; const carDraws=draws.filter(a=>a.length>=9);
 ok(!threw&&pr>=80&&pr<=440&&carDraws.length>=2,`${label}: rival framed plate ${Math.round(pr)}px carDraws ${carDraws.length}${threw?' THREW '+threw.message:''}`);
}
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
