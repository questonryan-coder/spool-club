// Node logic tests for Drag Strip v6: Drag King unlock + once-per-week payout guard,
// extracted verbatim from index.html (the "Drag King pure logic" block), plus
// shipped-file assertions for the sound pack, timeslip and best-slip wiring.
// Run: cat cars.js diag/test-drag-v6.js > /tmp/tv6.js && node /tmp/tv6.js
// (CARS + LAUNCH_DATE come from the concatenated cars.js.)
const fs = require("fs");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");

let fails = 0;
function check(name, cond) { console.log((cond ? "PASS" : "FAIL") + " " + name); if (!cond) fails++; }

// --- extract the pure King logic verbatim ---
const a = html.indexOf("// --- Drag King pure logic");
const b = html.indexOf("// --- end Drag King pure logic ---");
if (a < 0 || b <= a) { console.error("SLICE FAIL", a, b); process.exit(1); }
eval(html.slice(a, b));

// --- King identity: quickest car in the book (min 0-60, top-speed tie-break) ---
const king = kingCarOf();
check("king is a roster car", !!king && CARS.indexOf(king) >= 0);
check("king has the minimum 0-60", CARS.every(c => c.zero >= king.zero));
check("king wins the top-speed tie-break", CARS.every(c => c.zero !== king.zero || c.top <= king.top));
check("king is the ZR1 (C8)", king.id === "zr1" && king.zero === 2.3 && king.top === 233);

// --- week label ---
check("kingWeekOfStr(0) is the launch date", kingWeekOfStr(0) === LAUNCH_DATE);
check("kingWeekOfStr(1) is launch + 7d", kingWeekOfStr(1) > kingWeekOfStr(0));

// --- unlock condition: cleared ladder, same week ---
check("unlock: cleared + same week", kingUnlocked({ cleared: true, week: 5 }, 5) === true);
check("unlock: not cleared", kingUnlocked({ cleared: false, week: 5 }, 5) === false);
check("unlock: stale week", kingUnlocked({ cleared: true, week: 4 }, 5) === false);
check("unlock: null ladder", kingUnlocked(null, 5) === false);

// --- payout guard: exactly +50, exactly once per week ---
let st = { week: 5, beaten: false, paid: false, weekOf: "", date: "" };
check("first win pays 50", kingApplyWin(st, 5, "2026-12-07", "2026-12-10") === 50);
check("first win sets beaten/paid/weekOf/date", st.beaten === true && st.paid === true && st.weekOf === "2026-12-07" && st.date === "2026-12-10");
check("second win same week pays 0", kingApplyWin(st, 5, "2026-12-07", "2026-12-11") === 0);
check("second win keeps original crown date", st.date === "2026-12-10" && st.weekOf === "2026-12-07");
check("next week pays 50 again", kingApplyWin(st, 6, "2026-12-14", "2026-12-15") === 50);
check("next week re-arms beaten for the new week", st.beaten === true && st.week === 6 && st.weekOf === "2026-12-14");
check("next week second win pays 0", kingApplyWin(st, 6, "2026-12-14", "2026-12-16") === 0);
let fresh = { week: -1, beaten: false, paid: false, weekOf: "", date: "" };
check("fresh save: first win pays 50 and stamps the week", kingApplyWin(fresh, 2, "2026-12-21", "2026-12-22") === 50 && fresh.week === 2);

// --- shipped-file wiring assertions ---
check("slip takes (win,mov,lengths)", html.includes("function slipHTML(win,mov,lengths)") && html.includes("msg+=slipHTML(win,mov,lengths);"));
check("slip has MARGIN row + WIN/LOSS verdict", html.includes('"MARGIN"') && html.includes('WIN":"') && html.includes('LOSS")') && html.includes("car lengths)</div>'"));
check("splits include 60ft / 1/8 / 1000ft / 1/4", html.includes('[18.29,"60\'"]') && html.includes('[201.17,"1/8"]') && html.includes('[304.8,"1000\'"]') && html.includes('[402.34,"1/4"]'));
check("best slip persists under its own key", html.includes('load("spoolclub_bestslip",{})') && html.includes('save("spoolclub_bestslip",bestSlip)'));
check("king state persists under its own key", html.includes('load("spoolclub_king"') && html.includes('save("spoolclub_king",kingState)'));
check("king payout goes through earn()", html.includes('earn("king",kpay)'));
check("king race: full-song A0, 0.10 reaction, no stumbles", html.includes("R.A0=solveA0(rival.zero,rival.top); R.react=0.10; R.stumbles=[];"));
check("king button renders only via unlock", html.includes('id="king-btn"') && html.includes("kingUnlocked(ladder,week)"));
check("garage slayer mark renders", html.includes("renderGarageKing") && html.includes("DRAG KING SLAYER"));
check("engine: created from the STAGE tap", html.includes('phase="burnout"') && html.includes('ENG_DEEP=!!(pick&&pick.monster); ENG_CYL=engArchetype(pick&&pick.engine); engInit();'));
check("engine: pitch follows needle + race", html.includes("engSet(needle);") && html.includes("engSet(pct);") && html.includes("50+P.v*0.5"));
check("engine: stops on finish + foul", html.includes('phase="done"; clr(); engStop();') && html.includes('clr(); engStop(); phase="foul";'));
check("feel: thump + shake + smoke at launch", html.includes("thump(); dragShakeSmoke();") && html.includes("@keyframes dragshake") && html.includes('className="smoke"'));
check("drag mute toggle persists to the shared key", html.includes('id="drag-mute"') && html.includes('localStorage.setItem("spoolclub_muted",JSON.stringify(m))'));
check("win/lose stings wired", html.includes("winSting();") && html.includes("loseSting();"));
check("easter eggs untouched: starman hook", html.includes("maybeStarman();") && html.includes('starman.races===3'));
check("easter eggs untouched: roadster hook", html.includes("roadster.runs=(roadster.runs||0)+1;") && html.includes("maybeRoadster();"));
check("no new storage keys beyond v6 pair + existing", !html.includes("spoolclub_bestet2") && html.includes('load("spoolclub_bestet",{})'));
check("SW bumped to v103", sw.includes("spoolclub-v103"));


