// capture-strip-v9861b.js — v9861 proof, second pass: small-car start
// line (dial boards + water box visible), marker board ahead of the
// car, scoreboards on approach (pre-banner) + portrait.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9861');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'z32', 'nissanz', 'r34', 'superkart'];
async function setup(page, pick) {
  await page.goto('http://127.0.0.1:9866/', { waitUntil: 'networkidle2' });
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
    const okPick = await page.evaluate((pick) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === pick) && sel.value !== pick) { sel.value = pick; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === pick : false;
    }, pick).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('z32'); window.__dial = 10.24; const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
}
(async () => {
  await new Promise(r => server.listen(9866, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await setup(page, 'supra');
  const st0 = await page.evaluate(() => window.__spoolP2.state());
  console.log('SETUP dist=', st0.dist, 'pick=', st0.pick, 'rival=', st0.rival);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  await page.screenshot({ path: path.join(OUT, 'start-line.png') });
  let markerShot = false, approachShot = false, lastState = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null).catch(() => null);
    if (!s) break;
    lastState = s;
    if (!markerShot && s.phase === 'racing' && s.pX >= 184 && s.pX <= 197) {
      await page.screenshot({ path: path.join(OUT, 'marker-pass.png') });
      markerShot = true; console.log('MARKER at pX=', s.pX.toFixed(1));
    }
    if (!approachShot && s.phase === 'racing' && s.pX >= 384) {
      await page.screenshot({ path: path.join(OUT, 'scoreboards-approach.png') });
      approachShot = true; console.log('APPROACH at pX=', s.pX.toFixed(1));
    }
    if (s.phase === 'done') break;
    if (s.phase === 'burnout' || s.phase === 'idle' || s.phase === 'racing') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(40);
  }
  console.log('HUNT marker=', markerShot, 'approach=', approachShot, 'LAST phase=', lastState && lastState.phase, 'ET=', lastState && lastState.pDoneET);
  const p2 = await browser.newPage();
  p2.on('pageerror', e => errs.push('portrait: ' + String(e)));
  await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await setup(p2, 'supra');
  await p2.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  await p2.screenshot({ path: path.join(OUT, 'race-frame-portrait.png') });
  console.log('ERRS', JSON.stringify(errs.slice(0, 4)));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
