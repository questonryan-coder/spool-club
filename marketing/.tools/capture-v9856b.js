// capture-v9856b.js — v9856 proof, second round: portrait counter as a
// viewport shot (the element shot raced the screen transition), and
// the tear moment as a viewport shot with the counter line in frame.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9856');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9882;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2200);
    await p.evaluate(() => {
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999, earned: {} }));
      localStorage.setItem('spoolclub_freezes', JSON.stringify({ n: 0 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'crushking']));
      localStorage.setItem('spoolclub_pick', 'z32');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'crushking' }]));
    });
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3200);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(1000);
    await p.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
    await sleep(1000);
    await p.evaluate(() => { if (window.__spoolScreen) { window.__spoolScreen('shop', true); return; } const d = document.querySelector('[data-door="shop"]'); if (d) d.click(); });
    await sleep(2600);
    await p.evaluate(() => { const c = document.getElementById('prize-counter'); if (c) c.scrollIntoView({ block: 'start' }); });
    await sleep(800);
    await p.screenshot({ path: path.join(OUT, 'local-counter-port.png') });
    // tear moment: bring the counter line into frame, redeem, shoot mid-tear
    await p.evaluate(() => { const n = document.getElementById('pc-slide-note'); if (n) n.scrollIntoView({ block: 'end' }); });
    await sleep(600);
    await p.evaluate(() => { const b = document.getElementById('pc-freeze-buy'); if (b) b.click(); });
    await sleep(520);
    const tearThere = await p.evaluate(() => !!document.querySelector('.pc-tear'));
    await p.screenshot({ path: path.join(OUT, 'local-ticket-tear.png') });
    log.push('portrait + tear viewport shots; tear in frame=' + tearThere + ' pageerrors=' + (errs.length ? errs.join(';') : 'none'));
    await p.close();
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAP9856B DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
