// Node tests for the MONSTER TIER (v38): data integrity, pure logic, Showdown
// exhibition rotation, Monster King boss tuning (full physics sim), and wiring.
// Run: cat cars.js diag/test-monsters-v38.js > /tmp/tm38.js && node /tmp/tm38.js
const fs = require("fs"), path = require("path");
function findRoot() {
  const cands = [process.cwd(), path.join(__dirname, ".."), __dirname];
  for (const c of cands) { try { if (fs.existsSync(path.join(c, "index.html")) && fs.existsSync(path.join(c, "cars.js"))) return c; } catch (e) {} }
  return process.cwd();
}
const ROOT = findRoot();
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");

let fails = 0;
function check(name, cond) { if (cond) { console.log("PASS " + name); } else { fails++; console.log("FAIL " + name); } }

// extract the pure-logic block verbatim (same markers as the Drag King tests)
const pStart = html.indexOf("// --- Drag King pure logic");
const pEnd = html.indexOf("// --- end Drag King pure logic ---");
if (pStart < 0 || pEnd < 0) { console.log("FAIL pure-logic markers present"); process.exit(1); }
eval(html.slice(pStart, pEnd));

// ---------- 1. data integrity ----------
check("CARS still exactly 48 real cars", CARS.length === 48);
check("MONSTERS exists with 8 concept builds", typeof MONSTERS !== "undefined" && MONSTERS.length === 8);
check("no monster id collides with a real car", MONSTERS.every(m => !CARS.some(c => c.id === m.id)));
check("every monster flagged monster:true with et/trap/role", MONSTERS.every(m => m.monster === true && typeof m.et === "number" && typeof m.trap === "number" && typeof m.role === "string"));
const roles = {};
MONSTERS.forEach(m => { roles[m.role] = (roles[m.role] || 0) + 1; });
check("roles: 1 king, 1 chase, 3 exhibition, 3 vault", roles.king === 1 && roles.chase === 1 && roles.exhibition === 3 && roles.vault === 3);
check("every monster art file exists on disk", MONSTERS.every(m => fs.existsSync(path.join(ROOT, m.art))));
check("detail dossier art exists", fs.existsSync(path.join(ROOT, "art/monster-jesko-detail.jpg")) && fs.existsSync(path.join(ROOT, "art/monster-zr1x-detail.jpg")));
check("real roster untouched: kingCarOf is still the real ZR1", kingCarOf().id === "zr1" && kingCarOf().zero === 2.3);

// ---------- 2. monster king pure logic ----------
const MK = monsterKingCar();
check("Monster King is the ZR1X V4-E (2000 hp, 1.42s, 7.85 @ 182)", MK && MK.id === "zr1xv4e" && MK.hp === 2000 && MK.zero === 1.42 && MK.et === 7.85 && MK.trap === 182);
check("Jesko V4-E chase car: 1.35s, 7.42 @ 198", (() => { const j = monsterById("jeskov4e"); return j && j.zero === 1.35 && j.et === 7.42 && j.trap === 198 && j.role === "chase"; })());
check("mkUnlocked: fresh king state (never slain) stays locked", mkUnlocked({ week: -1, beaten: false, paid: false, weekOf: "", date: "" }) === false);
check("mkUnlocked: a past King slaying (weekOf set) unlocks", mkUnlocked({ week: 3, beaten: false, paid: false, weekOf: "2026-12-14", date: "2026-12-15" }) === true);
check("mkUnlocked: date-only record unlocks", mkUnlocked({ weekOf: "", date: "2026-12-15" }) === true);
check("mkApplyWin: first win awards (1) and stamps the state", (() => { const st = { beaten: false, date: "" }; const r = mkApplyWin(st, "2026-12-20"); return r === 1 && st.beaten === true && st.date === "2026-12-20"; })());
check("mkApplyWin: second win awards nothing (0), one-time earn", (() => { const st = { beaten: true, date: "2026-12-20" }; return mkApplyWin(st, "2026-12-21") === 0; })());
check("anyCar resolves real, monster, and bogus ids", anyCar("zr1").id === "zr1" && anyCar("jeskov4e").monster === true && anyCar("nope") === null);

