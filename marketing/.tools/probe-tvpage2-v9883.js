// probe-tvpage2-v9883.js — why does the pager's scrollIntoView override
// pick page 3 for drag-btn at TV size? Replicates the override's own
// top-chain measurement and compares it with the plan offsets.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9887, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9887/', { waitUntil: 'load' });
  await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
  await page.click('#enter-btn'); await sleep(500);
  await page.evaluate(() => { document.getElementById('intro').click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); const sk = t && t.querySelector('[data-skip]'); if (sk) sk.click(); });
  await sleep(300);
  const diag = () => page.evaluate(() => {
    const b = document.getElementById('drag-btn');
    const track = b.closest('.page-track'); const stage = document.getElementById('screen-stage');
    let top = 0, n = b; const chain = [];
    while (n && n !== track && n !== stage) { chain.push((n.id || n.className || n.tagName) + ':' + (n.offsetTop || 0)); top += n.offsetTop || 0; n = n.offsetParent; }
    const plan = window.__spoolPages.plan();
    const st = window.__spoolPages.state();
    const r = b.getBoundingClientRect();
    return { top, chain: chain.join(' > '), offs: plan.pages.map(p => Math.round(p.off)), state: st, rect: { top: Math.round(r.top), bottom: Math.round(r.bottom) }, stoppedAt: n ? (n.id || n.className) : 'null' };
  });
  console.log('BEFORE door:', JSON.stringify(await diag(), null, 1));
  await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); });
  await sleep(1600);
  console.log('AFTER door +1.6s:', JSON.stringify(await diag(), null, 1));
  await page.evaluate(() => { document.getElementById('drag-btn').scrollIntoView(); });
  await sleep(700);
  console.log('AFTER manual scrollIntoView:', JSON.stringify(await diag(), null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
