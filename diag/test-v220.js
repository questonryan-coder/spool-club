const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v220'),'sw');ok(r.includes('version:220'),'racefs');
ok(h.includes('_drawWarp')&&h.includes('1.65'),'yaw warp');ok(h.includes('0.72; h=srcH'),'foreshorten');
ok(h.includes('H*0.43')&&h.includes('H*0.48'),'flat horizon');ok(h.includes('1.30:1.35'),'flat road');
ok(h.includes('13-_ft2*4')&&h.includes('.018:.045'),'no orbs');
ok(h.includes('0.54:0.34'),'gantry');ok(h.includes('top:calc(env(safe-area-inset-top,0px) + 78px)'),'commentary below plates');
ok(h.includes('bottom:calc(var(--cab-h,150px) + 56px)'),'exit clear');ok(h.includes('width:32px'),'dash slim');
// geometry portrait
const W=390,H=726,hz=H*.43,rh=y=>W*(.026+.72*Math.pow(Math.max(0,Math.min(1,(y-hz)/(H-hz))),1.30)),base=H*.73;
const cx=W/2-rh(base)*.5,car=Math.min(rh(base)*.78,W*.36)*.72;
ok(cx-car/2>0,'portrait contained '+(cx-car/2));ok(car/W<.30,'portrait car rear width '+car/W);
ok((W/2-cx)/W>.15,'lane separation');
// landscape
const W2=1600,H2=765,hz2=H2*.48,rh2=y=>W2*(.026+.66*Math.pow(Math.max(0,Math.min(1,(y-hz2)/(H2-hz2))),1.35)),b2=H2*.77;
const cx2=W2/2-rh2(b2)*.5,car2=Math.min(rh2(b2)*.56,W2*.22)*.72;
ok(cx2/W2>.27&&cx2/W2<.36,'landscape lane '+cx2/W2);ok(car2/W2>.12&&car2/W2<.18,'landscape car '+car2/W2);
console.log(`test-v220 ${n-f}/${n}`);process.exit(f?1:0);
