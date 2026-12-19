// capture-menu-v9851.js — hub menu captures for the crew-card reframe
// verification (both orientations), house rig, local worktree server.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9851');
fs.mkdirSync(OUT, { recursive: true });
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9875;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
async function shoot(browser, w, h, name) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
  await sleep(2500);
  await p.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'crushking']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'crushking' }]));
  });
  await p.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(3500);
  await p.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1200);
  await p.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1500);
  await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
  await sleep(1500);
  await p.evaluate(() => { const s = document.getElementById('hub-crew'); if (s) s.scrollIntoView({ block: 'center' }); });
  await sleep(900);
  const elc = await p.$('#hub-crew'); if (elc) { await elc.screenshot({ path: path.join(OUT, name) }); } else { await p.screenshot({ path: path.join(OUT, name) }); }
  log.push('saved ' + name);
  await p.close();
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    await shoot(browser, 844, 390, 'v9851-menu-land.png');
    await shoot(browser, 390, 844, 'v9851-menu-port.png');
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('MENU CAPTURE DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
