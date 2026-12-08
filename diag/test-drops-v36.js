// test-drops-v36.js — logic tests for Mystery Drop / Double-Drop Saturday / Price Streak.
// Run: cat cars.js diag/test-drops-v36.js > /tmp/t36.js && node /tmp/t36.js
// (CARS, LAUNCH_DATE, FOUNDING_DAYS come from the concatenated cars.js.)
var assert = require("assert");
var passed = 0;
function ok(cond, msg) { assert(cond, msg); passed++; }

// ---------- 1. Saturday detection (mirrors index.html exactly) ----------
function isSatFor(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 6; }
ok(new Date(Date.UTC(2026, 11, 12)).getUTCDay() === 6, "2026-12-12 must be a Saturday (getUTCDay 6)");
ok(isSatFor(2026, 12, 12) === true, "2026-12-12 is a Saturday");
ok(isSatFor(2026, 12, 8) === false, "2026-12-08 (Tue) is not a Saturday");
ok(isSatFor(2026, 12, 7) === false, "2026-12-07 (launch, Mon) is not a Saturday");
ok(isSatFor(2026, 12, 19) === true, "2026-12-19 is a Saturday");
ok(isSatFor(2026, 12, 13) === false, "2026-12-13 (Sun) is not a Saturday");

// ---------- 2. Bonus-car index math ----------
ok(CARS.length === 48, "roster is 48 cars");
for (var di = 0; di < 1000; di++) {
  var b = (di + 24) % CARS.length, t = di % CARS.length;
  assert(b !== t, "bonus must never equal today's drop (di=" + di + ")");
  assert(b >= 0 && b < CARS.length, "bonus index in range");
}
passed++;
// Dec 12 2026 = di 5 (launch Dec 7 = di 0): bonus is CARS[29], a different car than CARS[5]
ok((5 + 24) % 48 === 29 && CARS[29].id !== CARS[5].id, "first Saturday bonus is a distinct car");

// ---------- 3. Price Streak chain generator (copied verbatim from index.html v36) ----------
function fig(c) { return c.val; }
function nextChallenger(st) {
  var idx = st.cursor, guard = 0;
  while (guard < 96) {
    idx = (idx + 11) % CARS.length; guard++;
    if (st.used.indexOf(idx) >= 0) continue;
    if (fig(CARS[idx]) === fig(CARS[st.ref])) continue;
    return idx;
  }
  return -1;
}
function freshState(di) {
  var start = (di * 7 + 3) % CARS.length;
  var st = { d: di, ref: start, cursor: start, used: [start], streak: 0, over: false, banked: false, lastCh: -1, ch: -1 };
  st.ch = nextChallenger(st);
  if (st.ch >= 0) st.cursor = st.ch; else st.over = true;
  return st;
}
function simulateChain(di) {
  // a perfect player: every call right, chain advances until the market is exhausted
  var st = freshState(di), seq = [st.ref], guard = 0;
  while (st.ch >= 0 && guard < 60) {
    var chC = CARS[st.ch], refC = CARS[st.ref];
    assert(fig(chC) !== fig(refC), "di " + di + ": tie presented (" + refC.id + " vs " + chC.id + ", both " + fig(refC) + ")");
    assert(st.used.indexOf(st.ch) < 0, "di " + di + ": car repeated in chain (" + chC.id + ")");
    st.streak += 1; st.ref = st.ch; st.used.push(st.ch); seq.push(st.ch);
    var nx = nextChallenger(st);
    if (nx < 0) break;
    st.ch = nx; st.cursor = nx;
    guard++;
  }
  return { st: st, seq: seq };
}
var minChain = 99;
for (var d = 0; d < 120; d++) {
  var r1 = simulateChain(d), r2 = simulateChain(d);
  assert(JSON.stringify(r1.seq) === JSON.stringify(r2.seq), "di " + d + ": chain must be deterministic");
  assert(r1.seq.length >= 10, "di " + d + ": chain suspiciously short (" + r1.seq.length + ")");
  if (r1.seq.length < minChain) minChain = r1.seq.length;
}
passed++;
console.log("  chain: 120 days simulated, shortest full chain = " + minChain + " cars, no ties, no repeats, deterministic");

// ---------- 4. Payout math: earn('pricestreak', min(2*streak, 10)) ----------
function payout(streak) { return Math.min(2 * streak, 10); }
ok(payout(0) === 0, "streak 0 pays 0");
ok(payout(1) === 2, "streak 1 pays 2");
ok(payout(3) === 6, "streak 3 pays 6");
ok(payout(5) === 10, "streak 5 pays the 10 cap");
ok(payout(9) === 10, "streak 9 still pays the 10 cap");
ok(payout(47) === 10, "streak 47 still pays the 10 cap");

// ---------- 5. HIGHER/LOWER correctness against the real figures ----------
for (var d2 = 0; d2 < 120; d2++) {
  var st2 = freshState(d2);
  var higher = fig(CARS[st2.ch]) > fig(CARS[st2.ref]);
  assert(typeof higher === "boolean" && fig(CARS[st2.ch]) !== fig(CARS[st2.ref]), "di " + d2 + ": first call always decidable");
}
passed++;

console.log("ALL " + passed + " ASSERTION GROUPS PASSED");
