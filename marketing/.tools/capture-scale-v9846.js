// capture-scale-v9846.js — COMPRESSED TRUTH verification: race sizing
// measured from the game's own draw calls (drawImage dest w/h recorded
// per sprite), showroom turntable fractions + spec-line dimensions read
// from the DOM, credits parade heights/widths read from the live lane.
// Matchups: kart vs rig, bike vs rig, monster truck vs Supra, Top Fuel
// vs kart, formula vs sedan, stool vs kart, mud king vs stack rig —
// plus a driven Crush King race, a portrait giant staging, the showroom
// sweep, and a full parade census. 0 page errors required.
// Usage: node capture-scale-v9846.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const root = path.resolve(__dirname, '../..');
const outDir = path.join(root, 'marketing', 'proof-v9846');
fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9852;
const PRED = {"biturbo": {"disp": 0.902, "asp": 0.2929, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.15, "H": 1.31}, "gto288": {"disp": 0.933, "asp": 0.2779, "trim": 1.0, "cap": 0.46, "paradeH": 37, "L": 4.29, "H": 1.12}, "p959": {"disp": 0.928, "asp": 0.3029, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.27, "H": 1.28}, "f40": {"disp": 0.948, "asp": 0.2579, "trim": 1.0, "cap": 0.46, "paradeH": 37, "L": 4.36, "H": 1.13}, "callaway": {"disp": 0.974, "asp": 0.275, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.48, "H": 1.19}, "xj220": {"disp": 1.072, "asp": 0.2486, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.93, "H": 1.15}, "r32": {"disp": 0.989, "asp": 0.2993, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.55, "H": 1.34}, "r33": {"disp": 1.017, "asp": 0.3011, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.68, "H": 1.36}, "r34": {"disp": 1.0, "asp": 0.2921, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.6, "H": 1.36}, "supra": {"disp": 0.983, "asp": 0.2924, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.52, "H": 1.28}, "rx7": {"disp": 0.933, "asp": 0.2886, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.29, "H": 1.23}, "z32": {"disp": 0.937, "asp": 0.295, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.31, "H": 1.26}, "gto3000": {"disp": 0.996, "asp": 0.2873, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.58, "H": 1.29}, "p993": {"disp": 0.924, "asp": 0.3124, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.25, "H": 1.3}, "p996": {"disp": 0.965, "asp": 0.3057, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.44, "H": 1.3}, "f488": {"disp": 0.993, "asp": 0.2771, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.57, "H": 1.21}, "amggt": {"disp": 0.989, "asp": 0.2979, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.55, "H": 1.29}, "rs6": {"disp": 1.083, "asp": 0.31, "trim": 1.0, "cap": 0.46, "paradeH": 43, "L": 4.98, "H": 1.46}, "m4": {"disp": 1.041, "asp": 0.3079, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.79, "H": 1.39}, "bentley": {"disp": 1.054, "asp": 0.3, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.85, "H": 1.39}, "r35": {"disp": 1.024, "asp": 0.3003, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.71, "H": 1.37}, "turbos992": {"disp": 0.987, "asp": 0.3044, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.54, "H": 1.3}, "m720": {"disp": 0.987, "asp": 0.2863, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.54, "H": 1.2}, "fordgt": {"disp": 1.035, "asp": 0.255, "trim": 1.0, "cap": 0.46, "paradeH": 37, "L": 4.76, "H": 1.11}, "zr1": {"disp": 1.028, "asp": 0.2679, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.73, "H": 1.24}, "nissanz": {"disp": 0.952, "asp": 0.3143, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.38, "H": 1.32}, "raptor": {"disp": 1.28, "asp": 0.3564, "trim": 1.0, "cap": 0.62, "paradeH": 51, "L": 5.89, "H": 2.0}, "sf90": {"disp": 1.024, "asp": 0.2679, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.71, "H": 1.19}, "m5g90": {"disp": 1.109, "asp": 0.3064, "trim": 1.0, "cap": 0.46, "paradeH": 44, "L": 5.1, "H": 1.51}, "p1": {"disp": 0.996, "asp": 0.2715, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.58, "H": 1.19}, "cosmo": {"disp": 1.046, "asp": 0.2743, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.81, "H": 1.31}, "stagea": {"disp": 1.043, "asp": 0.3064, "trim": 1.0, "cap": 0.46, "paradeH": 43, "L": 4.8, "H": 1.45}, "legacyb4": {"disp": 1.007, "asp": 0.3099, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.63, "H": 1.41}, "alpina": {"disp": 1.026, "asp": 0.3099, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.72, "H": 1.41}, "vector": {"disp": 0.95, "asp": 0.2489, "trim": 1.0, "cap": 0.46, "paradeH": 36, "L": 4.37, "H": 1.08}, "soarer": {"disp": 1.057, "asp": 0.2963, "trim": 1.0, "cap": 0.46, "paradeH": 41, "L": 4.86, "H": 1.34}, "sl65": {"disp": 0.987, "asp": 0.2948, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.54, "H": 1.29}, "f8": {"disp": 1.002, "asp": 0.2743, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.61, "H": 1.21}, "mc20": {"disp": 1.015, "asp": 0.2793, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.67, "H": 1.22}, "giulia": {"disp": 1.009, "asp": 0.319, "trim": 1.0, "cap": 0.46, "paradeH": 43, "L": 4.64, "H": 1.44}, "dbs": {"disp": 1.024, "asp": 0.2971, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.71, "H": 1.28}, "p997": {"disp": 0.967, "asp": 0.3014, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 4.45, "H": 1.3}, "s8": {"disp": 1.128, "asp": 0.2904, "trim": 1.0, "cap": 0.46, "paradeH": 43, "L": 5.19, "H": 1.47}, "jesko": {"disp": 1.002, "asp": 0.2791, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.61, "H": 1.21}, "venomf5": {"disp": 1.015, "asp": 0.259, "trim": 1.0, "cap": 0.46, "paradeH": 37, "L": 4.67, "H": 1.13}, "wagoneer": {"disp": 1.185, "asp": 0.3741, "trim": 1.0, "cap": 0.62, "paradeH": 50, "L": 5.45, "H": 1.92}, "ct6v": {"disp": 1.135, "asp": 0.2911, "trim": 1.0, "cap": 0.46, "paradeH": 43, "L": 5.22, "H": 1.47}, "sho": {"disp": 1.12, "asp": 0.309, "trim": 1.0, "cap": 0.46, "paradeH": 44, "L": 5.15, "H": 1.54}, "skyline2027": {"disp": 1.022, "asp": 0.2897, "trim": 1.0, "cap": 0.46, "paradeH": 42, "L": 4.7, "H": 1.38}, "saleens7tt": {"disp": 1.037, "asp": 0.2469, "trim": 0.883, "cap": 0.46, "paradeH": 36, "L": 4.77, "H": 1.04}, "zr1xv4e": {"disp": 1.028, "asp": 0.2392, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.73, "H": 1.24}, "jeskov4e": {"disp": 1.002, "asp": 0.2356, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.61, "H": 1.21}, "hazardcrx": {"disp": 0.817, "asp": 0.3121, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 3.76, "H": 1.27}, "crxdrag": {"disp": 0.817, "asp": 0.31, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 3.76, "H": 1.27}, "phantom": {"disp": 1.022, "asp": 0.2282, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.7, "H": 1.18}, "stormarc": {"disp": 1.011, "asp": 0.2342, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.65, "H": 1.15}, "carbonwraith": {"disp": 1.026, "asp": 0.2324, "trim": 1.0, "cap": 0.46, "paradeH": 37, "L": 4.72, "H": 1.12}, "nightforge": {"disp": 1.043, "asp": 0.2505, "trim": 1.0, "cap": 0.46, "paradeH": 39, "L": 4.8, "H": 1.2}, "bandit1216": {"disp": 0.457, "asp": 0.5316, "trim": 1.0, "cap": 0.62, "paradeH": 38, "L": 2.1, "H": 1.15}, "salvanoscbx": {"disp": 0.496, "asp": 0.472, "trim": 1.0, "cap": 0.62, "paradeH": 38, "L": 2.28, "H": 1.15}, "hassserafini": {"disp": 0.511, "asp": 0.4592, "trim": 1.0, "cap": 0.62, "paradeH": 38, "L": 2.35, "H": 1.15}, "twinfang": {"disp": 0.478, "asp": 0.4043, "trim": 1.237, "cap": 0.46, "paradeH": 37, "L": 2.2, "H": 1.1}, "podroller": {"disp": 0.5, "asp": 0.4327, "trim": 1.0, "cap": 0.46, "paradeH": 36, "L": 2.3, "H": 1.05}, "crimsoncapsule": {"disp": 0.489, "asp": 0.3967, "trim": 1.176, "cap": 0.46, "paradeH": 36, "L": 2.25, "H": 1.05}, "lumentrail": {"disp": 0.478, "asp": 0.4046, "trim": 1.3, "cap": 0.46, "paradeH": 39, "L": 2.2, "H": 1.2}, "sonicpursuit": {"disp": 0.5, "asp": 0.5595, "trim": 0.855, "cap": 0.62, "paradeH": 37, "L": 2.3, "H": 1.1}, "stackrig": {"disp": 1.754, "asp": 0.4464, "trim": 1.0, "cap": 0.62, "paradeH": 62, "L": 10.5, "H": 4.0}, "chromerig": {"disp": 1.795, "asp": 0.46, "trim": 1.0, "cap": 0.62, "paradeH": 62, "L": 11.0, "H": 4.2}, "nightscanner": {"disp": 1.1, "asp": 0.2514, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 5.06, "H": 1.27}, "dawnscanner": {"disp": 1.1, "asp": 0.2493, "trim": 1.0, "cap": 0.46, "paradeH": 40, "L": 5.06, "H": 1.27}, "superkart": {"disp": 0.413, "asp": 0.3009, "trim": 1.137, "cap": 0.46, "paradeH": 28, "L": 1.9, "H": 0.65}, "blendzall": {"disp": 0.391, "asp": 0.3209, "trim": 1.212, "cap": 0.46, "paradeH": 29, "L": 1.8, "H": 0.7}, "jetkart": {"disp": 0.435, "asp": 0.3059, "trim": 1.226, "cap": 0.46, "paradeH": 30, "L": 2.0, "H": 0.75}, "voltkart": {"disp": 0.413, "asp": 0.2737, "trim": 1.3, "cap": 0.46, "paradeH": 29, "L": 1.9, "H": 0.7}, "nitromonster": {"disp": 1.72, "asp": 0.2036, "trim": 0.78, "cap": 0.46, "paradeH": 37, "L": 10.1, "H": 1.1}, "nitroqueen": {"disp": 1.72, "asp": 0.185, "trim": 0.78, "cap": 0.46, "paradeH": 37, "L": 10.1, "H": 1.1}, "crushking": {"disp": 1.13, "asp": 0.4939, "trim": 1.3, "cap": 0.62, "paradeH": 62, "L": 5.2, "H": 3.7}, "mudking": {"disp": 1.174, "asp": 0.4964, "trim": 1.3, "cap": 0.62, "paradeH": 62, "L": 5.4, "H": 3.8}, "apexformula": {"disp": 1.224, "asp": 0.2546, "trim": 0.78, "cap": 0.46, "paradeH": 34, "L": 5.63, "H": 0.97}, "indyapex": {"disp": 1.113, "asp": 0.2575, "trim": 0.78, "cap": 0.46, "paradeH": 34, "L": 5.12, "H": 0.97}, "snowkart": {"disp": 0.696, "asp": 0.3114, "trim": 1.204, "cap": 0.46, "paradeH": 39, "L": 3.2, "H": 1.2}, "mowmonster": {"disp": 0.522, "asp": 0.3193, "trim": 1.3, "cap": 0.46, "paradeH": 37, "L": 2.4, "H": 1.1}, "stoolracer": {"disp": 0.348, "asp": 0.3157, "trim": 1.3, "cap": 0.46, "paradeH": 35, "L": 1.6, "H": 1.0}, "roadster2": {"disp": 0.989, "asp": 0.2464, "trim": 1.0, "cap": 0.46, "paradeH": 38, "L": 4.55, "H": 1.15}};
const ACTIVE_IDS = ["alpina", "amggt", "apexformula", "bandit1216", "bentley", "biturbo", "blendzall", "callaway", "carbonwraith", "chromerig", "cosmo", "crimsoncapsule", "crushking", "crxdrag", "ct6v", "dawnscanner", "dbs", "f40", "f488", "f8", "fordgt", "giulia", "gto288", "gto3000", "hassserafini", "hazardcrx", "indyapex", "jesko", "jeskov4e", "jetkart", "legacyb4", "lumentrail", "m4", "m5g90", "m720", "mc20", "mowmonster", "mudking", "nightforge", "nightscanner", "nissanz", "nitromonster", "nitroqueen", "p1", "p959", "p993", "p996", "p997", "phantom", "podroller", "r32", "r33", "r34", "r35", "raptor", "roadster2", "rs6", "rx7", "s8", "saleens7tt", "salvanoscbx", "sf90", "sho", "skyline2027", "sl65", "snowkart", "soarer", "sonicpursuit", "stackrig", "stagea", "stoolracer", "stormarc", "superkart", "supra", "turbos992", "twinfang", "vector", "venomf5", "voltkart", "wagoneer", "xj220", "z32", "zr1", "zr1xv4e"];
const NAMES = { stoolracer: 'Stool Racer', superkart: '250cc Superkart', bandit1216: 'Twin-Turbo 1216', r34: 'Nissan Skyline GT-R R34', crushking: 'Crush King', chromerig: 'Chromerig', nitroqueen: 'Nitro Queen' };

