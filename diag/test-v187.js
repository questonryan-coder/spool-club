const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v187')&&h.includes('cars.js?v=187')&&!h.includes('?v=186'),'v187 cache-bust');
a(h.includes('if(pick.thruster) cvRollStart=simT;'),'clean fire rolls');
a(h.includes('else { cvRollStart=-9;'),'mistime no roll');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics boost unchanged');
a(h.includes('_rp=(simT-cvRollStart)/0.92'),'0.92s roll');
a(h.includes('_re=_rp-0.22*Math.sin(_rp*Math.PI*2)/(Math.PI*2)'),'near-constant angular velocity');
a(h.includes('rollFlip=Math.cos(_re*Math.PI*2)'),'full 360');
a(h.includes('Math.abs(rollFlip)<0.02'),'edge-on thin, no mirror pop');
a(!h.includes('rollFlip<0?-0.12:0.12'),'old 12% clamp gone');
a(h.includes('rollLift=rollK*rollK*(h*0.9+18)'),'sin^2 lift zero-velocity ends');
a(h.includes('0.5-0.27*rollK')&&h.includes('1-0.38*rollK'),'shadow tracks lift');
a(h.includes('reflA*(1-rollK)'),'reflection fades, no pop');
a(h.includes('rearY=youBaseY-6-(youPos.lift||0)'),'trail glued to airborne sill');
a(h.includes('youPos.rollK>0.05')&&h.includes('thruster ribbon'),'cyan ribbon traces arc');
a(h.includes('isYou&&!isGhost&&car.thruster&&!REDUCED'),'ghost/reduced excluded');
a(h.includes('phase==="racing"||phase==="done"'),'roll finishes through stripe');
// math frame-by-frame
const flip=p=>{const e=p-0.22*Math.sin(p*2*Math.PI)/(2*Math.PI);let v=Math.cos(e*2*Math.PI);if(Math.abs(v)<0.02)v=v<0?-0.02:0.02;return v};
a(Math.abs(flip(0)-1)<1e-9&&Math.abs(flip(1)-1)<1e-9,'upright start/end');
a(Math.abs(flip(0.5)+1)<1e-9,'inverted apex');
let mx=0,prev=flip(0);for(let i=1;i<=1000;i++){const v=flip(i/1000);mx=Math.max(mx,Math.abs(v-prev));prev=v}
a(mx<0.05,'no frame snap maxStep='+mx.toFixed(4));
let sym=0;for(let i=0;i<=100;i++)sym=Math.max(sym,Math.abs(flip(i/100)-flip(1-i/100)));
a(sym<1e-9,'symmetric roll');
console.log((n-f)+'/'+n+' v187 tests pass');process.exit(f?1:0);
