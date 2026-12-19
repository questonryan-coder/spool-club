// capture-v9858.js — v9858 real-cone proof: the race staging frame
// (lane-row cones + juice foreground cones beside the cars), a tight
// cone-band crop, and the attract loop (foreground row + wall-band pair
// beside hero cars). House rig, local server over the worktree.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9858');
fs.mkdirSync(OUT, { recursive: true });
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9882;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
async function seed(page, bal) {
  await page.evaluate((b) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: b, earned: {} }));
    localStorage.setItem('spoolclub_freezes', JSON.stringify({ n: 0 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'crushking']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'nissanz' }, { id: 'crushking' }]));
  }, bal);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1000);
}
async function raceShots(browser) {
  const p = await browser.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await p.setViewport({ width: 1280, height: 420, deviceScaleFactor: 2 });
  await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
  await sleep(2200);
  await seed(p, 9999);
  await p.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(3200);
  await enterHub(p);
  await p.evaluate(() => {
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(1200);
  await p.screenshot({ path: path.join(OUT, 'race-staged-cones.png') });
  const box = await p.evaluate(() => { const c = document.querySelector('#drag-body canvas') || document.querySelector('canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  if (box) {
    await p.screenshot({ path: path.join(OUT, 'race-cones-closeup.png'), clip: { x: box.x, y: box.y + box.height * 0.33, width: box.width * 0.52, height: box.height * 0.24 } });
    await p.screenshot({ path: path.join(OUT, 'race-foreground-cones.png'), clip: { x: box.x + box.width * 0.30, y: box.y + box.height * 0.78, width: box.width * 0.45, height: box.height * 0.22 } });
  }
  log.push('race: canvas=' + JSON.stringify(box) + ' pageerrors=' + (errs.length ? errs.join(';') : 'none'));
  await p.close();
}
async function attractShots(browser) {
  const p = await browser.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
  await p.goto(SITE + '?attract=1', { waitUntil: 'load', timeout: 120000 });
  await sleep(6000); /* into the demo beat: cars on track + foreground cones */
  await p.screenshot({ path: path.join(OUT, 'attract-cones.png') });
  log.push('attract: pageerrors=' + (errs.length ? errs.join(';') : 'none'));
  await p.close();
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try { await raceShots(browser); await attractShots(browser); }
  finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAP9858 DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
