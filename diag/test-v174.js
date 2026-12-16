// v174 Orbital Catch: chord quest, perfect run, secret Roadster
const fs=require("fs"),vm=require("vm");
const s=fs.readFileSync("index.html","utf8"),cars=fs.readFileSync("cars.js","utf8");
let n=0;function a(c,l){if(!c){console.error("FAIL",l);process.exit(1)}console.log("PASS",l);n++}
// pure perfect logic extracted live
const m=s.match(/function orbitalPerfect\(run,grades,need\)\{[^}]+\}[^}]*\}/);
a(!!m,"orbitalPerfect present");
const ctx={};vm.createContext(ctx);vm.runInContext(m[0],ctx);
const P=ctx.orbitalPerfect,full={chord:true,launchPerfect:true,nosPerfect:true};
a(P(full,["PERFECT","PERFECT","PERFECT"],3)===true,"perfect run unlocks");
a(P({chord:false,launchPerfect:true,nosPerfect:true},["PERFECT"],1)===false,"no chord no unlock");
a(P({chord:true,launchPerfect:false,nosPerfect:true},["PERFECT"],1)===false,"launch must be perfect");
a(P({chord:true,launchPerfect:true,nosPerfect:false},["PERFECT"],1)===false,"nitrous must be dead-center");
a(P(full,["PERFECT","GOOD"],2)===false,"every shift PERFECT");
a(P(full,["PERFECT"],3)===false,"all shifts required");
// chord gate
a(s.includes('act=elm.id==="drag-btn"?"shift"')&&s.includes('elm.id==="nos-btn"?"nos"'),"gate on SHIFT+NITROUS buttons (all input routes funnel here)");
a(s.includes("chordHold.act!==act")&&s.includes("orbitalChord(); return;"),"partner press catches, both cancelled");
a(s.includes("},220)}"),"lone press held 220ms then executes");
a(s.includes("img.onclick=null; /* v174 tap no longer catches"),"tap-catch removed starman");
a((s.match(/img\.onclick=null/g)||[]).length===2,"tap-catch removed both");
a(s.includes("SHIFT + NITROUS TOGETHER"),"flyby hint shown");
a(s.includes("window.__spoolOrbital"),"orbital API exposed");
// stages
a(s.includes("starman.races%3===0"),"stage1 every 3rd race");
a(s.includes("roadster.runs%2===0")&&s.includes("(_st===3)"),"stage2 every 2nd, stage3 every race");
a(s.includes("orbitalStage()===3&&counts"),"perfect verdict at finish, quarter only");
a(s.includes('garage.push({id:"roadster2"'),"unlock adds drivable to garage");
a(s.includes("mine.push(_rc)"),"unlock joins car list immediately");
// secret machine
a(cars.includes('id:"roadster2"')&&cars.includes("secret:true")&&cars.includes("thruster:true"),"secret thruster machine in roster data");
a((s.match(/!m\.secret/g)||[]).length>=7,"secret excluded sets/shop/rival/count");
a(s.includes("THRUSTER BURST")&&s.includes("THRUSTER MISFIRE"),"thruster burst + mistime punishment");
a(s.includes('c.id==="roadster2") return 4'),"thruster stages gears");
a(fs.statSync("art/side/roadster2.webp").size>10000&&fs.statSync("art/cut/roadster2.webp").size>10000,"both-lane art present");
a(s.includes("ORBITAL CATCH · SECRET QUEST")&&s.includes("Same chord on every device"),"quest card explains chord all devices");
a(s.includes("?v=174")&&fs.readFileSync("sw.js","utf8").includes("spoolclub-v174"),"cache-bust v174");
console.log(n+"/"+n+" v174 orbital tests pass");
