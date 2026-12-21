// probe-v9892-race: phone-audit fix verification — wheels at speed
// bands (launch ~43, mid ~128, top), finish-hold framing (boards +
// bursts), result CONTINUE card. Portrait 412x915, DSF 2.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });

(async () => {
  await new Promise(r => server.listen(9892, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9892/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector', 'supra', 'z32']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector', 'supra', 'z32'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9892/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  // pick p996, rival vector
  for (let i = 0; i < 14; i++) {
    const ok = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'p996') && sel.value !== 'p996') { sel.value = 'p996'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'p996' : false;
    }).catch(() => false);
    if (ok) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, 'staging.png') });

  // drive the race; sample telemetry + capture at bands
  const bands = { b43: false, b128: false, fin: false, res: false };
  const tele = [];
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now();
  let lastShift = 0;
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      const wm = window.__wheelMotion || null;
      const bc = document.body.className;
      return st ? { phase: st.phase, pMph: st.pMph, wm: wm, bc: bc } : null;
    }).catch(() => null);
    if (!s) break;
    if (s.wm && s.wm.car) tele.push({ mph: s.pMph, lane: s.wm.lane, car: s.wm.car, wheels: s.wm.wheels });
    // shift when tach high: reuse the game's own shift button cadence
    if (s.phase === 'racing' && Date.now() - lastShift > 1400) {
      lastShift = Date.now();
      await page.evaluate(() => { const b = document.getElementById('shift-btn') || document.querySelector('[id*=shift]'); if (b) b.click(); }).catch(() => {});
      await page.keyboard.press('Shift').catch(() => {});
    }
    if (!bands.b43 && s.pMph > 38 && s.pMph < 52) {
      bands.b43 = true;
      await page.screenshot({ path: path.join(OUT, 'race-43mph.png') });
      console.log('captured 43mph at', s.pMph);
    }
    if (!bands.b128 && s.pMph > 120 && s.pMph < 140) {
      bands.b128 = true;
      await page.screenshot({ path: path.join(OUT, 'race-128mph.png') });
      console.log('captured 128mph at', s.pMph);
    }
    if (!bands.fin && /race-finish-hold/.test(s.bc)) {
      bands.fin = true;
      await page.screenshot({ path: path.join(OUT, 'finish-hold.png') });
      console.log('captured finish-hold');
      await sleep(500);
      await page.screenshot({ path: path.join(OUT, 'finish-hold-2.png') });
    }
    if (!bands.res && /race-result/.test(s.bc)) {
      bands.res = true;
      await sleep(350);
      await page.screenshot({ path: path.join(OUT, 'result-continue.png') });
      console.log('captured result');
      break;
    }
    if (s.phase === 'done' && bands.res) break;
    await sleep(30);
  }
  console.log('bands', JSON.stringify(bands));
  // summarize wheel telemetry per lane near 43mph: dx/dy per wheel idx
  const near = tele.filter(t => t.mph > 30 && t.mph < 60);
  const byLane = {};
  for (const t of near) { byLane[t.lane + ':' + t.car] = t; }
  console.log('TELEMETRY near 43mph:', JSON.stringify(byLane, null, 1).slice(0, 2400));
  fs.writeFileSync(path.join(OUT, 'wheel-telemetry.json'), JSON.stringify(tele.filter(t => t.mph > 20), null, 1));
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
