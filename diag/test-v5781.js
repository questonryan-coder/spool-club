const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
at=fs.readFileSync('attract.js','utf8'),sfx=fs.readFileSync('sfx.js','utf8'),
terms=fs.readFileSync('terms.html','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v5781'),'v5781 cache');
ok(idx.includes('sfx.js?v=5781')&&idx.includes('attract.js?v=5781')&&idx.includes('arcade.js?v=5781'),'cache-busts');
ok(idx.includes('v5757 skyline taller lit towers'),'skyline soul');
ok(idx.includes('v5757 wet asphalt'),'wet asphalt');
ok(idx.includes('v5757 exhaust scale up'),'exhaust scale');
ok(at.includes('v5757 epic Orbital cameo'),'orbital attract cameo');
ok(sfx.includes('six distinct crew motifs'),'crew motifs');
ok(sfx.includes('machineSig:function'),'machine signatures');
['orbitalCatch','barrelRoll','launchPerfect','foul','doorToDoor','photoFinish','trophy','treeGreen'].forEach(c=>ok(sfx.includes(c+':function'),'cue '+c));
ok(idx.includes('window.__spoolSfx.foul()'),'foul wired');
ok(idx.includes('window.__spoolSfx.launchPerfect()'),'launch wired');
ok(arc.includes('window.__spoolSfx.orbitalCatch()'),'catch wired');
ok(terms.includes('Original audio')&&terms.includes('owned by Queston Safety Systems LLC'),'terms audio ownership');
ok(!/pink[- ]?slip/i.test(idx.replace(/pinkslip\.js/g,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
