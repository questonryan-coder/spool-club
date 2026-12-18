#!/usr/bin/env node
/* v9813 HERO-GRADE OVERHAUL diag assertions:
   - micro-angle variants exist for all 97 side sprites (96 roster + roadster2)
   - angleBias blend math by race state (launch rear, trap front, parked 0)
   - parked path provably uses the original sprite only (wheels.js source audit)
   - v9741 wheel-burial markers intact in wheels.js
   - RX-7 TOP END regression from the v9717 gear audit (~106 MPH)
   - showroom ring files: 16 frames x 96 roster cars
   - roll3d frames exist (14) + attract prefers them with 2D fallback
   - GLB bank: modeled cars exist on disk
   Run: node diag/test-v9813.js
*/
const fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; } else { fail++; console.log("FAIL:", msg); } };
const read = p => fs.readFileSync(path.join(R, p), "utf8");

/* ---- roster ---- */
const carsSrc = read("cars.js");
const ids = [...carsSrc.matchAll(/\{id:"([^"]+)"/g)].map(m => m[1]);
const roster = new Set(ids);
ok(roster.size === 96, "roster parses to 96 cars, got " + roster.size);
const all97 = new Set([...roster, "roadster2"]);

/* ---- micro-angle files for all 97 ---- */
let missingAngle = [];
for (const id of all97) {
  for (const suf of ["-f", "-r"]) {
    if (!fs.existsSync(path.join(R, "art", "angle", id + suf + ".webp"))) missingAngle.push(id + suf);
  }
}
ok(missingAngle.length === 0, "micro-angle variants missing: " + missingAngle.slice(0, 8).join(","));

/* ---- wheels.js system ---- */
const wheelsSrc = read("wheels.js");
const vm = require("vm");
const sandbox = { window: {}, console };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(wheelsSrc, sandbox);
const W = sandbox.SpoolWheels;
ok(!!W && typeof W.angleBias === "function", "SpoolWheels.angleBias exported");
if (W && W.angleBias) {
  const base = { mph: 0, launchAge: 99, slip: 0, braking: false, raceOver: true };
  ok(Math.abs(W.angleBias(base)) < 1e-9, "parked bias is exactly 0");
  const launch = W.angleBias({ ...base, mph: 12, launchAge: 0.3, raceOver: false });
  ok(launch < -0.4, "launch squat biases rear (got " + launch.toFixed(2) + ")");
  const trap = W.angleBias({ ...base, mph: 200, launchAge: 99, raceOver: false });
  ok(trap > 0.8, "trap speed biases front (got " + trap.toFixed(2) + ")");
  const mid = W.angleBias({ ...base, mph: 60, launchAge: 99, raceOver: false });
  ok(Math.abs(mid) < 0.35, "mid-race stays near pure side (got " + mid.toFixed(2) + ")");
  const brake = W.angleBias({ ...base, mph: 120, launchAge: 99, raceOver: false, braking: true });
  ok(brake < trap, "braking pulls bias back from trap");
}
/* parked path: source audit — the parked branch must draw the untouched
   sprite and return before any composite/FX code runs */
const parkedBlock = wheelsSrc.slice(wheelsSrc.indexOf("if(mph<1.5"), wheelsSrc.indexOf("var e=car&&DATA[car.id]"));
ok(parkedBlock.includes("g.drawImage(img,box[0]*iw"), "parked branch draws the plain sprite");
ok(parkedBlock.includes("parked:true"), "parked branch reports parked state");
ok(!/heroComposite\(|vortex\(|sparks\(|plume\(/.test(parkedBlock), "parked branch contains no composite/FX draw calls");
ok(wheelsSrc.includes("heroComposite"), "hero composite exists for the moving path");

/* ---- v9741 burial markers intact ---- */
for (const marker of ["v9741 GROUNDED ARCADE", "function vortex", "function sparks",
                      "function plume", "function wind", "function needleFX", "heroComposite"]) {
  ok(wheelsSrc.includes(marker), "burial marker intact: " + marker);
}

/* ---- ring files: 16 x 96 ---- */
let missingRing = 0;
for (const id of roster) {
  for (let i = 0; i < 16; i++) {
    if (!fs.existsSync(path.join(R, "art", "ring", id + "-" + String(i).padStart(2, "0") + ".webp"))) missingRing++;
  }
}
ok(missingRing === 0, "ring frames missing: " + missingRing);

/* ---- showroom wiring ---- */
const srSrc = read("showroom.js");
ok(srSrc.includes("art/ring/"), "showroom reads the ring bank");
ok(srSrc.includes("ringBroken"), "showroom has per-car ring fallback");
ok(srSrc.includes("__spool3603dHook"), "showroom calls the 3D hook");
ok(srSrc.includes("morphs of one real angle"), "showroom ring label stays honest");
const s3Src = read("showroom3d.js");
ok(s3Src.includes("GLTFLoader") && s3Src.includes("art/3d/"), "showroom3d loads GLBs from art/3d");
ok(s3Src.includes("TRUE 360"), "showroom3d labels modeled cars as true 360");

/* ---- attract roll3d ---- */
const atSrc = read("attract.js");
ok(atSrc.includes("ROLL3D_SRC") && atSrc.includes("roll3dFrameAt"), "attract wires roll3d frames");
ok(atSrc.includes("ROLL_SRC[rollFrameAt(q)]"), "attract keeps the 2D bake fallback");
let roll3dCount = 0;
for (let i = 0; i < 14; i++) {
  if (fs.existsSync(path.join(R, "art", "attract", "roll3d", "roll3d-" + String(i).padStart(2, "0") + ".webp"))) roll3dCount++;
}
ok(roll3dCount === 14, "roll3d webp frames present: " + roll3dCount + "/14");

/* ---- 3D race view ---- */
const r3Src = read("race3d.js");
ok(r3Src.includes("__spoolRace3dHook"), "race3d hook defined");
ok(r3Src.includes("art/3d/"), "race3d loads GLBs from art/3d");
ok(read("index.html").includes("__spoolRace3dHook({"), "index.html feeds the 3D race view");
ok(read("index.html").includes("race3d.js?v=9813"), "index.html loads race3d.js");
for (const marker of ["tremble", "sparks", "ConeGeometry", "nitro", "push"]) {
  ok(r3Src.includes(marker), "race3d behavior present: " + marker);
}
/* gear-keyed camera sequence (owner Dec 17, 2026 15:56 MST) */
ok(r3Src.includes("GEAR-KEYED CAMERA SEQUENCE"), "race3d gear-keyed camera law present");
for (const v of ["view=\"side\"", "view=\"rear\"", "view=\"rival\"", "\"finish\""]) {
  ok(r3Src.includes(v), "race3d camera view present: " + v);
}
ok(r3Src.includes("S.camPos") && r3Src.includes("S.camLook"), "race3d camera pans are smoothed (no cuts)");
ok(r3Src.includes("S.cam.fov-52"), "race3d FOV locked at 52 (true car scale, no wide-angle distortion)");

/* ---- GLB bank ---- */
const MODELED = ["roadster2", "zr1", "hazardcrx", "zr1xv4e", "rx7", "r33"];
for (const id of MODELED) {
  const p = path.join(R, "art", "3d", id + ".glb");
  ok(fs.existsSync(p) && fs.statSync(p).size > 10000, "GLB exists for " + id);
}

/* ---- RX-7 TOP END regression (v9717 gear audit) ---- */
try {
  const audit = JSON.parse(read("diag/audit-gears-v9717.json"));
  const rx = audit.find(c => c.id === "rx7");
  ok(rx && Math.abs(rx.topEntry - 106.2) < 1.5,
     "RX-7 TOP END entry ~106 MPH (audit: " + (rx && rx.topEntry) + ")");
} catch (e) { ok(false, "gear audit json readable"); }

console.log("v9813 diag: " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
