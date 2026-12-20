const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/unit') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(fs.readFileSync(path.join(__dirname, 'unit-fx-v9864.html'))); return; } fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9873, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 200)));
  await page.setViewport({ width: 1500, height: 460, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:9873/unit', { waitUntil: 'load' });
  for (let i = 0; i < 40; i++) { const s = await page.evaluate(() => ({ st: window.__stage, err: window.__err, ready: window.__ready })); console.log(JSON.stringify(s)); if (s.ready) break; await sleep(700); }
  await sleep(300);
  await page.screenshot({ path: path.resolve(__dirname, '../proof-v9864/failure-fx-unit.png') });
  await browser.close(); server.close();
  console.log('UNIT DONE');
})();
