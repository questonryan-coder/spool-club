// capture-strip-v9861.js — v9861 FEMTO DRAGSTRIP proof.
// Local-server captures of the byte-identical build: (1) the start
// line at staging (measured wall, dial-in boards, water box, tree,
// cones, mast pole + beams), (2) a mast crop of the same frame,
// (3) the 660-ft wall board mid-pass, (4) the top-end scoreboards at
// the stripe with the just-run ET/MPH on them, (5) a portrait frame.
// The player's bracket dial is set (window.__dial = 10.24) so Lane 1's
// board shows a real dial; Lane 2's board shows the Supra's class ET.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9861');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
async function setup(page) {
  await page.goto('http://127.0.0.1:9865/', { waitUntil: 'networkidle2' });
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
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); window.__dial = 10.24; const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
}
(async () => {
  await new Promise(r => server.listen(9865, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await setup(page);
  const st0 = await page.evaluate(() => window.__spoolP2.state());
  console.log('SETUP dist=', st0.dist, st0.distLab, 'pick=', st0.pick, 'rival=', st0.rival);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  const box = await page.evaluate(() => { let best = null, ba = 0; document.querySelectorAll('canvas').forEach(c => { const r = c.getBoundingClientRect(); if (r.width * r.height > ba) { ba = r.width * r.height; best = { x: r.x, y: r.y, width: r.width, height: r.height }; } }); return best; });
  console.log('CANVAS BOX', JSON.stringify(box));
  await page.screenshot({ path: path.join(OUT, 'start-line.png') });
  // mast crop: top-left of the scene (a mast stands near the left at staging parallax)
  await page.screenshot({ path: path.join(OUT, 'mast-view.png'), clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(700, box.width * 0.55), height: box.height * 0.62 } });
  // drive the race: click through phases; hunt the 660 board window, then the stripe
  let markerShot = false, boardShot = false, lastState = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null).catch(() => null);
    if (!s) break;
    lastState = s;
    if (!markerShot && s.phase === 'racing' && s.pX >= 203 && s.pX <= 224) {
      await page.screenshot({ path: path.join(OUT, 'marker-pass.png') });
      markerShot = true; console.log('MARKER at pX=', s.pX.toFixed(1));
    }
    if (!boardShot && (s.pDoneET > 0 || s.phase === 'done')) {
      await page.screenshot({ path: path.join(OUT, 'scoreboards.png') });
      boardShot = true; console.log('BOARDS at pX=', s.pX.toFixed(1), 'ET=', s.pDoneET, 'trap=', s.pTrap, 'rET=', s.rDoneET, 'rTrap=', s.rTrap);
    }
    if (s.phase === 'done' && boardShot) break;
    if (s.phase === 'burnout' || s.phase === 'idle' || s.phase === 'racing') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(45);
  }
  console.log('HUNT marker=', markerShot, 'boards=', boardShot, 'LAST', JSON.stringify(lastState));
  // portrait frame
  const p2 = await browser.newPage();
  p2.on('pageerror', e => errs.push('portrait: ' + String(e)));
  await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await setup(p2);
  await p2.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  await p2.screenshot({ path: path.join(OUT, 'race-frame-portrait.png') });
  console.log('ERRS', JSON.stringify(errs.slice(0, 4)));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