// --- Phase 1 (Tier 1 roadmap) wiring ---
check("phase1: tune nests in mods key, no new save keys", html.includes("mods.__tune") && (html.match(/spoolclub_[a-z0-9_]+/g)||[]).filter((v,i,a)=>a.indexOf(v)===i).length===26);
check("phase1: three tuning sliders + dyno", html.includes("TUNING BAY") && html.includes("Final Drive") && html.includes("Tire Pressure") && html.includes("dynoSim") && html.includes("DYNO PULL"));
check("phase1: final-drive trade-off model (accel now, drag later)", html.includes("0.012-0.00045*v") || html.includes("0.012-0.00045*rc.v"));
check("phase1: distances 1/8 + 1/4 + 1/2", html.includes("1/8 MILE") && html.includes("1/2 MILE") && html.includes("804.67"));
check("phase1: practice distances do not count", html.includes('counts=distKey==="4"'));
check("phase1: daily loaner battle", html.includes("DAILY BATTLE") && html.includes('earn("loaner",15)') && html.includes("loanerCar()"));
check("phase1: season pass tasks + milestones", html.includes("SEASON PASS") && html.includes("__passTask") && html.includes("PASS_MILES"));
check("phase1: hero cup 15-race ladder", html.includes("HERO CUP") && html.includes("cupHero()") && html.includes("cs2.wins===15"));
check("phase1: rival personalities", html.includes("rivalWeak()") && html.includes("Slow on the tree"));
check("phase1: boss best 2 of 3", html.includes("bossSeries") && html.includes("best 2 of 3"));
check("phase1: per-car shift point", html.includes("shiftPointOff"));
check("phase1: slip v2 tune + wheelspin lines", html.includes("TUNE") && html.includes("wheelspin") && html.includes("finLab"));


// --- Phase 2 (Tier 1 roadmap): depth and stakes ---
const pa = html.indexOf("// --- Phase 2 pure logic");
const pb = html.indexOf("// --- end Phase 2 pure logic ---");
check("phase2: pure logic block present", pa >= 0 && pb > pa);
eval(html.slice(pa, pb));
check("phase2: regulation pay modest + capped", regPay(0)===2 && regPay(5)===3 && regPay(100)===6);
check("phase2: streak milestones 3/5/8 only", streakPay(3)===10 && streakPay(5)===20 && streakPay(8)===40 && streakPay(4)===0 && streakPay(9)===0);
check("phase2: ghost tier prizes", ghostPay(2)===8 && ghostPay(5)===15 && ghostPay(10)===25 && ghostPay(7)===0);
const cg1 = clubGhosts(10), cg2 = clubGhosts(10), cg3 = clubGhosts(11);
check("phase2: club ghosts seeded + deterministic", cg1.length===7 && JSON.stringify(cg1)===JSON.stringify(cg2) && JSON.stringify(cg1)!==JSON.stringify(cg3));
check("phase2: club ghost scores in range, sorted", cg1.every(g=>g.score>=50&&g.score<=159) && cg1.every((g,i)=>i===0||cg1[i-1].score>=g.score));
check("phase2: club placement pay top3 only", clubPlacePay(1)===30 && clubPlacePay(2)===20 && clubPlacePay(3)===10 && clubPlacePay(4)===0);
check("phase2: barn pool is classics only", barnPool().length>=10 && barnPool().every(c=>parseInt(c.years.slice(0,4),10)<=1999));
check("phase2: barn car rotates monthly from pool", barnPool().includes(barnCarFor(100)) && barnCarFor(100).id!==barnCarFor(101).id);
check("phase2: state nests in existing keys, 26-key contract", html.includes("p1State.__p2") && html.includes("mods.__paint") && (html.match(/spoolclub_[a-z0-9_]+/g)||[]).filter((v,i,a)=>a.indexOf(v)===i).length===26);
check("phase2: five stakes modes wired", html.includes("REGULATION") && html.includes("STREAK SHOWDOWN") && html.includes("WAGER") && html.includes("GHOST LADDER") && html.includes("BARN FIND"));
check("phase2: club cup labelled club ghosts, never fake-live", html.includes("club ghosts, not real people") && html.includes("CLUB CUP"));
check("phase2: paint touches saturated pixels only", html.includes("paintProcess") && html.includes("Math.max(r,gr,b)-Math.min(r,gr,b)<36") && html.includes("PAINT SHOP"));
check("phase2: night track + wet reflections", html.includes("__night") && html.includes("NIGHT TRACK") && html.includes("reflA"));
check("phase2: stakes modes keep ladder/daily/Elite with standard", html.includes("counts&&!p2Mode&&!ladder.cleared") && html.includes("counts&&!p2Mode){ wins[pick.id]"));
check("phase2: wager settles earned coins, red light voids", html.includes("WAGER WON") && html.includes("WAGER LOST") && html.includes("coins.bal<wagerStake"));
check("phase2: barn restoration 12 parts to garage", html.includes("RESTORATION COMPLETE") && html.includes("bst.parts>=12"));


