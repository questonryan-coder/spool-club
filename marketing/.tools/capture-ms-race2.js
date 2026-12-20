// capture-ms-race2.js — race-only redo for the MS packet: fresh page, straight
// to the strip (no credits detour — in run 1 the credits screen was still up
// while the P2 state machine cycled, so the "race" frames were credits frames).
// Method copied from capture-accept-v9848 (stageRace + driveToRacing), plus a
// greenwait burst to catch the rebuilt tree's amber/green states, plus a menu
// pill re-check (4 samples) for the "CHALLENGER? XPEA" truncation question.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TMP = '/tmp/ms-race2';
fs.mkdirSync(TMP, { recursive: true });
const PORT = 9872;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
async function seed(page) {
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'].map(id => ({ id }))));
  });
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage();
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 100)));
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(p); await p.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2800);
    await enterHub(p);
    // ---- menu pill samples ----
    for (let i = 0; i < 4; i++) {
      const pill = await p.evaluate(() => {
        const els = Array.from(document.querySelectorAll('*')).filter(el => el.children.length === 0 && /CHALLENGER/.test(el.textContent || ''));
        return els.length ? els.map(e => e.textContent.trim()).join(' || ') : 'not found';
      });
      log.push('pill sample ' + i + ': ' + pill);
      await p.screenshot({ path: path.join(TMP, 'menu-' + i + '.png') });
      await sleep(1100);
    }
    // ---- stage the race (capture-accept method) ----
    await p.evaluate(() => {
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await p.screenshot({ path: path.join(TMP, 'prestage.png') });
    await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(1200);
    // drive to racing; burst during greenwait for the tree states
    const t0 = Date.now();
    let burst = 0, mid = 0, racingAt = 0, lastPhase = '';
    const phaseLog = [];
    while (Date.now() - t0 < 60000) {
      const ph = await p.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null).catch(() => null);
      if (ph !== lastPhase) { phaseLog.push(ph + '@' + (Date.now() - t0) + 'ms'); lastPhase = ph; }
      if (ph === 'racing') {
        if (!racingAt) racingAt = Date.now();
        const dt = Date.now() - racingAt;
        if ((dt > 700 && mid === 0) || (dt > 1800 && mid === 1) || (dt > 3200 && mid === 2)) {
          mid++;
          await p.screenshot({ path: path.join(TMP, 'mid-' + mid + '.png') });
          log.push('mid-' + mid + ' at racing +' + dt + 'ms');
        }
        if (mid >= 3) break;
      } else if (ph === 'done') { log.push('phase done reached'); break; }
      else if (ph === 'greenwait') {
        if (burst < 10) { burst++; await p.screenshot({ path: path.join(TMP, 'gw-' + String(burst).padStart(2, '0') + '.png') }); }
        await sleep(120);
      }
      else if (ph === 'burnout' || ph === 'idle') { await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(600); }
      else await sleep(150);
    }
    log.push('phases: ' + phaseLog.join(' '));
    log.push('greenwait burst frames: ' + burst + '; mid frames: ' + mid);
    log.push('pageerrors: ' + (errs.slice(0, 3).join(' | ') || 'none'));
    await p.close();
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('RACE2 DONE');
})().catch(e => { console.error('RACE2 FAIL', e.message); process.exit(1); });
