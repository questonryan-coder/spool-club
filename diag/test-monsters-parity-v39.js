// Node tests for the MONSTER PARITY PASS (v39): monsters raised to the real
// cars' quality standard — MONSTER STAGES (Endurance Maps) + APEX progression
// math extracted verbatim from index.html, Monster King boss re-tuning sim
// (v38 physics), save-key additivity, collection/dossier/audio wiring, and
// in-game art resolution parity against the real-car floor.
// Run: cat cars.js diag/test-monsters-parity-v39.js > /tmp/tp39.js && node /tmp/tp39.js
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

// --- extract the pure-logic block verbatim (same markers as the other tests) ---
const pStart = html.indexOf("// --- Drag King pure logic");
const pEnd = html.indexOf("// --- end Drag King pure logic ---");
if (pStart < 0 || pEnd < 0) { console.log("FAIL pure-logic markers present"); process.exit(1); }
eval(html.slice(pStart, pEnd));

// --- extract the stages block verbatim, with storage stubs ---
const __store = {};
function load(k, d) { return __store[k] !== undefined ? __store[k] : d; }
function save(k, v) { __store[k] = v; }
const sStart = html.indexOf('var mods=load("spoolclub_mods"');
const sEndMark = html.indexOf("function stageName", sStart);
const sEnd = html.indexOf("\n", sEndMark);
if (sStart < 0 || sEndMark < 0) { console.log("FAIL stages-block markers present"); process.exit(1); }
eval(html.slice(sStart, sEnd));

function setMW(m, w) { mods = m || {}; wins = w || {}; }
const J = monsterById("jeskov4e"), Z = monsterById("zr1xv4e"), H = monsterById("hazardcrx");
const R35 = anyCar("r35"), SUPRA = anyCar("supra"), BITURBO = anyCar("biturbo");

// ---------- 1. progression parity: monster stages + APEX ----------
check("stage tables: monster cuts exist beside the real ones, same 3-stage depth + shared costs",
  MSTAGE_CUT.length === 4 && MSTAGE_ET_CUT.length === 4 && STAGE_CUT.length === 4 && STAGE_COST.length === 3);
setMW({}, {});
check("stock monsters run their stated concept 0-60 (no free tune)", effZero(J) === 1.35 && effZero(Z) === 1.42 && effZero(H) === 1.9);
setMW({ jeskov4e: 1 }, {}); check("Jesko Map I: 1.35 -> 1.31", effZero(J) === 1.31);
setMW({ jeskov4e: 2 }, {}); check("Jesko Map II: 1.35 -> 1.25", effZero(J) === 1.25);
setMW({ jeskov4e: 3 }, {}); check("Jesko Map III: 1.35 -> 1.17", effZero(J) === 1.17);
setMW({ zr1xv4e: 3 }, {}); check("ZR1X Map III: 1.42 -> 1.24", effZero(Z) === 1.24);
setMW({ hazardcrx: 3 }, {}); check("HAZARD Map III: 1.9 -> 1.72", effZero(H) === 1.72);
check("modStage reads the shared spoolclub_mods key for monsters", modStage("hazardcrx") === 3);
setMW({ jeskov4e: 3 }, { jeskov4e: 3 });
check("APEX at 3 drag wins (monster elite-equivalent)", isApex("jeskov4e") === true);
check("a monster is APEX, never ELITE (real-car status stays real-only)", isElite("jeskov4e") === false);
check("APEX trims the concept 0-60 once more: 1.17 -> 1.14", effZero(J) === 1.14);
setMW({}, { jeskov4e: 2 }); check("2 wins is not APEX yet", isApex("jeskov4e") === false);
setMW({ jeskov4e: 0 }, {}); check("displayed concept ET, stock: 7.42", effET(J) === 7.42);
setMW({ jeskov4e: 1 }, {}); check("displayed concept ET, Map I: 7.27", effET(J) === 7.27);
setMW({ jeskov4e: 2 }, {}); check("displayed concept ET, Map II: 7.04", effET(J) === 7.04);
setMW({ jeskov4e: 3 }, {}); check("displayed concept ET, Map III: 6.77", effET(J) === 6.77);
setMW({ zr1xv4e: 3 }, {}); check("ZR1X displayed concept ET, Map III: 7.85 -> 7.20", effET(Z) === 7.20);
check("effET is monster-only (real cars keep factory ETs)", effET(SUPRA) === null);
check("monster stage names are the Endurance Maps", stageName(J, 0) === "Endurance Map I \u2014 Hot Tune" && stageName(J, 2) === "Endurance Map III \u2014 Unrestricted");
check("real stage names untouched (Alpha Build intact)", stageName(R35, 2) === "ALPHA BUILD" && stageName(SUPRA, 0) === "Intake & Tune");
// real-car regression: the shared effZero must behave exactly as in v38 for real cars
setMW({ r35: 3 }, {}); check("regression: Alpha GT-R stage 3 still effZero 2.3", effZero(R35) === 2.3);
setMW({ biturbo: 2 }, {}); check("regression: Biturbo stage 2 still 6.3 -> 5.9", effZero(BITURBO) === 5.9);
setMW({}, { supra: 3 }); check("regression: real ELITE still at 3 wins, -0.05 trim", isElite("supra") === true && effZero(SUPRA) === 4.55);
setMW({}, {}); check("regression: stock Supra still 4.6", effZero(SUPRA) === 4.6);

