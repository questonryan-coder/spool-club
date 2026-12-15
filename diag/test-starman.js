// Node logic test for the Starman easter egg functions, extracted verbatim from index.html.
const fs = require("fs");
const src = fs.readFileSync("index.html", "utf8");
const a = src.indexOf("var smTimer=null;");
const b = src.indexOf("function onTap(ev){");
if (a < 0 || b < 0 || b <= a) { console.error("SLICE FAIL", a, b); process.exit(1); }
const code = 'var starman=load("spoolclub_starman",{races:0,seen:0,caught:false,caughtOn:""});\n' + src.slice(a, b);

// --- stubs ---
const store = {};
function load(k, d) { return store[k] !== undefined ? store[k] : d; }
function save(k, v) { store[k] = v; }
const img = { style: {}, offsetWidth: 100, onclick: null };
const msg = { innerHTML: "" };
function el(id) {
  if (id === "starman") return img;
  if (id === "drag-msg") return msg;
  return null; // garage absent in this harness -> renderGarageStarman returns early
}
function coinSound() {}
const documentStub = { createElement: () => ({ style: {} }) };

let randVal = 0.99;
const realRandom = Math.random;
Math.random = () => randVal;

eval(code); // includes the boot call: el("garage") is null here, so it returns early

function assert(cond, label) { if (!cond) { console.error("FAIL:", label); process.exit(1); } console.log("PASS:", label); }

// race 1 and 2: no flyby at rand 0.99
maybeStarman(); assert(starman.races === 1 && img.style.display !== "block", "race 1: counted, no flyby");
maybeStarman(); assert(starman.races === 2 && img.style.display !== "block", "race 2: counted, no flyby");
// race 3: guaranteed flyby
maybeStarman(); assert(starman.races === 3 && img.style.display === "block" && starman.seen === 1, "race 3: guaranteed flyby, seen=1");
assert(typeof img.onclick === "function", "flyby image is tappable");
// catch it
catchStarman(); assert(starman.caught === true && /^\d{4}-\d{2}-\d{2}$/.test(starman.caughtOn), "caught: flag + date set");
assert(msg.innerHTML.includes("STARMAN ROADSTER"), "caught: message shown");
// race 4 at rand 0.99: no flyby; race 5 at rand 0.01: flyby still possible after catch
img.style.display = "none";
maybeStarman(); assert(starman.races === 4 && img.style.display !== "block", "race 4: no flyby at 0.99");
randVal = 0.01;
maybeStarman(); assert(starman.races === 5 && img.style.display === "block" && starman.seen === 2, "race 5: random flyby at 0.01, seen=2");
// double-catch is a no-op
const on = starman.caughtOn; catchStarman(); assert(starman.caughtOn === on, "second catch: no-op");
Math.random = realRandom;
console.log("ALL STARMAN LOGIC TESTS PASSED");
