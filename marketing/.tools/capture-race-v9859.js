// capture-race-v9859.js — v9859 world proof, race frames (final tree).
// One full 1/4-mile race on the local rig (byte-identical to live,
// sha256-verified): staging frame, a mid-race frame at speed, and the
// finish-approach frames where the gantry enters the camera.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9859');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
(async () => {
  await new Promise(r => server.listen(9862, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:9862/', { waitUntil: 'networkidle2' });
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
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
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
  await sleep(900);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  await page.screenshot({ path: path.join(OUT, 'race-staging-full.png') });
  let midShot = false, finShots = [], lastInfo = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? { ph: st.phase, px: Math.round(st.pX || 0), mph: Math.round(st.pV || 0) } : null; }).catch(() => null);
    if (!s) break;
    lastInfo = s;
    if (s.ph === 'done') break;
    if (s.ph === 'racing') {
      if (!midShot && s.px >= 170 && s.px <= 260) { await page.screenshot({ path: path.join(OUT, 'race-midrace-full.png') }); midShot = s; }
      if (s.px >= 300) { const f = path.join(OUT, 'fin-' + s.px + '.png'); await page.screenshot({ path: f }).catch(() => {}); finShots.push({ f, px: s.px, mph: s.mph }); }
    }
    if (s.ph === 'burnout' || s.ph === 'idle' || s.ph === 'racing') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(240);
  }
  console.log('MID', JSON.stringify(midShot), 'FIN', JSON.stringify(finShots), 'LAST', JSON.stringify(lastInfo));
  if (finShots.length) fs.copyFileSync(finShots[finShots.length - 1].f, path.join(OUT, 'race-finish-gantry.png'));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