function expRatio(id) { const p = PRED[id]; return Math.min(p.asp * p.trim, p.cap); } // expected dh/dw
function near(a, b, tol) { return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); }

async function enterGame(p) {
  await p.evaluateOnNewDocument((ids) => {
    try {
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify(ids.map(id => ({ id }))));
    } catch (e) {}
    window.__drawLog = [];
    const orig = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img) {
      try {
        const src = (img && img.src) || '';
        const m = src.match(/side\/([a-z0-9]+)\.webp/);
        if (m && arguments.length >= 9) {
          const dw = Math.abs(arguments[7]), dh = Math.abs(arguments[8]);
          if (dw > 4 && dh > 2) { window.__drawLog.push({ id: m[1], dw, dh }); if (window.__drawLog.length > 6000) window.__drawLog.splice(0, 3000); }
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  }, ACTIVE_IDS);
  await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
  await wait(2800);
  await p.evaluate(() => { var eb = document.getElementById('enter-btn'); if (eb && document.getElementById('intro') && !document.getElementById('intro').hidden) eb.click(); });
  await wait(900);
  await p.evaluate(() => { window.dispatchEvent(new Event('pointerdown')); var t = document.getElementById('spool-tut'); if (t) { var sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await wait(1600);
}

async function stage(p, pickId, rivalId) {
  await p.evaluate((pickId, rivalId) => {
    window.__drawLog.length = 0;
    var sel = document.getElementById('drag-car');
    if (sel && sel.value !== pickId) { sel.value = pickId; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival(rivalId);
  }, pickId, rivalId);
  await wait(1100);
  return p.evaluate(() => {
    const best = {};
    for (const e of window.__drawLog) { if (!best[e.id] || e.dh > best[e.id].dh) best[e.id] = e; }
    const st = window.__spoolP2 ? window.__spoolP2.state() : {};
    return { drawn: best, pick: st.pick, rival: st.rival, phase: st.phase };
  });
}

async function driveRace(p) {
  await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  const phase = () => p.evaluate(() => window.__spoolP2.state().phase);
  const btn = id => p.evaluate(i => { var el = document.getElementById(i); if (el) el.click(); }, id);
  await btn('drag-btn');
  const t0 = Date.now(); let shot = false;
  while (Date.now() - t0 < 80000) {
    const ph = await phase();
    if (ph === 'done') break;
    if (ph === 'burnout') { await btn('drag-btn'); await wait(650); }
    else if (ph === 'racing') {
      await btn('drag-btn');
      const mph = await p.evaluate(() => { var s = window.__spoolP2.state(); return s.rMph; });
      if (!shot && Date.now() - t0 > 8000) { await p.screenshot({ path: path.join(outDir, 'race-crushking-speed-landscape.png') }); shot = true; }
      await wait(300);
    }
    else if (ph === 'idle') { await btn('drag-btn'); await wait(600); }
    else await wait(250);
  }
  await wait(1500);
  return shot;
}

(async () => {
  const s = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wait(900);
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const fails = [];
  const check = (label, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL'), label, detail || ''); if (!cond) fails.push(label + ' ' + (detail || '')); };

  // ---------- LANDSCAPE RACE MATCHUPS ----------
  const p = await b.newPage();
  await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await enterGame(p);
  await p.evaluate(() => { if (window.__spoolCoins) window.__spoolCoins.add(60); });

  const M = [
    ['superkart', 'chromerig', 'kart-vs-rig'],
    ['bandit1216', 'chromerig', 'bike-vs-rig'],
    ['crushking', 'supra', 'truck-vs-supra'],
    ['nitroqueen', 'superkart', 'topfuel-vs-kart'],
    ['apexformula', 'ct6v', 'formula-vs-sedan'],
    ['stoolracer', 'superkart', 'stool-vs-kart'],
    ['mudking', 'stackrig', 'mudking-vs-stackrig'],
  ];
  const D = {};
  for (const [pk, rv, label] of M) {
    const r = await stage(p, pk, rv);
    D[pk] = r.drawn[pk]; D[rv] = r.drawn[rv];
    console.log('STAGE', label, JSON.stringify({ pick: r.pick, rival: r.rival, phase: r.phase, pk: r.drawn[pk], rv: r.drawn[rv] }));
    if (r.pick !== pk) fails.push(label + ': pick did not become ' + pk + ' (is ' + r.pick + ')');
    if (r.rival !== rv) fails.push(label + ': rival did not become ' + rv + ' (is ' + r.rival + ')');
    await p.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
    await wait(350);
    if (!r.drawn[pk]) fails.push(label + ': no draw recorded for pick ' + pk);
    if (!r.drawn[rv]) fails.push(label + ': no draw recorded for rival ' + rv);
    await p.screenshot({ path: path.join(outDir, 'stage-' + label + '-landscape.png') });
  }
  const dwr = (a, b2) => D[a].dw / D[b2].dw;
  const ratio = id => D[id].dh / D[id].dw;
  if (D.superkart && D.chromerig) check('kart-vs-rig width ratio ~4.35', near(dwr('chromerig', 'superkart'), PRED.chromerig.disp / PRED.superkart.disp, 0.09), 'got ' + dwr('chromerig', 'superkart').toFixed(2));
  if (D.superkart) check('kart height ratio (trimmed to truth)', near(ratio('superkart'), expRatio('superkart'), 0.10), 'got ' + ratio('superkart').toFixed(3) + ' want ' + expRatio('superkart').toFixed(3));
  if (D.chromerig) check('rig height ratio (own proportions)', near(ratio('chromerig'), expRatio('chromerig'), 0.10), 'got ' + ratio('chromerig').toFixed(3));
  if (D.bandit1216) check('bike UNCAPPED (dh/dw > 0.50, was pinned 0.46)', ratio('bandit1216') > 0.50 && near(ratio('bandit1216'), expRatio('bandit1216'), 0.10), 'got ' + ratio('bandit1216').toFixed(3) + ' want ' + expRatio('bandit1216').toFixed(3));
  if (D.crushking && D.supra) check('monster truck TOWERS over Supra (dh ratio > 2.0; truck is tall-cap-bound at 0.62)', D.crushking.dh / D.supra.dh > 2.0, 'got ' + (D.crushking.dh / D.supra.dh).toFixed(2));
  if (D.crushking) check('crushking height ratio (trim 1.30)', near(ratio('crushking'), expRatio('crushking'), 0.10), 'got ' + ratio('crushking').toFixed(3) + ' want ' + expRatio('crushking').toFixed(3));
  if (D.nitroqueen && D.superkart) check('topfuel-vs-kart width ratio ~4.16', near(dwr('nitroqueen', 'superkart'), PRED.nitroqueen.disp / PRED.superkart.disp, 0.09), 'got ' + dwr('nitroqueen', 'superkart').toFixed(2));
  if (D.nitroqueen) check('nitroqueen flat again (trim 0.78)', near(ratio('nitroqueen'), expRatio('nitroqueen'), 0.12), 'got ' + ratio('nitroqueen').toFixed(3) + ' want ' + expRatio('nitroqueen').toFixed(3));
  if (D.apexformula && D.ct6v) check('formula no longer towers over a sedan', D.apexformula.dh < D.ct6v.dh, 'formula ' + D.apexformula.dh.toFixed(0) + ' vs sedan ' + D.ct6v.dh.toFixed(0));
  if (D.apexformula) check('apexformula height ratio (trim 0.78)', near(ratio('apexformula'), expRatio('apexformula'), 0.12), 'got ' + ratio('apexformula').toFixed(3) + ' want ' + expRatio('apexformula').toFixed(3));
  if (D.stoolracer) check('stoolracer stands taller (trim 1.30)', ratio('stoolracer') > 0.38 && near(ratio('stoolracer'), expRatio('stoolracer'), 0.12), 'got ' + ratio('stoolracer').toFixed(3) + ' want ' + expRatio('stoolracer').toFixed(3));
  if (D.mudking) check('mudking height ratio (trim 1.30)', near(ratio('mudking'), expRatio('mudking'), 0.10), 'got ' + ratio('mudking').toFixed(3) + ' want ' + expRatio('mudking').toFixed(3));

  // driven race: wheels at speed (eyeball capture) + finish
  const sped = await driveRace(p);
  check('driven crushking race reached speed capture', sped, '');
  await p.screenshot({ path: path.join(outDir, 'race-crushking-result-landscape.png') });

  // ---------- PARADE CENSUS (credits) ----------
  await p.evaluate(() => { if (window.__spoolPack) window.__spoolPack.showCredits(); });
  await wait(1200);
  const census = {};
  let truckShot = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 75000 && Object.keys(census).length < 84) {
    const batch = await p.evaluate(() => {
      var lane = document.getElementById('parade-lane'); if (!lane) return [];
      return Array.prototype.slice.call(lane.querySelectorAll('img')).map(im => {
        var m = (im.getAttribute('src') || '').match(/side\/([a-z0-9]+)\.webp/);
        var rr = im.getBoundingClientRect();
        return m && im.complete && im.naturalWidth > 0 ? { id: m[1], h: parseInt(im.style.height, 10), w: Math.round(rr.width) } : null;
      }).filter(Boolean);
    });
    for (const e of batch) {
      if (census[e.id] && census[e.id].h !== e.h) fails.push('parade: ' + e.id + ' changed size between appearances (' + census[e.id].h + ' -> ' + e.h + ')');
      census[e.id] = e;
    }
    if (!truckShot && census.crushking) { await p.screenshot({ path: path.join(outDir, 'parade-trucks-landscape.png') }); truckShot = true; }
    await wait(350);
  }
  console.log('PARADE census count', Object.keys(census).length);
  let badH = [];
  for (const id in census) if (PRED[id] && census[id].h !== PRED[id].paradeH) badH.push(id + ':' + census[id].h + '!=' + PRED[id].paradeH);
  check('parade heights = real-height formula for every car seen', badH.length === 0, badH.slice(0, 6).join(' '));
  check('parade census saw the fleet (>=80 of 84)', Object.keys(census).length >= 80, 'saw ' + Object.keys(census).length);
  if (census.crushking && census.superkart) check('parade inversion fixed: kart narrower than the truck now', census.superkart.w < census.crushking.w, 'kart ' + census.superkart.w + 'px vs truck ' + census.crushking.w + 'px');
  if (census.crushking) check('parade crushking at lane max 62px', census.crushking.h === 62, 'got ' + census.crushking.h);
  if (census.superkart) check('parade superkart is the tiny one (28px)', census.superkart.h === 28, 'got ' + census.superkart.h);
  await p.screenshot({ path: path.join(outDir, 'parade-late-landscape.png') });
  await p.evaluate(() => { if (window.__spoolPack) window.__spoolPack.close(); });
  if (errs.length) fails.push('landscape pageerrors: ' + errs.join(';'));
  await p.close();

  // ---------- PORTRAIT: giant staging ----------
  const q = await b.newPage();
  await q.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs2 = [];
  q.on('pageerror', e => errs2.push(String(e).slice(0, 160)));
  await enterGame(q);
  const pr = await stage(q, 'superkart', 'chromerig');
  console.log('PORTRAIT STAGE', JSON.stringify(pr.drawn));
  if (!pr.drawn.chromerig) fails.push('portrait: rig not drawn at staging');
  await q.screenshot({ path: path.join(outDir, 'stage-kart-vs-rig-portrait.png') });
  const pr2 = await stage(q, 'crushking', 'supra');
  console.log('PORTRAIT STAGE 2', JSON.stringify(pr2.drawn));
  await q.screenshot({ path: path.join(outDir, 'stage-truck-vs-supra-portrait.png') });
// ---------- SHOWROOM SWEEP (portrait: stage tall enough for width to bind) ----------
  await q.evaluate(() => { if (window.__spoolScreen) window.__spoolScreen('garage', true); });
  await wait(1500);
  await q.evaluate(() => { var sp = document.getElementById('sr-spin'); if (sp && /PAUSE/.test(sp.textContent)) sp.click(); });
  const sweep = ['stoolracer', 'superkart', 'bandit1216', 'r34', 'crushking', 'chromerig'];
  const srData = {};
  for (const id of sweep) {
    const r = await q.evaluate((name) => {
      var sel = document.getElementById('sr-car'); if (!sel) return null;
      var idx = -1;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].textContent.indexOf(name) >= 0) { idx = i; break; }
      if (idx < 0) return null;
      window.__spool360.setCar(idx);
      return idx;
    }, NAMES[id]);
    if (r === null) { fails.push('showroom: could not select ' + id); continue; }
    await wait(600);
    await q.evaluate(() => window.__spool360.setAngle(90));
    await wait(1200);
    const meas = await q.evaluate(() => {
      var stage = document.getElementById('sr-stage');
      var sr = stage.getBoundingClientRect();
      var best = null;
      for (const im of [document.getElementById('sr-a'), document.getElementById('sr-b')]) {
        const o = parseFloat(im.style.opacity || '1');
        const rr = im.getBoundingClientRect();
        if (rr.width > 10 && (!best || o > best.o)) best = { o, w: rr.width, h: rr.height };
      }
      var spec = (document.getElementById('sr-spec') || {}).textContent || '';
      return { stageW: sr.width, stageH: sr.height, img: best, spec };
    });
    srData[id] = meas;
    console.log('SHOWROOM', id, JSON.stringify(meas));
    if (id === 'r34' || id === 'crushking' || id === 'superkart') {
      await q.evaluate(() => { var st = document.getElementById('sr-stage'); if (st) st.scrollIntoView({ block: 'center' }); });
      await wait(300);
      await q.screenshot({ path: path.join(outDir, 'showroom-' + id + '-portrait.png') });
    }
  }
  if (srData.superkart && srData.superkart.img) { const f = srData.superkart.img.w / srData.superkart.stageW; check('showroom kart sits small (~0.51 of stage)', f > 0.42 && f < 0.60, 'frac ' + f.toFixed(2)); }
  if (srData.r34 && srData.r34.img) { const f = srData.r34.img.w / srData.r34.stageW; check('showroom heartland car keeps full stage (~0.94)', f > 0.86 && f < 1.0, 'frac ' + f.toFixed(2)); }
  if (srData.crushking && srData.r34 && srData.crushking.img && srData.r34.img) { const a = srData.crushking.img.h / srData.crushking.stageH, b2 = srData.r34.img.h / srData.r34.stageH; check('showroom truck separates by HEIGHT (frac ratio > 1.35)', a / b2 > 1.35, 'truck ' + a.toFixed(2) + ' vs car ' + b2.toFixed(2)); }
  if (srData.r34) check('showroom spec line: R34 real dimensions', /4\.60 m long · 1\.36 m tall/.test(srData.r34.spec), srData.r34.spec.slice(0, 120));
  if (srData.superkart) check('showroom spec line: kart real dimensions', /1\.90 m long · 0\.65 m tall/.test(srData.superkart.spec), srData.superkart.spec.slice(0, 120));
  if (errs2.length) fails.push('portrait pageerrors: ' + errs2.join(';'));
  await q.close();

  await b.close(); s.kill();
  if (fails.length) { console.error('V9846 CAPTURE FAILURES:\n' + fails.join('\n')); process.exit(1); }
  console.log('V9846 CAPTURE: ALL CLEAN');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
