// probe-guard2-v9848: trace every write to spoolclub_garage with its stack.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9864;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    window.__gwrites = [];
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === 'spoolclub_garage') window.__gwrites.push({ v: String(v).slice(0, 30), stack: (new Error().stack || '').split('\n').slice(2, 5).join(' | ').slice(0, 260), t: Date.now() });
      return orig.apply(this, arguments);
    };
  });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'nissanz' }, { id: 'supra' }, { id: 'r34' }, { id: 'fordgt' }]));
    localStorage.setItem('spoolclub_welcomed', 'true');
  });
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  await page.evaluate(() => { if (window.__spoolSave && window.__spoolSave.guard) window.__spoolSave.guard.tick(); });
  await page.evaluate(() => { window.__gwrites.length = 0; localStorage.setItem('spoolclub_garage', 'CORRUPT{{{not json'); sessionStorage.removeItem('spoolclub_guard_reloaded'); });
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(3500);
  const w = await page.evaluate(() => window.__gwrites);
  console.log(JSON.stringify(w, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
