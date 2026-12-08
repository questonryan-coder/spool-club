  var DIST=402.34; // a real quarter mile, metres
  var SPLITS=[[18.29,"60'"],[100.58,"330'"],[201.17,"1/8"],[304.8,"1000'"],[402.34,"1/4"]];
var VK=26, KD=0.00018;
function etPerf(z){ return 6.4+1.30*z; }
function trapEst(z){ var et=etPerf(z); return Math.round(1580/(et+1.9)); }
function accelAt(A0,v){ var a=A0/(1+v/VK)-KD*v*v; return a<0.3?0.3:a; }
function simTo(A0,top,skill,dist){ var v=0,x=0,t=0,dt=0.01,cap=top*0.44704; while(t<30){ v+=accelAt(A0,v)*skill*dt; if(v>cap)v=cap; x+=v*dt; t+=dt; if(x>=dist) return {t:t,v:v}; } return {t:30,v:v}; }
function solveA0(zero,top){ var lo=2,hi=30,mid=10; for(var i=0;i<16;i++){ mid=(lo+hi)/2; var v=0,t=0,dt=0.01,cap=top*0.44704; while(t<12){ v+=accelAt(mid,v)*dt; if(v>cap)v=cap; t+=dt; if(v>=26.8) break; } if(t>zero) lo=mid; else hi=mid; } return mid; }
function newRacer(A0,top,reactS){ return {A0:A0,cap:top*0.44704,skill:1,x:0,v:0,react:reactS,launched:false,sp:{},spM:{},dragF:1,dragTill:0,boostF:1,boostTill:0,doneAbs:-1,doneET:-1,xAtLoss:-1,stumbles:[]}; }
function stepRacer(rc,tAbs,dt){
   if(rc.doneAbs>=0) return;
   var tL=tAbs-rc.react;
   if(tL<0){ rc.v=0; return; }
   rc.launched=true;
   var f = tAbs<rc.dragTill ? rc.dragF : 1;
   if(tAbs<rc.boostTill) f*=rc.boostF;
   rc.v+=accelAt(rc.A0,rc.v)*f*rc.skill*dt; if(rc.v>rc.cap) rc.v=rc.cap;
   rc.x+=rc.v*dt;
   for(var i=0;i<SPLITS.length;i++){
    var d=SPLITS[i][0];
    if(rc.sp[SPLITS[i][1]]===undefined && rc.x>=d){ rc.sp[SPLITS[i][1]]=tL; rc.spM[SPLITS[i][1]]=rc.v*2.23694; }
   }
   if(rc.x>=DIST){ rc.doneAbs=tAbs; rc.doneET=tL; }
  }

var A0n = solveA0(4.7, 189);
var N = newRacer(A0n, 189, 0.30);
var simT = 0, frames = 0;
while (N.doneAbs < 0 && frames < 5000) {
  simT += 0.05; frames++;
  if (simT >= 4.0 && N.boostTill === 0) { N.boostF = 1.35; N.boostTill = simT + 0.9; }
  stepRacer(N, simT, 0.05);
}
console.log("GTO + nitrous @4s: ET", N.doneET.toFixed(2), "trap", Math.round(N.spM["1/4"]), "(clean baseline 12.80 @ 117)");
var C = newRacer(A0n, 189, 0.30);
simT = 0; frames = 0;
while (C.doneAbs < 0 && frames < 5000) { simT += 0.05; frames++; stepRacer(C, simT, 0.05); }
console.log("GTO no nitrous:    ET", C.doneET.toFixed(2), "trap", Math.round(C.spM["1/4"]));
