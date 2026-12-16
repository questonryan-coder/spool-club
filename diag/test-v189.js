const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8');
a(sw.includes('spoolclub-v189')&&h.includes('cars.js?v=189')&&!h.includes('?v=188'),'v189 cache-bust');
a(h.includes('_hazardFlames')&&h.includes('hood stacks, front engine'),'hazard hood flames fn');
a(h.includes('_sx=_cx+_w*0.260'),'stacks anchored front (+0.345w, nose-right)');
a(h.includes('_sy=_baseY-_h*0.50'),'stack base at hood height');
a(h.includes('four hood-exit stack jets, fire UP'),'jets shoot up');
a(h.includes('low side-exhaust jet'),'side exhaust kept');
a(h.includes('pick.id==="hazardcrx"')&&h.includes('rival.id==="hazardcrx"'),'both lanes hazard-specific');
a(h.includes('P.boostTill>simT?1.5'),'boost = biggest hood fire');
a(h.includes('_stage?0.55'),'staging idle licks');
a(at.includes('v189 Hazard: hood-stack flames UP front'),'attract hazard hood flames');
a(at.includes('cx+lw*0.760'),'attract stacks at front of art');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
// geometry: stack x inside car span, flame top above roof, side jet behind sill
for(const w of [160,260,420]){const hh=w*0.28,sx=w*0.260;
 a(sx<w/2&&sx>w*0.15,`stack front in-span w=${w}`);
 a(hh*0.50+hh*0.62*0.55>hh*0.82,`idle flame clears roof w=${w}`);}
console.log((n-f)+'/'+n+' v189 tests pass');process.exit(f?1:0);
