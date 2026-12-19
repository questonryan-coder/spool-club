// capture-v9856.js — v9856 polish-pass proof: Prize Counter full view
// (drawn tickets, one gold, new counter front), the tear moment on
// redeem, and the femto cones at true scale in a staged race frame.
// House rig, local server over the worktree (byte-identical build).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9856');
fs.mkdirSync(OUT, { recursive: true });
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9881;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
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
async function counterShots(browser) {
  const p = await browser.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
  await sleep(2200);
  await seed(p, 9999);
  await p.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(3200);
  await enterHub(p);
  await p.evaluate(() => { if (window.__spoolScreen) { window.__spoolScreen('shop', true); return; } const d = document.querySelector('[data-door="shop"]'); if (d) d.click(); });
  await sleep(2200);
  const has = await p.evaluate(() => !!document.getElementById('prize-counter'));
  const elc = await p.$('#prize-counter');
  if (elc) await elc.screenshot({ path: path.join(OUT, 'local-counter-port.png') });
  // the tear moment: redeem the streak freeze, catch the stub mid-tear
  await p.evaluate(() => { const b = document.getElementById('pc-freeze-buy'); if (b) b.scrollIntoView({ block: 'center' }); });
  await sleep(500);
  await p.evaluate(() => { const b = document.getElementById('pc-freeze-buy'); if (b) b.click(); });
  await sleep(430);
  const tear = await p.$('.pc-tear');
  if (tear) await tear.screenshot({ path: path.join(OUT, 'local-ticket-tear.png') });
  const elc2 = await p.$('#prize-counter');
  if (elc2) await elc2.screenshot({ path: path.join(OUT, 'local-counter-tear-full.png') });
  log.push('counter: prizeCounter=' + has + ' tear=' + !!tear + ' pageerrors=' + (errs.length ? errs.join(';') : 'none'));
  await p.close();
  // landscape keeper/counter view
  const p2 = await browser.newPage();
  await p2.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
  await p2.goto(SITE, { waitUntil: 'load', timeout: 120000 });
  await sleep(2200);
  await seed(p2, 460);
  await p2.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(3200);
  await enterHub(p2);
  await p2.evaluate(() => { if (window.__spoolScreen) { window.__spoolScreen('shop', true); return; } const d = document.querySelector('[data-door="shop"]'); if (d) d.click(); });
  await sleep(2200);
  await p2.evaluate(() => { const k = document.querySelector('.pc-keeper'); if (k) k.scrollIntoView({ block: 'center' }); });
  await sleep(700);
  await p2.screenshot({ path: path.join(OUT, 'local-counter-land.png') });
  await p2.close();
}
async function coneShots(browser) {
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
  await p.screenshot({ path: path.join(OUT, 'local-cones-staged.png') });
  const box = await p.evaluate(() => { const c = document.querySelector('#drag-body canvas') || document.querySelector('canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  if (box) {
    // cone band: the far shoulder sits at ~0.435 of canvas height; crop a band around it
    await p.screenshot({ path: path.join(OUT, 'local-cones-closeup.png'), clip: { x: box.x, y: box.y + box.height * 0.33, width: box.width * 0.52, height: box.height * 0.24 } });
  }
  log.push('cones: canvas=' + JSON.stringify(box) + ' pageerrors=' + (errs.length ? errs.join(';') : 'none'));
  await p.close();
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try { await counterShots(browser); await coneShots(browser); }
  finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAP9856 DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
