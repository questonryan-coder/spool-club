// Node logic test for the Roadster 2.0 easter egg functions, extracted verbatim.
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/../index.html", "utf8");

function extract(name) {
  const start = html.indexOf("function " + name + "(");
  if (start < 0) throw new Error("not found: " + name);
  let i = html.indexOf("{", start), depth = 0, j = i;
  for (; j < html.length; j++) {
    if (html[j] === "{") depth++;
    else if (html[j] === "}") { depth--; if (depth === 0) break; }
  }
  return html.slice(start, j + 1);
}

// --- stubs ---
let timers = [];
const fakeImg = { style: { display: "none" }, offsetWidth: 100, onclick: null };
let garageRendered = 0;
let randVal = 0.99;
const sandbox = {
  roadster: { runs: 0, seen: 0, caught: false, caughtOn: "" },
  r2Timer: null, r2Pending: false,
  el: (id) => (id === "roadster2" ? fakeImg : null),
  save: () => {},
  coinSound: () => {},
  renderGarageRoadster: () => { garageRendered++; },
  setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
  clearTimeout: () => {},
  Math: { random: () => randVal },
};
const vm = require("vm");
vm.createContext(sandbox);
vm.runInContext(extract("maybeRoadster") + "\n" + extract("catchRoadster"), sandbox);

let fails = 0;
function check(name, cond) { console.log((cond ? "PASS" : "FAIL") + " " + name); if (!cond) fails++; }
function fireTimers() { const t = timers; timers = []; t.forEach(x => x.fn()); }

// Launch 1 (runs=1), rand high: no flyby scheduled beyond nothing
sandbox.roadster.runs = 1; randVal = 0.99;
sandbox.maybeRoadster();
check("launch 1: no flyby timer", timers.length === 0);

// Launch 2 (runs=2): guaranteed flyby timer at 900ms
sandbox.roadster.runs = 2;
sandbox.maybeRoadster();
check("launch 2: flyby timer scheduled", timers.length === 1 && timers[0].ms === 900);
fireTimers(); // fires the 900ms show + schedules the hide timer
check("flyby: img displayed", fakeImg.style.display === "block");
check("flyby: seen incremented", sandbox.roadster.seen === 1);
check("flyby: onclick wired", typeof fakeImg.onclick === "function");

// Catch it mid-flight
sandbox.catchRoadster();
check("catch: caught flag set", sandbox.roadster.caught === true);
check("catch: caughtOn is ISO date", /^\d{4}-\d{2}-\d{2}$/.test(sandbox.roadster.caughtOn));
check("catch: r2Pending set for finish line", sandbox.r2Pending === true);
check("catch: garage card rendered", garageRendered === 1);
check("catch: img hidden", fakeImg.style.display === "none");

// Second catch is a no-op
sandbox.catchRoadster();
check("double catch: no-op", garageRendered === 1);

// Once caught, no more flybys even on the guarantee slot
sandbox.roadster.runs = 2; timers = [];
sandbox.maybeRoadster();
check("caught: no further flybys", timers.length === 0);

console.log(fails === 0 ? "ALL ROADSTER2 LOGIC TESTS PASSED" : fails + " FAILURES");
process.exit(fails ? 1 : 0);
