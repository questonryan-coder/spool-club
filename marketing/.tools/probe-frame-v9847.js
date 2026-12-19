const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'proof-v9847-post');
const PORT = 9863;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
async function boot(page) {
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => { localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 })); localStorage.setItem('spoolclub_owned', JSON.stringify(['z32','nissanz','supra','r34','crushking','superkart','chromerig','biturbo','fordgt'])); localStorage.setItem('spoolclub_garage', JSON.stringify(['z32','nissanz'].map(id => ({ id })))); localStorage.setItem('spoolclub_pick', 'z32'); localStorage.setItem('spoolclub_muted', 'false'); localStorage.setItem('spoolclub_welcomed', 'true'); });
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(3000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(900);
}
async function staging(page, name) {
  await page.evaluate(() => {
    if (window.__spoolScreen) window.__spoolScreen('home', true);
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== 'z32') { sel.value = 'z32'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('nissanz');
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  });
  await sleep(900);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(3200);
  await page.screenshot({ path: path.join(OUT, name) });
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const p1 = await browser.newPage();
  await p1.setViewport({ width: 915, height: 412, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await boot(p1);
  await p1.screenshot({ path: path.join(OUT, 'frame-hub-land.png') });
  await staging(p1, 'frame-race-land.png');
  await p1.close();
  const p2 = await browser.newPage();
  await p2.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await boot(p2);
  await p2.screenshot({ path: path.join(OUT, 'frame-hub-cab.png') });
  await staging(p2, 'frame-race-cab.png');
  console.log('FRAME CAPTURES DONE');
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
