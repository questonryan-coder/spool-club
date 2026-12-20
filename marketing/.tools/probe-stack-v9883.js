// probe-stack-v9883.js — capture the dismissIntro call stack via its
// sessionStorage.setItem side effect.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9891, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 200)));
  const webm = fs.readFileSync('/tmp/intro-probe.webm');
  await page.setRequestInterception(true);
  page.on('request', req => { if (req.url().endsWith('/intro.mp4')) req.respond({ status: 200, contentType: 'video/webm', body: webm }); else req.continue(); });
  await page.evaluateOnNewDocument(() => {
    window.__stacks = [];
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === 'spoolclub_entered') window.__stacks.push(new Error().stack); return orig.call(this, k, v); };
  });
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:9891/', { waitUntil: 'load' });
  await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
  await page.click('#enter-btn');
  await sleep(1200);
  const stacks = await page.evaluate(() => window.__stacks);
  console.log('dismiss stacks (' + stacks.length + '):');
  stacks.forEach(s => console.log(s + '\n---'));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
