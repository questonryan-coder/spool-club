// one-off: BENT garage card only (page 3 of capture-consequences-v9864)
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9864');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'crushking', 'z32', 'nissanz', 'r34', 'superkart'];
function dayIndex() { const lp = '2026-12-07'.split('-'); const now = new Date(); const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); const l = Date.UTC(+lp[0], +lp[1] - 1, +lp[2]); return Math.max(0, Math.round((a - l) / 86400000)); }
(async () => {
  await new Promise(r => server.listen(9870, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 160)));
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9870/', { waitUntil: 'load' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_damage', JSON.stringify({ day: 12, cars: { supra: { f: 45, side: -1 } } }));
  }, OWNED);
  // day must match the game's own dayIndex: patch it from the page itself after first load
  await page.reload({ waitUntil: 'load' }); await sleep(2600);
  const di = await page.evaluate(() => window.__spoolConseq ? window.__spoolConseq.model.dayIndex() : -1);
  await page.evaluate((di) => { localStorage.setItem('spoolclub_damage', JSON.stringify({ day: di, cars: { supra: { f: 45, side: -1 } } })); }, di);
  await page.reload({ waitUntil: 'load' }); await sleep(2600);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  console.log('bent state:', JSON.stringify(await page.evaluate(() => window.__spoolConseq.state('supra'))));
  await page.evaluate(() => { const n = document.querySelector('[data-goto="garage"]'); if (n) n.click(); });
  await sleep(1200);
  const card = await page.$('.mini[data-cid="supra"]');
  console.log('card found:', !!card);
  if (card) { await card.scrollIntoView(); await sleep(600); const bb = await card.boundingBox(); console.log('bbox:', JSON.stringify(bb)); if (bb) await page.screenshot({ path: path.join(OUT, 'bent-garage-card.png'), clip: { x: Math.max(0, bb.x - 6), y: Math.max(0, bb.y - 6), width: bb.width + 12, height: bb.height + 12 } }); }
  await browser.close(); server.close();
  console.log('GARAGE SHOT DONE');
})();
