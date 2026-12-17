/* v6213 moving wheels: centers/radii detected from side-sprite alpha ground-contact clusters (96 machines audited, marketing/wheels-audit-2026-12-16.md). d=drivetrain rwd/fwd/awd/none; w=[[centerFx,radiusFx]...] rear->front in sprite space. */
window.SpoolWheels=(function(){
var DATA={"ackattack":{"d":"rwd","w":[[0.18,0.06],[0.82,0.07]]},"alpina":{"d":"rwd","w":[[0.281,0.058],[0.731,0.06]]},"amggt":{"d":"rwd","w":[[0.275,0.053],[0.759,0.049]]},"apexformula":{"d":"awd","w":[[0.085,0.054],[0.769,0.054]]},"bandit1216":{"d":"rwd","w":[[0.16,0.07],[0.86,0.055]]},"bentley":{"d":"awd","w":[[0.294,0.04],[0.719,0.051]]},"biturbo":{"d":"rwd","w":[[0.272,0.078],[0.755,0.056]]},"blendzall":{"d":"rwd","w":[[0.246,0.057],[0.845,0.032]]},"callaway":{"d":"rwd","w":[[0.277,0.058],[0.723,0.053]]},"carbonwraith":{"d":"rwd","w":[[0.203,0.037],[0.723,0.08]]},"chromerig":{"d":"awd","w":[[0.1,0.033],[0.236,0.048],[0.332,0.022],[0.769,0.081]]},"cosmo":{"d":"rwd","w":[[0.263,0.054],[0.753,0.054]]},"crimsoncapsule":{"d":"awd","w":[[0.133,0.072],[0.869,0.07]]},"crushking":{"d":"awd","w":[[0.177,0.075],[0.847,0.075]]},"crxdrag":{"d":"fwd","w":[[0.351,0.039],[0.782,0.036]]},"ct6v":{"d":"rwd","w":[[0.287,0.044],[0.757,0.045]]},"dawnscanner":{"d":"rwd","w":[[0.24,0.05],[0.72,0.05]]},"dbs":{"d":"rwd","w":[[0.252,0.046],[0.749,0.047]]},"driftfang":{"d":"none","w":[]},"dunereins":{"d":"rwd","w":[[0.2,0.06],[0.85,0.05]]},"f40":{"d":"rwd","w":[[0.27,0.045],[0.74,0.045]]},"f488":{"d":"rwd","w":[[0.194,0.036],[0.708,0.054]]},"f8":{"d":"rwd","w":[[0.29,0.048],[0.662,0.039]]},"floatfang":{"d":"none","w":[]},"fordgt":{"d":"rwd","w":[[0.24,0.034],[0.737,0.054]]},"giulia":{"d":"rwd","w":[[0.277,0.045],[0.731,0.043]]},"gto288":{"d":"rwd","w":[[0.276,0.077],[0.689,0.034]]},"gto3000":{"d":"awd","w":[[0.264,0.053],[0.723,0.05]]},"hassserafini":{"d":"rwd","w":[[0.084,0.052],[0.844,0.085]]},"hazardcrx":{"d":"fwd","w":[[0.24,0.05],[0.76,0.05]]},"hydrofang":{"d":"none","w":[]},"indyapex":{"d":"awd","w":[[0.085,0.054],[0.769,0.054]]},"jesko":{"d":"rwd","w":[[0.237,0.044],[0.72,0.045]]},"jeskov4e":{"d":"rwd","w":[[0.24,0.045],[0.72,0.045]]},"jetkart":{"d":"rwd","w":[[0.155,0.056],[0.759,0.049]]},"legacyb4":{"d":"awd","w":[[0.255,0.056],[0.743,0.055]]},"lightningbolt":{"d":"rwd","w":[[0.18,0.06],[0.82,0.07]]},"lumentrail":{"d":"rwd","w":[[0.147,0.083],[0.856,0.082]]},"m4":{"d":"rwd","w":[[0.276,0.081],[0.733,0.039]]},"m5g90":{"d":"awd","w":[[0.287,0.05],[0.745,0.05]]},"m720":{"d":"rwd","w":[[0.258,0.073],[0.719,0.036]]},"machneedle":{"d":"rwd","w":[[0.227,0.059],[0.302,0.024],[0.535,0.022],[0.59,0.022],[0.643,0.022]]},"maglevneedle":{"d":"none","w":[]},"mc20":{"d":"rwd","w":[[0.222,0.04],[0.78,0.045]]},"mowmonster":{"d":"rwd","w":[[0.246,0.057],[0.845,0.032]]},"mudking":{"d":"awd","w":[[0.177,0.075],[0.847,0.075]]},"nightforge":{"d":"rwd","w":[[0.24,0.045],[0.74,0.045]]},"nightscanner":{"d":"rwd","w":[[0.24,0.05],[0.72,0.05]]},"nissanz":{"d":"rwd","w":[[0.26,0.04],[0.71,0.04]]},"nitromonster":{"d":"rwd","w":[[0.16,0.085],[0.86,0.028]]},"nitroqueen":{"d":"rwd","w":[[0.16,0.085],[0.86,0.028]]},"p1":{"d":"rwd","w":[[0.26,0.045],[0.74,0.05]]},"p959":{"d":"awd","w":[[0.314,0.084],[0.704,0.049]]},"p993":{"d":"awd","w":[[0.285,0.056],[0.721,0.054]]},"p996":{"d":"awd","w":[[0.273,0.04],[0.708,0.048]]},"p997":{"d":"rwd","w":[[0.287,0.077],[0.727,0.051]]},"phantom":{"d":"rwd","w":[[0.24,0.045],[0.73,0.045]]},"podroller":{"d":"awd","w":[[0.154,0.085],[0.845,0.085]]},"r32":{"d":"awd","w":[[0.26,0.045],[0.73,0.045]]},"r33":{"d":"awd","w":[[0.26,0.045],[0.73,0.045]]},"r34":{"d":"awd","w":[[0.259,0.051],[0.721,0.05]]},"r35":{"d":"awd","w":[[0.261,0.062],[0.735,0.058]]},"railneedle":{"d":"rwd","w":[[0.227,0.059],[0.302,0.024],[0.535,0.022],[0.59,0.022],[0.643,0.022]]},"raptor":{"d":"awd","w":[[0.314,0.085],[0.756,0.039]]},"roadster2":{"d":"none","w":[]},"rs6":{"d":"awd","w":[[0.27,0.045],[0.74,0.045]]},"rx7":{"d":"rwd","w":[[0.272,0.072],[0.726,0.052]]},"s8":{"d":"awd","w":[[0.252,0.05],[0.745,0.046]]},"saleens7tt":{"d":"rwd","w":[[0.195,0.052],[0.793,0.043]]},"saltreins":{"d":"rwd","w":[[0.2,0.06],[0.85,0.05]]},"salvanoscbx":{"d":"rwd","w":[[0.158,0.085],[0.853,0.085]]},"sf90":{"d":"awd","w":[[0.258,0.045],[0.73,0.045]]},"sho":{"d":"awd","w":[[0.24,0.05],[0.72,0.05]]},"skyline2027":{"d":"rwd","w":[[0.248,0.04],[0.745,0.04]]},"sl65":{"d":"rwd","w":[[0.283,0.057],[0.71,0.05]]},"snowkart":{"d":"rwd","w":[[0.155,0.056],[0.759,0.049]]},"soarer":{"d":"rwd","w":[[0.322,0.035],[0.662,0.035]]},"sonicneedle":{"d":"rwd","w":[[0.227,0.059],[0.302,0.024],[0.535,0.022],[0.59,0.022],[0.643,0.022]]},"sonicpursuit":{"d":"rwd","w":[[0.15,0.085],[0.854,0.085]]},"stackrig":{"d":"awd","w":[[0.1,0.033],[0.236,0.048],[0.332,0.022],[0.769,0.081]]},"stagea":{"d":"awd","w":[[0.271,0.056],[0.731,0.052]]},"stoolracer":{"d":"rwd","w":[[0.246,0.057],[0.845,0.032]]},"stormarc":{"d":"rwd","w":[[0.24,0.045],[0.73,0.045]]},"superkart":{"d":"rwd","w":[[0.155,0.056],[0.759,0.049]]},"supra":{"d":"rwd","w":[[0.257,0.039],[0.733,0.055]]},"turbos992":{"d":"awd","w":[[0.323,0.066],[0.724,0.044]]},"twinfang":{"d":"rwd","w":[[0.084,0.052],[0.844,0.085]]},"vector":{"d":"rwd","w":[[0.24,0.045],[0.71,0.049]]},"venomf5":{"d":"rwd","w":[[0.234,0.048],[0.721,0.036]]},"voltkart":{"d":"rwd","w":[[0.246,0.057],[0.845,0.032]]},"wagoneer":{"d":"awd","w":[[0.26,0.06],[0.745,0.054]]},"wavefang":{"d":"none","w":[]},"xj220":{"d":"awd","w":[[0.242,0.036],[0.695,0.054]]},"z32":{"d":"rwd","w":[[0.27,0.04],[0.72,0.04]]},"zr1":{"d":"rwd","w":[[0.26,0.04],[0.74,0.04]]},"zr1xv4e":{"d":"rwd","w":[[0.288,0.04],[0.702,0.04]]}};

var ang={};
function driven(d,idx,n){ if(d==='awd')return true; if(d==='fwd')return idx===n-1; if(d==='rwd')return idx===0; return false; }
/* draw inside _drawSide transform: origin at sprite base center, sprite spans x[-w/2,w/2] y[-h,0], nose +x.
   box=SPRITE_BOX fractions. st={mph,burnout,slip,nitro,dt,lane,reduced} */
function draw(g,car,w,h,box,st){
 var e=car&&DATA[car.id]; if(!e||!e.w.length||st.reduced)return;
 var mph=Math.max(0,st.mph||0), burn=!!st.burnout;
 if(mph<1.5&&!burn)return;
 var key=st.lane||'you'; if(!ang[key])ang[key]={};
 var bw=Math.max(.01,box[2]-box[0]);
 e.w.forEach(function(wh,idx){
  var drv=driven(e.d,idx,e.w.length);
  var r=Math.min(h*0.38,Math.max(5,wh[1]*w*1.15));
  var cx=-w/2+((wh[0]-box[0])/bw)*w, cy=-r*1.42;
  if(cx<-w/2+r*.4||cx>w/2-r*.4)return;
  /* angular speed: road speed / radius, driven wheels overspeed on burnout/slip/nitro */
  var om=mph*0.62/Math.max(.6,r/16);
  if(burn) om=drv?46:0;
  else if(drv){ om*=1+(st.slip||0)*1.6+(st.nitro?0.22:0); }
  var k=car.id+idx; ang[key][k]=(ang[key][k]||0)+om*Math.min(.05,st.dt||.016);
  var a=ang[key][k], blur=Math.min(1,om/38), fade=Math.min(1,(mph+ (burn?30:0))/14);
  g.save(); g.beginPath(); g.arc(cx,cy,r,0,7); g.clip();
  /* motion-blur disc over rim, tire ring stays planted */
  g.globalAlpha=.18*fade+.30*blur*fade; g.fillStyle='#0a0c10';
  g.beginPath(); g.arc(cx,cy,r*.98,0,7); g.fill();
  g.globalAlpha=fade;
  var rim=r*.55;
  g.strokeStyle='rgba(200,212,230,'+(.5-.3*blur)+')'; g.lineWidth=Math.max(1.2,r*.09); g.lineCap='round';
  for(var s=0;s<5;s++){var t=a+s*Math.PI*2/5;
   g.beginPath(); g.moveTo(cx+Math.cos(t)*rim*.18,cy+Math.sin(t)*rim*.18);
   g.lineTo(cx+Math.cos(t)*rim,cy+Math.sin(t)*rim); g.stroke();}
  /* blur arcs at speed */
  if(blur>.25){g.strokeStyle='rgba(190,205,225,'+(.34*blur)+')';g.lineWidth=Math.max(2,r*.2);
   for(var s2=0;s2<3;s2++){var t2=a*1.7+s2*2.1;g.beginPath();g.arc(cx,cy,rim*.78,t2,t2+1.5);g.stroke();}}
  g.fillStyle='rgba(225,232,245,.95)'; g.beginPath(); g.arc(cx,cy,Math.max(1.6,r*.13),0,7); g.fill();
  /* driven-wheel heat tint on burnout/slip */
  if(drv&&(burn||st.slip>.4)){g.globalAlpha=.20*fade;g.fillStyle='#ff7a2a';g.beginPath();g.arc(cx,cy,r*.9,0,7);g.fill();}
  g.restore();
 });
}
return {DATA:DATA,draw:draw,driven:driven};
})();