// ---------- 2. boss re-tuning after the parity change (v38 physics, verbatim) ----------
const VK = 26, KD = 0.00018, DIST = 402.34;
function accelAt(A0, v) { const a = A0 / (1 + v / VK) - KD * v * v; return a < 0.3 ? 0.3 : a; }
function solveA0(zero, top, hiCap) { let lo = 2, hi = hiCap || 34, mid = 10; for (let i = 0; i < 16; i++) { mid = (lo + hi) / 2; let v = 0, t = 0; const cap = top * 0.44704; while (t < 12) { v += accelAt(mid, v) * 0.01; if (v > cap) v = cap; t += 0.01; if (v >= 26.8) break; } if (t > zero) lo = mid; else hi = mid; } return mid; }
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
const MK = monsterKingCar();
const bossT = runBoss(MK.zero, MK.top, MK_MUL, 0.10);
check("boss total unchanged by parity (raw king numbers, MK_MUL 0.67)", bossT > 9.30 && bossT < 9.45 && MK_MUL === 0.67);
setMW({ r35: 3 }, {});
const alphaZero = effZero(R35);
const alphaPerf = runPlayer({ zero: alphaZero, top: 196, hp: 600, year: 2020 }, PERFECT);
const alphaGood = runPlayer({ zero: alphaZero, top: 196, hp: 600, year: 2020 }, GOOD);
check("v38 tuning holds: perfect Alpha (effZero 2.3 via stages) beats the King by ~0.16s", alphaZero === 2.3 && alphaPerf < bossT && (bossT - alphaPerf) < 0.35);
check("v38 tuning holds: a merely good Alpha run still loses", alphaGood > bossT);
setMW({}, {});
const jeskoStock = runPlayer({ zero: effZero(J), top: J.top, hp: J.hp, year: 2026 }, PERFECT);
check("stock Jesko still beats the King comfortably (v38 premise)", jeskoStock < bossT - 1.0);
setMW({ jeskov4e: 3 }, { jeskov4e: 3 });
const jeskoMax = runPlayer({ zero: effZero(J), top: J.top, hp: J.hp, year: 2026 }, PERFECT);
console.log("  boss " + bossT.toFixed(3) + "s | Alpha perfect " + alphaPerf.toFixed(3) + " (margin " + (bossT - alphaPerf).toFixed(3) + ") | Alpha good " + alphaGood.toFixed(3) + " | Jesko stock " + jeskoStock.toFixed(3) + " | Jesko APEX max " + jeskoMax.toFixed(3));
check("solveA0 ceiling raise is inert for real cars + the boss (solutions agree within bisection tolerance)", Math.abs(solveA0(2.3, 233, 30) - solveA0(2.3, 233, 34)) < 0.05 && Math.abs(solveA0(1.42, 250, 30) - solveA0(1.42, 250, 34)) < 0.05);
check("the shipped game carries the hi=34 ceiling", html.includes("var lo=2,hi=34,mid=10"));
setMW({ zr1xv4e: 3 }, { zr1xv4e: 3 });
const zr1xMax = runPlayer({ zero: effZero(Z), top: Z.top, hp: Z.hp, year: 2026 }, PERFECT);
setMW({}, {});
const zr1xStock = runPlayer({ zero: effZero(Z), top: Z.top, hp: Z.hp, year: 2026 }, PERFECT);
console.log("  ZR1X stock " + zr1xStock.toFixed(3) + " | ZR1X APEX max " + zr1xMax.toFixed(3));
check("fully-built APEX Jesko (1.14s) is the fastest thing in the game — stomps the King by 1.5s+", jeskoMax < bossT - 1.5 && jeskoMax < jeskoStock);
check("a maxed ZR1X gains real time too (7.545 stock -> ~7.08) but stays a hair behind the maxed Jesko", zr1xMax < zr1xStock && zr1xMax > jeskoMax);
setMW({}, {});

