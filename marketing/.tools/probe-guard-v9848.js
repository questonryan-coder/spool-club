// probe-guard-v9848: why didn't guardBoot restore a corrupted garage?
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9863;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz']));
    localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'z32' }, { id: 'nissanz' }, { id: 'supra' }, { id: 'r34' }, { id: 'fordgt' }]));
    localStorage.setItem('spoolclub_welcomed', 'true');
  });
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  const bk = await page.evaluate(() => { if (window.__spoolSave && window.__spoolSave.guard) window.__spoolSave.guard.tick(); const b = window.__spoolSave && window.__spoolSave.guard ? window.__spoolSave.guard.backup() : null; return b ? { sum: b.sum, keys: Object.keys(b.data || {}), cars: (() => { try { return JSON.parse(b.data.spoolclub_garage).length; } catch (e) { return 'parsefail'; } })() } : null; });
  console.log('BACKUP', JSON.stringify(bk));
  await page.evaluate(() => { localStorage.setItem('spoolclub_garage', 'CORRUPT{{{not json'); sessionStorage.removeItem('spoolclub_guard_reloaded'); });
  errs.length = 0;
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await sleep(3500);
  const st = await page.evaluate(() => {
    let cars = 'parsefail'; try { const g = JSON.parse(localStorage.getItem('spoolclub_garage') || '[]'); cars = Array.isArray(g) ? g.length : 'notarray'; } catch (e) {}
    return { cars, raw: (localStorage.getItem('spoolclub_garage') || '').slice(0, 40), hasSave: !!window.__spoolSave, restored: window.__spoolSave && window.__spoolSave.guard ? window.__spoolSave.guard.restored() : null };
  });
  console.log('AFTER', JSON.stringify(st));
  console.log('PAGEERRORS', JSON.stringify(errs.slice(0, 6)));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
