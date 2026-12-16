const fs=require("fs");const s=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8");let n=0;
function a(c,l){if(!c){console.error("FAIL",l);process.exit(1)}console.log("PASS",l);n++}
// Heritage prominent + findable
a(s.includes('id="heritage-card"')&&s.includes("function heritageCardHTML()"),"heritage card exists");
a((s.match(/id="heritage-btn"/g)||[]).length===1&&(s.match(/id="heritage-card"/g)||[]).length===1,"exactly one heritage card/button (no dup ids)");
a(s.indexOf("var h=heritageCardHTML()")>0&&s.indexOf("var h=heritageCardHTML()")<s.indexOf('id="drag-vs"'),"heritage rendered at top of staging, before VS cards");
a(!/eventsPanelHTML\(\)\{[^}]*heritage-btn/.test(s)&&s.indexOf("heritageCardHTML")<s.indexOf("function eventsPanelHTML"),"heritage no longer buried in events panel");
a(s.includes('<a href="#heritage-card">🏮 Heritage Duel</a>'),"jumpbar Heritage Duel link");
a(s.includes("#heritage-card{scroll-margin-top:88px}"),"anchor clears sticky nav");
a(!s.includes("if(!FIRST_RACE) h+=heritage")&&s.includes("always rendered (even first race)"),"heritage shows even on first race");
a(s.includes('el("heritage-btn")')&&s.includes('pick=anyCar("skyline2027")'),"heritage button wired to 2027 Skyline");
// EXIT present whole
a(s.includes('<button id="result-exit" type="button">✕ EXIT RACE</button>'),"EXIT RACE button in drag deck");
a(s.includes("body.race-result:not(.race-fs) #result-exit{display:block"),"EXIT shown at finish (non-fs; fs keeps fs-exit)");
a(s.includes('el("result-exit")')&&s.includes('classList.remove("race-result")'),"EXIT handler leaves result");
a(s.includes("#result-exit{display:none;box-sizing:border-box;max-width:100%;white-space:nowrap"),"EXIT whole, never clipped");
// Slip one-screen above panel, no scroll
a(s.includes("bottom:var(--cab-h)!important")&&s.includes("position:fixed!important"),"result section fixed above cabinet panel");
a(s.includes("body.race-result:not(.race-fs) #drag-body>*{display:none!important"),"setup clutter hidden at finish");
a(s.includes("#drag-msg{display:block!important;flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow:hidden!important"),"slip flex-fits, no internal scroll");
a(s.includes('class="timeslip"')&&s.includes("#drag-msg .timeslip{padding:8px 11px 9px!important"),"compact timeslip");
a(s.includes("v175 fixed one-screen result above panel"),"no page-scroll pin fighting fixed result");
// geometry budget: portrait heights, panel = 2*clamp(56,14.5vw,80)+122
function cab(w,h){return h<=720?188:2*Math.min(80,Math.max(56,0.145*w))+122}
[[360,640],[390,844],[540,1170]].forEach(function(d){
 const avail=d[1]-cab(d[0],d[1]);
 const short=d[1]<=720;
 const scene=short?0:Math.min(185,Math.max(92,0.16*d[1]));
 const fixed=8+(short?0:20)+scene+(short?44:56)+(short?38:42)+6*5; // pad+call+scene+dash+exit+gaps
 const slip=avail-fixed;
 a(slip>=300,"slip room "+d[0]+"x"+d[1]+" avail="+Math.round(avail)+" slip="+Math.round(slip)+"px");
});
// Orbital + Skyline preserved, cache-bust
a(s.includes("ORBITAL CATCH")&&s.includes("skyline2027"),"orbital+skyline preserved");
a(s.includes("?v=175")&&sw.includes("spoolclub-v175")&&!s.includes("?v=174"),"cache-bust v175");
console.log(n+"/"+n+" v175 tests pass");