// --- Phase 3 (Tier 1 roadmap): mastery and sharing ---
const p3a = html.indexOf("// --- Phase 3 pure logic");
const p3b = html.indexOf("// --- end Phase 3 pure logic ---");
check("phase3: pure logic block present", p3a >= 0 && p3b > p3a);
eval(html.slice(p3a, p3b));
check("phase3: short gear pulls low, fades high", gearFactor(5,10)>1.02 && gearFactor(5,70)<0.99 && gearFactor(-5,70)>1.01 && gearFactor(0,50)===1);
check("phase3: gear duration/zone/cap trade-offs", gearDurMul(5)<1 && gearDurMul(-5)>1 && gearZoneMul(5)<1 && gearZoneMul(-5)>1 && gearCapMul(5)<1 && gearCapMul(-5)>1);
const gc = ghostEncode({car:"f40",et:11.23,mph:128,rt:0.21,sp:{"60'":1.9}});
const gd = ghostDecode(gc);
check("phase3: ghost code round-trips pace only", gc.startsWith("SCG1.") && gd.car==="f40" && gd.et===11.23 && gd.rt===0.21);
check("phase3: ghost code rejects tamper/garbage", ghostDecode(gc.slice(0,-1)+"x")===null && ghostDecode("hello")===null && ghostDecode("")===null);
const ev1 = eventFor(24300), ev2 = eventFor(24301);
check("phase3: monthly event rotates theme, hero!=prize, same set", ev1.set!==ev2.set && ev1.hero.id!==ev1.prize.id && ev1.hero.set===ev1.set && ev1.prize.set===ev1.set);
check("phase3: state nests in existing keys, 26-key contract", html.includes("mods.__gears") && html.includes("p1State.__p3") && (html.match(/spoolclub_[a-z0-9_]+/g)||[]).filter((v,i,a)=>a.indexOf(v)===i).length===26);
check("phase3: per-gear sliders + chart + unlock", html.includes("PER-GEAR RATIOS") && html.includes("gear-slider") && html.includes("Gearing chart") && html.includes("gearUnlocked"));
check("phase3: ghost share panel local only", html.includes("GHOST CODES") && html.includes("ghost-code-in") && html.includes("FRIEND GHOST BEATEN"));
check("phase3: monthly event ladder + prizes", html.includes("MONTHLY EVENT") && html.includes("es2.wins===12") && html.includes("eventFor(eventMonth())"));
check("phase3: garage bays + dossiers", html.includes("Bay") && html.includes("renderCarDossier") && html.includes("CAR DOSSIER") && html.includes("tap a card for its dossier"));
check("phase3: 1-mile standing run", html.includes("1609.34") && html.includes("1 MILE") && html.includes("standing mile"));
check("phase3: a11y cue shape+stripes, haptics + motion toggles", html.includes("shift-cue") && html.includes("▲▲ SHIFT ▲▲") && html.includes("repeating-linear-gradient(45deg") && html.includes("a11y-haptics") && html.includes("a11y-motion") && html.includes("reduced-motion"));


check("merch: clubhouse store showcase + jumpbar door", html.includes("clubhouse-store") && html.includes("The Clubhouse Store") && html.includes("#clubhouse-store"));
check("merch: verified product links + prices", html.includes("products/spool-club-founding-member-tee") && html.includes("products/spool-club-founding-member-hoodie") && html.includes("products/spool-club-badge-sticker") && html.includes("Founding Member Hoodie") && html.includes("$60"));
check("merch: monster shirts live, linked to ZR1X tee", html.includes("Monster Shirts") && html.includes("products/zr1x-v4-e-monster-king-tee") && !html.includes("Monster shirts coming soon"));
check("merch: giveaway hook dates + CLUB10", html.includes("merch-giveaway") && html.includes("CLUB10") && html.includes("draw Dec 23"));

console.log(fails === 0 ? "ALL DRAG V6 TESTS PASSED" : fails + " FAILURES");
process.exit(fails ? 1 : 0);
