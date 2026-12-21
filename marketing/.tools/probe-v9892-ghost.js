// probe-v9892-ghost: reproduce the PB-ghost wheel doubling.
// Race 1 sets a personal best for p996; race 2 then runs WITH the
// ghost active — dense captures through the launch window (the
// owner's 43 MPH evidence state). Usage: node probe-v9892-ghost.js <tag>
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const TAG = process.argv[2] || 'base';
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });

async function driveRace(page, captureFn) {
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now(); let lastShift = 0;
  while (Date.now() - t0 < 120000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? { phase: st.phase, pMph: st.pMph, bc: document.body.className } : null;
    }).catch(() => null);
    if (!s) break;
    if (captureFn && await captureFn(s)) { /* keep going */ }
    if (s.phase === 'racing' && Date.now() - lastShift > 1400) {
      lastShift = Date.now();
      await page.evaluate(() => { const b = document.getElementById('shift-btn'); if (b) b.click(); }).catch(() => {});
      await page.keyboard.press('Shift').catch(() => {});
    }
    if (/race-result/.test(s.bc)) { await sleep(300); break; }
    await sleep(30);
  }
}

(async () => {
  await new Promise(r => server.listen(9893, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9893/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector', 'supra', 'z32']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector', 'supra', 'z32'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9893/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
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

  console.log('race 1 (sets the PB)...');
  await driveRace(page, null);
  // close ceremony / result: skip initials, then use the continue/rematch flow back to staging
  await page.evaluate(() => { const sk = document.getElementById('arc-skip'); if (sk) sk.click(); });
  await sleep(1200);
  await page.screenshot({ path: path.join(OUT, `ghost-${TAG}-after-race1.png`) });
  // back out to the drag panel if needed, then race again
  await page.evaluate(() => {
    const c = document.getElementById('arcade-continue');
    if (c && !c.hidden) { /* let the countdown run or click through */ }
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(6500); // let CONTINUE countdown lapse -> back to staging
  await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  await page.screenshot({ path: path.join(OUT, `ghost-${TAG}-staging2.png`) });

  console.log('race 2 (ghost active) — dense launch captures...');
  let shots = 0;
  await driveRace(page, async (s) => {
    if (s.phase === 'racing' && s.pMph > 8 && s.pMph < 62 && shots < 7) {
      shots++;
      await page.screenshot({ path: path.join(OUT, `ghost-${TAG}-launch-${shots}-${Math.round(s.pMph)}mph.png`) });
      console.log('  launch shot', shots, 'at', Math.round(s.pMph), 'mph');
      await sleep(120);
    }
    return false;
  });
  console.log('done, launch shots:', shots);
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
