// probe-v9892-speed2: clone of the proven race-probe flow, parameterized.
// Captures speed-<car>.png in the 108-150 MPH band + finish-<car>.png at
// race-finish-hold (cone check). Usage: node probe-v9892-speed2.js car rival
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const CAR = process.argv[2] || 'vector';
const RIVAL = process.argv[3] || 'p996';
const PORT = parseInt(process.argv[4] || '9899', 10);

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate((car, rival) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify([car, rival, 'p996', 'vector', 'supra', 'z32']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify([car, rival, 'p996', 'vector', 'supra', 'z32'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', car);
  }, CAR, RIVAL);
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  for (let i = 0; i < 14; i++) {
    const ok = await page.evaluate((car) => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === car) && sel.value !== car) { sel.value = car; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === car : false;
    }, CAR).catch(() => false);
    if (ok) break; await sleep(400);
  }
  await page.evaluate((rival) => { if (window.__spoolP2) window.__spoolP2.setRival(rival); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); }, RIVAL);
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, `staging-${CAR}.png`) });
  const bands = { spd: false, fin: false, top: false };
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now();
  let lastShift = 0;
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? { phase: st.phase, pMph: st.pMph, bc: document.body.className } : null;
    }).catch(() => null);
    if (!s) break;
    if (s.phase === 'racing' && Date.now() - lastShift > 1400) {
      lastShift = Date.now();
      await page.evaluate(() => { const b = document.getElementById('shift-btn') || document.querySelector('[id*=shift]'); if (b) b.click(); }).catch(() => {});
      await page.keyboard.press('Shift').catch(() => {});
    }
    if (!bands.top && s.pMph > 165) { bands.top = true; await page.screenshot({ path: path.join(OUT, `top-${CAR}.png`) }); console.log("captured top", CAR, "at", Math.round(s.pMph), "MPH"); }
    if (!bands.spd && s.pMph > 108 && s.pMph < 150) {
      bands.spd = true;
      await page.screenshot({ path: path.join(OUT, `speed-${CAR}.png`) });
      console.log('captured speed', CAR, 'at', Math.round(s.pMph), 'MPH');
    }
    if (!bands.fin && /race-finish-hold/.test(s.bc)) {
      bands.fin = true;
      await page.screenshot({ path: path.join(OUT, `finish-${CAR}.png`) });
      console.log('captured finish-hold', CAR);
      break;
    }
    if (s.phase === 'done' && bands.fin) break;
    await sleep(30);
  }
  console.log('bands', CAR, JSON.stringify(bands));
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
