// capture-ms-race3.js — race farm: sample frames across the whole run to find
// a high-speed frame with both cars in view (run 2's best was the launch
// instant, 1.3/15.7 MPH). Also grabs tree1/2/3 phase-entry frames as 02b
// alternates. Same local-server rig as capture-ms-race2.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TMP = '/tmp/ms-race3';
fs.mkdirSync(TMP, { recursive: true });
const PORT = 9873;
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
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
    await seed(p); await p.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2800);
    await enterHub(p);
    await p.evaluate(() => {
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(1000);
    const t0 = Date.now();
    let lastPhase = '', n = 0, treeShots = {};
    while (Date.now() - t0 < 110000) {
      const ph = await p.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null).catch(() => null);
      if (ph !== lastPhase) {
        log.push('phase ' + ph + ' @' + (Date.now() - t0) + 'ms');
        if ((ph === 'tree1' || ph === 'tree2' || ph === 'tree3' || ph === 'greenwait') && !treeShots[ph]) {
          treeShots[ph] = 1;
          await p.screenshot({ path: path.join(TMP, 'tree-' + ph + '.png') }).catch(() => {});
        }
        lastPhase = ph;
      }
      if (ph === 'burnout' || ph === 'idle') { await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(500); continue; }
      if (ph === 'racing') {
        n++;
        await p.screenshot({ path: path.join(TMP, 'r-' + String(n).padStart(2, '0') + '.png') });
        await sleep(450);
        continue;
      }
      if (ph === 'done') { await p.screenshot({ path: path.join(TMP, 'done.png') }); log.push('done frame captured'); break; }
      await sleep(110);
    }
    log.push('racing frames: ' + n);
    await p.close();
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('RACE3 DONE');
})().catch(e => { console.error('RACE3 FAIL', e.message); process.exit(1); });
