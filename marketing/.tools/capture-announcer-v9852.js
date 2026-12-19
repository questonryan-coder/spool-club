// capture-announcer-v9852.js — catch the announcer pill at the launch
// call ("AND THEY'RE OFF") to verify the v9852 Keeper bust chip.
// BASE env: capture that origin (live); otherwise serve worktree local.
// OUT/PREFIX envs as in capture-v9852.js. Landscape only (the pill is
// the same element in portrait, sized down by CSS).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.env.OUT || '/tmp/v9852-ann';
const PREFIX = process.env.PREFIX || 'local';
const BASE = process.env.BASE || null;
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9875;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  if (!BASE) await new Promise(r => server.listen(PORT, r));
  const origin = BASE || `http://127.0.0.1:${PORT}`;
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'].concat(BASE && process.env.https_proxy ? ['--proxy-server=' + process.env.https_proxy] : []) });
  const log = [];
  try {
    const p = await browser.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 100)));
    await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await p.goto(origin + '/', { waitUntil: 'load', timeout: 60000 });
    await p.evaluate(() => {
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000']));
      localStorage.setItem('spoolclub_pick', 'z32');
      localStorage.setItem('spoolclub_muted', 'false');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'].map(id => ({ id }))));
    });
    await p.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2800);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(900);
    await p.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
    await sleep(900);
    await p.evaluate(() => {
      const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
      if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
      const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
    });
    await sleep(900);
    await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    const t0 = Date.now(); let shots = 0, pillInfo = null;
    while (Date.now() - t0 < 60000 && shots < 3) {
      const ph = await p.evaluate(() => window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state().phase : null).catch(() => null);
      if (ph === 'racing') {
        shots++;
        await p.screenshot({ path: path.join(OUT, PREFIX + '-announcer-' + shots + '.png') });
        if (!pillInfo) pillInfo = await p.evaluate(() => { const c = document.getElementById('drag-call'); if (!c) return null; const img = c.querySelector('.ann-keeper'); const r = c.getBoundingClientRect(); return { text: c.textContent, hasChip: !!img, chipLoaded: img ? (img.complete && img.naturalWidth > 0) : false, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }; });
        await sleep(450);
      } else if (ph === 'done') break;
      else if (ph === 'burnout' || ph === 'idle') { await p.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); await sleep(500); }
      else await sleep(120);
    }
    log.push('announcer shots: ' + shots);
    log.push('pill: ' + JSON.stringify(pillInfo));
    log.push('pageerrors: ' + (errs.slice(0, 3).join(' | ') || 'none'));
    await p.close();
  } finally { await browser.close(); if (!BASE) server.close(); }
  console.log(log.join('\n'));
  console.log('ANN9852 DONE');
})().catch(e => { console.error('ANN9852 FAIL', e.message); process.exit(1); });
