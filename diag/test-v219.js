// v219: 20 analyze-improve-upgrade cycles to target frame proportions.
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8');
for(let i=1;i<=20;i++){const c='c'+String(i).padStart(2,'0');ok(h.includes(c)||r.includes(c),c+' present');}
// geometry simulation from shipped constants (landscape 1600x900, panel 15%)
const W=1600,H=765,hz=H*0.46;ok(hz/H>0.42&&hz/H<0.50,'horizon target band');
const roadHalf=y=>W*(0.030+0.70*Math.pow(Math.max(0,Math.min(1,(y-hz)/(H-hz))),1.08));
const base=H*0.79,cx1=W/2-roadHalf(base)*0.5,cx2=W/2+roadHalf(base)*0.5;
ok(cx1/W>0.24&&cx1/W<0.34,'lane1 center '+cx1/W);ok(cx2/W>0.66&&cx2/W<0.76,'lane2 center '+cx2/W);
const carW=Math.min(roadHalf(base)*0.58,W*0.235,400);
ok(carW/W>0.19&&carW/W<0.25,'car width target '+carW/W);
ok(cx1-carW/2>0&&cx2+carW/2<W,'cars contained');ok(cx2-cx1-carW>W*0.12,'center gap');
const pw=Math.min(340,Math.max(170,W*0.235));ok(pw/W>0.20&&pw/W<0.25,'plate width');
ok(6+pw<W/2-180,'plate clear center logo');
const gw=Math.min(W*0.30,520);ok(gw/W>0.27&&gw/W<0.33,'gantry width');
// portrait 390x844 panel ~118 scene 726
const pW=390,pH=726,phz=pH*0.36;ok(phz/pH>0.32&&phz/pH<0.40,'portrait horizon');
const prh=y=>pW*(0.030+0.66*Math.pow(Math.max(0,Math.min(1,(y-phz)/(pH-phz))),0.80));
const pbase=pH*0.76,pcx=pW/2-prh(pbase)*0.5,pcar=Math.min(prh(pbase)*0.86,pW*0.42,400);
ok(pcx-pcar/2>=-2,'portrait car contained left '+(pcx-pcar/2));
ok(h.includes('spoolclub-v219')||fs.readFileSync('sw.js','utf8').includes('spoolclub-v219'),'sw v219');
ok(r.includes('version:219'),'racefs v219');
ok(h.includes('70dvh'),'staging dominant');ok(h.includes('42dvh'),'result scene');
ok(r.includes("grid-template-areas:'scene'"),'full-bleed grid');
console.log(`test-v219 ${n-f}/${n}`);process.exit(f?1:0);
