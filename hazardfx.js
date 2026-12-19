/* v8853 HAZARD live animation systems (owner Dec 17 07:53): base sprite
   carries NO baked flames. Quad hood-exit zoomie emitters, side-exit
   wastegate backfire, additive hood/fender glow, procedural turbo
   compressor spinner, heat shimmer, livery pulse. Anchors measured on
   the true CR-X hatch sprite (1400x437): zoomie tips, turbo center,
   livery bbox. Particle caps for mobile. AWD electric wheel motors
   unchanged (wheels.js DATA hazardcrx awd). */
window.SpoolHazard=(function(){
var TIPS=[[0.672,0.256],[0.702,0.259],[0.731,0.261],[0.759,0.262]];
var TURBO=[0.8365,0.403,0.0235];
var LIVERY=[0.330,0.461,0.494,0.761];
var WASTEGATE=[0.688,0.620];
var lanes={};
function laneState(key){ if(!lanes[key])lanes[key]={parts:[],spin:0,omega:0,psi:0}; return lanes[key]; }
function pt(cx,baseY,w,h,fx,fy){ return {x:cx+(fx-0.5)*w, y:baseY-h+fy*h}; }
function boostPsi(st){
 var k=Math.max(0,st.k||0);
 var psi=Math.max(0,(k-0.35))*26+(st.nitro?14:0)+(st.phase&&st.phase.indexOf('tree')===0?8:0);
 return Math.min(52,psi);
}
/* one flame ribbon: blue-orange core, additive */
function ribbon(g,x,y,len,dx,dy,wid,k,seed,t,blueCore){
 if(len<4||k<=0.02)return;
 var fl=len*(0.85+0.30*Math.sin(t*31+seed)+0.12*Math.sin(t*53+seed*2.1));
 var px=-dy,py=dx,wob=Math.sin(t*43+seed)*wid*0.35;
 var layers=blueCore?
  [[1,'rgba(255,96,24,'],[0.82,'rgba(40,130,255,'],[0.58,'rgba(120,200,255,'],[0.32,'rgba(235,248,255,']]:
  [[1,'rgba(255,90,24,'],[0.72,'rgba(255,150,40,'],[0.46,'rgba(255,214,90,'],[0.24,'rgba(255,248,225,']];
 g.save();g.globalCompositeOperation='lighter';
 var gl=g.createRadialGradient(x+dx*fl*0.3,y+dy*fl*0.3,1,x+dx*fl*0.3,y+dy*fl*0.3,fl*0.45);
 gl.addColorStop(0,'rgba(255,150,60,'+(0.34*Math.min(1,k))+')');
 gl.addColorStop(1,'rgba(255,110,40,0)');
 g.fillStyle=gl;g.beginPath();g.arc(x+dx*fl*0.3,y+dy*fl*0.3,fl*0.45,0,7);g.fill();
 for(var li=0;li<layers.length;li++){
  var L=layers[li][0],ll=fl*L,lw=wid*(0.4+0.6*L);
  var fg=g.createLinearGradient(x,y,x+dx*ll,y+dy*ll);
  fg.addColorStop(0,layers[li][1]+(0.85*Math.min(1.2,k))+')');
  fg.addColorStop(1,layers[li][1]+'0)');
  g.fillStyle=fg;g.beginPath();
  g.moveTo(x+px*lw,y+py*lw);
  g.quadraticCurveTo(x+dx*ll*0.55+px*lw*1.3,y+dy*ll*0.55+py*lw*1.3,x+dx*ll+px*wob*L,y+dy*ll+py*wob*L);
  g.quadraticCurveTo(x+dx*ll*0.55-px*lw*1.3,y+dy*ll*0.55-py*lw*1.3,x-px*lw,y-py*lw);
  g.closePath();g.fill();
 }
 g.restore();
}
/* BEHIND sprite: quad zoomies + wastegate */
function drawBehind(g,cx,baseY,w,h,st){
 if(!st||st.reduced)return;
 var t=st.t||0,k=Math.max(0,st.k||0),ls=laneState(st.lane||'you');
 var psi=boostPsi(st); ls.psi+=(psi-ls.psi)*Math.min(1,(st.dt||0.016)*7);
 var staging=st.phase==='burnout'||(st.phase&&st.phase.indexOf('tree')===0)||st.phase==='greenwait'||st.phase==='idle';
 /* two-step pulse staging: hard limiter chop */
 var pulse=staging?(0.55+0.65*Math.pow(Math.max(0,Math.sin(t*26)),3)):1;
 var shiftAge=(st.shiftAge==null?9:st.shiftAge);
 var snap=shiftAge<0.18?1.5*(1-shiftAge/0.18):0; /* snap between shifts */
 var peak=ls.psi>34||st.nitro;
 var eff=Math.min(2.1,k*pulse+snap);
 for(var i=0;i<4;i++){
  var p=pt(cx,baseY,w,h,TIPS[i][0],TIPS[i][1]);
  var len=h*Math.min(1.18,0.34+0.46*Math.min(1.8,eff))*(1-Math.abs(i-1.5)*0.10);
  ribbon(g,p.x,p.y,len,-0.34,-0.94,Math.max(2.2,w*0.011),eff,i*1.7,t,peak);
 }
 /* side-exit wastegate: 100-150ms blue backfire on green shift + limiter bounce */
 /* particles: zoomie embers + heat shimmer, capped */
 /* v9857: embers are no longer a constant spray whenever eff>0.25 —
    they exist only at genuine causes (shift snap, or peak boost/
    nitrous) and their rate follows eff; heat shimmer now spawns from
    the RACING heat state too (eff x smoothed PSI), with per-particle
    alpha carried from the PSI that spawned it — it was staging-only,
    which the parked law makes unreachable in the main scene. */
 var cap=st.lowFx?42:90;
 if(ls.parts.length<cap&&(snap>0.3||peak)&&Math.random()<0.35+0.45*Math.min(1,eff)){
  var tp=pt(cx,baseY,w,h,TIPS[(Math.random()*4)|0][0],TIPS[0][1]);
  ls.parts.push({x:tp.x,y:tp.y,vx:-14-Math.random()*26,vy:-46-Math.random()*54,life:0.32+Math.random()*0.25,t:0,r:1.4+Math.random()*2.2,c:peak?'140,200,255':'255,180,90'});
 }
 if(ls.parts.length<cap&&((staging&&Math.random()<0.6)||(!staging&&eff>0.9&&Math.random()<0.10+0.30*(ls.psi/52)))){
  var hp=pt(cx,baseY,w,h,0.70+Math.random()*0.16,0.34);
  ls.parts.push({x:hp.x,y:hp.y,vx:(Math.random()-0.5)*7,vy:-16-Math.random()*14,life:0.8,t:0,r:3.5+Math.random()*4,c:'190,215,240',shimmer:true,a:0.5+ls.psi/52});
 }
 var dt=Math.min(0.05,st.dt||0.016);
 g.save();g.globalCompositeOperation='lighter';
 for(var j=ls.parts.length-1;j>=0;j--){
  var q=ls.parts[j];q.t+=dt;
  if(q.t>=q.life){ls.parts.splice(j,1);continue;}
  q.x+=q.vx*dt+Math.sin(t*22+j)*9*dt;q.y+=q.vy*dt;
  var a=(1-q.t/q.life)*(q.shimmer?0.13*(q.a||1):0.75); /* v9857: shimmer alpha carries the PSI that spawned it */
  g.fillStyle='rgba('+q.c+','+a+')';
  g.beginPath();g.arc(q.x,q.y,q.r*(q.shimmer?1+q.t*1.6:1),0,7);g.fill();
 }
 g.restore();
 ls._eff=eff;ls._peak=peak;
 return ls;
}
/* OVER sprite: additive glow, turbo spinner, livery pulse */
function drawOver(g,cx,baseY,w,h,st){
 if(!st||st.reduced)return;
 var t=st.t||0,ls=laneState(st.lane||'you'),dt=Math.min(0.05,st.dt||0.016);
 var eff=ls._eff||Math.max(0,st.k||0);
 /* hood/fender flicker glow sync flames */
 g.save();g.globalCompositeOperation='lighter';
 var hp=pt(cx,baseY,w,h,0.735,0.42);
 var flick=0.75+0.25*Math.sin(t*37)+0.15*Math.sin(t*61);
 var gr=g.createRadialGradient(hp.x,hp.y,2,hp.x,hp.y,w*0.24);
 gr.addColorStop(0,'rgba(255,140,50,'+(0.13*Math.min(1.4,eff)*flick)+')');
 gr.addColorStop(1,'rgba(255,110,40,0)');
 g.fillStyle=gr;g.beginPath();g.ellipse(hp.x,hp.y,w*0.17,h*0.24,0,0,7);g.fill();
 g.restore();
 /* side-exit wastegate over sprite: 100-150ms blue backfire green shift + limiter bounce */
 var _wg=0,_sa2=(st.shiftAge==null?9:st.shiftAge);
 var _staging=st.phase==='burnout'||(st.phase&&st.phase.indexOf('tree')===0)||st.phase==='greenwait';
 if(st.shiftPerfect&&_sa2<0.15)_wg=(0.55+(ls.psi/52)*1.15)*(1-_sa2/0.15); /* v9857: the blow-off answers the pressure it releases — PSI-scaled, was a fixed 1.7 */
 if(_staging&&Math.sin(t*26)>0.90)_wg=Math.max(_wg,1.0);
 if(_wg>0.05){var _wp=pt(cx,baseY,w,h,WASTEGATE[0],WASTEGATE[1]);
  ribbon(g,_wp.x,_wp.y,w*0.26*_wg,-0.80,0.46,Math.max(2.2,w*0.010),_wg,7.3,t,true);}
 /* turbo compressor spinner: omega from boost PSI, spool-down on lift */
 var target=(ls.psi/52)*95; /* rad/s visual, clamped by frame dt */
 ls.omega+=(target-ls.omega)*Math.min(1,dt*(target>ls.omega?5.5:1.7));
 ls.spin+=ls.omega*dt;
 var tc=pt(cx,baseY,w,h,TURBO[0],TURBO[1]),tr=TURBO[2]*w;
 g.save();g.translate(tc.x,tc.y);
 g.fillStyle='rgba(10,12,16,0.92)';g.beginPath();g.arc(0,0,tr,0,7);g.fill();
 g.strokeStyle='rgba(205,218,235,0.9)';g.lineWidth=Math.max(1,tr*0.10);
 g.beginPath();g.arc(0,0,tr*0.96,0,7);g.stroke();
 g.rotate(ls.spin);
 g.strokeStyle='rgba(190,205,225,0.95)';g.lineWidth=Math.max(1,tr*0.13);
 for(var b=0;b<7;b++){
  var a=b/7*Math.PI*2;
  g.beginPath();g.moveTo(Math.cos(a)*tr*0.18,Math.sin(a)*tr*0.18);
  g.quadraticCurveTo(Math.cos(a+0.55)*tr*0.62,Math.sin(a+0.55)*tr*0.62,Math.cos(a+0.95)*tr*0.88,Math.sin(a+0.95)*tr*0.88);
  g.stroke();
 }
 g.fillStyle='#d7e2f0';g.beginPath();g.arc(0,0,tr*0.17,0,7);g.fill();
 g.restore();
 /* livery pulse: N2O armed or RPM green window = diegetic shift light */
 var armed=st.nitro||st.nosArmed||(st.rpmPct!=null&&st.rpmPct>=0.78&&st.rpmPct<=1.0);
 if(armed){
  var lp1=pt(cx,baseY,w,h,LIVERY[0],LIVERY[1]),lp2=pt(cx,baseY,w,h,LIVERY[2],LIVERY[3]);
  var pulseA=(0.16+0.20*(0.5+0.5*Math.sin(t*14)))*(st.nitro?1.2:Math.max(0.25,1-Math.abs((st.rpmPct==null?0.89:st.rpmPct)-0.89)/0.11)); /* v9857: pulse brightness peaks at the middle of the shift window (or full on nitrous), not a bare sine */
  g.save();g.globalCompositeOperation='lighter';
  var lg=g.createRadialGradient((lp1.x+lp2.x)/2,(lp1.y+lp2.y)/2,2,(lp1.x+lp2.x)/2,(lp1.y+lp2.y)/2,(lp2.x-lp1.x)*0.62);
  lg.addColorStop(0,'rgba(255,110,20,'+pulseA+')');
  lg.addColorStop(1,'rgba(255,110,20,0)');
  g.fillStyle=lg;g.fillRect(lp1.x-6,lp1.y-6,(lp2.x-lp1.x)+12,(lp2.y-lp1.y)+12);
  g.restore();
 }
 return ls;
}
return {drawBehind:drawBehind,drawOver:drawOver,boostPsi:boostPsi,TIPS:TIPS,TURBO:TURBO,LIVERY:LIVERY,WASTEGATE:WASTEGATE,_lanes:lanes};
})();
