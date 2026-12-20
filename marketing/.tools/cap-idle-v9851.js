const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9874;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage();
    await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await p.evaluate(() => {
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_owned', JSON.stringify(['z32','crushking']));
      localStorage.setItem('spoolclub_pick', 'z32');
      localStorage.setItem('spoolclub_muted', 'false');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_garage', JSON.stringify([{id:'z32'},{id:'crushking'}]));
    });
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3500);
    await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(1000);
    await p.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
    await sleep(1000);
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await sleep(1500);
    await p.evaluate(async () => { await Promise.all(['nealon','mia','dex','queston','zeke','ricky'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(1); i.src = 'art/crew-crowd/' + n + '.webp?v=9851'; }))); });
    await p.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
    await sleep(2500);
    await p.screenshot({ path: '/tmp/idle-land.png' });
    console.log('idle captured');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
