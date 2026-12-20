// capture-actual-tracks-v9855.js — ACTUAL TRACKS poster source captures,
// RESTAGED for v9855 (THE NEEDLE RETURN, owner rulings Dec 19 2026).
// Direct captures of the running game (house rig: puppeteer-core +
// chrome-headless-shell, local server over this worktree).
//
// Per Crew Bracket round (pinkslip.js ROUNDS) + the free-play base strip:
// the staging frame at the start line. Player car is the MAGLEV NEEDLE in
// every panel — parked at v9852 (unreachable), returned to MONSTERS in
// v9855, so anyCar() resolves it and it stages for real. No compositing.
//
// Staging is brief (the phase auto-advances), so each page BURSTS frames
// the moment pinkslip's ps-staging class (or a base staging phase) lands,
// recording phase + #drag-call (announcer callout) visibility per frame;
// the chosen frame is a staging frame with no callout pill over the strip.
// The scene is scrolled to the viewport top BEFORE staging so every
// panel shares one composition. Outputs: /tmp/actual-tracks-v9855/<tag>.png,
// burst frames in /tmp/actual-tracks-v9855/burst/, diag.json.
// A closing FX probe then drives full races: machneedle (rocket needleFX
// stages read back from window.__needleFX) and maglevneedle (mid-race
// proof frame), using the survival suite's phase-aware #drag-btn drive.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = '/tmp/actual-tracks-v9855';
const BURST = path.join(OUT, 'burst');
fs.mkdirSync(BURST, { recursive: true });
const PORT = 9885;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['maglevneedle', 'machneedle', 'crushking', 'z32', 'nissanz', 'supra', 'r34', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'];
const PICK = 'maglevneedle';
const RIVAL = 'supra';
const diag = {};

async function seed(page, roundIdx) {
  await page.evaluate((OWNED, roundIdx) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    if (roundIdx === null) {
      localStorage.removeItem('spoolclub_pinkslip_v1');
    } else {
      localStorage.setItem('spoolclub_pinkslip_v1', JSON.stringify({
        active: true, round: roundIdx, wager: 25, pot: 50 + 50 * roundIdx,
        night: 1, titles: 0, last: '', entries: 1, elims: 0, bestPot: 0,
        lastWager: 25, lastQuote: null
      }));
    }
  }, OWNED, roundIdx);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1000);
}
async function setPick(page) {
  for (let i = 0; i < 16; i++) {
    const cur = await page.evaluate((PICK) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === PICK) && sel.value !== PICK) {
        sel.value = PICK; sel.dispatchEvent(new Event('change'));
      }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick : null;
    }, PICK).catch(() => null);
    if (cur === PICK) return true;
    await sleep(400);
  }
  return false;
}
function frameStateJS(roundIdx) {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  const ph = st ? st.phase : null;
  const ps = document.body.classList.contains('ps-staging');
  const call = document.getElementById('drag-call');
  let callInfo = null;
  if (call) {
    const s = getComputedStyle(call);
    const b = call.getBoundingClientRect();
    callInfo = { visible: s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0, w: Math.round(b.width), h: Math.round(b.height), text: (call.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
  }
  const staging = roundIdx === null
    ? !!(ph && ph !== 'idle' && ph !== 'racing' && ph !== 'done')
    : ps;
  return { phase: ph, ps, staging, call: callInfo, pick: st && st.pick, rival: st && st.rival, rivalName: st && st.rivalName };
}
async function shoot(page, tag, roundIdx) {
  const pickOk = await setPick(page);
  await page.evaluate((RIVAL, roundIdx) => {
    if (roundIdx !== 3 && window.__spoolP2) window.__spoolP2.setRival(RIVAL); // THE FINAL: armBoss owns the rival
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); // run-1 framing: drag-body scroll only — scene scrollIntoView wrecks the composition
  }, RIVAL, roundIdx);
  await sleep(900);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  // Let the game DRAW: a tight evaluate/screenshot poll starves the rAF
  // draw loop in headless and yields blank-canvas frames (probe3 proved a
  // plain 1.5 s settle renders the full scene). Settle, then a few spaced
  // shots with one state read each. SHOT_TIMES env (ms after the click)
  // overrides the default cadence for re-shoots.
  const times = (process.env.SHOT_TIMES || '1400,1900,2400').split(',').map(Number);
  const frames = [];
  let waited = 0;
  for (const t of times) {
    await sleep(t - waited); waited = t;
    const st = await page.evaluate(frameStateJS, roundIdx).catch(() => null);
    if (!st || !st.staging) break;
    const f = path.join(BURST, tag + '-' + frames.length + '.png');
    await page.screenshot({ path: f }).catch(() => {});
    frames.push(Object.assign({ file: f }, st));
  }
  if (!frames.length) { console.log(tag + ': NO STAGING FRAMES'); diag[tag] = { error: 'no staging frames', pickOk }; return; }
  // bracket: first frame with ps-staging live (banner+taunt up); base: first frame.
  // The #drag-call pill is the rival's trash-talk line — present through all
  // of staging by design, so it is not a rejection criterion.
  const chosen = (roundIdx === null ? frames[0] : frames.find(f => f.ps)) || frames[0];
  fs.copyFileSync(chosen.file, path.join(OUT, tag + '.png'));
  const info = await page.evaluate(() => {
    const r = id => { const e = document.getElementById(id); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    return {
      banner: ((document.getElementById('ps-banner') || {}).textContent || '').replace(/\s+/g, ' ').trim(),
      scene: r('drag-scene'), cab: r('cab-panel'), bannerR: r('ps-banner'), tauntR: r('ps-taunt'), tuneR: r('ps-tune')
    };
  }).catch(() => ({}));
  diag[tag] = Object.assign({ pickOk, chosen: path.basename(chosen.file), chosenPhase: chosen.phase, chosenCall: chosen.call, frames: frames.map(f => ({ phase: f.phase, ps: f.ps, call: f.call })) }, info);
  console.log(tag + ' -> pick=' + chosen.pick + ' rival=' + chosen.rival + ' (' + chosen.rivalName + ') chosen=' + path.basename(chosen.file) + ' phase=' + chosen.phase + ' call=' + JSON.stringify(chosen.call));
  console.log('   frames: ' + frames.map(f => f.phase + (f.call && f.call.visible ? '+call' : '')).join(', '));
}

async function driveRace(page, pickId) {
  // phase-aware drive (survival suite method): click #drag-btn per phase
  const seen = {}; let maxMph = 0, shotAt = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return { ph: st ? st.phase : null, mph: st ? Math.round(st.pV || 0) : 0, fx: window.__needleFX || null };
    }).catch(() => null);
    if (!s) break;
    if (s.fx) { seen[s.fx.stage] = Math.max(seen[s.fx.stage] || 0, s.fx.mph); maxMph = Math.max(maxMph, s.fx.mph); }
    if (s.ph === 'racing') maxMph = Math.max(maxMph, s.mph);
    if (s.ph === 'done') break;
    if (s.ph === 'burnout' || s.ph === 'idle' || s.ph === 'racing') {
      await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    }
    if (!shotAt && s.ph === 'racing' && (pickId === 'machneedle' ? (s.fx && s.fx.mph > 150) : s.mph > 25)) {
      shotAt = path.join(OUT, 'fx-' + pickId + '.png');
      await page.screenshot({ path: shotAt }).catch(() => {});
    }
    await sleep(300);
  }
  return { stages: seen, maxMph, shotAt };
}
async function fxProbe(browser) {
  for (const pickId of ['machneedle', 'maglevneedle']) {
    const p = await browser.newPage();
    p.on('pageerror', e => console.log('fx-' + pickId + ' pageerror: ' + String(e).slice(0, 140)));
    await p.setViewport({ width: 1280, height: 420, deviceScaleFactor: 2 });
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await seed(p, null);
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3000);
    await enterHub(p);
    // set this probe's pick via the same select path
    for (let i = 0; i < 16; i++) {
      const cur = await p.evaluate((PK) => {
        const sel = document.getElementById('drag-car');
        if (sel && [...sel.options].some(o => o.value === PK) && sel.value !== PK) { sel.value = PK; sel.dispatchEvent(new Event('change')); }
        const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
        return st ? st.pick : null;
      }, pickId).catch(() => null);
      if (cur === pickId) break;
      await sleep(400);
    }
    await p.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
    await sleep(900);
    const res = await driveRace(p, pickId);
    diag['fx-' + pickId] = res;
    console.log('fx-' + pickId + ' -> stages=' + JSON.stringify(res.stages) + ' maxMph=' + res.maxMph + ' shot=' + res.shotAt);
    await p.close();
  }
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const jobs = [
      ['base-strip', null],
      ['round0-rookie', 0],
      ['round1-neon', 1],
      ['round2-dial', 2],
      ['round3-king', 3]
    ];
    const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
    for (const [tag, roundIdx] of jobs) {
      if (only && !only.includes(tag)) continue;
      const p = await browser.newPage();
      p.on('pageerror', e => console.log(tag + ' pageerror: ' + String(e).slice(0, 140)));
      await p.setViewport({ width: 1280, height: 420, deviceScaleFactor: 2 });
      await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
      await sleep(2500);
      await seed(p, roundIdx);
      await p.reload({ waitUntil: 'load', timeout: 120000 });
      await sleep(3000);
      await enterHub(p);
      await shoot(p, tag, roundIdx);
      await p.close();
    }
    await fxProbe(browser);
  } finally {
    fs.writeFileSync(path.join(OUT, 'diag.json'), JSON.stringify(diag, null, 1));
    await browser.close(); server.close();
  }
  console.log('DONE');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
