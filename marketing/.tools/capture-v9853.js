// capture-v9853.js — v9853 grandstand proof: stage a race on the canvas scene
// and capture the grandstand (full-body cast crowd) in landscape +
// portrait. Method copied from capture-ms-race2 (seed + enterHub +
// stageRace + phase-driven screenshots). BASE env: if set, capture
// that origin (live verification); otherwise serve the worktree locally.
// OUT env: output dir. PREFIX env: filename prefix (local/live).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.OUT || '/tmp/v9853-cap';
const PREFIX = process.env.PREFIX || 'local';
const BASE = process.env.BASE || null;
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9874;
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
async function stageAndShoot(page, tag) {
  await page.evaluate(() => {
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(900);
  await page.screenshot({ path: path.join(OUT, PREFIX + '-' + tag + '-staged.png') });
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1200);
  const t0 = Date.now(); let shot = 0;
  while (Date.now() - t0 < 45000 && shot < 2) {
    const ph = await page.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null).catch(() => null);
    if (ph === 'greenwait' || ph === 'racing') { shot++; await page.screenshot({ path: path.join(OUT, PREFIX + '-' + tag + '-race' + shot + '.png') }); await sleep(900); }
    else if (ph === 'done') break;
    else if (ph === 'burnout' || ph === 'idle') { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(600); }
    else await sleep(150);
  }
  log.push(tag + ' shots: staged + ' + shot + ' race');
}
(async () => {
  if (!BASE) await new Promise(r => server.listen(PORT, r));
  const origin = BASE || `http://127.0.0.1:${PORT}`;
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'].concat(BASE && process.env.https_proxy ? ['--proxy-server=' + process.env.https_proxy] : []) });
  try {
    const errs = [];
    const p = await browser.newPage();
    p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await p.goto(origin + '/', { waitUntil: 'load', timeout: 60000 });
    await seed(p); await p.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2800);
    await enterHub(p);
    await stageAndShoot(p, 'land');
    await p.close();
    const p2 = await browser.newPage();
    p2.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p2.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await p2.goto(origin + '/', { waitUntil: 'load', timeout: 60000 });
    await sleep(2800);
    await enterHub(p2);
    await stageAndShoot(p2, 'port');
    await p2.close();
    log.push('pageerrors: ' + (errs.slice(0, 4).join(' | ') || 'none'));
  } finally { await browser.close(); if (!BASE) server.close(); }
  console.log(log.join('\n'));
  console.log('CAP9853 DONE');
})().catch(e => { console.error('CAP9853 FAIL', e.message); process.exit(1); });