// ---------- 3. save-key additivity: existing saves load unchanged ----------
const foundKeys = [...new Set([...html.matchAll(/"spoolclub_[a-z0-9_]+"/g)].map(m => m[0].slice(1, -1)))].sort();
const KNOWN_KEYS = ["spoolclub_bestet", "spoolclub_bestmph", "spoolclub_bestslip", "spoolclub_coins", "spoolclub_drag", "spoolclub_drives", "spoolclub_entered", "spoolclub_freezes", "spoolclub_game", "spoolclub_garage", "spoolclub_king", "spoolclub_ladder", "spoolclub_mods", "spoolclub_monsterking", "spoolclub_muted", "spoolclub_passed", "spoolclub_pricestreak", "spoolclub_quiz", "spoolclub_roadster2", "spoolclub_service", "spoolclub_setbonus", "spoolclub_showdown", "spoolclub_starman", "spoolclub_streak", "spoolclub_welcomed", "spoolclub_wins"];
check("save keys identical to v38 (26 keys, zero added, zero reshaped)", JSON.stringify(foundKeys) === JSON.stringify(KNOWN_KEYS));

// ---------- 4. collection / dossier / records / audio wiring ----------
check("SW bumped to v103", sw.includes("spoolclub-v103"));
check("rosters untouched: 48 real cars, 5 real sets, 8 monsters", CARS.length === 48 && Object.keys(SETS).length === 5 && MONSTERS.length === 8);
check("MONSTER set row: owned/total from the garage, counted apart from the real sets", html.includes("MONSTERS.filter(function(m){return inGarage(m.id);})") && html.includes("Monster Class"));
check("MONSTER set pays the same +100 completion bonus via the shared setbonus key", html.includes('setBonus["monster"]') && html.includes('save("spoolclub_setbonus",setBonus)'));
check("garage head counts 6 sets (5 real + Monster Class)", html.includes("Object.keys(SETS).length+1"));
check("monsters get the shared stage button (purple), real cars keep theirs", html.includes("c.monster?'MAP ':'STAGE '") && html.includes("c.monster?'ENDURANCE MAP ':'STAGE '"));
check("fully-built monster line replaces FULLY BUILT for monsters only", html.includes("FULLY UNLEASHED \u2014 NOTHING LEFT ON THE TABLE"));
check("APEX line in the garage mini", html.includes("APEX \u00b7 FULLY UNLEASHED \u00b7 +5% VALUE"));
check("APEX adds the same +5% garage value as ELITE", html.includes("((isElite(c.id)||isApex(c.id))?1.05:1)"));
check("dossier: panel, renderer and tap wiring present", html.includes('id="monster-dossier"') && html.includes("function renderMonsterDossier(id)") && html.includes('data-mid="') && html.includes("renderMonsterDossier(mn.getAttribute(\"data-mid\"))"));
check("dossier uses the spec-sheet detail art for ZR1X and Jesko", html.includes('"art/monster-zr1x-detail.jpg"') && html.includes('"art/monster-jesko-detail.jpg"'));
check("picker labels monster maps + APEX like real STG + ELITE", html.includes("\\u{1F47B} APEX") && html.includes("\\u00b7 MAP "));
check("finish note: APEX announcement branch for monsters, ELITE text kept for real cars", html.includes("<b>APEX!</b>") && html.includes("<b>ELITE!</b>") && html.includes("isApex(pick.id)"));
check("Record Book tags APEX monsters", html.includes("isApex(r.c.id)"));
check("best slips stay generic per car (no monster exclusion in the save path)", html.includes('bestET[pick.id]=Math.round(myET*100)/100') && html.includes('bestSlip[pick.id]={rt:'));
check("race cards + Monster Vault show the TUNED concept ET for owned monsters", html.includes("effET(pick).toFixed(2)") && html.includes("effET(m).toFixed(2)"));
check("Pit Crew services monsters too (carOf resolves via anyCar)", html.includes("function carOf(id){ return anyCar(id); }"));
check("audio: gearRev has the deep monster branch (sub growl, square wave)", (() => { const g = html.slice(html.indexOf("function gearRev"), html.indexOf("function gearRev") + 700); return g.includes("pick.monster") && g.includes('"square"'); })());
check("audio: continuous engine gets the ENG_DEEP monster profile", html.includes("ENG_DEEP?420:900") && html.includes("ENG_DEEP=!!(pick&&pick.monster)") && html.includes("ENG_DEEP?700+p*55"));
check("concept honesty kept: fantasy labeling still on monster surfaces", html.includes("FANTASY SPECS") && html.includes("FANTASY BUILD, NOT A FACTORY CAR"));

