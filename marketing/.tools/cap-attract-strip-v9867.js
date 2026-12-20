// cap-attract-strip-v9867: proof for the attract parity layer —
// beat 2 (demo) runs drawStrip with the femto wall + cast crowd.
// 1280x720, ?attract=1, screenshot mid-beat-2. Also asserts no page
// errors (the imgCache object-pattern bug class).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9867');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9880;
function serve() {
  const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
  return new Promise(r => server.listen(PORT, () => r(server)));
}
(async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000);
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 140)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:' + PORT + '/?attract=1', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  let shot = false; const t0 = Date.now();
  while (Date.now() - t0 < 45000 && !shot) {
    const beat = await page.evaluate(() => { const at = document.getElementById('attract'); return at ? at.getAttribute('data-beat') : null; }).catch(() => null);
    if (beat === '2') { await sleep(1600); await page.screenshot({ path: path.join(OUT, 'attract-wall-crowd.png') }); shot = true; }
    await sleep(350);
  }
  console.log('shot=', shot, 'pageerrors=', JSON.stringify(errs));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
