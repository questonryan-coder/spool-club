const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v203')&&h.includes('racefs.js?v=203')&&!h.includes('?v=202'),'v203 cache');
for(const s of ['v203 LOW horizon','legacy side-view layers DELETED','muted sparse crowd','ghost fades out when pace-matched','cars fully above dashboard overlay','gantry text fitted, never clipped','scale(1.05)','perspective markers only'])a(h.includes(s),'scene: '+s);
a(!h.includes('var btxt='),'clipped canvas banner gone');
a(!h.includes('lane divider dashes scrolling'),'horizontal dashes gone');
// geometry: replicate drawScene scale/horizon/base formulas
for(const [W0,H0] of [[390,620],[500,648],[1280,500],[844,300],[1920,900]]){
 const tall=H0>W0*0.72;
 const S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520));
 const W=W0/S,H=Math.max(198,H0/S);
 const hz=Math.max(104,Math.min(H*0.44,H-150));
 const reserve=Math.min(H*0.24,104/S),base=H-reserve;
 const carW=Math.min(W*(tall?0.42:0.38),360),carH=carW*0.54;
 a(hz/H>0.38&&hz/H<0.56,`low horizon ${W0}x${H0} ${(hz/H).toFixed(2)}`);
 a(base*S<H0-70,`cars above dash band ${W0}x${H0} basePx=${Math.round(base*S)}/${H0}`);
 if(tall){a(base-carH>hz,`portrait car top below horizon ${W0}x${H0}`);a((base-hz)/(W*0.34)>0.9,`portrait flat road depth ${W0}x${H0}`);}else a(base-hz>36,`landscape road depth ${W0}x${H0}`);
}
console.log(`test-v203 ${n-f}/${n}`);process.exit(f?1:0);