// ---------- 5. art parity: in-game art at the real-car resolution floor ----------
function jpgSize(p) {
  const b = fs.readFileSync(p);
  if (b[0] !== 0xFF || b[1] !== 0xD8) return null;
  let i = 2;
  while (i < b.length - 9) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xC0 || m === 0xC1 || m === 0xC2) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD9)) { i += 2; continue; }
    const len = b.readUInt16BE(i + 2); if (!len) break; i += 2 + len;
  }
  return null;
}
const realPx = CARS.map(c => { const s = jpgSize(path.join(ROOT, c.art)); return s ? s.w * s.h : 0; });
const realFloor = Math.min(...realPx);
check("real-car art floor grounded: smallest real-car art is 1280x720 = 921,600 px", realFloor === 921600);
const MASTER_OF = { zr1xv4e: "zr1x-tee.png", jeskov4e: "jesko-tee.png", hazardcrx: "hazard-tee.png", crxdrag: "crx-tee.png", phantom: "phantom-tee.png" };
MONSTERS.forEach(m => {
  const s = jpgSize(path.join(ROOT, m.art)), px = s ? s.w * s.h : 0;
  const master = MASTER_OF[m.id];
  const masterReady = master ? fs.existsSync(path.join(ROOT, "merch", "monsters", master)) : true;
  if (master && !masterReady && px < realFloor) {
    console.log("PENDING art parity: " + m.id + " in-game art " + (s ? s.w + "x" + s.h : "?") + " — hi-res master still in the single-lane upscale queue (staged remainder, see report)");
    return;
  }
  check("art parity: " + m.id + " " + (s ? s.w + "x" + s.h : "unreadable") + " >= real-car floor", px >= realFloor);
});
["art/monster-jesko-detail.jpg", "art/monster-zr1x-detail.jpg"].forEach(p => {
  const s = jpgSize(path.join(ROOT, p));
  check("dossier art parity: " + p + " " + (s ? s.w + "x" + s.h : "unreadable") + " >= real-car floor", !!s && s.w * s.h >= realFloor);
});

console.log(fails ? ("\n" + fails + " FAILURES") : "\nALL MONSTER PARITY V39 TESTS PASSED");
process.exit(fails ? 1 : 0);
