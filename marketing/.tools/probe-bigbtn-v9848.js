// probe-bigbtn-v9848: does the console-page big-text button handler actually run?
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9865;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.goto(`http://127.0.0.1:${PORT}/?console=1`, { waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  const out = await page.evaluate(() => {
    const r = { nBtn: document.querySelectorAll('#xb-big-btn').length, bigFn: window.__spoolXbox ? window.__spoolXbox.big() : null, cls: document.body.className };
    const b = document.getElementById('xb-big-btn');
    r.txtBefore = b ? b.textContent : null;
    if (b) b.click();
    r.txtAfter1 = b ? b.textContent : null;
    r.clsAfter1 = document.body.className;
    r.bigFnAfter1 = window.__spoolXbox ? window.__spoolXbox.big() : null;
    if (b) b.click();
    r.txtAfter2 = b ? b.textContent : null;
    r.clsAfter2 = document.body.className;
    return r;
  });
  console.log(JSON.stringify(out, null, 1));
  console.log('ERRS', JSON.stringify(errs.slice(0, 4)));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
