// cap-portraits-4k-v9867: rider (c) verification at the 4K device
// standard. A 3840x2160 viewport (DPR 1 — the audit's native chain:
// the attract canvas backs at 3840x2160 there), wait for the
// rival-split beat (data-beat="4"), capture it whole, and report
// the canvas backing size so the render chain is on record.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9867');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9879;
function serve() {
  const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
  return new Promise(r => server.listen(PORT, () => r(server)));
}
(async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000);
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:' + PORT + '/?attract=1', { waitUntil: 'domcontentloaded' });
  await sleep(3000);
  const info = await page.evaluate(() => { const cv = document.getElementById('attract-cv'); const at = document.getElementById('attract'); return { beat: at ? at.getAttribute('data-beat') : null, canvas: cv ? [cv.width, cv.height] : null }; });
  console.log('canvas backing:', JSON.stringify(info));
  let shot = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 60000 && !shot) {
    const beat = await page.evaluate(() => { const at = document.getElementById('attract'); return at ? at.getAttribute('data-beat') : null; }).catch(() => null);
    if (beat === '4') {
      await sleep(1500); // let the split settle mid-beat
      await page.screenshot({ path: path.join(OUT, 'portraits-4k-rival-split.png') });
      shot = true; console.log('SHOT at beat 4');
    }
    await sleep(400);
  }
  console.log('done, shot=', shot);
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