// ---------- 3. showdown: legacy equivalence + exhibition rotation ----------
function legacyPair(d) {
  const MT = [{ k: "hp", low: false }, { k: "top", low: false }, { k: "zero", low: true }][d % 3];
  let a = CARS[(d * 11 + 3) % CARS.length], b = CARS[(d * 17 + 9) % CARS.length], g = 0;
  while ((b.id === a.id || b[MT.k] === a[MT.k]) && g < 60) { b = CARS[(CARS.indexOf(b) + 1) % CARS.length]; g++; }
  const w = MT.low ? (a[MT.k] < b[MT.k] ? a : b) : (a[MT.k] > b[MT.k] ? a : b);
  return [a, b, w];
}
let legacyOK = true, exhOK = true, tieFree = true; const exhSeen = {};
for (let d = 0; d < 96; d++) {
  const pr = sdPairFor(d), w = sdWinnerFor(d), mt = SD_METRICS[d % 3];
  if (pr[0][mt.k] === pr[1][mt.k]) tieFree = false;
  if (w !== (mt.low ? (pr[0][mt.k] < pr[1][mt.k] ? pr[0] : pr[1]) : (pr[0][mt.k] > pr[1][mt.k] ? pr[0] : pr[1]))) exhOK = false;
  if (d % 4 === 3) {
    const ms = pr.filter(c => c.monster);
    if (ms.length !== 1 || SD_MONSTER_POOL.indexOf(ms[0].id) < 0) exhOK = false; else exhSeen[ms[0].id] = true;
  } else {
    const lp = legacyPair(d);
    if (pr[0].id !== lp[0].id || pr[1].id !== lp[1].id || w.id !== lp[2].id) legacyOK = false;
    if (pr.some(c => c.monster)) legacyOK = false;
  }
}
check("non-exhibition days: pairing + winner identical to the legacy formula (96 days)", legacyOK);
check("exhibition days (every 4th): exactly one pool monster, winner consistent", exhOK);
check("no showdown ties across 96 days", tieFree);
check("all three exhibition monsters rotate in", exhSeen.hazardcrx && exhSeen.phantom && exhSeen.crxdrag);
check("sdPairFor is deterministic", sdPairFor(43)[0].id === sdPairFor(43)[0].id && sdPairFor(43)[1].id === sdPairFor(43)[1].id);

// ---------- 4. boss tuning: full physics sim with scripted drivers ----------
// Verbatim physics from the drag strip (index.html).
const VK = 26, KD = 0.00018, DIST = 402.34;
function accelAt(A0, v) { const a = A0 / (1 + v / VK) - KD * v * v; return a < 0.3 ? 0.3 : a; }
function solveA0(zero, top) { let lo = 2, hi = 30, mid = 10; for (let i = 0; i < 16; i++) { mid = (lo + hi) / 2; let v = 0, t = 0; const cap = top * 0.44704; while (t < 12) { v += accelAt(mid, v) * 0.01; if (v > cap) v = cap; t += 0.01; if (v >= 26.8) break; } if (t > zero) lo = mid; else hi = mid; } return mid; }
function etPerf(z) { return 6.4 + 1.30 * z; }
function gearsFor(hp, year) { if (year <= 1992) return 5; if (year <= 2004) return hp > 400 ? 6 : 5; if (year <= 2014) return hp > 550 ? 7 : 6; return hp > 700 ? 8 : 7; }
function runPlayer(car, drv) {
  const A0 = solveA0(car.zero, car.top), cap = car.top * 0.44704, shifts = gearsFor(car.hp, car.year) - 1;
  const gearDur = g => Math.max(0.65, (etPerf(car.zero) * 0.55 / shifts) * (1 - g * 0.05));
  let v = 0, x = 0, t = 0, gear = 0, sweepT = 0, dragF = 1, dragTill = -1, boostF = 1, boostTill = -1, nosDone = false;
  const dt = 0.005;
  while (t < 30) {
    const tL = t - drv.react;
    if (tL >= 0) {
      let f = 1;
      if (t < dragTill) f *= dragF;
      if (t < boostTill) f *= boostF;
      if (t < drv.launchDur) f *= drv.launchF;
      v += accelAt(A0, v) * f * dt; if (v > cap) v = cap; x += v * dt;
      if (gear < shifts) {
        sweepT += dt; const dur = gearDur(gear);
        const shiftAt = drv.shiftQ === "perfect" ? dur * 0.90 : drv.shiftQ === "good" ? dur * 0.97 : dur * 1.05;
        if (sweepT >= shiftAt) { if (drv.shiftQ === "perfect") { dragF = 1.18; dragTill = t + 0.4; } else if (drv.shiftQ === "good") { dragF = 0.94; dragTill = t + 0.5; } else { dragF = 0.78; dragTill = t + 0.7; } gear++; sweepT = 0; }
      }
      if (drv.nos && !nosDone && tL >= drv.nosAt) { boostF = 1.35; boostTill = t + 0.9; nosDone = true; }
      if (x >= DIST) return t;
    }
    t += dt;
  }
  return 30;
}
function runBoss(zero, top, mul, react) {
  const A0 = solveA0(zero, top) * mul, cap = top * 0.44704;
  let v = 0, x = 0, t = 0; const dt = 0.005;
  while (t < 30) { if (t - react >= 0) { v += accelAt(A0, v) * dt; if (v > cap) v = cap; x += v * dt; if (x >= DIST) return t; } t += dt; }
  return 30;
}
const PERFECT = { react: 0.12, launchF: 1.12, launchDur: 1.0, shiftQ: "perfect", nos: true, nosAt: 2.2 };
const GOOD = { react: 0.25, launchF: 0.95, launchDur: 0.6, shiftQ: "good", nos: false, nosAt: 2.2 };
const ALPHA = { zero: 2.3, top: 196, hp: 600, year: 2020 };   // GT-R Nismo, Alpha Stage 3 (effZero 2.3)
const JESKO = monsterById("jeskov4e");
const bossT = runBoss(MK.zero, MK.top, MK_MUL, 0.10);
const alphaPerf = runPlayer(ALPHA, PERFECT), alphaGood = runPlayer(ALPHA, GOOD);
const jeskoPerf = runPlayer({ zero: JESKO.zero, top: JESKO.top, hp: JESKO.hp, year: 2026 }, PERFECT);
console.log("  boss total " + bossT.toFixed(3) + "s | Alpha perfect " + alphaPerf.toFixed(3) + " | Alpha good " + alphaGood.toFixed(3) + " | Jesko perfect " + jeskoPerf.toFixed(3));
check("MK_MUL is the shipped 0.67 endurance-map tune", MK_MUL === 0.67);
check("perfect Alpha GT-R run BEATS the Monster King — hard, not impossible", alphaPerf < bossT && (bossT - alphaPerf) < 0.35);
check("a merely good Alpha run LOSES to the Monster King", alphaGood > bossT);
check("the Jesko V4-E (Golden Drop prize) beats him comfortably", jeskoPerf < bossT - 1.0);
check("boss is no pushover: his total is quicker than a stock ZR1's best day", bossT < runBoss(2.3, 233, 1, 0.10));

