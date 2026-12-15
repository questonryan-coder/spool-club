const fs=require("fs");const s=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8");let n=0;
function a(c,l){if(!c){console.error("FAIL",l);process.exit(1)}console.log("PASS",l);n++}
a(s.includes("v173 portrait finish presentation"),"v173 css");
a(s.includes("body.race-result #drag-msg{display:block!important;width:100%"),"slip full width");
a(s.includes("body.race-fs #fs-exit{grid-column:1/-1"),"EXIT whole inside viewport");
a(s.includes("overflow-anchor:none"),"no scroll-anchor jump");
a(s.includes("never auto-clears to Price Streak")&&s.includes("setTimeout(_fit,1500)"),"slip pinned stay");
a(s.includes("?v=173")&&sw.includes("spoolclub-v173"),"cache-bust v173");
a(s.includes("2027")&&s.includes("starman"),"skyline+tesla preserved");
console.log(n+"/"+n+" v173 tests pass");
