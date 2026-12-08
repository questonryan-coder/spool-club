  var DIST=402.34;
  var SPLITS=[[18.29,"60'"],[100.58,"330'"],[201.17,"1/8"],[304.8,"1000'"],[402.34,"1/4"]]; // a real quarter mile, metres
var VK=26, KD=0.00018;
function etPerf(z){ return 6.4+1.30*z; }
function trapEst(z){ var et=etPerf(z); return Math.round(1580/(et+1.9)); }
function accelAt(A0,v){ var a=A0/(1+v/VK)-KD*v*v; return a<0.3?0.3:a; }
function simTo(A0,top,skill,dist){ var v=0,x=0,t=0,dt=0.01,cap=top*0.44704; while(t<30){ v+=accelAt(A0,v)*skill*dt; if(v>cap)v=cap; x+=v*dt; t+=dt; if(x>=dist) return {t:t,v:v}; } return {t:30,v:v}; }
function solveA0(zero,top){ var lo=2,hi=30,mid=10; for(var i=0;i<16;i++){ mid=(lo+hi)/2; var v=0,t=0,dt=0.01,cap=top*0.44704; while(t<12){ v+=accelAt(mid,v)*dt; if(v>cap)v=cap; t+=dt; if(v>=26.8) break; } if(t>zero) lo=mid; else hi=mid; } return mid; }
function newRacer(A0,top,reactS){ return {A0:A0,cap:top*0.44704,skill:1,x:0,v:0,react:reactS,launched:false,sp:{},spM:{},dragF:1,dragTill:0,doneAbs:-1,doneET:-1,xAtLoss:-1,stumbles:[]}; }
function stepRacer(rc,tAbs,dt){
   if(rc.doneAbs>=0) return;
   var tL=tAbs-rc.react;
   if(tL<0){ rc.v=0; return; }
   rc.launched=true;
   var f = tAbs<rc.dragTill ? rc.dragF : 1;
   rc.v+=accelAt(rc.A0,rc.v)*f*rc.skill*dt; if(rc.v>rc.cap) rc.v=rc.cap;
   rc.x+=rc.v*dt;
   for(var i=0;i<SPLITS.length;i++){
    var d=SPLITS[i][0];
    if(rc.sp[SPLITS[i][1]]===undefined && rc.x>=d){ rc.sp[SPLITS[i][1]]=tL; rc.spM[SPLITS[i][1]]=rc.v*2.23694; }
   }
   if(rc.x>=DIST){ rc.doneAbs=tAbs; rc.doneET=tL; }
  }

var A0 = solveA0(4.6, 155);
var R = newRacer(A0, 155, 0.142);
R.stumbles = [{at:2.5,done:false},{at:6.0,done:false}];
var simT = 0, frames = 0;
while (R.doneAbs < 0 && frames < 5000) {
  var dt = 0.05; simT += dt; frames++;
  R.stumbles.forEach(function(s){ if(!s.done && simT>=s.at){ s.done=true; R.dragF=0.85; R.dragTill=simT+0.45; } });
  stepRacer(R, simT, dt);
}
console.log("Supra rival: ET", R.doneET.toFixed(2), "60ft", R.sp["60'"].toFixed(2), "1/8", R.sp["1/8"].toFixed(2), "@", Math.round(R.spM["1/8"]), "trap", Math.round(R.spM["1/4"]));
var A0p = solveA0(4.7, 189);
var P = newRacer(A0p, 189, 0.25);
simT = 0; frames = 0;
while (P.doneAbs < 0 && frames < 5000) { simT += 0.05; frames++; stepRacer(P, simT, 0.05); }
console.log("GTO clean: ET", P.doneET.toFixed(2), "60ft", P.sp["60'"].toFixed(2), "trap", Math.round(P.spM["1/4"]));

// SL65 with club driver: A0 x 0.94, reaction 0.40 avg
var A0s = solveA0(4.2, 155) * 0.94;
var S = newRacer(A0s, 155, 0.40);
S.stumbles = [{at:2.5,done:false},{at:6.0,done:false}];
simT = 0; frames = 0;
while (S.doneAbs < 0 && frames < 5000) {
  simT += 0.05; frames++;
  S.stumbles.forEach(function(s){ if(!s.done && simT>=s.at){ s.done=true; S.dragF=0.85; S.dragTill=simT+0.45; } });
  stepRacer(S, simT, 0.05);
}
console.log("SL65 club-driver: ET", S.doneET.toFixed(2), "total", S.doneAbs.toFixed(2), "60ft", S.sp["60'"].toFixed(2), "trap", Math.round(S.spM["1/4"]));