// ---------- 5. wiring ----------
check("SW bumped to v39", sw.includes("spoolclub-v39"));
check("golden-monster slot div exists", html.includes('id="golden-monster"'));
check("Golden Monster gated on isGolden and claims jeskov4e into the garage", html.includes('if(!isGolden) return;') && html.includes('garage.push({id:"jeskov4e"'));
check("first Golden Drop premise: di=7 (Dec 14) is a golden day", (((7 * 2654435761) >>> 0) % 10) === 3);
check("monster king state key + trophy renderer wired", html.includes('spoolclub_monsterking') && html.includes("renderGarageMonsterKing") && html.includes('id="monsterking-card"'));
check("monster king award pushes the ZR1X card once, guarded by mkApplyWin", html.includes("mkApplyWin(mkState") && html.includes('garage.push({id:"zr1xv4e"'));
check("drag strip: mkMode rival + endurance-map A0 wired", html.includes("if(mkMode){ rival=monsterKingCar();") && html.includes("*MK_MUL"));
check("drag strip: car picker resolves monsters (carById via anyCar)", html.includes("function carById(id){ return anyCar(id); }"));
check("monster concept data unchanged in cars.js (parity tunes at runtime)", monsterById("jeskov4e").zero === 1.35 && monsterById("zr1xv4e").zero === 1.42 && monsterById("zr1xv4e").et === 7.85);
check("garage grid resolves monsters and badges the class", html.includes("var c=anyCar(e.id); if(!c) return;") && html.includes("MONSTER CLASS"));
check("v38 NO STAGES shortcut removed by the parity pass", !html.includes("NO STAGES. IT IS ALREADY BEYOND THEM."));
check("Monster Vault wired at 300 coins with the vault trio", html.includes("THE MONSTER VAULT") && html.includes("mv-btn") && html.includes("coins.bal<300") && html.includes("300 COINS"));
check("showdown uses the shared pairing helper; recap uses the shared winner", html.includes("var pr=sdPairFor(di);") && html.includes("var sw2=sdWinnerFor(ydi);"));
check("exhibition banner labels concept builds in showdown", html.includes("EXHIBITION") && html.includes("CONCEPT BUILDS (fantasy specs, not factory cars)"));
check("coins stay earn-only: no new coin purchase path introduced", !html.includes("buyCoins") && !/monsters[\s\S]{0,200}stripe/i.test(html));

console.log(fails ? ("\n" + fails + " FAILURES") : "\nALL MONSTER V38 TESTS PASSED");
process.exit(fails ? 1 : 0);
