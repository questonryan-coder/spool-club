// v172 Tesla easter eggs survive race-live: sky overlay + triggers + art
const fs=require("fs");const s=fs.readFileSync("index.html","utf8");let n=0;
function a(c,l){if(!c){console.error("FAIL",l);process.exit(1)}console.log("PASS",l);n++}
a(s.includes("body.race-live #sky{display:block!important;position:fixed"),"sky overlay shown race-live");
a(s.includes("body.race-live #sky img{pointer-events:auto"),"flyby tappable");
a(s.includes('id="starman" src="art/starman.jpg"'),"starman img");
a(s.includes('id="roadster2" src="art/roadster2.jpg"')&&s.includes("transform:rotate(180deg)"),"roadster2 upside down");
a(s.includes("maybeStarman();"),"starman trigger called");
a(s.includes("starman.races===3")&&s.includes("Math.random()<0.02"),"starman guaranteed 3rd + 2%");
a(s.includes("roadster.runs=(roadster.runs||0)+1")&&s.includes("maybeRoadster();"),"roadster trigger at launch");
a(s.includes("roadster.runs===2"),"roadster guaranteed run2");
a(fs.statSync("art/starman.jpg").size>10000&&fs.statSync("art/roadster2.jpg").size>10000,"art present");
a(s.includes("?v=172")&&fs.readFileSync("sw.js","utf8").includes("spoolclub-v172"),"cache-bust v172");
console.log(n+"/"+n+" v172 tesla tests pass");
