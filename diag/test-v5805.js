const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
mus=fs.readFileSync('music.js','utf8'),sfx=fs.readFileSync('sfx.js','utf8'),
arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v5805'),'v5805 cache');
ok(idx.includes('music.js?v=5805')&&idx.includes('sfx.js?v=5805')&&idx.includes('arcade.js?v=5805'),'cache-busts');
['menu','staging','bracket','garage','shop','results','attract','orbital','daily','king','monster','credits']
 .forEach(b=>ok(mus.includes(b+':{bpm:'),'bed '+b));
ok(mus.includes('bedForSurface')&&mus.includes('MutationObserver'),'bed follows surface');
ok(mus.includes('Queston Safety Systems LLC'),'beds QSS-owned');
['crewVariant','familyOf','familyLayer','marginCall','streakCall','orbitalStage','orbitalReveal','gearTone']
 .forEach(c=>ok(sfx.includes(c+':function'),'cue '+c));
ok(idx.includes('marginCall(mov,true)')&&idx.includes('marginCall(mov,false)'),'margin wired');
ok(idx.includes('streakCall(window.__spoolStreak)'),'streak wired');
ok(idx.includes('gearTone(gear+1)'),'gear tone wired');
ok(idx.includes('"idle")')&&idx.includes('"launch")')&&idx.includes('"nitro")'),'family layers wired');
ok(arc.includes('crewVariant(t.bpm,t.nick,"intro")'),'crew variant wired');
ok(sfx.includes('~160 distinct cue types'),'honest count');
ok(!/pink[- ]?slip/i.test(idx.replace(/pinkslip\.js/g,'')),'no pink-slip wording');
// runtime stub: familyOf mapping + catalog
const vm=require('vm');const sb={window:{},document:{addEventListener(){},querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){}},navigator:{},console,setTimeout,clearTimeout,setInterval,clearInterval,Date,Math};
sb.window=sb;vm.createContext(sb);
try{vm.runInContext(sfx,sb);}catch(e){}
const S=sb.__spoolSfx||sb.window.__spoolSfx;
ok(!!S,'sfx loads in stub');
if(S){ok(S.familyOf('2.85L twin-turbo flat-6')==='flat6','family flat6');
ok(S.familyOf('5.0L V8')==='v8','family v8');
ok(S.familyOf('',true)==='monster','family monster');
ok(S.familyOf('',false,true)==='orbital','family orbital');
ok(S.catalog().musicBeds===12&&S.catalog().familyLayers===36,'catalog counts');}
console.log(p+'/'+(p+f));process.exit(f?1:0);
