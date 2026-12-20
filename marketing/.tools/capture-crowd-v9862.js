// capture-crowd-v9862.js — v9862 THE CAST IS THE CROWD proof.
// Local-server captures of the byte-identical build: (1) staging
// frame, (2) native-res close crop of one tier, (3) a launch frame
// at crowdR >= 0.99 (cast fans mid-jump), (4) a mid-race frame,
// (5) a portrait staging frame. Plus the scale probe: every baked
// figure's member/stature/drawn height from window.__crowdDebug,
// idle vs launch factor readouts, a forced rebake timing, and an
// rAF frame-time sample during the race.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9862');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
async function setup(page, port) {
  await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'networkidle2' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
  await page.reload({ waitUntil: 'networkidle2' });
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
  for (let i = 0; i < 12; i++) {
    const okPick = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'crushking') && sel.value !== 'crushking') { sel.value = 'crushking'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'crushking' : false;
    }).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
}
(async () => {
  await new Promise(r => server.listen(9866, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await setup(page, 9866);
  const fxIdle = await page.evaluate(() => window.__effectsFX ? { excite: window.__effectsFX.excite, crowdR: window.__effectsFX.crowdR } : null).catch(() => null);
  // enter the race view; time the first crowd bake via __crowdDebug
  const tBake0 = Date.now();
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  let dbg = null;
  while (Date.now() - tBake0 < 15000) {
    dbg = await page.evaluate(() => window.__crowdDebug || null).catch(() => null);
    if (dbg && dbg.figs && dbg.figs.length > 40) break;
    await sleep(60);
  }
  const bakeMs = Date.now() - tBake0;
  await sleep(1200);
  const box = await page.evaluate(() => { let best = null, ba = 0; document.querySelectorAll('canvas').forEach(c => { const r = c.getBoundingClientRect(); if (r.width * r.height > ba) { ba = r.width * r.height; best = { x: r.x, y: r.y, width: r.width, height: r.height }; } }); return best || { x: 0, y: 0, width: 1280, height: 720 }; });
  console.log('CANVAS BOX', JSON.stringify(box), 'BAKE_MS(first, incl race-view setup)', bakeMs);
  await page.screenshot({ path: path.join(OUT, 'staging-frame.png') });
  const bandY = box.y + box.height * 0.15, bandH = box.height * 0.27;
  await page.screenshot({ path: path.join(OUT, 'tier-close-crop.png'), clip: { x: Math.max(0, box.x + box.width * 0.30), y: Math.max(0, bandY), width: Math.min(760, box.width * 0.62), height: bandH } });
  // scale probe from the baked figure table
  const probe = await page.evaluate(() => {
    const d = window.__crowdDebug; if (!d) return null;
    const per = {};
    d.figs.forEach(f => { const k = f.n; if (!per[k]) per[k] = { n: k, st: f.st, rows: {}, total: 0, capped: 0 };
      const e = per[k]; e.total++; if (f.cap) e.capped++;
      const key = 'r' + f.row; if (!e.rows[key]) e.rows[key] = { ppm: f.ppm, dh: f.dh, expect: +(f.st * f.ppm).toFixed(2), err: +Math.abs(f.dh - f.st * f.ppm).toFixed(2), capped: f.cap }; });
    return { seed: d.seed, B: d.B, top: d.top, tiers: d.tiers, figCount: d.figs.length, perMember: Object.values(per),
             cappedTotal: d.figs.filter(f => f.cap).length };
  }).catch(() => null);
  console.log('PROBE', JSON.stringify(probe, null, 1));
  // fps sample + launch hunt + mid-race frame
  await page.evaluate(() => { window.__fps = []; const t0 = performance.now(); (function fr(t) { window.__fps.push(t); if (t - t0 < 60000) requestAnimationFrame(fr); })(t0); });
  let fxLaunch = null, launched = false, midShot = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      const fx = window.__effectsFX || null;
      return st ? { ph: st.phase, fx: fx ? { excite: fx.excite, crowdR: fx.crowdR } : null } : null;
    }).catch(() => null);
    if (!s) break;
    if (s.ph === 'done') break;
    if (s.ph === 'racing' && !midShot) { midShot = true; await page.screenshot({ path: path.join(OUT, 'race-frame-mid.png') }); }
    if (s.fx && s.fx.crowdR >= 0.99 && !launched) {
      fxLaunch = s.fx; launched = true;
      await page.screenshot({ path: path.join(OUT, 'launch-excitement-frame.png') });
      break;
    }
    if (s.ph === 'burnout' || s.ph === 'idle' || s.ph === 'racing') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(90);
  }
  const fps = await page.evaluate(() => {
    const a = window.__fps || []; const d = [];
    for (let i = 1; i < a.length; i++) d.push(a[i] - a[i - 1]);
    d.sort((x, y) => x - y);
    const avg = d.reduce((s, v) => s + v, 0) / Math.max(1, d.length);
    return { frames: d.length, avgMs: +avg.toFixed(2), p95Ms: d.length ? +d[Math.floor(d.length * 0.95)].toFixed(2) : null };
  }).catch(() => null);
  console.log('IDLE', JSON.stringify(fxIdle), 'LAUNCH', JSON.stringify(fxLaunch), 'LAUNCHSHOT', launched, 'MIDSHOT', midShot, 'FPS(headless rAF)', JSON.stringify(fps), 'ERRS', JSON.stringify(errs.slice(0, 4)));
  // portrait page
  const p2 = await browser.newPage();
  const errs2 = [];
  p2.on('pageerror', e => errs2.push(String(e)));
  await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await setup(p2, 9866);
  await p2.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(2200);
  await p2.screenshot({ path: path.join(OUT, 'race-frame-portrait.png') });
  const dbgP = await p2.evaluate(() => { const d = window.__crowdDebug; if (!d) return null;
    const chk = {};
    d.figs.forEach(f => { const k = f.n + ' r' + f.row; if (!chk[k]) chk[k] = { st: f.st, ppm: f.ppm, dh: f.dh, err: +Math.abs(f.dh - f.st * f.ppm).toFixed(2), cap: f.cap }; });
    return { figs: d.figs.length, B: d.B, capped: d.figs.filter(f => f.cap).length, sample: chk }; }).catch(() => null);
  console.log('PORTRAIT', JSON.stringify(dbgP), 'ERRS2', JSON.stringify(errs2.slice(0, 4)));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
