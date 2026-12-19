// capture-effects-v9857.js — v9857 THE EFFECTS AUDIT proof captures.
// Direct captures of the running game (house rig: puppeteer-core +
// chrome-headless-shell, local server over this worktree — byte-identical
// to the build, labeled as local captures, never "live screenshots").
//
// One car (Supra), one rival (Nissan Z), three driven moments on ONE run
// plus a second run for the missed shift:
//   01-idle-staging  — parked in staging: PARKED LAW frame (zero FX)
//   02-launch        — racing, age <0.7s: exhaust + launch smoke peak
//   03-topend        — racing, mph >120: top-end stream + speed lines
//   04-missed-shift  — run 2: shift tapped at ~0% sweep (SHORT grade,
//                      severity high) and the frame caught inside the
//                      spark window: fx.spark > 0, groundFX.sparks true
// Every frame logs window.__effectsFX + __groundFX + __comicCover so the
// factor readouts ride with the pictures in diag.json.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = '/tmp/effects-v9857';
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9887;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'nissanz', 'z32', 'r34', 'crushking', 'superkart'];
const diag = {};

async function seed(page) {
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1000);
}
async function setPick(page, PICK) {
  for (let i = 0; i < 16; i++) {
    const cur = await page.evaluate((PK) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === PK) && sel.value !== PK) { sel.value = PK; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick : null;
    }, PICK).catch(() => null);
    if (cur === PICK) return true;
    await sleep(400);
  }
  return false;
}
const readFx = () => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  return {
    phase: st ? st.phase : null, mph: st ? Math.round(st.pMph || 0) : 0, gear: st ? st.pGear : 0,
    fx: window.__effectsFX || null,
    ground: window.__groundFX ? { sparks: window.__groundFX.sparks, backfire: window.__groundFX.backfire, fx: window.__groundFX.fx || null } : null,
    cover: window.__comicCover ? { fxExhaust: window.__comicCover.fxExhaust, fxSmoke: window.__comicCover.fxSmoke, fxSpark: window.__comicCover.fxSpark, fxSparkCause: window.__comicCover.fxSparkCause, nosFlow: window.__comicCover.nosFlow } : null
  };
};
async function shoot(page, tag) {
  const f = path.join(OUT, tag + '.png');
  await page.screenshot({ path: f }).catch(() => {});
  const s = await page.evaluate(readFx).catch(() => null);
  diag[tag] = s;
  console.log(tag + ' -> ' + JSON.stringify(s && { phase: s.phase, mph: s.mph, you: s.fx && s.fx.you, groundSparks: s.ground && s.ground.sparks, cover: s.cover }));
  return s;
}
// Drive one race; mode 'clean' shifts near the zone via the main button's
// own timing (clicks when the button says SHIFT), mode 'miss' taps SHIFT
// immediately after launch to force a SHORT grade.
async function drive(page, mode) {
  const got = {};
  const t0 = Date.now();
  let launchedAt = 0, missed = false, nosHit = false;
  while (Date.now() - t0 < 40000) {
    const s = await page.evaluate(readFx).catch(() => null);
    if (!s) break;
    if (s.phase === 'done') break;
    if (!got.staging && (s.phase === 'burnout' || s.phase === 'tree1' || s.phase === 'idle')) {
      got.staging = await shoot(page, mode === 'miss' ? 'x-staging' : '01-idle-staging');
    }
    if (s.phase === 'burnout' || s.phase === 'idle') {
      await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    }
    if (s.phase === 'racing') {
      if (!launchedAt) launchedAt = Date.now();
      const age = (Date.now() - launchedAt) / 1000;
      if (mode === 'miss' && !missed && age > 0.25) {
        missed = true;
        await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); // shift at ~0% sweep = SHORT
        await sleep(90);
        got.miss = await shoot(page, '04-missed-shift');
      }
      if (mode === 'clean') {
        if (!got.launch && age > 0.15 && s.mph > 3 && s.mph < 45) got.launch = await shoot(page, '02-launch');
        if (!nosHit && s.mph > 55 && s.mph < 95) {
          nosHit = true;
          await page.evaluate(() => { const b = document.getElementById('nos-btn'); if (b) b.click(); });
        }
        if (!got.top && s.mph > 120) { await sleep(120); got.top = await shoot(page, '03-topend'); }
        // shift when the game asks: the main button label flips to SHIFT
        const lbl = await page.evaluate(() => { const b = document.getElementById('drag-btn'); return b ? b.textContent : ''; }).catch(() => '');
        if (/SHIFT/i.test(lbl || '')) await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
      }
    }
    await sleep(110);
  }
  return got;
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const mode of ['clean', 'miss']) {
      const p = await browser.newPage();
      p.on('pageerror', e => console.log(mode + ' pageerror: ' + String(e).slice(0, 140)));
      await p.setViewport({ width: 1280, height: 420, deviceScaleFactor: 2 });
      await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
      await sleep(2500);
      await seed(p);
      await p.reload({ waitUntil: 'load', timeout: 120000 });
      await sleep(3000);
      await enterHub(p);
      await setPick(p, 'supra');
      await p.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('nissanz'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
      await sleep(900);
      await drive(p, mode);
      await p.close();
    }
  } finally {
    fs.writeFileSync(path.join(OUT, 'diag.json'), JSON.stringify(diag, null, 1));
    await browser.close(); server.close();
  }
  console.log('DONE');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
